# Remediation Report — BusinessOS (`B01`)

## Changes Applied
- **BOS-001 (P1) — Fixed**: Duplicate unauthenticated `backend/` & `frontend/` prototype alongside `apps/api` & `apps/web` -> Removed duplicate prototype dirs; aligned `.env` and `apps/web` to ports 14401/13401.
- **BOS-002 (P1) — Fixed**: TOCTOU stock race in `sales-orders.service.ts` and `inventory.service.ts` -> Replaced read-then-write with atomic `updateMany({ where: { id, stockQty: { gte } } })`.
- **BOS-003 (P2) — Fixed**: 6-digit timestamp order/PO numbers could collide under concurrent requests -> Switched to `Date.now().toString(36)` + `randomUUID().slice(0,4)`.
- **BOS-004 (P2) — Fixed**: Mobile horizontal overflow on `LedgerPanel.tsx` add-party form & silent workspace load errors -> Added `flex-wrap`/`min-w-0` and `workspaceError` alert + retry button.

## Post-Remediation Regression Verification
- Jest unit: 3/3 passed (`apps/api/test/unit/sales-orders.service.spec.ts`); Supertest API E2E: 4/4 passed (`apps/api/test/e2e/businessos.e2e-spec.ts`)
- Playwright + Axe E2E: 1/1 passed (`apps/web/tests/businessos.spec.ts`, 0 WCAG violations, mobile 390px overflow=false)
