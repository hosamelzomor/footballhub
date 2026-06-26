# Changelog

All notable changes to FootballHub are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [0.1.0] — 2026-06-26

### Description

Initial FootballHub architecture.

### Added

- Project scaffold (Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, Prisma, PostgreSQL, NextAuth)
- Docker support for local PostgreSQL and production build
- GitHub Actions CI workflow
- External API provider stub layer (`services/providers/`)
- FootballHub documentation system:
  - `docs/ARCHITECTURE.md`
  - `docs/DATABASE.md`
  - `docs/API.md`
  - `docs/SIMULATION_ENGINE.md`
  - `docs/ADMIN_PANEL.md`
  - `docs/UI_GUIDELINES.md`
  - `docs/ROADMAP.md`
  - `DESIGN_PRINCIPLES.md`
  - `CONTRIBUTING.md`
  - `CHANGELOG.md`
- FootballHub branding (product name, tagline, metadata)

### Notes

- No application features implemented
- First tournament target: FIFA World Cup 2026
- npm package name remains `worldcup2026-simulator` (unchanged)

---

## [Unreleased]

### Planned

- Simulation engine (Phase 1)
- Tournament domain models and public API (Phase 2)
- External API sync (Phase 3)
- User simulation workspace (Phase 4)

See [docs/ROADMAP.md](./docs/ROADMAP.md) for the full development plan.
