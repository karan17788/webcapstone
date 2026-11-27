# SprintFlow architecture

## 1. Project structure

```text
sprintflow/
├── client/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── api.js                 # Fetch wrapper, refresh retry, bearer token
│       ├── App.jsx                # Routes and page-level flows
│       ├── components.jsx         # App shell, navigation, shared UI primitives
│       ├── contexts.jsx           # Auth and theme providers
│       ├── main.jsx
│       └── styles.css             # Tailwind base plus product design system
├── server/
│   ├── .env.example
│   └── src/
│       ├── config/db.js
│       ├── index.js               # Express composition root
│       ├── middleware/
│       │   ├── auth.js            # JWT and board-level RBAC
│       │   └── errors.js
│       ├── models/index.js        # Mongoose schemas and indexes
│       ├── routes/
│       │   ├── auth.js
│       │   ├── workspace.js       # Boards, lists, cards, comments, search, notices
│       │   ├── workspaces.js      # Workspace settings, members, and accessible projects
│       │   └── insights.js        # Analytics, My Work, profile, admin
│       └── utils/
│           ├── tokens.js
│           └── workspaces.js      # Default workspace creation and legacy board association
├── docs/architecture.md
├── package.json                  # npm workspaces
└── README.md
```

For a larger team, split `workspace.js` into board/list/card/comment/invitation route modules and extract business rules into services; keep authorization and persistence concerns out of route handlers.

## 2. MongoDB schema design and relationships

| Collection | Important fields | Relationship / index |
|---|---|---|
| `User` | name, unique normalized email, bcrypt password, platform role, avatar, email verification state, hashed refresh/reset/verification tokens | Password and token hashes are excluded from normal queries. Email is unique. |
| `Workspace` | name, description, owner, `isDefault`, members `{ user, role, joinedAt }` | Owner and member users reference `User`. Each account can have multiple workspaces and at most one default workspace. |
| `Board` | title, description, owner, optional `workspaceId`, members `{ user, role, joinedAt }`, background, visibility, archive date | Workspace is a grouping and management scope. Workspace membership does not grant board access; board owner/member checks remain authoritative. |
| `List` | title, boardId, position | References `Board`; compound `{ boardId, position }` index. |
| `Card` | title, description, listId, assignedMembers, labels, dueDate, priority, attachments, createdBy, completedAt, position | References `List` and `User`; compound `{ listId, position }` and text search indexes. |
| `Comment` | cardId, userId, comment | References `Card` and `User`; cardId index. |
| `Goal` | userId, title, description, targetDate, completedAt | Private to its owner; compound `{ userId, completedAt, targetDate }` index. |
| `Activity` | boardId, userId, action, entityType, entityId | References board/user; board/time index supports a reverse-chronological timeline. |
| `Notification` | userId, type, title, body, link, readAt | References user; userId index supports inbox and unread count. |

Relationship path: `User -> Workspace.members/owner -> Board.workspaceId -> List.boardId -> Card.listId -> Comment.cardId`. Board membership remains independent from workspace membership. A card's assignments and creator, and a comment/activity actor, point back to `User`. The current board, list, and card delete workflows remove their dependent comments; board deletion also removes activities. Define notification retention and prefer soft deletion/a retention policy for production.

Use MongoDB transactions for multi-document operations (board creation/deletion, moving/reordering cards, member invitations) when the deployment is a replica set. The starter uses ordered operations without transactions so local standalone MongoDB works.

## 3. API routes

All routes are prefixed with `/api`; JSON errors have a `message`.

### Authentication (`/auth`)

| Method | Path | Purpose |
|---|---|---|
| POST | `/register` | Create account, hash password, issue access and refresh session |
| POST | `/login` | Verify credentials and rotate refresh token |
| POST | `/refresh` | Rotate HTTP-only refresh cookie and issue short-lived access JWT |
| POST | `/logout` | Revoke refresh token and clear cookie |
| GET | `/me` | Resolve current access-token identity |
| POST | `/forgot-password` | Create a short-lived reset token (email simulation) |
| POST | `/reset-password` | Consume a reset token and change password |
| POST | `/verify-email` | Consume simulated verification token |

### Workspaces (`/workspaces`)

