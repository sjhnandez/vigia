# 0011. Default model: Claude Sonnet 5.5, with evals across three models

- Status: Accepted
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3, 5.6, 6.2 and 13

## Context

The analyst must be good at multi-step tool use and stay well under a USD 5 monthly budget. Prices per million input and output tokens, from Anthropic's model documentation on 2026-12-11:

| Model             | Id                  | Input    | Output                                                         |
| ----------------- | ------------------- | -------- | -------------------------------------------------------------- |
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | USD 2    | USD 10                                                         |
| Claude Haiku 5.5  | `claude-haiku-5-5`  | USD 0.10 | USD 0.50 (prompts up to 100K tokens; USD 0.50 and 2.50 beyond) |
| Claude Opus 5.5   | `claude-opus-5-5`   | USD 4    | USD 20                                                         |

## Decision

- The live analyst uses `claude-sonnet-5-5`. Evals also run `claude-haiku-5-5` and `claude-opus-5-5`, and the default changes only on eval evidence, through a new ADR.
- Exact model ids, never date suffixes.
- Adaptive thinking, with the effort set explicitly: `medium` to start for multi-step tool use, then tuned by evals. Sonnet 5.5's default effort is `high`, so leaving it out would change cost and latency.
- The server-side refusal fallback is on (`fallbacks: "default"` with its beta header) unless Sebastian decides otherwise. Haiku 5.5 has no server-side fallback, so its eval runs handle refusals directly.
- The tools and system prompt are cached, and logs confirm `cache_read_input_tokens`. Judge grading in evals uses Message Batches (50% off).

## Consequences

- The eval report compares three price tiers on the same scenarios.
- Model behavior changes between versions: ids are pinned, CI uses recorded fixtures, and a prompt or model change requires an eval run.
- Anthropic's docs list `thinking.display: "updates"`, which streams progress notes between tool calls, for Sonnet 5.5 and Opus 5.5 but not Haiku 5.5. Haiku runs may show only tool-start statuses; confirm in M4.
- Prompt caching only applies above a model-dependent minimum prefix length. Check that the cached prefix is long enough in M4.
