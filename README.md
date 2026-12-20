# BusinessOS — Small Business Operations

BusinessOS unifies sales orders, purchase orders, inventory stock movements, customer & vendor directories, expense approvals, employee role-based access control, cash summaries, and asynchronous operational reporting in a single isolated workspace.

## Core Capabilities

- **Sales & Purchase Orders**: Multi-line order creation with server-side pricing, tax computation, atomic stock fulfillment (`CONFIRMED -> FULFILLED`), and purchase receipt stock replenishment (`ORDERED -> RECEIVED`).
- **Inventory Control**: Real-time SKU catalog, reorder-point alerting, manual stock adjustments, and immutable `StockMovement` ledger entries.
- **Customer & Vendor Records**: Unified `Party` directory with payment terms and active status management.
- **Expenses & Approvals**: Expense submission and `OWNER`/`MANAGER`/`ACCOUNTANT` approval workflow feeding directly into cash flow calculations.
- **Cash Summary & Async Reports**: Live cash position rollup, BullMQ + Redis background operational report worker, CSV export, and OpenAPI Swagger documentation (`/api/docs`).
- **Security & Observability**: JWT authentication, RBAC guards, Helmet headers, Throttler rate limiting, Prisma transaction boundaries, audit logging, and OpenTelemetry tracing hooks.

## Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Backend**: NestJS 11, Prisma 6, PostgreSQL 16, Redis 7, BullMQ 5, OpenAPI/Swagger, OpenTelemetry
- **QA**: Jest, Supertest, Playwright, Axe Accessibility

## Quick Start

See [DEVELOPMENT.md](./DEVELOPMENT.md) for setup and [TESTING.md](./TESTING.md) for verification commands.
