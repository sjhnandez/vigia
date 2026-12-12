---
description: Run the 3-scenario eval smoke test against the live Claude API (costs money)
---

Run the analyst eval smoke test: 3 scenarios, Sonnet only.

1. If packages/evals doesn't exist yet (it arrives in M5), say so and stop.
2. This calls the live Claude API with the dev/evals key and spends money; that workspace is capped at USD 10 a month. Before running, show me the scenarios, the model, the number of runs and an estimated cost, and wait for my confirmation. Never use the production key.
3. Run the smoke-test command documented in docs/evals.md.
4. Report pass or fail per scenario with the failing graders, grounding flags, tool rounds, latency and cost. Compare with the last committed results in packages/evals/results/ and point out regressions.
