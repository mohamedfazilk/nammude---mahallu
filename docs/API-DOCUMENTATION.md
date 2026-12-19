# API Documentation

## Conventions

All endpoints use `/api/v1`. JSON responses use either `{ "data": ... }` for success or `{ "error": { "code", "message", "details", "requestId" } }` for failures. Collection endpoints accept `page`, `limit`, `sort`, and feature-allowlisted filters. The live OpenAPI document is exposed at `/api/docs` in non-production deployments.

## Initial API surface

| Area | Base path | Phase |
| --- | --- | --- |
| System health | `GET /health` | 1 |
| Authentication | `/auth` | 4 |
| Mahallus | `/mahallus` | 4 |
| Families and members | `/families`, `/members` | later |
| Contributions, payments, receipts | `/contributions`, `/payments`, `/receipts` | later |
| Requests | `/requests` | later |
| Announcements and events | `/announcements`, `/events` | later |
| Committee and reports | `/committee`, `/reports` | later |

## Health check

`GET /api/v1/health` returns API status and an ISO 8601 time. It intentionally does not expose database credentials, versions, configuration, or private health diagnostics.

## Authentication contract (planned)

Access tokens are short-lived and refresh tokens are rotated and revocable. Login responses do not reveal whether a user account exists beyond a safe generic failure. Protected controllers declare permissions; tenant checks occur in service/query boundaries as well as guards.
