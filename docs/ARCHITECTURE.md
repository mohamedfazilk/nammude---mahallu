# Architecture

## Shape of the system

The product is a modular monolith: a Vite React single-page application and a NestJS REST API are deployed independently but evolved in one repository. PostgreSQL is the system of record and Prisma is the sole persistence boundary. The design avoids microservices until an evidenced operational need exists.

```text
Browser (public / member / admin / super-admin)
        | HTTPS + REST /api/v1
React + TypeScript  ---->  NestJS modules  ----> Prisma ----> PostgreSQL
                              |      |
                           RBAC    audit logs
```

## Boundaries

- `frontend`: routes, layouts, feature UI, API client, localisation, and presentation-only authorization hints.
- `backend`: authentication, tenant resolution, permission enforcement, validation, domain services, and API controllers.
- `backend/prisma`: schema and migrations. Domain services must not issue unscoped database queries.
- `docs`: decision records and implementation contracts.

## Tenant isolation

Tenant-owned tables use `mahallu_id`. A request identity is resolved on the server and carries its allowed tenant context; a client-provided tenant ID is never authoritative. Services compose tenant scope before resource identifiers. Cross-tenant platform operations are limited to `SUPER_ADMIN` permissions and audited.

## UI experiences

Public, member, Mahallu-admin, and super-admin routes use different layouts and route guards. Guards improve usability only; the API always authorizes the action. English and Malayalam translations live in independent JSON namespaces, with room for an Arabic locale later.

## Phase 1 decisions

- REST is versioned at `/api/v1`.
- A health endpoint is available before database-backed workflows.
- PostgreSQL is provided locally through Docker Compose.
- Prisma has configuration in place; production domain schema and initial migration are Phase 4 work after business-rule review.
