# Contributing to FootballHub

> Guidelines for developers and AI agents working on this codebase.

## Before you start

1. Read [DESIGN_PRINCIPLES.md](./DESIGN_PRINCIPLES.md)
2. Review relevant docs in [`docs/`](./docs/)
3. Check [ROADMAP.md](./docs/ROADMAP.md) for current phase scope
4. Do not implement features outside the assigned task unless explicitly approved

---

## Project constraints

| Rule | Detail |
|------|--------|
| Framework | Next.js 15 — do not replace |
| Language | TypeScript — strict mode |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Database | PostgreSQL + Prisma — schema changes require approval |
| Auth | NextAuth v5 — do not replace |
| Package versions | Do not upgrade or downgrade unless explicitly requested |

---

## Scope discipline

- **Do not recreate the project** from scratch
- **Do not rename folders** or the npm package name (`worldcup2026-simulator`)
- **Do not remove existing files** without explicit approval
- **Do not invent implementation details** — mark undecided items as `TODO` in docs
- **Minimize diff scope** — change only what the task requires

---

## Code standards

### TypeScript

- Enable and respect strict type checking
- Prefer explicit types at module boundaries (API handlers, services)
- Use Zod for runtime validation of external input
- Extend types in `types/` rather than scattering declarations

### React / Next.js

- Use Server Components by default; add `"use client"` only when needed
- Colocate route-specific logic in `app/`; shared logic in `lib/` or `services/`
- Use `next/image` for images and `next/link` for internal navigation
- Follow App Router conventions — do not introduce Pages Router patterns

### Styling

- Use Tailwind utility classes; avoid custom CSS unless necessary
- Use `cn()` from `@/lib/utils` for conditional class merging
- Extend shadcn/ui components in `components/ui/` — do not edit vendor copies casually
- Follow [UI_GUIDELINES.md](./docs/UI_GUIDELINES.md)

### Database

- Schema changes go in `prisma/schema.prisma` with a migration
- Do not modify canonical data from user-facing code paths
- Use Prisma client via `@/lib/prisma` singleton

### API

- Version public endpoints under `/api/v1/`
- Document new endpoints in [docs/API.md](./docs/API.md)
- Return consistent error shapes (once defined)

---

## File organization

| Path | Purpose |
|------|---------|
| `app/` | Routes, layouts, API route handlers |
| `components/ui/` | shadcn/ui primitives |
| `components/{domain}/` | Domain-specific UI |
| `config/` | Environment and app configuration |
| `docs/` | Architecture and project documentation |
| `lib/` | Shared utilities, Prisma client |
| `services/` | External integrations, sync, providers |
| `prisma/` | Schema, migrations, seed |
| `types/` | TypeScript type augmentations |

---

## Documentation

When making architectural decisions:

1. Update the relevant file in `docs/`
2. Replace `TODO` items with concrete decisions when finalized
3. Add entries to [CHANGELOG.md](./CHANGELOG.md) for user-visible changes
4. Keep [README.md](./README.md) accurate for setup instructions

---

## Git & commits

- Write clear, imperative commit messages focused on **why**
- Do not commit `.env`, credentials, or secrets
- Do not commit unless explicitly requested by the task owner
- Do not force-push to `main`

**TODO:** Define branch naming convention (`feature/`, `fix/`, etc.).

---

## Testing

**TODO:** Define minimum test requirements per change type.

Current expectations:

- Run `npm run validate` before submitting work
- Run `npm run build` to verify production build
- Add unit tests for simulation engine logic when implemented

---

## AI agent instructions

If you are an AI agent:

1. Read the task completely before editing
2. Inspect existing code and conventions in surrounding files
3. Do not upgrade packages or change framework choices
4. Do not implement features beyond the assigned scope
5. Mark undecided design choices as `TODO` rather than guessing
6. Provide a summary of created and modified files at the end of each task

---

## Getting help

- Setup issues: [INSTALL.md](./INSTALL.md)
- Architecture questions: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- API design: [docs/API.md](./docs/API.md)
- UI questions: [docs/UI_GUIDELINES.md](./docs/UI_GUIDELINES.md)
