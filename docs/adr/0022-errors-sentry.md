# 0022. Error reporting: Sentry

- Status: Accepted (default chosen without discussion; open to change through a new ADR)
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3 and 6.6

## Decision

Sentry's free tier collects errors from the front end and the back end.

## Consequences

Sentry must not receive more than the privacy statement allows: no raw IPs, and no question text beyond what runs already store.
