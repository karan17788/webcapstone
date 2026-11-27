# SprintFlow

SprintFlow is a team collaboration and project management starter built with MongoDB, Express, React, and Node.js. The repository is organized as an npm workspace monorepo.

## Requirements

- Node.js 20+
- MongoDB 7+ (local or hosted)
- npm 10+

## Run locally

1. Copy `server/.env.example` to `server/.env`, replace the Atlas username/password placeholders in `MONGODB_URI`, and set `JWT_SECRET`. Percent-encode reserved characters in the database username or password (for example, `@` as `%40`).
2. Install dependencies with `npm install`.
3. Start the API and Vite frontend with `npm run dev`.
4. Open the Vite URL (normally `http://localhost:5173`). The API listens on port 5000.

The email verification and password reset flows are intentionally simulated for local development. Their tokens are logged by the API in development mode; production deployments should use a transactional email provider and never expose tokens in logs or responses.

To grant platform administration to an existing account, set `ADMIN_EMAIL` in the server environment and run `npm run admin:promote -w server`. Signup never accepts or grants the admin role.

## Seed capstone demo data

The demo seeder creates fictional users, one workspace, six boards, tasks, comments, notifications, and activity records. It uses the existing Mongoose models and password hashing. It does not delete or replace untagged records, and repeated runs update the same seed-tagged records rather than adding duplicates.

Use only a dedicated local development database. The script refuses to run unless `NODE_ENV=development`, the explicit operation flag is set, and `MONGODB_URI` targets the exact database named by `SPRINTFLOW_DEMO_DATABASE`; that database name must contain a separated `demo`, `dev`, or `development` marker. Never point either command at a production or shared database.

In PowerShell from the repository root, configure the separate local database and seed it:

```powershell
$env:NODE_ENV = "development"
$env:SPRINTFLOW_DEMO_DATABASE = "sprintflow_demo"
$env:MONGODB_URI = "mongodb://127.0.0.1:27017/sprintflow_demo"
$env:SPRINTFLOW_DEMO_SEED = "1"
npm run seed:demo -w server
```

The generated passwords are printed only after a successful seed. Save them securely. Each seed run generates fresh demo passwords and clears refresh sessions for these seeded users; this also makes credentials recoverable by rerunning after an interrupted seed. To remove only records created by this seeder, set the same database variables and run:

```powershell
$env:SPRINTFLOW_DEMO_CLEANUP = "1"
npm run cleanup:demo -w server
```

Cleanup checks for non-seed records that reference the demo users or projects and stops without deleting anything if it finds them. The seed and cleanup commands require a MongoDB instance reachable at the configured URI.

## Workspace

- `client/` — React application, routing, auth/session state, API client, Tailwind design system.
- `server/` — Express API, Mongoose models, authentication, board/task routes, authorization middleware.
- `docs/architecture.md` — schema relationships, endpoint catalog, flows, UI system, roadmap, and deployment guidance.

Workspaces group projects and manage a separate member directory. Workspace membership does not grant access to every board; existing board-level permissions remain the authorization boundary for project data.

## Production setup

Set `NODE_ENV=production`, use HTTPS, set a strong random `JWT_SECRET`, configure a restrictive `CLIENT_ORIGIN`, and use a managed MongoDB deployment with network access controls and backups. Build the client with `npm run build`; deploy the generated `client/dist` to a static host and the API as a separate Node service. Configure the API's allowed origin and frontend `VITE_API_URL` for the deployed domains.
