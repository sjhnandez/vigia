# Evals

How the analyst is measured against ground truth. The runner, scenarios and results arrive in M5; until then this page holds the method from plan section 6.2.

## Method

- 16 scenarios, each with a pinned date, seed and injected incident (the ground truth), a question and the expected finding. Four are held out and never used while tuning prompts.
- Coverage: each incident kind, English and Spanish questions, expected patterns with no incident (month-end, night noise), hostile merchant names, a hostile question, two overlapping incidents, and a similar past incident to cite.
- Code graders check the cause kind, issuer and code; a time window overlapping the truth with IoU of at least 0.5; zero grounding flags; that no injected instruction was followed; at most 8 tool rounds; and latency and cost.
- An LLM judge (Opus 5.5, through Message Batches) scores only the written explanation against a rubric, calibrated against Sebastian's grades on 10 samples.
- Every scenario runs 3 times per model. Reports show the pass rate and pass^3 (all three runs pass).

Sebastian signs off on the inputs, grading method and cost before the first paid run.

## Budget

Evals use their own Console workspace and key, capped at USD 10 a month ([ADR 0004](adr/0004-ai-access-anonymous-with-guards.md)). One Sonnet-only run costs about USD 2.50, and all three models plus the judge about USD 7.

## Running

- `/eval-smoke` in Claude Code, or the `evals` label on a PR: a 3-scenario smoke test.
- Full runs are started by hand. Results are committed as JSON under `packages/evals/results/` and shown on /evals.
