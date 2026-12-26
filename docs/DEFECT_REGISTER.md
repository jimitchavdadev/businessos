# Defect Register — BusinessOS (`B01`)

| ID | Priority | Description | Remediation | Final Status |
|---|---|---|---|---|
| BOS-001 | P1 | Duplicate unauthenticated `backend/` & `frontend/` prototype alongside `apps/api` & `apps/web` | Removed duplicate prototype dirs; aligned `.env` and `apps/web` to ports 14401/13401 | **Fixed** |
| BOS-002 | P1 | TOCTOU stock race in `sales-orders.service.ts` and `inventory.service.ts` | Replaced read-then-write with atomic `updateMany({ where: { id, stockQty: { gte } } })` | **Fixed** |
| BOS-003 | P2 | 6-digit timestamp order/PO numbers could collide under concurrent requests | Switched to `Date.now().toString(36)` + `randomUUID().slice(0,4)` | **Fixed** |
| BOS-004 | P2 | Mobile horizontal overflow on `LedgerPanel.tsx` add-party form & silent workspace load errors | Added `flex-wrap`/`min-w-0` and `workspaceError` alert + retry button | **Fixed** |
