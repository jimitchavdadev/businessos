# Development and Setup — BusinessOS: Small Business Operations (B01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Environment Variables (`.env.example`)
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_DB`
- `DATABASE_URL`
- `REDIS_HOST`
- `REDIS_PORT`
- `API_PORT`
- `WEB_PORT`
- `NEXT_PUBLIC_API_URL`

## 2. Setup Instructions (from `README.md`)
# BusinessOS — Small Business Operations

BusinessOS (`B01`) connects sales and purchase orders, inventory stock levels, customer/vendor records, operating expenses, staff access roles, and net cash summaries in one operational platform.

## Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Playwright
- **Backend**: NestJS, TypeScript, Prisma ORM, BullMQ, OpenAPI/Swagger (`/api/docs`), Jest
- **Database & Queue**: PostgreSQL 16, Redis 7

## Quick Start

1. Start PostgreSQL and Redis:
   ```bash
   cp .env.example .env
   docker compose -f docker-compose.yml -f docker-compose.host.yml up -d
   ```
2. Setup and run the NestJS backend (`http://127.0.0.1:14401`):
   ```bash
   set -a && source .env && set +a
   cd backend && npm install && npx prisma generate && npx prisma db push && npm run prisma:seed && npm run build && npm start
   ```
3. Setup and run the Next.js frontend (`http://127.0.0.1:13401`):
   ```bash
   cd frontend && npm install && npm run build && npm start
   ```

