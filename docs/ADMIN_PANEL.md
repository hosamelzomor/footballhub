# FootballHub — Admin Panel

> Architecture and requirements for the FootballHub administration dashboard.

## Overview

The admin panel provides platform operators with tools to manage tournaments, monitor data sync, manage users, and control feature flags. It is accessible at `/admin` and protected by authentication and role checks.

The admin panel is not yet implemented beyond a placeholder page. This document defines the intended scope.

---

## Access control

| Requirement | Status |
|-------------|--------|
| Authentication required | Implemented (middleware redirect) |
| `ADMIN` role required | TODO |
| Audit logging for admin actions | TODO |

**TODO:** Define admin user provisioning process (seed, manual promotion, invite).

**TODO:** Define optional IP allowlist for production admin access.

---

## Planned sections

### Dashboard (home)

- Platform health summary
- Active tournaments overview
- Recent sync status
- Error alerts

**TODO:** Define dashboard metrics and refresh interval.

---

### Data sync

Manage external football data synchronization.

| Feature | Status |
|---------|--------|
| Manual sync trigger | TODO |
| Sync run history | TODO (model exists: `ExternalSyncRun`) |
| Sync error details | TODO |
| Provider selection | TODO |

**TODO:** Define sync permissions (which admin roles can trigger sync).

**TODO:** Define sync frequency and scheduling UI.

---

### Tournament management

| Feature | Status |
|---------|--------|
| List tournaments | TODO |
| Activate/deactivate tournament | TODO |
| View tournament configuration | TODO |
| Edit format/ruleset | TODO |

**TODO:** Define whether tournament config is editable in admin or config-file only.

---

### User management

| Feature | Status |
|---------|--------|
| List users | TODO |
| Search/filter users | TODO |
| Promote to admin | TODO |
| Disable account | TODO |

**TODO:** Define GDPR/data export requirements.

---

### Feature flags

| Feature | Status |
|---------|--------|
| Toggle maintenance mode | TODO |
| Pause external sync | TODO |
| Enable/disable tournaments | TODO |

**TODO:** Define feature flag storage (DB vs environment).

---

### Audit log

| Feature | Status |
|---------|--------|
| View admin action history | TODO |
| Filter by action type, user, date | TODO |

**TODO:** Define audit log schema and retention policy.

---

## UI requirements

- Consistent with [UI_GUIDELINES.md](./UI_GUIDELINES.md)
- Desktop-first layout with responsive fallback
- Clear confirmation for destructive actions
- Loading and error states for all async operations

**TODO:** Define admin navigation structure and sidebar layout.

**TODO:** Define design system components specific to admin (data tables, filters).

---

## Security considerations

- All admin API routes must verify `ADMIN` role server-side
- Sensitive operations require re-authentication (TODO: decide)
- Rate limiting on admin endpoints (TODO)
- No exposure of external API keys in client UI

---

## Related documents

- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [API.md](./API.md)
- [UI_GUIDELINES.md](./UI_GUIDELINES.md)
- [ROADMAP.md](./ROADMAP.md)
