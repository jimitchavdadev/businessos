# Codebase Guide — BusinessOS: Small Business Operations (B01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Directory & File Inventory
Total tracked source/config files (excluding `node_modules`, `.next`, `.git`, build caches): **118**

```text
.dockerignore
.env
.env.example
.gitignore
API.md
CHANGELOG.md
DATABASE.md
DECISIONS.md
DEPLOYMENT.md
DEVELOPMENT.md
PROJECT_STATUS.md
README.md
ROADMAP.md
SYSTEM_DESIGN.md
TESTING.md
docker-compose.host.yml
docker-compose.yml
apps/api/jest-e2e.config.js
apps/api/jest.config.js
apps/api/nest-cli.json
apps/api/package.json
apps/api/pnpm-lock.yaml
apps/api/pnpm-workspace.yaml
apps/api/tsconfig.build.json
apps/api/tsconfig.json
apps/api/prisma/schema.prisma
apps/api/prisma/seed.ts
apps/api/prisma/migrations/migration_lock.toml
apps/api/prisma/migrations/20261220065541_init/migration.sql
apps/api/src/app.module.ts
apps/api/src/health.controller.ts
apps/api/src/main.ts
apps/api/src/telemetry.ts
apps/api/src/auth/auth.controller.ts
apps/api/src/auth/auth.dto.ts
apps/api/src/auth/auth.module.ts
apps/api/src/auth/auth.service.ts
apps/api/src/auth/jwt.strategy.ts
apps/api/src/common/audit.service.ts
apps/api/src/common/auth.decorators.ts
apps/api/src/common/common.module.ts
apps/api/src/common/http-exception.filter.ts
apps/api/src/common/jwt-auth.guard.ts
apps/api/src/common/prisma.service.ts
apps/api/src/common/roles.guard.ts
apps/api/src/expenses/expenses.controller.ts
apps/api/src/expenses/expenses.dto.ts
apps/api/src/expenses/expenses.module.ts
apps/api/src/expenses/expenses.service.ts
apps/api/src/inventory/inventory.controller.ts
apps/api/src/inventory/inventory.dto.ts
apps/api/src/inventory/inventory.module.ts
apps/api/src/inventory/inventory.service.ts
apps/api/src/parties/parties.controller.ts
apps/api/src/parties/parties.dto.ts
apps/api/src/parties/parties.module.ts
apps/api/src/parties/parties.service.ts
apps/api/src/purchase-orders/purchase-orders.controller.ts
apps/api/src/purchase-orders/purchase-orders.dto.ts
apps/api/src/purchase-orders/purchase-orders.module.ts
apps/api/src/purchase-orders/purchase-orders.service.ts
apps/api/src/reports/reports.controller.ts
apps/api/src/reports/reports.module.ts
apps/api/src/reports/reports.processor.ts
apps/api/src/reports/reports.service.ts
apps/api/src/sales-orders/sales-orders.controller.ts
apps/api/src/sales-orders/sales-orders.dto.ts
apps/api/src/sales-orders/sales-orders.module.ts
apps/api/src/sales-orders/sales-orders.service.ts
apps/api/src/users/users.controller.ts
apps/api/src/users/users.dto.ts
apps/api/src/users/users.module.ts
apps/api/src/users/users.service.ts
apps/api/test/e2e/businessos.e2e-spec.ts
apps/api/test/unit/sales-orders.service.spec.ts
apps/web/next-env.d.ts
apps/web/next.config.ts
apps/web/package.json
apps/web/playwright.config.ts
apps/web/pnpm-lock.yaml
... (38 more files)
```

## 2. Entry Points & Key Files
- **Frontend entry/pages:**
- `apps/web/src/app/page.tsx`
- `frontend/src/app/page.tsx`
- **Test suites:**
- `apps/api/test/e2e/businessos.e2e-spec.ts`
- `apps/api/test/unit/sales-orders.service.spec.ts`
- `apps/web/tests/businessos.spec.ts`
- `backend/test/ops.spec.ts`
- `frontend/e2e/businessos.spec.ts`

## 3. Dependency Management
- **Backend packages:** @nestjs/bullmq, @nestjs/cli, @nestjs/common, @nestjs/config, @nestjs/core, @nestjs/jwt, @nestjs/passport, @nestjs/platform-express, @nestjs/swagger, @nestjs/testing, @nestjs/throttler, @opentelemetry/api, @opentelemetry/sdk-node, @opentelemetry/sdk-trace-base, @prisma/client, @types/jest, @types/node, bcryptjs, bullmq, class-transformer, class-validator, helmet, ioredis, jest, passport, passport-jwt, prisma, reflect-metadata, rxjs, ts-jest, tsx, typescript
- **Frontend packages:** @axe-core/playwright, @playwright/test, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom, lucide-react, next, react, react-dom, tailwindcss, typescript
