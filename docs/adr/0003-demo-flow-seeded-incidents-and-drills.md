# 0003. Demo flow: seeded daily incidents and visitor drills

- Status: Accepted
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3, 4.2 and 5.3

## Context

A reviewer gives a demo about a minute. A monitoring console where nothing is happening has nothing to show, and one that makes the visitor wait for an incident loses them.

## Decision

- Every UTC day has 3 to 5 incidents, derived deterministically from the seed and the date.
- Any visitor can run a drill. It starts 15 minutes before it is created, so the dip is visible at once, and lasts 30 minutes. Its kind and issuer are random, and its cause stays hidden until it ends. Only one drill runs at a time.
- Drill history shows the true cause next to the analyst's verdict.

## Consequences

- There is always something to investigate in the first minute, and every drill is a live test of the analyst.
- Drills change shared history. Creating one regenerates the affected minutes in one transaction ([ADR 0006](0006-data-deterministic-simulator-materialized-on-read.md)), and the answer cache key includes the drills in range.
- Drills need their own limits: 3 a day per IP, one active at a time, then a 10-minute cooldown ([ADR 0004](0004-ai-access-anonymous-with-guards.md)).
