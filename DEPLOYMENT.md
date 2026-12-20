# BusinessOS — Deployment Guide

## Environment Variables
Configure `.env` based on `.env.example`:
- `DATABASE_URL` — PostgreSQL connection string
- `REDIS_HOST`, `REDIS_PORT`, `REDIS_DB` — Redis instance for BullMQ
- `JWT_SECRET`, `JWT_EXPIRES_IN` — Signing key (minimum 32 random chars in production)
- `CORS_ORIGIN` — Allowed frontend origin(s)
- `NEXT_PUBLIC_API_URL` — Public API URL consumed by `apps/web`
- `OTEL_ENABLED` — Set `true` to enable OpenTelemetry span export

## Production Build & Run

```bash
cd apps/api && npm run build && npx prisma migrate deploy && npm run start
cd apps/web && npm run build && npm run start
```

## Health & Recovery
- Probe `GET /api/health` for load balancer readiness (verifies live PostgreSQL query execution).
- BullMQ operational report jobs retry up to 3 times with exponential backoff on transient failures.
