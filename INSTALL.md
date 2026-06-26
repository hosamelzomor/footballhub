# Installation Guide

**FootballHub** — setup instructions for local development and Docker deployment.

## Prerequisites

- **Node.js** 20 or later
- **npm** 10+
- **Docker** & Docker Compose (for PostgreSQL)
- **Git**

Optional:

- Google Cloud Console project (for Google OAuth)
- External football API key (future — API-Football, SportMonks)

---

## 1. Clone and install

```bash
git clone <repository-url>
cd worldcup2026-simulator
npm install
```

---

## 2. Environment variables

Copy the example file and edit values:

```bash
cp .env.example .env
```

### Required variables

| Variable       | Description                          |
| -------------- | ------------------------------------ |
| `DATABASE_URL` | PostgreSQL connection string         |
| `AUTH_SECRET`  | Random string, minimum 32 characters |

Generate `AUTH_SECRET`:

```bash
openssl rand -base64 32
```

### Optional variables

| Variable                | Description                                    |
| ----------------------- | ---------------------------------------------- |
| `GOOGLE_CLIENT_ID`      | Google OAuth client ID                         |
| `GOOGLE_CLIENT_SECRET`  | Google OAuth client secret                     |
| `EXTERNAL_API_PROVIDER` | `mock` (default), `api-football`, `sportmonks` |
| `EXTERNAL_API_KEY`      | External API key (future)                      |
| `EXTERNAL_API_BASE_URL` | External API base URL (future)                 |

---

## 3. PostgreSQL (Docker — recommended)

Start only the database for local development:

```bash
docker compose -f docker-compose.dev.yml up -d
```

Verify PostgreSQL is healthy:

```bash
docker compose -f docker-compose.dev.yml ps
```

Default connection (matches `.env.example`):

```
postgresql://postgres:postgres@localhost:5432/worldcup2026?schema=public
```

---

## 4. Database setup

Push the Prisma schema to the database:

```bash
npm run db:push
```

Seed initial tournament data:

```bash
npm run db:seed
```

For migration-based workflows (production):

```bash
npm run db:migrate
npm run db:migrate:deploy   # production
```

Open Prisma Studio:

```bash
npm run db:studio
```

---

## 5. Run the application

Development:

```bash
npm run dev
```

Production build:

```bash
npm run build
npm run start
```

Validate code quality:

```bash
npm run validate
```

---

## 6. Google OAuth setup (optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create OAuth 2.0 credentials (Web application)
3. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
4. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`

Without Google credentials, email credentials auth is still configured (user registration UI not implemented yet).

---

## 7. Full Docker stack

Run PostgreSQL + application container:

```bash
# Set AUTH_SECRET in .env or shell before running
docker compose up -d --build
```

Application: [http://localhost:3000](http://localhost:3000)

---

## 8. Troubleshooting

### `Invalid environment variables`

Ensure `.env` exists with `DATABASE_URL` and `AUTH_SECRET` (min 32 chars).

For CI/build-only contexts, set `SKIP_ENV_VALIDATION=true`.

### Database connection refused

```bash
docker compose -f docker-compose.dev.yml up -d
docker compose -f docker-compose.dev.yml logs postgres
```

### Prisma client not generated

```bash
npm run db:generate
```

### Port 5432 already in use

Change the host port in `docker-compose.dev.yml`:

```yaml
ports:
  - "5433:5432"
```

Update `DATABASE_URL` accordingly.

---

## 9. CI / GitHub Actions

The workflow in `.github/workflows/ci.yml` runs on push/PR to `main` and `develop`:

- Prisma validate & generate
- TypeScript typecheck
- ESLint
- Prettier format check
- Next.js production build

Required CI env vars are set in the workflow file.
