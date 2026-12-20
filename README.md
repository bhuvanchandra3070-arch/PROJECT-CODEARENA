# CodeArena — Full-Stack Competitive Programming Platform

> **Enter the Arena. Master the Code.**

Production-oriented, cyberpunk 3D competitive programming platform built as an npm-workspaces monorepo with **Next.js 15**, **React 19**, **Three.js / React Three Fiber**, **Monaco Editor**, **NestJS**, **Socket.IO**, **PostgreSQL / Prisma**, **Redis / BullMQ**, and **Docker-isolated judge workers**.

## Monorepo Layout

```text
C:\PROJECT CODEARENA\
├── packages/shared/     # Shared enums, language specs, Socket.IO event names & contracts
├── apps/web/            # Next.js 15 + React 19 + R3F 3D + Monaco + Socket.IO client
├── apps/api/            # NestJS REST API, Swagger (configurable), CSRF, CORS, HttpOnly JWT
├── apps/judge-worker/   # Isolated BullMQ worker (Docker sandbox / Judge0 adapter)
├── prisma/
│   ├── schema.prisma    # 15 normalized models, relations, indexes & constraints
│   ├── seed.ts          # Idempotent seed with explicit admin password sync option
│   └── rotate-admin-password.ts  # Atomic password rotation + session revocation CLI
├── scripts/
│   ├── backup-db.ps1    # PostgreSQL pg_dump backup (Windows PowerShell)
│   └── backup-db.sh     # PostgreSQL pg_dump backup (Linux/macOS)
├── docker/              # Non-root Python 3.12, C++20, Java 21 judge images & app Dockerfiles
└── docker-compose.yml   # Full stack orchestration
```

## Security Controls Implemented

- **Fail-fast production config validation:** `apps/api` and `apps/judge-worker` refuse to boot in `NODE_ENV=production` if secrets are missing, shorter than 32 characters, match placeholders, use identical access/refresh secrets, or set `WEB_ORIGIN=*`.
- **Authentication & sessions:** `bcryptjs` (cost 12) password hashing, short-lived JWT access cookies + rotating opaque refresh tokens in **HttpOnly SameSite=Lax cookies** (never `localStorage`), single-use hashed email verification and password reset tokens.
- **CSRF & CORS:** Strict origin allowlist (`WEB_ORIGIN`) for both HTTP and Socket.IO, plus Origin validation and **double-submit CSRF token** (`ca_csrf` cookie matched against `X-CSRF-Token` header) on cookie-authenticated mutations.
- **Timing-safe internal webhook auth:** `POST /api/submissions/internal/notify` validates `x-judge-token` using `crypto.timingSafeEqual`.
- **Hidden test-case isolation:** Non-admin API responses strip hidden test-case inputs and expected outputs.
- **Admin safeguards:** RBAC `RolesGuard`, self-demotion prevention, last-admin protection, and explicit password rotation (`ADMIN_SYNC_PASSWORD=true` or `npm run admin:rotate-password`) that revokes active refresh tokens.
- **Isolated code execution:** Untrusted submissions never run inside NestJS. `apps/judge-worker` executes them inside ephemeral containers with `--network none`, `--read-only`, `--cap-drop ALL`, `--security-opt no-new-privileges`, `--pids-limit 64`, memory/swap caps, execution timeouts, and stdout truncation.
- **Health & monitoring:** `/api/health/live`, `/api/health/ready` (returns HTTP 503 when DB or Redis is down), and `/api/health` (with BullMQ queue depths). Swagger UI is disabled automatically in production unless `ENABLE_SWAGGER=true`.

## Development Setup

```powershell
# 1. Copy environment template and configure values
Copy-Item .env.example .env

# 2. Install workspace dependencies
npm install

# 3. Start PostgreSQL & Redis
docker compose up -d postgres redis

# 4. Generate Prisma client, push schema, and seed catalog
npx prisma generate --schema=prisma/schema.prisma
npx prisma db push --schema=prisma/schema.prisma
npm run prisma:seed

# 5. Build shared package and start each app in separate terminals
npm run build:shared
npm run dev:api       # http://localhost:4000/api (Swagger: http://localhost:4000/api/docs)
npm run dev:worker    # BullMQ isolated judge worker
npm run dev:web       # http://localhost:3000
```

## Production Setup Checklist

1. Generate strong distinct secrets (`>= 32` chars):
   ```powershell
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
2. Populate `.env` with `NODE_ENV=production`, `COOKIE_SECURE=true`, `ENABLE_SWAGGER=false`, exact HTTPS `WEB_ORIGIN`, strong `POSTGRES_PASSWORD`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `INTERNAL_JUDGE_TOKEN`, and a strong `ADMIN_SEED_PASSWORD` (no placeholders).
3. Build isolated judge images:
   ```powershell
   docker build -t codearena/judge-python:latest -f docker/judge/Dockerfile.python .
   docker build -t codearena/judge-cpp:latest    -f docker/judge/Dockerfile.cpp .
   docker build -t codearena/judge-java:latest   -f docker/judge/Dockerfile.java .
   ```
4. Launch services and apply migrations:
   ```powershell
   docker compose up --build -d
   npx prisma migrate deploy --schema=prisma/schema.prisma
   npm run prisma:seed
   ```
5. Verify probes:
   - `GET /api/health/live` → `200 ok`
   - `GET /api/health/ready` → `200 ready`
   - `GET /api/health` → `200 ok` with queue metrics

## Admin Password Rotation

Changing `ADMIN_SEED_PASSWORD` in `.env` will **not** silently leave an existing admin out of sync:
- Running `npm run prisma:seed` warns if the stored hash does not match `ADMIN_SEED_PASSWORD`.
- To rotate explicitly and revoke all active admin refresh-token sessions:
  ```powershell
  $env:NEW_ADMIN_PASSWORD = "YourNewStrongPassword!2026"
  npm run admin:rotate-password
  ```
  (Or run `ADMIN_SYNC_PASSWORD=true npm run prisma:seed`.)

## Database Backup & Restore

```powershell
# Backup (PowerShell)
.\scripts\backup-db.ps1 -OutDir backups

# Restore (PowerShell)
Get-Content backups\codearena_YYYYMMDD_HHMMSS.dump -AsByteStream | docker exec -i codearena-postgres pg_restore -U codearena -d codearena --clean --if-exists
```

On Linux/macOS: `./scripts/backup-db.sh backups`.

## Verification Commands

```powershell
npm run prisma:validate
npm run typecheck
npm run lint
npm run build
npm run test
```
