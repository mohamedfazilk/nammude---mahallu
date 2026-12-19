# Security

## Baseline controls

- TLS is required in production and secure secrets come from the deployment environment or a secrets manager.
- Passwords use Argon2id or bcrypt with an appropriate work factor; plaintext passwords and tokens are never logged.
- DTO validation is global with unknown property rejection. File uploads use type, size, content inspection, malware scanning, and authorization checks.
- Helmet, CORS allowlisting, rate limits, request IDs, and centralized exception filtering are enabled at the API edge.
- JWT/session data is minimal, expires, rotates where applicable, and is not stored in insecure browser storage when secure cookie transport is selected.

## Authorization and privacy

Every protected action is checked server-side for role/permission and Mahallu membership. Public APIs select only explicitly published, public-safe fields. Welfare, health, financial, and document data are permission-restricted, consent-aware, and never included in broad listing responses.

## Audit, resilience, and operations

Audit important financial, role, configuration, and sensitive-record access changes. Back up PostgreSQL with encrypted, tested point-in-time recovery appropriate to hosting. Apply dependency updates, monitor rate-limit/auth failures, and keep production error responses generic.
