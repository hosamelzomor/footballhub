# FootballHub — Database

> Data architecture for canonical tournament data and user simulations.

## Overview

FootballHub uses **PostgreSQL** with **Prisma ORM**. The database separates:

1. **Canonical data** — real tournament information synced from external sources
2. **User data** — accounts, sessions, and personal simulations
3. **Operational data** — sync audit logs, admin records

The current schema reflects Phase 0 initialization only. This document describes the intended direction; schema changes will be documented as they are implemented.

---

## Design principles

| Principle | Description |
|-----------|-------------|
| Immutability (users) | End users cannot modify canonical match results |
| Isolation | Each simulation belongs to one user |
| Auditability | External sync runs are logged |
| Extensibility | Schema must support multiple tournament formats |

---

## Current schema (Phase 0)

The following models exist in `prisma/schema.prisma`:

### Authentication

| Model | Purpose |
|-------|---------|
| `User` | Application users with role (`USER` / `ADMIN`) |
| `Account` | OAuth provider accounts (NextAuth) |
| `Session` | User sessions (NextAuth) |
| `VerificationToken` | Email verification tokens (NextAuth) |

### Tournament (placeholder)

| Model | Purpose |
|-------|---------|
| `Tournament` | Tournament configuration placeholder |
| `Simulation` | User-owned simulation instance (placeholder) |

### Operations

| Model | Purpose |
|-------|---------|
| `ExternalSyncRun` | External API sync audit log |

---

## Planned domain models

The following models are **not yet in the schema**. They are documented here as architectural intent only.

**TODO:** Define and implement when tournament features begin.

| Model | Purpose |
|-------|---------|
| `Team` | National or club teams |
| `Player` | Player roster entries |
| `Stage` | Tournament stage (group, knockout, etc.) |
| `Group` | Group stage grouping |
| `Match` | Canonical match records |
| `MatchEvent` | Goals, cards, substitutions |
| `StandingsSnapshot` | Materialized group standings |
| `BracketNode` | Knockout tree structure |
| `SimulationMatchOverride` | User score overrides (future/live only) |
| `SimulationProjection` | Cached simulation output |

---

## Data flow

```
External API
     │
     ▼
 Sync Service ──► Canonical tables (matches, events, teams)
                         │
                         ▼
              Computed snapshots (standings, stats, bracket)
                         │
                         ▼
                   Public read APIs

User simulation overrides ──► Simulation engine ──► Projections (per user)
```

**TODO:** Define snapshot refresh strategy (on sync, on match finish, scheduled).

**TODO:** Define retention policy for sync logs and projections.

---

## Constraints & business rules (intended)

| Rule | Enforcement |
|------|-------------|
| Finished matches are locked in simulations | Application + DB constraint (TODO) |
| Users edit only future or live matches | Application guard (TODO) |
| Real data never modified by users | API authorization (TODO) |
| Simulations scoped to owner | Row-level ownership (TODO) |

---

## Indexing strategy

**TODO:** Define indexes once domain tables are added.

Planned index targets:

- `(tournament_id, status)` on matches
- `(user_id)` on simulations
- `(simulation_id, match_id)` unique on overrides

---

## Migrations

Development:

```bash
npm run db:migrate
```

Production:

```bash
npm run db:migrate:deploy
```

**TODO:** Establish migration review process for production releases.

---

## Seeding

Current seed creates a placeholder **FIFA World Cup 2026** tournament record.

**TODO:** Define seed strategy for additional tournaments and test data.

---

## Related documents

- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [API.md](./API.md)
- [SIMULATION_ENGINE.md](./SIMULATION_ENGINE.md)
