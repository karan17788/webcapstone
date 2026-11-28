# SprintFlow

SprintFlow is a team collaboration and project management starter built with MongoDB, Express, React, and Node.js. The repository is organized as an npm workspace monorepo.

## Requirements

- Node.js 20+
- MongoDB 7+ (local or hosted)
- npm 10+

## Run locally

1. Copy `server/.env.example` to `server/.env`, set `MONGO_URI`, and replace the `JWT_SECRET` placeholder with a random value of at least 32 characters.
2. Install dependencies with `npm install`.
3. Start the API and Vite frontend with `npm run dev`.
4. Open the Vite URL (normally `http://localhost:5173`). The API listens on port 5000.

`MONGODB_URI` remains accepted as a compatibility alias, but use `MONGO_URI` for new deployments. Never commit `.env` files.

The email verification and password reset flows are intentionally simulated for local development. Their tokens are logged by the API in development mode; production deployments should use a transactional email provider and never expose tokens in logs or responses.

To grant platform administration to an existing account, set `ADMIN_EMAIL` in the server environment and run `npm run admin:promote -w server`. Signup never accepts or grants the admin role.

## Seed capstone demo data

The demo seeder creates fictional users, one workspace, six boards, tasks, comments, notifications, and activity records. It uses the existing Mongoose models and password hashing. It does not delete or replace untagged records, and repeated runs update the same seed-tagged records rather than adding duplicates.

Use only a dedicated local development database. The script refuses to run unless `NODE_ENV=development`, the explicit operation flag is set, and `MONGO_URI` (or its `MONGODB_URI` compatibility alias) targets the exact database named by `SPRINTFLOW_DEMO_DATABASE`; that database name must contain a separated `demo`, `dev`, or `development` marker. Never point either command at a production or shared database.

In PowerShell from the repository root, configure the separate local database and seed it:

```powershell
$env:NODE_ENV = "development"
$env:SPRINTFLOW_DEMO_DATABASE = "sprintflow_demo"
$env:MONGO_URI = "mongodb://127.0.0.1:27017/sprintflow_demo"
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

## Deploy to MongoDB Atlas, Render, and Netlify

The GitHub repository is `karan17788/webcapstone`, deployed from the `main` branch. The app is an npm-workspaces monorepo: the frontend is `client/`, the Express API is `server/`, and both use the root `package-lock.json`. The API starts only after its MongoDB connection succeeds. It listens on Render's `PORT` at `0.0.0.0`; `/health` is the readiness endpoint and returns HTTP 503 if MongoDB is disconnected.

The Render Blueprint is in [`render.yaml`](./render.yaml). This app uses MongoDB, so configure its connection string as `MONGO_URI` (the older `MONGODB_URI` alias is also accepted); `DATABASE_URL` is not used by this codebase. Render supplies `PORT` automatically. The server already validates `JWT_SECRET`, restricts credentialed CORS to `CLIENT_ORIGIN` plus local development origins, enables Helmet and auth rate limiting, and disables the Express identification header.

### 1. Create and secure the Atlas database

1. In MongoDB Atlas, create a cluster and a database named `sprintflow`.
2. Under **Security > Database Access**, create a dedicated application database user. Give it `readWrite` access to the `sprintflow` database only; do not use an Atlas account password as the application credential.
3. Under **Security > Network Access**, add the outbound IP CIDR ranges shown for the Render service (service page **Connect > Outbound**). Atlas only allows connections from listed IPs. Avoid `0.0.0.0/0`; if the service does not yet exist, create it first and then add its outbound ranges before retrying the backend deploy.
4. In the cluster, choose **Connect > Drivers**, copy the Node.js connection string, replace the username/password placeholders, and include `/sprintflow` as the database path. URL-encode reserved characters in the database password. Keep this URI private.

### 2. Create the Render backend

In Render, choose **New > Blueprint**, connect GitHub, and select `karan17788/webcapstone` on branch `main`; Render reads the checked-in `render.yaml`. Alternatively, create a **Web Service** manually and use the settings below.

| Render setting | Value |
| --- | --- |
| Root directory | Repository root (leave blank) |
| Runtime | Node |
| Node version | `22.22.0` (also pinned in `.node-version`) |
| Build command | `npm ci` |
| Start command | `npm run start -w server` |
| Health check path | `/health` |

When creating the Blueprint, Render prompts for the `MONGO_URI` and `CLIENT_ORIGIN` values marked `sync: false`. Set the exact Netlify site origin for `CLIENT_ORIGIN` (for example, `https://your-site.netlify.app`). Render generates `JWT_SECRET` automatically. For a manually created service, add these values in its **Environment** settings. Enter secrets directly in Render; never paste them into chat, frontend variables, or source files.

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGO_URI` | The private Atlas connection string from step 1 |
| `JWT_SECRET` | Render-generated by the Blueprint, or a new random secret at least 32 characters |
| `CLIENT_ORIGIN` | The exact Netlify site origin, e.g. `https://your-site.netlify.app` |
| `ACCESS_TOKEN_TTL` | `15m` (optional; default is `15m`) |
| `REFRESH_TOKEN_DAYS` | `7` (optional; default is `7`) |

