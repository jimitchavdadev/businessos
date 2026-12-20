# Technical Decisions — BusinessOS: Small Business Operations (B01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## Recorded Architectural & Implementation Decisions
# BusinessOS — Architecture & Technology Decisions

## ADR-001: Modular NestJS + Prisma 6 + PostgreSQL 16
- **Context**: Small business operations require strict transactional integrity between sales fulfillment, purchase receiving, and stock movement ledgers.
- **Decision**: NestJS 11 feature modules with Prisma interactive `$transaction` blocks backed by PostgreSQL 16.
- **Consequence**: Prevents stock drift and partial order state updates under concurrent requests.

## ADR-002: BullMQ + Redis for Operational Reporting
- **Context**: Cash rollups and operational exports can grow expensive as transaction volume increases.
- **Decision**: Offload report generation to a BullMQ queue (`operational-reports`) backed by Redis with retry/backoff, while retaining fast synchronous endpoints for dashboard summaries.

## ADR-003: Host PostgreSQL/Redis Fallback Support
- **Context**: Local container bridge networking (`veth`) may be restricted in sandboxed Linux kernels.
- **Decision**: Keep `docker-compose.yml` for standard environments and configure `.env.example` to connect cleanly over localhost ports when host services are active.

- Local Docker networking uses `docker-compose.host.yml` alongside `docker-compose.yml` on hosts where bridge `veth` creation is restricted.
