# FootballHub — Roadmap

> Development phases for FootballHub. Timelines are indicative and subject to change.

## Vision

FootballHub will become the platform for live football tournaments, statistics, and personal simulations — starting with **FIFA World Cup 2026** and expanding to major leagues and competitions worldwide.

---

## Phase 0 — Project initialization

**Status: Complete**

- [x] Next.js 15, TypeScript, Tailwind CSS, shadcn/ui
- [x] Prisma + PostgreSQL schema (auth + placeholders)
- [x] NextAuth v5 configuration
- [x] Docker + GitHub Actions CI
- [x] External API provider stubs
- [x] FootballHub documentation system

---

## Phase 1 — Simulation engine

**Status: Not started**

- [ ] Pure TypeScript simulation engine module
- [ ] FIFA World Cup 2026 ruleset (48 teams, 12 groups, R32)
- [ ] Group stage calculation and tiebreakers
- [ ] Third-place qualification logic
- [ ] Knockout generation and propagation
- [ ] Standings, top scorers, statistics projections
- [ ] Unit tests with golden fixtures

**TODO:** Confirm engine package location and API surface.

---

## Phase 2 — Tournament domain & canonical API

**Status: Not started**

- [ ] Extend database schema (teams, matches, events, etc.)
- [ ] Public read API endpoints
- [ ] Tournament configuration for WC 2026
- [ ] SEO public pages (matches, standings, stats, bracket)

**TODO:** Define schema migration plan.

---

## Phase 3 — External API sync

**Status: Not started**

- [ ] Select production data provider
- [ ] Implement sync service
- [ ] Scheduled sync jobs
- [ ] Sync monitoring and error handling

**TODO:** Define sync frequency for live vs finished matches.

---

## Phase 4 — User simulations

**Status: Not started**

- [ ] Simulation CRUD API
- [ ] Match override endpoints (future/live only)
- [ ] Simulation UI workspace
- [ ] Real vs simulation mode toggle
- [ ] Projection cache and invalidation

**TODO:** Define simulation sharing (public links) — in or out of scope?

---

## Phase 5 — Live data & realtime

**Status: Not started**

- [ ] Live match indicators
- [ ] Realtime standings and stats updates
- [ ] WebSocket or SSE integration

**TODO:** Select realtime transport.

---

## Phase 6 — Admin panel

**Status: Not started**

- [ ] Admin dashboard UI
- [ ] Sync management
- [ ] User management
- [ ] Feature flags
- [ ] Audit logging

See [ADMIN_PANEL.md](./ADMIN_PANEL.md).

---

## Phase 7 — Launch preparation

**Status: Not started**

- [ ] E2E tests (Playwright)
- [ ] Performance optimization (Lighthouse, Core Web Vitals)
- [ ] Security review
- [ ] Production deployment
- [ ] Monitoring and alerting

**TODO:** Define launch checklist.

---

## Future — Multi-tournament expansion

**Status: Planned**

| Tournament | Priority |
|------------|----------|
| UEFA Champions League | TBD |
| Premier League | TBD |
| La Liga | TBD |
| Serie A | TBD |
| Bundesliga | TBD |
| Egyptian Premier League | TBD |

**TODO:** Prioritize tournament rollout order after WC 2026.

---

## Future — Monetization & growth

**Status: Planned**

- [ ] Google AdSense integration
- [ ] Consent management (GDPR)
- [ ] PWA / push notifications for live matches
- [ ] Simulation export (PDF / image)

**TODO:** Define AdSense placement policy.

---

## Related documents

- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [PROJECT_SPEC.md](../PROJECT_SPEC.md)
- [DESIGN_PRINCIPLES.md](../DESIGN_PRINCIPLES.md)
