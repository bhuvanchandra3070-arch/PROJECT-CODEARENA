# CodeArena API (`apps/api`) — Scheduled for Phase 2

This workspace will house the **NestJS** backend service introduced in **Phase 2**.

Planned modules:
- `auth/` — JWT access/refresh tokens, RBAC, password hashing (Phase 3)
- `users/` — Accounts, profiles, handles, streaks (Phase 3 & 10)
- `problems/` — Problem CRUD, filters, hidden test cases (Phase 4)
- `submissions/` — BullMQ job enqueueing & verdict persistence (Phase 7)
- `contests/` — Contest lifecycle scheduler & rankings (Phase 8)
- `leaderboard/` — Redis sorted sets & WebSocket gateway (Phase 9)
- `achievements/` — Rule-based badge & achievement engine (Phase 10)
- `prisma/` — Normalized PostgreSQL schema & migrations (Phase 2)
