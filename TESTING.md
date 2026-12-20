# BusinessOS — Testing Strategy & Verification

## Test Layers
1. **Unit Tests (`apps/api/test/unit/`)**: Business rules (insufficient stock rejection, invalid customer checks, state transition guards).
2. **API E2E Integration (`apps/api/test/e2e/`)**: Supertest against real PostgreSQL (`businessos_test`) and Redis/BullMQ covering RBAC, PO receive -> SO fulfill -> Expense approval -> Cash summary, and negative stock validation.
3. **Browser E2E & Accessibility (`apps/web/tests/`)**: Playwright Chromium + `@axe-core/playwright` WCAG audit against running Web + API servers.

## Commands

```bash
cd apps/api && npm test && npm run test:e2e
cd apps/web && npm run lint && npm run build && npm run test:e2e
```
