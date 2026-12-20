# BusinessOS — API Contract

Base URL: `http://localhost:5101/api` | Interactive OpenAPI Swagger UI: `http://localhost:5101/api/docs`

## Authentication
Bearer JWT obtained via `POST /api/auth/login` or `POST /api/auth/register`.

## Endpoints Summary

| Domain | Method & Path | Roles | Purpose |
|---|---|---|---|
| Health | `GET /api/health` | Public | DB connectivity probe |
| Auth | `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me` | Public / Auth | Session issuance & profile |
| Users | `GET /api/users`, `POST /api/users`, `PATCH /api/users/:id` | `OWNER`, `MANAGER` (read) | Employee access & RBAC |
| Parties | `GET /api/parties`, `POST /api/parties`, `PATCH /api/parties/:id` | `OWNER`, `MANAGER`, `ACCOUNTANT` | Customers & Vendors |
| Inventory | `GET /api/inventory/items`, `POST /api/inventory/items`, `POST /api/inventory/items/:id/adjust`, `GET /api/inventory/movements` | Authenticated / Role-checked | SKU & stock ledger |
| Sales Orders | `GET /api/sales-orders`, `POST /api/sales-orders`, `POST /api/sales-orders/:id/fulfill`, `POST /api/sales-orders/:id/cancel` | Authenticated / Role-checked | Sales lifecycle & stock issue |
| Purchase Orders | `GET /api/purchase-orders`, `POST /api/purchase-orders`, `POST /api/purchase-orders/:id/receive` | `OWNER`, `MANAGER`, `ACCOUNTANT`, `STAFF` (receive) | Vendor POs & stock receipt |
| Expenses | `GET /api/expenses`, `POST /api/expenses`, `PATCH /api/expenses/:id/review` | Authenticated / Approvers | Expense tracking & approval |
| Reports | `GET /api/reports/cash-summary`, `GET /api/reports/operational`, `POST /api/reports/jobs`, `GET /api/reports/jobs/:id`, `GET /api/reports/export.csv` | Authenticated / Role-checked | Cash rollups, BullMQ jobs, CSV |

## Error Format
All errors return JSON: `{ "statusCode": number, "path": string, "timestamp": string, "message": string | string[] }`.
