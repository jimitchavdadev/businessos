# BusinessOS (`B01`) — Small Business Operations Platform

BusinessOS is a full-stack operations control center for small and mid-sized businesses, unifying sales order fulfillment, purchase order receiving, atomic inventory ledgers, expense approvals, customer/vendor management, role-based staff access, and asynchronous financial reporting.

---

## Table of Contents

1. [Problem & Value Proposition](#problem--value-proposition)
2. [Key Capabilities](#key-capabilities)
3. [Application Screenshots](#application-screenshots)
4. [Technology Stack](#technology-stack)
5. [System Architecture](#system-architecture)
6. [Major Workflows](#major-workflows)
7. [Database & Data Model](#database--data-model)
8. [API Overview](#api-overview)
9. [Authentication & Security](#authentication--security)
10. [Directory Structure](#directory-structure)
11. [Local Setup & Running](#local-setup--running)
12. [Automated Tests & Verification](#automated-tests--verification)
13. [Limitations & Roadmap](#limitations--roadmap)
14. [Documentation Index](#documentation-index)

---

## Problem & Value Proposition

Small distribution and service businesses frequently track orders, warehouse stock, vendor purchases, and expenses across disconnected spreadsheets, causing inventory drift, unapproved spending, and delayed cash-flow visibility. BusinessOS consolidates these workflows into a single transactional platform with an immutable `StockMovement` and `AuditLog` trail.

## Key Capabilities

- **JWT Authentication & RBAC**: 4-role access control (`OWNER`, `MANAGER`, `ACCOUNTANT`, `STAFF`) enforced via `JwtAuthGuard` and `RolesGuard`.
- **Sales & Purchase Order Lifecycle**: Create orders, fulfill sales orders with atomic stock-check decrements, cancel confirmed orders, and receive purchase orders into inventory.
- **Inventory & Stock Ledger**: SKU catalog with reorder thresholds, low-stock alerts, manual stock adjustments, and append-only `StockMovement` records.
- **Expenses & Partner Directory**: Expense submission, role-gated `APPROVED`/`REJECTED` workflow, customer/vendor management, and staff directory.
- **Cash Summary & Async Reporting**: Real-time revenue, purchase commitment, approved expense, net cash flow, and inventory valuation rollups, plus BullMQ asynchronous report jobs and CSV export.

## Application Screenshots

| Screenshot | Screen / Workflow | Verified By |
|---|---|---|
| `login.png` | Authentication & Demo Role Quick-Fill | `businessos.spec.ts` (invalid + valid login) |
| `dashboard.png` | Cash Summary, Low-Stock Alerts, Audit Trail & BullMQ Job | `businessos.spec.ts` (WCAG + BullMQ job) |
| `orders.png` | Sales & Purchase Orders Creation, Fulfillment & Cancellation | `businessos.spec.ts` + `businessos.e2e-spec.ts` |
| `inventory.png` | Inventory Stock Control & SKU Creation | `businessos.spec.ts` + `businessos.e2e-spec.ts` |
| `ledger-directory.png` | Expense Approvals, Parties & Staff Directory | `businessos.spec.ts` (create + reload persistence) |
| `mobile-dashboard.png` | Mobile Responsive Layout (`390x844`, zero overflow) | `businessos.spec.ts` |

![BusinessOS Login](docs/assets/screenshots/login.png)
![BusinessOS Dashboard](docs/assets/screenshots/dashboard.png)
![BusinessOS Orders](docs/assets/screenshots/orders.png)
![BusinessOS Inventory](docs/assets/screenshots/inventory.png)
![BusinessOS Ledger and Directory](docs/assets/screenshots/ledger-directory.png)
![BusinessOS Mobile Dashboard](docs/assets/screenshots/mobile-dashboard.png)

## Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS 4, Lucide Icons
- **Backend**: NestJS 11, TypeScript, Prisma 6 ORM, BullMQ, Passport JWT, `bcryptjs`, `class-validator`, Helmet, `@nestjs/throttler`, Swagger/OpenAPI
- **Data & Queue**: PostgreSQL 16, Redis 7
- **Testing**: Jest, Supertest, Playwright, `@axe-core/playwright`

## System Architecture

```mermaid
flowchart LR
    Browser["Next.js 15 Web App (13401)"] -->|REST / JSON + Bearer JWT| API["NestJS 11 API (14401)"]
    API -->|Prisma 6 Transactions| PG[("PostgreSQL 16 (15801)")]
    API -->|Enqueue / Poll| Redis[("Redis 7 (16701)")]
    Redis -->|BullMQ Worker| Worker["ReportsProcessor"]
```

- **API Entry (`apps/api/src/main.ts`)**: Global `/api` prefix, `ValidationPipe({ whitelist: true, transform: true })`, `AllExceptionsFilter`, `helmet()`, CORS allowlist, and Swagger UI at `/api/docs`.
- **Feature Modules**: `auth`, `users`, `parties`, `inventory`, `sales-orders`, `purchase-orders`, `expenses`, `reports`, `common`.

## Major Workflows

1. **Purchase Order Receipt**: `POST /api/purchase-orders/:id/receive` runs a Prisma `$transaction` to increment `Item.stockQty`, write `StockMovement(PURCHASE_RECEIPT)`, and mark the PO `RECEIVED`.
2. **Sales Order Fulfillment**: `POST /api/sales-orders/:id/fulfill` performs an atomic conditional `updateMany({ where: { id, stockQty: { gte: quantity } } })` per line item, writes `StockMovement(SALES_ISSUE)`, and marks the order `FULFILLED`.
3. **Async Operational Report**: `POST /api/reports/jobs` enqueues a BullMQ job processed by `ReportsProcessor` with exponential backoff retries; UI polls `GET /api/reports/jobs/:id`.

## Database & Data Model

Defined in [schema.prisma](apps/api/prisma/schema.prisma) with initial migration `20261220065541_init`:
- `User`, `Party`, `Item`, `StockMovement`, `SalesOrder`, `SalesOrderLine`, `PurchaseOrder`, `PurchaseOrderLine`, `Expense`, `AuditLog`.

## API Overview

Interactive OpenAPI documentation is served at `http://127.0.0.1:14401/api/docs`. Key endpoints:
- `GET /api/health` (public)
- `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me`
- `GET/POST/PATCH /api/users`, `/api/parties`, `/api/expenses`
- `GET/POST /api/inventory/items`, `POST /api/inventory/items/:id/adjust`, `GET /api/inventory/movements`
- `GET/POST /api/sales-orders`, `POST /api/sales-orders/:id/fulfill`, `POST /api/sales-orders/:id/cancel`
- `GET/POST /api/purchase-orders`, `POST /api/purchase-orders/:id/receive`
- `GET /api/reports/cash-summary`, `POST /api/reports/jobs`, `GET /api/reports/jobs/:id`, `GET /api/reports/export.csv`

## Authentication & Security

- Passwords hashed with `bcryptjs` (cost factor 10); JWT tokens signed via `JWT_SECRET` (production boot rejects missing `JWT_SECRET`).
- Global rate limiting via `ThrottlerGuard` (180 req/min), HTTP security headers via `helmet()`, and explicit `CORS_ORIGIN` allowlist.

## Directory Structure

```text
businessos/
├── apps/
│   ├── api/                 # NestJS 11 REST API + BullMQ worker + Prisma 6
│   └── web/                 # Next.js 15 App Router frontend + Playwright E2E
├── docs/                    # Architecture, audit, defect, security & quality reports
├── docker-compose.yml       # PostgreSQL 16 & Redis 7 services
├── docker-compose.host.yml  # Host-network port bindings (15801 / 16701)
└── .env.example             # Environment configuration template
```

## Local Setup & Running

```bash
cp .env.example .env
docker compose -f docker-compose.yml -f docker-compose.host.yml up -d --wait

set -a && source .env && set +a
cd apps/api
pnpm install
npx prisma generate && npx prisma migrate deploy && pnpm run prisma:seed
pnpm run build && pnpm start    # http://127.0.0.1:14401

# In a second terminal:
cd apps/web
pnpm install && pnpm run build && pnpm start   # http://127.0.0.1:13401
```

Demo accounts (password `Admin123!`): `owner@businessos.local`, `manager@businessos.local`, `accountant@businessos.local`.

## Automated Tests & Verification

```bash
cd apps/api && pnpm run lint && pnpm test && TEST_DATABASE_URL="$DATABASE_URL" pnpm run test:e2e
cd apps/web && pnpm exec playwright test --reporter=list
```

- **Unit Tests (`sales-orders.service.spec.ts`)**: `3/3 passed`
- **API Integration E2E (`businessos.e2e-spec.ts`)**: `4/4 passed`
- **Browser Playwright + Axe WCAG E2E (`businessos.spec.ts`)**: `1/1 passed` (0 WCAG violations, 0 console/page errors, mobile 390px overflow check passed)

## Limitations & Roadmap

- Local `.env` ships with development secrets; production requires a managed secret store, TLS termination, and external OTLP collector configuration if `OTEL_ENABLED=true`.
- Planned: Multi-warehouse inventory transfers and automated invoice PDF rendering.

## Documentation Index

- [Audit Report](docs/AUDIT_REPORT.md) | [Feature Matrix](docs/FEATURE_VERIFICATION_MATRIX.md) | [Defect Register](docs/DEFECT_REGISTER.md) | [Final Quality Report](docs/FINAL_QUALITY_REPORT.md)
- [API Contract](API.md) | [Database Design](DATABASE.md) | [System Design](SYSTEM_DESIGN.md) | [Security Audit](docs/SECURITY_AUDIT.md)

## Contribution Guidelines

Create a feature branch from `dev`, ensure `tsc --noEmit`, Jest unit/E2E tests, and Playwright + Axe checks pass, keep source files concise (`<= 200` lines), and open a pull request with verification evidence.

## License

Copyright 2026 Jimit Chavda. Licensed under the [Apache License, Version 2.0](LICENSE).
