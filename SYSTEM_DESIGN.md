# BusinessOS — System Design

## Architecture Overview

BusinessOS uses a modular two-tier architecture with an asynchronous job worker co-hosted in the NestJS API process:

1. **Web Client (`apps/web`, Next.js 15)**: Client-rendered operational workspace communicating over REST/JSON with Bearer JWT authentication.
2. **Core API (`apps/api`, NestJS 11)**: Feature-isolated modules (`auth`, `users`, `parties`, `inventory`, `sales-orders`, `purchase-orders`, `expenses`, `reports`) guarded by `JwtAuthGuard`, `RolesGuard`, and `ThrottlerGuard`.
3. **Database (`PostgreSQL 16` + `Prisma 6`)**: Enforces ACID transactions for multi-step stock fulfillment and receiving, plus an immutable `AuditLog` and `StockMovement` trail.
4. **Queue & Cache (`Redis 7` + `BullMQ`)**: Executes `operational-reports` jobs asynchronously with exponential backoff retries.
5. **Observability**: `AllExceptionsFilter` provides structured error payloads and `src/telemetry.ts` initializes OpenTelemetry `NodeSDK` when `OTEL_ENABLED=true`.

## Key Data Flows

- **Sales Fulfillment**: `POST /api/sales-orders/:id/fulfill` opens a Prisma interactive transaction, verifies available stock per line item, decrements `Item.stockQty`, writes `StockMovement(SALES_ISSUE)`, transitions order to `FULFILLED`, and records an `AuditLog` entry.
- **PO Receipt**: `POST /api/purchase-orders/:id/receive` atomically increments `Item.stockQty`, writes `StockMovement(PURCHASE_RECEIPT)`, and transitions PO to `RECEIVED`.
- **Cash Summary**: Aggregates confirmed/fulfilled sales revenue minus ordered/received purchase commitments and approved expenses.
