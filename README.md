# Nammude Mahallu

Nammude Mahallu (നമ്മുടെ മഹല്ല്) is a multi-tenant digital platform for Mahallu communities in Kerala. This repository currently contains the reviewed Phase 1 foundation only; business features are intentionally not implemented yet.

## Repository structure

```text
frontend/  React, TypeScript, Vite application
backend/   NestJS API and Prisma configuration
docs/      Architecture, security, API, data-model, and decision records
```

## Development roadmap

1. **Foundation (complete):** monorepo, API health check, local PostgreSQL configuration, baseline API controls, and frontend-to-API connectivity.
2. **Design system:** MUI v5 theme tokens, Noto Sans Malayalam, translation files, reusable components, and responsive navigation.
3. **Layouts and access:** public, member, admin, and super-admin shells with route-protection foundations.
4. **Backend foundation:** approved Prisma schema/migrations, seeded roles, tenant resolution, and authentication.
5. **Initial screens:** public information pages, login, member dashboard, and admin dashboard using clearly labelled fictional data.
6. **Operational hardening:** module tests, API documentation expansion, deployment, backup/recovery, and security review.

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- Docker Desktop (recommended for PostgreSQL)

## Local setup

1. Copy `.env.example` to `.env` and replace all placeholder secrets.
2. Run `docker compose up -d postgres`.
3. Run `npm install`.
4. Run `npm run db:generate`.
5. Start both applications with `npm run dev`.

The frontend starts at `http://localhost:5174`; the API health endpoint is `http://localhost:3001/api/v1/health`; Swagger is at `http://localhost:3001/api/docs`.

## Validation commands

```bash
npm run build
npm run lint
npm test
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Database design](docs/DATABASE-DESIGN.md)
- [API documentation](docs/API-DOCUMENTATION.md)
- [Security](docs/SECURITY.md)
- [Open business decisions](docs/OPEN-DECISIONS.md)
