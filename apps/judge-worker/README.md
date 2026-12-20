# CodeArena Judge Worker (`apps/judge-worker`) — Scheduled for Phase 6

This workspace will house the **isolated code execution engine** introduced in **Phase 6**.

Security principles:
- **Zero untrusted execution** inside `apps/api` or `apps/web`.
- Consumes jobs from **Redis / BullMQ** queues.
- Compiles & runs **JavaScript, Python, Java, and C++** inside ephemeral sandboxed containers with:
  - Non-root user (`nobody`)
  - Disabled network access (`--network none`)
  - Strict CPU time limits, memory limits, and PID limits
  - Read-only root filesystem with bounded `/tmp`
  - Truncated stdout/stderr caps
- Returns deterministic verdicts: `ACCEPTED`, `WRONG_ANSWER`, `TIME_LIMIT_EXCEEDED`, `MEMORY_LIMIT_EXCEEDED`, `COMPILATION_ERROR`, `RUNTIME_ERROR`.
