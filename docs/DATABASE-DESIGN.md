# Database Design

## Conventions

PostgreSQL uses `uuid` primary keys, `timestamptz` `created_at`/`updated_at`, `numeric(14,2)` for money, and nullable `deleted_at` for entities that are soft-deleted. All tenant-owned tables include non-null `mahallu_id` and indexes whose first key is `mahallu_id`. Store timestamps in UTC; localize only at the edge.

## Core relationships

```text
Mahallu 1--* Family 1--* FamilyMember *--1 Member 0..1--1 User
Mahallu 1--* User *--* Role *--* Permission
Mahallu 1--* Contribution 1--* Payment 1--1 Receipt
Mahallu 1--* ServiceRequest | Announcement | Event | CommitteeMember | AuditLog
```

## Target entities

| Entity | Purpose / important constraints |
| --- | --- |
| Mahallu | tenant profile, approved theme, public contact and configuration |
| User | login identity; email/phone uniqueness policy is tenant-aware where relevant |
| Role, Permission, UserRole, RolePermission | explicit RBAC, with system roles seeded but permissions configurable |
| Family | household under a Mahallu; unique human-readable family code within tenant |
| Member, FamilyMember | personal profile separated from family membership and relationship |
| Contribution | a due or policy-derived charge; type distinguishes monthly, zakat, sadaqah, donation and approved funds |
| Payment | immutable successful/reversed financial record; idempotency key is unique per Mahallu |
| Receipt | immutable receipt number unique within Mahallu; linked to payment |
| ServiceRequest | private request with category, status, authorized assignees and restricted attachments |
| Announcement, Event | public/private audience flags; public queries select only published public records |
| CommitteeMember | appointment role, date range, visibility setting |
| AuditLog | append-only actor/action/resource metadata; no secrets or raw sensitive payloads |

## Integrity and transactions

Payments, receipt-number allocation, and contribution status updates must be committed in one transaction. The payment provider reference or an application-generated idempotency key prevents duplicates. A reversal creates a new financial event; it does not mutate historical money values. Sensitive optional data is placed in explicitly consented fields or separated restricted tables.

## Deferred schema decisions

See [OPEN-DECISIONS.md](OPEN-DECISIONS.md) before creating the first Prisma migration. Phase 1 intentionally has no production entity migration, preventing accidental lock-in of accounting rules.
