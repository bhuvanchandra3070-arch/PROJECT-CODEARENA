# CodeArena — Architecture Overview

**Tagline:** *Engineer Your Potential.*

CodeArena is built as a modular monorepo designed to evolve cleanly across 12 engineering phases—starting with a strict, accessible, futuristic Next.js frontend in Phase 1 and progressing to a full distributed judge architecture.

## 1. High-Level System Architecture

```mermaid
flowchart LR
  User["Developer Browser"] --> Web["apps/web (Next.js + React + TS + Monaco)"]
  Web -->|REST / HTTPS| API["apps/api (NestJS Gateway)"]
  Web -->|WebSockets| API
  API --> PG[("PostgreSQL (Prisma ORM)")]
  API --> Redis[("Redis (Cache + Sorted Sets + Pub/Sub)")]
  API -->|Enqueue Job| Queue["BullMQ Submission Queue"]
  Queue --> Worker["apps/judge-worker (Isolated Executor)"]
  Worker --> Sandbox["Ephemeral Docker Sandbox (JS / Python / Java / C++)"]
  Worker -->|Verdict Callback| API
```

## 2. Monorepo Boundaries

| Path | Responsibility | Introduced |
| --- | --- | --- |
| `apps/web` | Futuristic landing page, developer dashboard, problem UI, Monaco editor, live leaderboard UI | Phase 1 |
| `apps/api` | NestJS REST & WebSocket API, auth, RBAC, Prisma schema, contest lifecycle | Phase 2 |
| `apps/judge-worker` | BullMQ worker orchestrating isolated container compilation & execution | Phase 6 |
| `packages/shared` | Shared enums, verdict types, language definitions, validation contracts | Phase 2 |
| `infra/docker` | PostgreSQL, Redis, and hardened language-runner container definitions | Phase 2 & 6 |

## 3. Core Architectural Principles

1. **Zero Untrusted Execution on the API Server:** User code never runs inside `apps/api`. Every submission is pushed to a durable Redis/BullMQ queue and executed by isolated workers with disabled networking, non-root users, CPU/memory/PID cgroups, and read-only filesystems.
2. **Strict Type Safety:** TypeScript `strict` mode and `noUncheckedIndexedAccess` prevent silent runtime defects across UI and API boundaries.
3. **Clear Phase Separation & Honesty:** Phase 1 renders clearly labeled **DEMO** data defined in `apps/web/src/data/demo-data.ts` with zero fake network calls or simulated verdicts disguised as real judge results.
4. **Design System Consistency:** Deep dark navy canvas (`#040712`–`#0C1226`), electric purple (`#8B5CF6`) and cyan (`#22D3EE`) accents, translucent glass surfaces (`backdrop-blur-xl` + `border-white/[0.08]`), `Inter` UI typography, and `JetBrains Mono` for metrics and code.
5. **Progressive Scalability:** Redis Sorted Sets power real-time contest rankings (`O(log N)` updates), while PostgreSQL remains the normalized source of truth for submissions, verdicts, contests, and achievements.

## 4. Planned Phase Roadmap

1. **Phase 1 (Current):** Project setup & futuristic frontend dashboard (`/` & `/dashboard`).
2. **Phase 2:** Backend architecture (`apps/api`) & normalized PostgreSQL/Prisma schema.
3. **Phase 3:** Authentication, JWT rotation, RBAC & user management.
4. **Phase 4:** Problem management & searchable problem library.
5. **Phase 5:** Monaco online code editor with multi-language templates.
6. **Phase 6:** Secure isolated code execution engine (JS, Python, Java, C++).
7. **Phase 7:** Submission queue & hidden test-case evaluation system.
8. **Phase 8:** Coding competitions, scheduling & automated contest lifecycle.
9. **Phase 9:** Real-time WebSocket leaderboard & Redis sorted sets.
10. **Phase 10:** Developer profiles, badges, achievements & analytics.
11. **Phase 11:** Automated tests, security hardening & performance optimization.
12. **Phase 12:** Docker deployment, CI/CD & final production documentation.
