# Project Specification

**FootballHub** — Live Football Tournaments, Statistics & Simulation Platform

## Overview

FootballHub is a multi-tournament football platform that displays live tournament data, statistics, and brackets, and allows each authenticated user to run personal simulations without modifying canonical (real) data.

The first tournament targeted for full implementation is **FIFA World Cup 2026**. Future tournaments include UEFA Champions League, Premier League, La Liga, Serie A, Bundesliga, Egyptian Premier League, and others.

## Goals

- Live matches, standings, top scorers, and statistics
- Tournament knockout bracket
- Automatic qualification and knockout generation
- Per-user simulation mode with editable future/live matches
- Finished matches locked in simulations
- Google and email authentication
- Admin dashboard
- SEO-optimized public pages
- Responsive design
- Future: Google AdSense, additional tournaments

## Current phase

**Phase 0 — Project initialization (complete)**

- Next.js 15, TypeScript, Tailwind CSS, shadcn/ui
- Prisma + PostgreSQL schema (auth + tournament placeholders)
- NextAuth v5 configuration
- Docker + GitHub Actions
- External API provider stubs
- FootballHub documentation system
- No application features implemented

## Architecture (target)

### Data model principle

```
Canonical data (read-only for users)
  └── Synced from external API

User simulation layer
  └── Overrides on future/live matches only
  └── Projected standings, bracket, stats
```

### Folder structure

```
app/
  (auth)/login/           Login page
  (public)/               SEO public pages
  (simulation)/           User simulation workspace
  admin/                  Admin dashboard
  api/
    auth/[...nextauth]/   NextAuth
    v1/                   Versioned REST API

components/
  ui/                     shadcn/ui primitives
  matches/                Match components
  standings/              Standings tables
  bracket/                Bracket visualization
  stats/                  Statistics views
  ads/                    AdSense slots (future)

config/env.ts             Zod-validated environment
lib/                      Prisma, utils, constants
services/
  providers/              External API adapters
  sync/                   Data sync orchestration
prisma/                   Database schema & seed
types/                    Type augmentations
docs/                     Architecture & project documentation
```

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for the full architecture reference.

## Database schema (initialized)

| Model               | Purpose                                       |
| ------------------- | --------------------------------------------- |
| `User`              | Application users with role (USER/ADMIN)      |
| `Account`           | OAuth provider accounts (NextAuth)            |
| `Session`           | Database sessions (NextAuth)                  |
| `VerificationToken` | Email verification tokens                     |
| `Tournament`        | Tournament configuration (WC2026 placeholder) |
| `Simulation`        | User-owned simulation instances               |
| `ExternalSyncRun`   | External API sync audit log                   |

Future models (not yet in schema): `Team`, `Match`, `MatchEvent`, `StandingsSnapshot`, `BracketNode`, `SimulationMatchOverride`, etc.

## Authentication

- **Providers:** Google OAuth, Email/Password (Credentials)
- **Session:** JWT strategy with Prisma adapter for account linking
- **Protected routes:** `/admin/*` via middleware
- **Roles:** `USER`, `ADMIN`

## API (initialized)

| Method | Path             | Auth | Status   |
| ------ | ---------------- | ---- | -------- |
| GET    | `/api/v1/health` | No   | Ready    |
| GET    | `/api/v1/me`     | Yes  | Ready    |
| \*     | `/api/auth/*`    | —    | NextAuth |

Future endpoints: tournaments, matches, standings, simulations, admin sync.

## External API integration (prepared)

Provider adapter pattern in `services/providers/`:

- `mock` — default, no external calls
- `api-football` — stub, register in future phase
- `sportmonks` — stub, register in future phase

Sync orchestration in `services/sync/`.

## Environment variables

See `.env.example` and `config/env.ts`.

## Development phases

See [docs/ROADMAP.md](./docs/ROADMAP.md) for the detailed roadmap.

| Phase | Scope                                    | Status       |
| ----- | ---------------------------------------- | ------------ |
| 0     | Project initialization                   | **Complete** |
| 1     | Simulation engine (pure TS)              | Planned      |
| 2     | Tournament domain models & canonical API | Planned      |
| 3     | External API sync                        | Planned      |
| 4     | Simulation UI & overrides                | Planned      |
| 5     | Live data & realtime                     | Planned      |
| 6     | Admin dashboard                          | Planned      |
| 7     | SEO, performance, launch                 | Planned      |

## Non-functional requirements

- **Security:** Canonical data immutable for users; RBAC for admin
- **Performance:** ISR/SSR for public pages; Redis cache (future)
- **SEO:** Metadata, sitemap, JSON-LD on public routes
- **Testing:** Vitest unit tests, Playwright E2E (future)
- **Observability:** Sentry, structured logging (future)

## Tech stack

| Layer     | Technology                       |
| --------- | -------------------------------- |
| Frontend  | Next.js 15, React 19, TypeScript |
| UI        | Tailwind CSS v4, shadcn/ui       |
| Backend   | Next.js API Routes               |
| Database  | PostgreSQL 16, Prisma 6          |
| Auth      | NextAuth.js v5                   |
| Container | Docker, docker-compose           |
| CI        | GitHub Actions                   |

## Out of scope (Phase 0)

- Match editing UI
- Live data sync
- Simulation engine logic
- Bracket visualization
- User registration UI
- Admin dashboard features
- AdSense integration
