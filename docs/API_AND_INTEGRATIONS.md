# API and Integrations — BusinessOS: Small Business Operations (B01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. API Architecture
JSON-over-HTTP REST API serving the frontend application and automated test clients.

## 2. Detected Endpoints
- `GET /health`
- `POST /auth/login`
- `POST /auth/register`
- `GET /auth/me`
- `GET /expenses`
- `POST /expenses`
- `PATCH /expenses/:id/review`
- `GET /inventory/items`
- `POST /inventory/items`
- `POST /inventory/items/:id/adjust`
- `GET /inventory/movements`
- `GET /parties`
- `POST /parties`
- `PATCH /parties/:id`
- `GET /purchase-orders`
- `POST /purchase-orders`
- `POST /purchase-orders/:id/receive`
- `GET /reports/cash-summary`
- `GET /reports/operational`
- `POST /reports/jobs`
- `GET /reports/jobs/:id`
- `GET /reports/export.csv`
- `GET /sales-orders`
- `POST /sales-orders`
- `POST /sales-orders/:id/fulfill`
- `POST /sales-orders/:id/cancel`
- `GET /users`
- `POST /users`
- `PATCH /users/:id`
- `GET /api/health`
- `GET /api/ops/overview`
- `POST /api/ops/orders`
- `POST /api/ops/expenses`

## 3. Validation & Error Responses
- Malformed JSON or missing required parameters return `400 Bad Request` or `422 Unprocessable Entity`.
- Missing resources return `404 Not Found`.
