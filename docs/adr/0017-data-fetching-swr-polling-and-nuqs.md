# 0017. Data fetching: SWR polling and filters in the URL

- Status: Accepted (default chosen without discussion; open to change through a new ADR)
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3, 5.4 and 5.8

## Decision

SWR polls every 15 seconds, pausing when the tab is hidden and after 10 idle minutes. Filters and the time range live in the URL through nuqs.

Why: honest near-real-time at minute grain, and every view can be shared.

## Consequences

- Responses are cached for 15 seconds on the server so that concurrent viewers share queries. With the idle pause, this keeps Neon's compute inside the free tier.
- Server components render the first paint from the same URL state.
