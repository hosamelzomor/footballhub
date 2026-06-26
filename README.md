# FootballHub

**Live Football Tournaments, Statistics & Simulation Platform**

Production-ready scaffold for a multi-tournament football platform. The first tournament targeted for full implementation is **FIFA World Cup 2026**.

## Status

**Phase 0 — Initialization complete.** Application features are not implemented yet.

## Stack

- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4, shadcn/ui
- **Database:** PostgreSQL, Prisma ORM
- **Auth:** NextAuth.js v5 (Google OAuth + Email credentials)
- **Infrastructure:** Docker, GitHub Actions

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env — set AUTH_SECRET (min 32 chars)

# 3. Start PostgreSQL
npm run docker:dev

# 4. Push schema & seed
npm run db:push
npm run db:seed

# 5. Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Documentation

| Document | Description |
| -------- | ----------- |
| [INSTALL.md](./INSTALL.md) | Detailed setup guide |
| [PROJECT_SPEC.md](./PROJECT_SPEC.md) | Project specification |
| [DESIGN_PRINCIPLES.md](./DESIGN_PRINCIPLES.md) | Core design principles |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Coding standards |
| [CHANGELOG.md](./CHANGELOG.md) | Version history |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | System architecture |
| [docs/DATABASE.md](./docs/DATABASE.md) | Data architecture |
| [docs/API.md](./docs/API.md) | API design |
| [docs/SIMULATION_ENGINE.md](./docs/SIMULATION_ENGINE.md) | Simulation engine |
| [docs/ADMIN_PANEL.md](./docs/ADMIN_PANEL.md) | Admin panel |
| [docs/UI_GUIDELINES.md](./docs/UI_GUIDELINES.md) | UI guidelines |
| [docs/ROADMAP.md](./docs/ROADMAP.md) | Development roadmap |

## Scripts

| Script               | Description                          |
| -------------------- | ------------------------------------ |
| `npm run dev`        | Start development server (Turbopack) |
| `npm run build`      | Production build                     |
| `npm run start`      | Start production server              |
| `npm run lint`       | ESLint                               |
| `npm run format`     | Prettier write                       |
| `npm run typecheck`  | TypeScript check                     |
| `npm run db:push`    | Push Prisma schema to DB             |
| `npm run db:migrate` | Run migrations (dev)                 |
| `npm run db:seed`    | Seed initial data                    |
| `npm run validate`   | Typecheck + lint + format check      |

## Project structure

```
app/                  # Next.js App Router routes
  (auth)/             # Login / register
  (public)/           # Public pages
  (simulation)/       # User simulation workspace (future)
  admin/              # Admin dashboard (future)
  api/                # API routes (auth, v1)
components/           # React components + shadcn/ui
config/               # Environment validation
docs/                 # Architecture & project documentation
lib/                  # Shared utilities, Prisma client
prisma/               # Schema, migrations, seed
services/             # External API providers & sync (stub)
types/                # TypeScript declarations
docker/               # Dockerfile
.github/workflows/    # CI pipeline
```

## API (prepared)

| Endpoint               | Auth | Description          |
| ---------------------- | ---- | -------------------- |
| `GET /api/v1/health`   | No   | Health check         |
| `GET /api/v1/me`       | Yes  | Current user session |
| `GET/POST /api/auth/*` | —    | NextAuth handlers    |

## License

Private — all rights reserved.
