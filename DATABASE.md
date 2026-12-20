# BusinessOS — Database Design

## Entities & Relationships

- **`User`**: Staff and leadership accounts (`OWNER`, `MANAGER`, `ACCOUNTANT`, `STAFF`) with bcrypt password hashes.
- **`Party`**: Unified `CUSTOMER` and `VENDOR` records linked to `SalesOrder`, `PurchaseOrder`, and `Expense`.
- **`Item`**: Inventory SKUs with `unitCost`, `salePrice`, `stockQty`, and `reorderPoint`.
- **`StockMovement`**: Append-only ledger (`PURCHASE_RECEIPT`, `SALES_ISSUE`, `ADJUSTMENT`) referencing `Item` and source order IDs.
- **`SalesOrder` & `SalesOrderLine`**: Customer orders with line snapshots (`unitPrice`, `lineTotal`) and tax rate.
- **`PurchaseOrder` & `PurchaseOrderLine`**: Vendor replenishment orders with line snapshots (`unitCost`, `lineTotal`).
- **`Expense`**: Operational expenditures (`PAYROLL`, `RENT`, `UTILITIES`, `LOGISTICS`, `SUPPLIES`, `MARKETING`, `OTHER`) with approval status (`PENDING`, `APPROVED`, `REJECTED`).
- **`AuditLog`**: Actor-attributed change trail for security and financial compliance.

## Migrations

- Initial migration: `apps/api/prisma/migrations/20261220065541_init/migration.sql`
- Seed script: `apps/api/prisma/seed.ts` (idempotent; skips if `User` table is already populated).
