# FootballHub — Architecture

> Live Football Tournaments, Statistics & Simulation Platform

## Overview

FootballHub is a multi-tournament football platform. The codebase is structured to support many competitions over time; the first tournament targeted for full implementation is **FIFA World Cup 2026**.

This document describes the intended system architecture. Implementation details marked as **TODO** are not yet finalized.

---

## Design goals

- Support multiple football tournaments from a single platform
- Separate canonical (real) data from user simulations
- Enable live data, statistics, and bracket views
- Remain SEO-friendly, responsive, and performant
- Allow future extension (AdSense, additional providers, new tournaments)

---

## High-level system diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Client (Browser)                      │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                   Next.js 15 Application                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ Public UI   │  │ Simulation  │  │ Admin UI            │  │
│  │ (SSR/ISR)   │  │ Workspace   │  │ (protected)         │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ API Routes (/api/v1/*, /api/auth/*)                     │  │
│  └─────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼───────┐   ┌────────▼────────┐   ┌──────▼──────┐
│  PostgreSQL   │   │  External API   │   │  Realtime   │
│  (Prisma)     │   │  (future)       │   │  (TODO)     │
└───────────────┘   └─────────────────┘   └─────────────┘
```

---

## Application layers

### Presentation layer

- **Framework:** Next.js 15 App Router
- **UI:** React, Tailwind CSS, shadcn/ui
- **Route groups:** `(auth)`, `(public)`, `(simulation)`, `admin`

**TODO:** Define final route map per tournament type.

### API layer

- Versioned REST endpoints under `/api/v1/`
- NextAuth handlers under `/api/auth/`
- See [API.md](./API.md)

**TODO:** Decide on WebSocket vs SSE for live updates.

### Data layer

- PostgreSQL with Prisma ORM
- Canonical tournament data (synced, read-only for users)
- User simulation overlays (per-user, non-destructive)

See [DATABASE.md](./DATABASE.md).

### Simulation layer

- Pure TypeScript simulation engine (planned)
- Tournament ruleset-driven (not hardcoded to a single competition)

See [SIMULATION_ENGINE.md](./SIMULATION_ENGINE.md).

### Integration layer

- External football data providers via adapter pattern
- Current stub: `services/providers/`

**TODO:** Select primary production data provider.

---

## Multi-tournament strategy

FootballHub will eventually support:

| Tournament | Status |
|------------|--------|
| FIFA World Cup 2026 | First implementation target |
| UEFA Champions League | Planned |
| Premier League | Planned |
| La Liga | Planned |
| Serie A | Planned |
| Bundesliga | Planned |
| Egyptian Premier League | Planned |
| Other tournaments | Future |

**TODO:** Define tournament configuration model (format, ruleset, branding).

**TODO:** Define URL strategy (e.g. `/tournament/[slug]/...`).

---

## Core architectural principles

1. **Canonical data is immutable for users** — real match results are never modified by end users.
2. **Simulations are isolated** — each user owns independent simulation state.
3. **Rulesets are configurable** — knockout formats, tiebreakers, and group structures vary by tournament.
4. **Modular providers** — external APIs are swappable via adapters.
5. **SEO-first public pages** — simulation pages are private/non-indexed.

Refer to [DESIGN_PRINCIPLES.md](../DESIGN_PRINCIPLES.md) for full guidelines.

---

## Authentication & authorization

- NextAuth.js v5 (Google OAuth + email credentials)
- Role-based access: `USER`, `ADMIN`
- Middleware protects admin routes

**TODO:** Define full RBAC matrix for admin operations.

---

## Deployment topology

**Current scaffold:**

- Web: Next.js (standalone output)
- Database: PostgreSQL (Docker for local dev)
- CI: GitHub Actions

**TODO:** Define production hosting strategy (Vercel, container platform, managed DB).

**TODO:** Define caching layer (Redis or equivalent).

---

## Folder structure (current)

```
app/              Next.js routes
components/       UI components (domain + shadcn/ui)
config/           Environment validation
docs/             Architecture & project documentation
lib/              Shared utilities
prisma/           Database schema & seed
services/         External API providers & sync
types/            TypeScript declarations
```

**TODO:** Document final module boundaries as features are implemented.

---

## Related documents

- [DATABASE.md](./DATABASE.md)
- [API.md](./API.md)
- [SIMULATION_ENGINE.md](./SIMULATION_ENGINE.md)
- [ADMIN_PANEL.md](./ADMIN_PANEL.md)
- [UI_GUIDELINES.md](./UI_GUIDELINES.md)
- [ROADMAP.md](./ROADMAP.md)
- [DESIGN_PRINCIPLES.md](../DESIGN_PRINCIPLES.md)
