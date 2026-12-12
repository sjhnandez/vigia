# 0014. ORM: Drizzle, with raw SQL for analytics

- Status: Accepted (default chosen without discussion; open to change through a new ADR)
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan section 3

## Decision

Drizzle ORM for the schema, migrations and typed reads and writes. Analytics queries are written as raw SQL through Drizzle's `sql` template.

Why: it stays close to SQL, is typed, and works well on serverless.

## Consequences

- Analytics SQL is reviewed as SQL and tested against the simulator oracle.
- Migrations are generated and committed. The Postgres driver (Neon's serverless driver or node-postgres) is chosen in M1.
