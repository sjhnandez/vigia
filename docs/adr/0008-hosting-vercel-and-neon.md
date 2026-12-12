# 0008. Hosting: Vercel Hobby and Neon Free

- Status: Accepted
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3, 5.4 and 7

## Context

The demo must cost nothing to host, and every PR should get its own preview. Limits checked on 2026-12-11 against the [Neon plans](https://neon.com/docs/introduction/plans) and [Vercel limits](https://vercel.com/docs/limits) pages:

- Neon Free: 1 GB of storage per project, 100 compute-unit hours per project per month, 10 branches per project, 5 GB of egress a month, and scale to zero after 5 idle minutes. New projects get Postgres 18.
- Vercel Hobby: functions run for at most 300 seconds. Cron jobs run at most once a day, at any point within the scheduled hour, and Vercel describes cron jobs as a legacy feature that will move to Schedules. Hobby is for personal, non-commercial projects.

## Decision

- Production on Vercel Hobby at `vigia.superseb.xyz`, deployed on every merge to `main`, with a preview deployment for every PR.
- Neon Free for Postgres 18 with pgvector. The Vercel–Neon integration creates a database branch for each preview and deletes it when the PR closes.

## Consequences

- USD 0 for hosting, and each PR is testable in isolation.
- No more than 10 database branches: stale PRs must be closed.
- The 300-second function limit bounds an analyst run, which the per-run caps already keep shorter.
- Retention runs once a day, which is enough for 72 hours of minute data.
- After an idle period, the first request waits for Neon to wake up.

## Revisit when

Cron jobs move to Schedules (check in M1, when the retention job is built). An AWS deployment with Terraform is in the v1.1 backlog.
