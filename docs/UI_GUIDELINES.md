# FootballHub — UI Guidelines

> Design and implementation standards for FootballHub user interfaces.

## Overview

FootballHub serves football fans on desktop and mobile. Public pages must be SEO-friendly; simulation workspaces are authenticated and functional. All UI work follows [DESIGN_PRINCIPLES.md](../DESIGN_PRINCIPLES.md).

---

## Brand

| Element | Value |
|---------|-------|
| Product name | **FootballHub** |
| Tagline | Live Football Tournaments, Statistics & Simulation Platform |
| First tournament | FIFA World Cup 2026 |

**TODO:** Define logo, color palette, and typography beyond current shadcn/ui defaults.

**TODO:** Define tournament-specific theming (e.g. WC 2026 branding accents).

---

## Design system

### Current stack

- **Tailwind CSS v4** — utility-first styling
- **shadcn/ui** — accessible component primitives (`components/ui/`)
- **Lucide React** — icons

### Component organization

```
components/
  ui/           shadcn/ui primitives (do not modify casually)
  matches/      Match-related components (TODO)
  standings/    Standings tables (TODO)
  bracket/      Bracket visualization (TODO)
  stats/        Statistics views (TODO)
  ads/            Ad slots — future (TODO)
```

**TODO:** Document when to extend shadcn/ui vs create domain components.

---

## Layout principles

### Mobile first

- Design for small screens first, enhance for desktop
- Touch-friendly tap targets (minimum 44×44px)
- Horizontal scroll or accordion for wide tables on mobile

### Responsive breakpoints

Follow Tailwind defaults unless a project-specific scale is defined.

**TODO:** Define breakpoint usage guidelines for bracket and standings layouts.

---

## Page types

### Public pages (SEO-indexed)

- Tournament overview
- Matches, standings, statistics, bracket
- Server-rendered or ISR where appropriate

**TODO:** Define metadata template per page type.

**TODO:** Define JSON-LD schema usage (`SportsEvent`, etc.).

### Simulation pages (noindex)

- User simulation workspace
- Editable match cards for future/live matches only
- Clear visual distinction from canonical (real) data

**TODO:** Define "Real vs Simulation" mode toggle UX.

### Admin pages

- Protected, desktop-optimized
- See [ADMIN_PANEL.md](./ADMIN_PANEL.md)

---

## Accessibility

- Use semantic HTML elements
- Provide accessible labels for all interactive controls
- Ensure sufficient color contrast (WCAG 2.1 AA target)
- Support keyboard navigation
- Use shadcn/ui primitives for consistent focus management

**TODO:** Define accessibility audit process before launch.

**TODO:** Define live region patterns for score updates.

---

## States & feedback

Every async UI must handle:

| State | Requirement |
|-------|-------------|
| Loading | Skeleton or spinner |
| Empty | Helpful message, next action |
| Error | Clear message, retry option |
| Success | Confirmation where appropriate |

**TODO:** Define toast/notification system.

---

## Match display (planned)

| Match status | Visual treatment |
|--------------|------------------|
| Scheduled | Default, editable in simulation |
| Live | Live indicator, editable in simulation |
| Finished | Locked, read-only in simulation |

**TODO:** Define score input component design.

**TODO:** Define live match polling vs push update UX.

---

## Performance

- Prefer server components for static content
- Lazy-load heavy visualizations (bracket, charts)
- Optimize images (Next.js `Image` component)
- Avoid layout shift during live updates

**TODO:** Define Core Web Vitals targets.

---

## Future: AdSense

Ad slots will live in `components/ads/`.

**TODO:** Define ad placement regions (header, in-content, sidebar).

**TODO:** Define consent management integration (GDPR).

---

## Related documents

- [DESIGN_PRINCIPLES.md](../DESIGN_PRINCIPLES.md)
- [ADMIN_PANEL.md](./ADMIN_PANEL.md)
- [ARCHITECTURE.md](./ARCHITECTURE.md)