Do not set `PORT`; Render supplies it. `CLIENT_ORIGIN` accepts comma-separated exact origins if you also need a Netlify deploy-preview origin. The API continues to allow the two local Vite origins for development.

Deploy the service and wait until Render reports **Live**. Its public API URL will look like `https://<service-name>.onrender.com`; check `https://<service-name>.onrender.com/health` for HTTP 200 and `{"status":"ok","message":"SprintFlow API is running"}`.

### 3. Create the Netlify frontend

In Netlify, choose **Add new project > Import an existing project**, connect GitHub, and select `karan17788/webcapstone` on branch `main`. The checked-in [`netlify.toml`](./netlify.toml) sets:

| Netlify setting | Value |
| --- | --- |
| Base directory | Repository root |
| Build command | `npm run build -w client` |
| Publish directory | `client/dist` |
| Node version | `22.22.0` |

In the Netlify site's environment variables, add:

| Variable | Value |
| --- | --- |
| `VITE_API_URL` | `https://<service-name>.onrender.com/api` |

This value is public frontend configuration, not a secret. Trigger a fresh deploy after setting it. The SPA fallback in `netlify.toml` preserves React Router deep links such as `/login` and `/dashboard`.

Once Netlify assigns the site's canonical URL, set that exact HTTPS origin as Render's `CLIENT_ORIGIN` and redeploy the backend. Then verify `/health`, the landing page, direct navigation to `/login`, signup/login/logout, and a protected dashboard route. The client sends credentialed requests; production refresh cookies use `HttpOnly`, `Secure`, and `SameSite=None`, with credentialed CORS. Netlify and Render's default hostnames are cross-site, and some browsers restrict cross-site cookies; using custom frontend/backend domains under the same registrable domain is recommended if refresh sessions are blocked by browser privacy settings.

### CORS troubleshooting

1. In browser DevTools, inspect the failing request's **Request URL**, `Origin`, and response headers. Confirm the request URL starts with the Render URL plus `/api`, and that `Origin` is the exact Netlify origin.
2. Set Render `CLIENT_ORIGIN` to the origin only: `https://your-site.netlify.app` (no path or trailing slash). For multiple allowed sites, use comma-separated exact origins. Do not use `*`; the API uses cookies and credentialed CORS.
3. Confirm the frontend request uses `credentials: 'include'` (the shared API client already does) and the response has `Access-Control-Allow-Credentials: true` and the matching `Access-Control-Allow-Origin`.
4. Save the Render environment change and redeploy/restart the service. Check the Render logs for startup/database errors and test `https://<service-name>.onrender.com/health`.
5. In Netlify, set `VITE_API_URL` to `https://<service-name>.onrender.com/api` and trigger a new deploy; Vite embeds this value at build time. Do not put a trailing slash after `/api`.
6. If CORS headers are correct but sign-in sessions still fail in some browsers, check third-party-cookie restrictions. Netlify and Render default domains are cross-site; use custom domains under the same registrable domain when possible.

### Deployment notes and current limitations

- `VITE_API_URL` is required in production builds; the local API fallback is only used in Vite development mode. Never put `MONGO_URI` or `JWT_SECRET` in a `VITE_*` variable.
- Render outbound IP ranges can vary by region; use the ranges shown on the actual service and keep Atlas network access restricted to those ranges.
- There is no Socket.IO/WebSocket server and no local-disk upload feature in the current app. Avatars are URL values; task attachments are URL metadata. If actual file uploads are added, use persistent object storage such as Cloudinary or S3 rather than Render's ephemeral filesystem.
- Email verification and password-reset delivery are currently simulated. In production, no email is sent and the simulation token is not logged, so password reset is not usable until a transactional email provider is integrated. Signup/login, hashed passwords, JWT access tokens, and refresh-cookie sessions remain in the existing auth flow.
- Public registration grants the normal member role. Admin access must be granted deliberately with the existing `admin:promote` script and an `ADMIN_EMAIL`; do not add admin privileges to public signup.
- Render's free web-service plan may sleep while idle, causing a cold start on the next request.
- After GitHub integration is enabled, pushes to `main` trigger Netlify and Render builds/deploys automatically. Review each platform's deploy log after future pushes.

No live deployment can be verified until the Atlas, Render, and Netlify projects are created in your accounts and their public URLs exist. Do not share database credentials or JWT secrets; only the resulting public frontend and backend URLs are needed for post-deploy checks.
