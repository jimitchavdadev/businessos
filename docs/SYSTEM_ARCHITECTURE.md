# System Architecture — BusinessOS: Small Business Operations (B01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Architectural Style
BusinessOS: Small Business Operations follows a decoupled client-server architecture with a dedicated API backend, persistent datastore(s), and an interactive frontend client.

## 2. High-Level Architecture Diagram
```mermaid
flowchart LR
    User["User / Operator"] --> UI["Frontend Client (@axe-core/playwright, @playwright/test, @tailwindcss/postcss)"]
    UI -->|HTTP / JSON| API["Backend Service (@nestjs/bullmq, @nestjs/cli, @nestjs/common)"]
    API --> DB["Data Store (postgres:16-alpine, redis:7-alpine)"]
```

## 3. Component Responsibilities
- **Frontend:** Located in `apps/web/src/app/page.tsx, frontend/src/app/page.tsx`, handles user workflows, forms, and live API state rendering.
- **Backend API:** Exposes REST/HTTP endpoints (33 detected) and executes domain logic.
- **Database & Infrastructure:** Provisioned via `docker-compose.yml` (postgres:16-alpine, redis:7-alpine).

## 4. Error Handling & Recovery
- Input validation errors return HTTP `400` / `422` JSON responses.
- Database schema initialization is idempotent on startup or migration execution.
