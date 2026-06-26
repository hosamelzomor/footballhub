# FootballHub — API

> REST API design for FootballHub. Versioned under `/api/v1/`.

## Overview

FootballHub exposes a versioned HTTP API for tournament data, user simulations, and administration. Authentication is handled via NextAuth at `/api/auth/*`.

This document describes the API architecture. Endpoints marked **TODO** are not yet implemented.

---

## Conventions

| Topic | Convention |
|-------|------------|
| Base path | `/api/v1/` |
| Format | JSON |
| Versioning | URL prefix (`v1`) |
| Auth | Session cookie or Bearer token (TODO: finalize token strategy) |
| Errors | Consistent error envelope (TODO: define schema) |

---

## Authentication

| Method | Path | Auth | Status |
|--------|------|------|--------|
| `GET`, `POST` | `/api/auth/*` | — | Implemented (NextAuth) |

**TODO:** Document OAuth and credentials flows for client integrators.

---

## Implemented endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/v1/health` | No | Service health check |
| `GET` | `/api/v1/me` | Yes | Current authenticated user |

---

## Planned — Public (canonical data)

Read-only access to real tournament data. No authentication required.

**TODO:** Implement in a future phase.

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/tournaments` | List active tournaments |
| `GET` | `/api/v1/tournaments/:slug` | Tournament details |
| `GET` | `/api/v1/tournaments/:slug/matches` | Match list (filters TBD) |
| `GET` | `/api/v1/tournaments/:slug/matches/:id` | Single match |
| `GET` | `/api/v1/tournaments/:slug/standings` | Group standings |
| `GET` | `/api/v1/tournaments/:slug/top-scorers` | Top scorers |
| `GET` | `/api/v1/tournaments/:slug/statistics` | Tournament statistics |
| `GET` | `/api/v1/tournaments/:slug/bracket` | Knockout bracket |

**TODO:** Define query parameters (date, group, status, pagination).

**TODO:** Define caching headers and ISR alignment.

---

## Planned — Simulations (authenticated)

User-owned simulation management. Requires authentication.

**TODO:** Implement in a future phase.

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/v1/simulations` | Create simulation |
| `GET` | `/api/v1/simulations` | List user's simulations |
| `GET` | `/api/v1/simulations/:id` | Simulation state + projections |
| `PATCH` | `/api/v1/simulations/:id/matches/:matchId` | Override match (future/live only) |
| `DELETE` | `/api/v1/simulations/:id/matches/:matchId` | Revert override |
| `POST` | `/api/v1/simulations/:id/reset` | Clear all overrides |
| `POST` | `/api/v1/simulations/:id/clone` | Fork simulation |

**TODO:** Define request/response schemas (Zod DTOs in `packages/shared` or equivalent).

**TODO:** Define rate limits for simulation mutations.

---

## Planned — Admin

Protected endpoints for platform administrators.

**TODO:** Implement in a future phase.

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/v1/admin/sync/trigger` | Trigger external data sync |
| `GET` | `/api/v1/admin/sync/runs` | Sync history |
| `GET` | `/api/v1/admin/users` | User management |
| `PATCH` | `/api/v1/admin/feature-flags/:key` | Feature toggles |
| `GET` | `/api/v1/admin/audit-logs` | Audit trail |

**TODO:** Define admin authorization middleware and audit log schema.

---

## Realtime (planned)

**TODO:** Choose WebSocket or Server-Sent Events.

**TODO:** Define event types (`match.updated`, `standings.updated`, etc.).

**TODO:** Define subscription model (tournament-wide vs simulation-scoped).

---

## External API integration

Provider adapters live in `services/providers/`.

| Provider | Status |
|----------|--------|
| `mock` | Stub (default) |
| `api-football` | Stub |
| `sportmonks` | Stub |

**TODO:** Select production provider and define sync schedule.

**TODO:** Define ID mapping strategy (external ID → internal ID).

---

## Error handling

**TODO:** Define standard error response format:

```json
{
  "error": {
    "code": "TODO",
    "message": "Human-readable message",
    "details": {}
  }
}
```

**TODO:** Define HTTP status code mapping.

---

## Related documents

- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [DATABASE.md](./DATABASE.md)
- [SIMULATION_ENGINE.md](./SIMULATION_ENGINE.md)
- [ADMIN_PANEL.md](./ADMIN_PANEL.md)
