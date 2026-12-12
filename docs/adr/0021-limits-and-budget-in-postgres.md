# 0021. Rate limits and the budget live in Postgres

- Status: Accepted (default chosen without discussion; open to change through a new ADR)
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3 and 5.6

## Decision

Rate-limit counters and AI spend are kept in Postgres tables (`rate_limits`, `analyst_runs`).

Why: no extra service at this scale.

## Consequences

- Counters need atomic upserts, and every guarded request makes a database round trip.
- The budget check reads month-to-date spend from the same database as the runs, so the two can't drift apart.

## Revisit when

Traffic makes the round trip or the write volume a problem.