| Method | Path | Purpose |
|---|---|---|
| GET, POST | `/workspaces` | List accessible workspaces (creating/associating the account's default workspace when needed) or create another workspace |
| GET, PATCH | `/workspaces/:workspaceId` | Read workspace settings and only the boards the caller can already access; update workspace name/description |
| POST | `/workspaces/:workspaceId/members` | Add an existing SprintFlow account to the workspace directory |
| PATCH | `/workspaces/:workspaceId/members/:userId/role` | Change a workspace role (owner only) |
| DELETE | `/workspaces/:workspaceId/members/:userId` | Remove workspace membership without changing board membership |

### Workspace and collaboration

| Method | Path | Purpose |
|---|---|---|
| GET, POST | `/boards` | List accessible boards (optionally filtered by workspace); create a board with starter lists in the default or specified workspace |
| GET, PATCH, DELETE | `/boards/:boardId` | Read, update, and delete board |
| POST | `/boards/:boardId/invitations` | Add an existing user to the board and create an invitation notification; associate workspace membership when applicable |
| DELETE | `/boards/:boardId/members/:userId` | Remove a member |
| POST | `/boards/:boardId/lists` | Create a list |
| PATCH, DELETE | `/boards/:boardId/lists/:listId` | Rename/reposition or delete a list |
| POST | `/boards/:boardId/cards` | Create task and assignment notifications |
| PATCH, DELETE | `/boards/:boardId/cards/:cardId` | Update task fields / delete task |
| PATCH | `/boards/:boardId/cards/:cardId/move` | Move task to a list on the same board |
| GET, POST | `/boards/:boardId/cards/:cardId/comments` | Read or add comments |
| GET | `/search?q=...` | Search cards in visible boards |
| GET | `/notifications` | List the signed-in user's notices |
| PATCH | `/notifications/:notificationId/read` | Mark an owned notification read |
| PATCH | `/notifications/read-all` | Mark all of the signed-in user's notices read |

### Insights and administration

| Method | Path | Purpose |
|---|---|---|
| GET | `/analytics?days=7\|30\|90` | Task totals, completion, overdue, productivity, workload, and selected-range completion trend |
| GET | `/activity?type=...` | Up to 50 latest events from boards the caller can access; supports board/list/card/member/comment filters |
| GET | `/my-work` | Assigned tasks grouped by overdue/today/this week |
| GET, POST | `/goals` | List or create private personal goals |
| PATCH, DELETE | `/goals/:goalId` | Update or remove a goal owned by the signed-in user |
| GET | `/notifications/unread-count` | Current user's unread count |
| PATCH | `/profile` | Update display name/avatar |
| GET | `/admin/users` | Admin-only user list and platform totals |
| PATCH | `/admin/users/:userId/role` | Admin-only platform role management |
| GET | `/health` | Basic service health |

## 4. Middleware architecture

1. `helmet` sets security headers.
2. CORS allows the configured client origin and credentials.
3. JSON body parsing (1 MB cap) and cookie parsing.
4. Auth routes are rate-limited.
5. `requireAuth` verifies the short-lived bearer JWT and populates `req.user`.
6. `loadBoardAccess` loads the requested board and validates platform-admin, board-owner, or member access.
7. `requireBoardOwner` gates board-wide writes; member task completion is restricted to their assigned cards.
8. Workspace routes enforce workspace membership and manager/owner roles. Workspace membership does not replace board-level access checks.
9. Route handlers validate inputs, enforce board scoping, persist changes, and create activity/notification records.
10. `notFound` and `errorHandler` produce explicit API errors.

Authorization must be checked on every server-side read and write; hiding a control in React is only a UX choice, never an access-control boundary.

## 5. Authentication and RBAC flows

### Session flow

1. Signup validates fields and hashes the password with bcrypt cost 12. Login compares the hash.
2. The API returns a 15-minute signed access JWT and sets a random refresh token in an HTTP-only, same-site cookie. Only a SHA-256 hash of the refresh token is stored in MongoDB.
3. React keeps the access JWT in memory. On reload it calls `/auth/refresh`; the server rotates the refresh token and returns a new access JWT. A 401 on a protected API request triggers one refresh attempt and one retry.
4. Logout clears the stored refresh-token hash and cookie. Password reset invalidates existing refresh sessions.
5. Forgot/reset and verification routes currently simulate email by logging opaque one-time tokens in development. Replace this transport with a verified email provider before public launch; return generic reset responses to prevent account enumeration.

### Role flow

- **Admin (platform role):** can see all boards and use platform analytics/user management; board-owner checks allow admin intervention.
- **Board owner (membership role):** creates/updates/deletes their board, manages lists/cards, invites/removes members, and moves tasks.
- **Member:** reads boards they belong to, comments, and changes completion on cards assigned to them.
- **Workspace owner/admin/member:** manages a workspace directory and its settings according to role; workspace membership alone does not grant access to boards in that workspace.

Platform roles (`admin`, `owner`, `member`) and board membership roles (`owner`, `member`) are separate. A regular user who creates a board is its board owner regardless of platform role. Signup never accepts a role from the client.

## 6. Frontend component and context architecture

```text
BrowserRouter
└── ThemeProvider
    └── AuthProvider
        └── App / route guards
            ├── PublicLanding, Login, Signup, Forgot/Reset password
            └── ProtectedRoute
                └── AppShell (sidebar, search, theme, profile, navigation)
                    ├── Dashboard
                    ├── Boards / Board details / Workspace management
                    ├── My Work / Notifications / Search
                    ├── Analytics / Profile / Settings
                    └── Admin Dashboard
```

- `AuthContext`: session restoration, sign-in/up/out, user identity.
- `ThemeContext`: light/dark preference persisted in local storage and applied on the document root.
- `api.js`: centralized Fetch wrapper, cookie credentials, bearer token, refresh-and-retry, consistent error handling.
- Shared UI: `AppShell`, `Avatar`, `Spinner`, `EmptyState`, `PageHeading`.
- `SweetAlert2`: auth confirmations, creation feedback, validation and API error dialogs; compact success toasts for inline actions.
- `Framer Motion`: route transitions, collapsible sidebar, dashboard cards, Kanban task layout, and task dialog motion.

For a growing application, separate route screens into `pages/`, design primitives into `components/ui/`, and use feature directories (`features/boards`, `features/tasks`) with colocated API functions and tests. Introduce a query cache (for example TanStack Query) if cache invalidation and optimistic collaboration updates become a bottleneck.

## 7. UI design system and palette

**Product direction:** calm, focused SaaS workspace. Clear hierarchy, compact data surfaces, restrained borders, rounded 8–16 px corners, generous whitespace, and blue-to-violet reserved for primary action/focus.

| Token | Hex | Use |
|---|---|---|
| Primary blue | `#2563EB` | Primary actions, active navigation, focus |
| Secondary violet | `#7C3AED` | Gradients, accents, workload/status chart |
| Dark background | `#0F172A` | Dark-mode canvas |
| Page | `#F8FAFC` | Light-mode canvas |
| Success | `#22C55E` | Completed/success states |
| Warning | `#F59E0B` | Due soon/high priority |
| Danger | `#EF4444` | Overdue/urgent/error |

Priority colors are semantic, not decorative. The dark theme uses deep slate surfaces and preserves semantic status contrast. The design includes responsive navigation, empty/loading/error states, keyboard-visible focus, reduced-motion handling, avatar fallbacks, and touch-friendly targets.

## 8. Development roadmap

1. **Foundation (implemented):** workspaces, API composition, schema, auth/refresh, RBAC, shell, core board and analytics screens.
2. **Board quality:** rich card editor, inline editing, reliable drag/drop ordering, list reorder, attachment storage, filters, saved views.
3. **Collaboration:** invitations for users without accounts, email delivery, real-time updates via WebSockets, mention support, notification preferences.
4. **Reliability:** schema migrations, transactions, integration tests, API contract validation, audit retention, structured logs, metrics/tracing.
5. **Productivity:** weekly digest, configurable productivity scoring, workload capacity, trends and date-range filters.
6. **Launch hardening:** security review, accessibility review, load tests, backups/restore exercise, incident and support runbooks.

## 9. Industry practices and launch gaps

- Keep secrets in environment/secret-management services; never commit `.env`.
- Use short-lived access tokens, rotating/revocable refresh tokens, bcrypt password hashing, generic reset responses, and rate limits.
- Validate and normalize all request data, constrain upload types/size, sanitize rich text, and apply per-route authorization.
- Add CSRF defense if cookie-authenticated state-changing endpoints are introduced; current API uses bearer access tokens for protected writes and uses the cookie only for refresh/logout.
- Use a managed object store for attachments, malware scanning, signed download URLs, and explicit retention.
- Add transactions for multi-document writes and idempotency for retryable user operations.
- Add tests for authorization boundaries (cross-board IDs, non-member access, member editing unassigned tasks), refresh rotation/reuse, password reset expiry, and task move ordering.
- Add structured/redacted logs, request IDs, health/readiness probes, backups, restore drills, and alerting. Avoid logging tokens, passwords, or sensitive payloads.
- The completion area chart covers the last seven daily aggregates, not a long-term time-series report. Productivity scoring is a transparent sample formula and should be agreed with users before being used for performance decisions.
- Simulated email and single-instance refresh-token storage are capstone choices. Production should use a mail provider, token/session collection for multi-device management, and documented email verification policy.

## 10. Deployment strategy

1. **Database:** managed MongoDB replica set; private networking, least-privilege app credentials, TLS, backups, and tested restore.
2. **API:** deploy `server/` to a Node 20+ service/container. Configure `MONGODB_URI`, strong `JWT_SECRET`, `CLIENT_ORIGIN`, production cookie settings, and `NODE_ENV=production`. Use HTTPS and a platform process manager; expose `/api/health`.
3. **Client:** build with `npm run build`; publish `client/dist` to a static host/CDN. Set `VITE_API_URL` to the HTTPS API base at build time and add SPA fallback to `index.html`.
4. **Domains/cookies:** use same-site HTTPS domains where possible. If frontend/API are cross-site, explicitly configure secure SameSite=None cookies plus CSRF protection and exact CORS origins.
5. **CI/CD:** run lint, unit/integration tests, and client build; deploy to staging, run smoke checks, then promote. Keep secrets in CI/deployment secret stores and use backward-compatible schema changes.
6. **Observability:** track API latency/error rate, auth failures, database connection health, queue/email status, and client error reporting with sensitive fields redacted.
