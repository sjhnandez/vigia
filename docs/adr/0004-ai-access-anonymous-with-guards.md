# 0004. AI access: anonymous, with guards and a hard budget

- Status: Accepted
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3, 5.6 (guards and cost) and 13

## Context

The analyst calls a paid API. Reviewers shouldn't need an account to try it, but an open endpoint invites abuse, and the project runs on free tiers with a small AI budget.

## Decision

Visitors use the analyst anonymously, behind these guards:

- A Cloudflare Turnstile check before the first live question of a session, renewed hourly.
- Per-IP limits: 10 questions an hour and 30 a day; 3 drills a day. IPs are stored only as salted hashes, and the salt rotates daily.
- A monthly budget of USD 5 for the production workspace. Before each live run, the app checks month-to-date spend plus the maximum cost of one run.
- The Anthropic Console workspace spend limit as a second, hard stop.
- Replay mode past the cap, when the API fails, and in local development without a key: suggested questions are answered from the answer cache or recorded fixtures, and free-form input is disabled with an explanation.

Development and evals use a separate Console workspace and key, with a spend limit of USD 10 a month (decided 2026-12-11).

## Consequences

- No sign-up friction, and spend is bounded twice.
- Replay mode needs something to replay: the answer cache and recorded fixtures are part of M4, and a test must prove that reaching the cap switches to replay mode.
- The USD 10 dev and evals limit covers one full baseline (three models plus the judge, about USD 7) and a little tuning in a month. M5 is planned around that; raising it takes a new ADR.
- Spend tracking and rate limits live in Postgres ([ADR 0021](0021-limits-and-budget-in-postgres.md)).

## Revisit when

Abuse gets past the guards, or real usage makes USD 5 a month too small to keep live answers available.
