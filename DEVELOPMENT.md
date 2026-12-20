# BusinessOS — Development Guide

## Prerequisites
- Node.js >= 20, `pnpm`
- PostgreSQL 16 & Redis 7 (via `docker compose up -d` or host services configured in `.env`)

## Setup & Commands

```bash
cp .env.example .env

# API setup
cd apps/api
pnpm install
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
npm run start:dev   # http://localhost:5101/api

# Web setup (separate terminal)
cd apps/web
pnpm install
npm run dev         # http://localhost:5100
```

## Demo Credentials
- Owner: `owner@businessos.local` / `Admin123!`
- Manager: `manager@businessos.local` / `Admin123!`
- Accountant: `accountant@businessos.local` / `Admin123!`
