# FootballHub — Simulation Engine

> Architecture for tournament simulation, qualification, and knockout generation.

## Overview

The simulation engine computes projected standings, brackets, statistics, and qualification outcomes based on match results. It operates on a **merged view** of canonical data and user overrides.

The engine is not yet implemented. This document defines the intended architecture and open decisions.

---

## Core concepts

### Canonical snapshot

Real tournament data as synced from external sources. Immutable for end users.

### Simulation override

A user-defined change to a match result. Allowed only for **scheduled** or **live** matches.

### Ruleset

Tournament-specific configuration defining:

- Group structure
- Qualification rules
- Tiebreaker order
- Knockout bracket template
- Extra time / penalty rules

**TODO:** Define ruleset schema and storage location.

### Projection

Computed output: standings, top scorers, statistics, bracket state.

---

## Processing pipeline (intended)

```
Input: CanonicalSnapshot + UserOverrides + Ruleset
              │
              ▼
       ┌──────────────┐
       │ Merge Layer  │  Apply overrides to match results
       └──────┬───────┘
              ▼
       ┌──────────────┐
       │ Group Stage  │  Points, tiebreakers
       └──────┬───────┘
              ▼
       ┌──────────────┐
       │ Qualification│  Best 3rd place, etc.
       └──────┬───────┘
              ▼
       ┌──────────────┐
       │ Knockout Gen │  Build knockout pairings
       └──────┬───────┘
              ▼
       ┌──────────────┐
       │ Knockout     │  Propagate winners
       │ Resolution   │
       └──────┬───────┘
              ▼
       ┌──────────────┐
       │ Projections  │  Standings, scorers, stats, bracket
       └──────────────┘
```

**TODO:** Decide package location (standalone module vs in-repo package).

**TODO:** Define incremental recalculation strategy vs full rebuild.

---

## Match edit rules (intended)

| Match status | Editable in simulation? |
|--------------|-------------------------|
| `scheduled` | Yes |
| `live` | Yes |
| `finished` | No — canonical result only |

**TODO:** Define behavior for abandoned or postponed matches.

---

## FIFA World Cup 2026 (first target)

The first ruleset to implement:

- 48 teams
- 12 groups
- Top 2 per group + best 3rd-place teams advance
- Round of 32 knockout stage

**TODO:** Confirm exact FIFA tiebreaker order for WC 2026.

**TODO:** Confirm third-place ranking rules across groups.

**TODO:** Confirm bracket template and pairing logic.

---

## Multi-tournament support

The engine must not be hardcoded to World Cup format. Each tournament supplies its own ruleset.

| Tournament type | Ruleset differences (examples) |
|-----------------|-------------------------------|
| World Cup | Groups + knockout, national teams |
| Champions League | Group + knockout, club teams |
| Domestic league | Round-robin, no knockout |
| Egyptian Premier League | League format (TODO: confirm rules) |

**TODO:** Define ruleset plugin or configuration format.

---

## Testing strategy (planned)

**TODO:** Define unit test coverage targets.

**TODO:** Create golden fixtures for WC 2026 scenarios.

**TODO:** Define property tests for tiebreaker ordering.

Planned test categories:

- Group stage point calculation
- Tiebreaker resolution
- Third-place qualification combinations
- Knockout propagation
- Override merge edge cases

---

## Performance considerations

**TODO:** Define acceptable recalculation latency for single-match override.

**TODO:** Define caching strategy for projections (hash-based invalidation).

**TODO:** Define background job vs synchronous recalculation threshold.

---

## Related documents

- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [DATABASE.md](./DATABASE.md)
- [API.md](./API.md)
