# ToDoApp

A production-grade to-do task management API built with .NET 10 + React 19.

---

## Architecture

```
ToDoApp.Domain          → Entities only (ToDoItem, ApplicationUser, ApplicationRole)
ToDoApp.Application     → All use-cases: commands, queries, validators, handlers
ToDoApp.Infrastructure  → EF Core / SQLite context + entity configuration
ToDoApp.Server          → Thin ASP.NET Core controllers only
todoapp.client          → React 19 + TypeScript + Vite SPA
```

---

## Setup

### Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js 20+](https://nodejs.org)

### Install dependencies

```bash
# Backend
dotnet restore

# Frontend
cd todoapp.client && npm install && cd ..
```

---

## Development

```bash
dotnet run --project ToDoApp.Server
```

The Vite dev server starts automatically via the SPA proxy. Open the HTTPS URL printed in the console (default `https://localhost:7134`).

The SQLite database (`todos.db`) is created and migrated automatically on first run.

---

## Build

```bash
# Backend
dotnet build

# Frontend (type-check + Vite production bundle)
cd todoapp.client && npm run build
```

---

## Tests

```bash
# All backend unit tests
dotnet test

# Frontend unit tests (Vitest)
cd todoapp.client && npm test

# Frontend lint
cd todoapp.client && npm run lint
```

---

## Deploy

The app is designed to be published as a self-contained .NET executable that also serves the React SPA as static files.

### 1 — Publish

```bash
dotnet publish ToDoApp.Server -c Release -o ./publish
```

This runs `npm run build` automatically (via the `.esproj` MSBuild integration) and copies the Vite output into the publish folder.

### 2 — Configure

Supply the connection string via environment variable (no secrets in files):

```bash
# Linux / macOS
export ConnectionStrings__DefaultConnection="Data Source=/var/app/todos.db"

# Windows
set ConnectionStrings__DefaultConnection=Data Source=C:\app\todos.db
```

### 3 — Run

```bash
cd publish
./ToDoApp.Server   # Linux
ToDoApp.Server.exe  # Windows
```

Migrations are applied automatically on startup. The app serves both the API (`/api/*`) and the SPA from the same process.

> **Note:** `db.Database.Migrate()` on startup is safe for SQLite (single instance). For multi-instance deployments with a shared database (PostgreSQL etc.), run migrations as a separate CI/CD step before starting app instances:
> ```bash
> dotnet ef database update --project ToDoApp.Infrastructure --startup-project ToDoApp.Server
> ```

---

## API Endpoints

### Auth — `/api/auth`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/register` | — | Create account |
| POST | `/login` | — | Sign in (issues cookie) |
| POST | `/logout` | ✓ | Sign out |
| GET | `/me` | ✓ | Current user info |
| GET | `/csrf` | — | Get XSRF token |

### Tasks — `/api/todos`
| Method | Path | Description |
|--------|------|-------------|
| POST | `/` | Create task |
| GET | `/?page=1&pageSize=20&isCompleted=false` | List tasks (paginated) |
| GET | `/{id}` | Get task by ID |
| PUT | `/{id}` | Update task |
| DELETE | `/{id}` | Soft-delete task |

All task endpoints require authentication. Users can only access their own tasks.

---

## Production-Minded Capabilities

Beyond basic CRUD, this project includes:

- **Cookie-based auth** with ASP.NET Core Identity — secure `HttpOnly` cookies, proper login/logout, account lockout after repeated failures.
- **Antiforgery (CSRF) protection** — `X-XSRF-TOKEN` header enforced on mutating requests.
- **Soft delete** — tasks are never hard-deleted; `DeletedAt` timestamp preserved for auditability.
- **Pagination** — list endpoint supports `page` / `pageSize` / `isCompleted` query parameters with total count.
- **Audit fields** — `CreatedAt` and `UpdatedAt` on every task.
- **FluentValidation** — all commands validated before handler execution; errors returned as structured `422 Unprocessable Entity` responses via Ardalis.Result.
- **Result pattern** — no exceptions as control flow; all handlers return typed `Result<T>` / `Result`; `[TranslateResultToActionResult]` maps to correct HTTP status codes.
- **Safe error handling** — Identity errors surfaced as validation errors (no stack traces to clients).
- **Authorization boundaries** — all task queries/mutations filter by `UserId` extracted from the auth cookie claim; no user can read or modify another's tasks.

---

## Assumptions

- Single-tenant model: each user manages their own task list; no sharing or collaboration.
- Email is used as the username (simplifies auth for this scope).
- SQLite is appropriate for a local/demo deployment; swap to PostgreSQL/SQL Server by changing the connection string and EF provider.
- Schemas (`security` / `general`) are defined in configuration but SQLite ignores them at the DDL level — they serve as documentation of intended logical grouping.
- CSRF protection uses `SameSite=Strict` cookies and the `X-XSRF-TOKEN` header on mutating requests.
- `db.Database.Migrate()` runs on startup to apply pending migrations. This is safe for SQLite (single file, single process), but **not** for multi-instance deployments against a shared database (e.g. PostgreSQL) — see the Deploy section above.

---

## What I Would Add in Production

| Area | Detail |
|------|--------|
| **Email confirmation** | Require verified email before allowing login |
| **Structured logging** | Serilog + OpenTelemetry traces with correlation IDs |
| **Pagination cursors** | Cursor-based pagination for large datasets (instead of offset) |
| **Task ordering** | User-defined sort order for drag-and-drop reordering |
| **Docker** | `Dockerfile` + `docker-compose.yml` for reproducible local setup |
| **CI/CD** | GitHub Actions pipeline: build → test → publish |
| **User timezone** | Capture the user's IANA timezone (e.g. `America/New_York`) during registration and persist it on `ApplicationUser`. Pass it to backend validators so due-date rules like "not in the past" are evaluated against the user's local date rather than the server's UTC date. |
