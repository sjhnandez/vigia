# 0006. Data: a deterministic simulator, materialized into Postgres on read

- Status: Accepted
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3, 5.3 and 5.4

## Context

The demo needs realistic traffic for any time range, real SQL for the analyst to query, and known ground truth for evals, on free tiers and without an always-on worker.

## Decision

- The simulator is a pure function of the seed, the time and the drills. A counter-based random generator is seeded with hash(seed, issuer, minute), so any minute can be generated alone and the output doesn't depend on how a range is split into chunks.
- Two levels: cell counts per issuer-minute drawn from a multinomial distribution, and transaction samples drawn from those cells on demand (regenerated, never stored).
- Per-minute rollups are materialized on read. The app works out which minutes a request needs, takes an advisory lock per hour, generates the missing minutes, and inserts them with `INSERT … ON CONFLICT DO NOTHING`, recording each in a ledger with the generator version.
- Minute grain covers the last 72 hours. Older ranges are generated in memory and stored at hour grain. A daily cron deletes minute rows older than 72 hours and hour rows older than 30 days.
- Creating a drill deletes and regenerates the affected minutes in one transaction.
- Ground truth (`incident_truth`, `drills`) is readable only by the app role, never by the analyst's role.

## Consequences

- Any range is reproducible, so stored traffic is a cache. Integration tests compare SQL results with the simulator computed in memory (the oracle).
- The first read of a range pays the generation cost.
- Changing the generator means bumping its version and regenerating.
- Storage stays small: at most about 400 rows a minute, about 200 MB at 72 hours, inside the Neon Free plan's 1 GB per project ([ADR 0008](0008-hosting-vercel-and-neon.md)).
