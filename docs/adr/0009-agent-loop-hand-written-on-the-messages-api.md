# 0009. Agent loop: hand-written by Sebastian on the Messages API

- Status: Accepted
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3, 5.6 and 7.4

## Context

The analyst streams progress, runs read-only tools in parallel, checks that every number it states came from a query, stops at hard caps, and must replay recorded runs when the budget runs out. The loop is the heart of the project, and the showcase claims engineering judgment around AI-written code, so the core should be written by a person.

## Decision

- The loop is our own code on the Messages API, using Anthropic's TypeScript SDK, in `packages/analyst/src/loop.ts`.
- Sebastian writes that file by hand. Claude writes the scripted fake model and the loop's test cases from the spec, Sebastian writes the loop to pass them, and Claude reviews it, pointing out bugs and suggesting changes in review comments. Claude never writes or rewrites the file.
- The loop builds each request (system prompt, tools, history) and streams the response. It validates every tool input with Zod, runs the tool calls in parallel, stores the results under ids, and emits stream events. It appends the assistant turn unchanged, then one user message with all the tool results. At the end it runs the grounding check and validates the finding.
- It stops when `submit_finding` is called, the model ends its turn, 8 tool rounds have run, the per-run token or cost cap is reached, the visitor cancels (an `AbortSignal`), or the model refuses.

## Consequences

- Every request, event and stop reason is under our control and testable with the fake model; replay mode reuses the recorder.
- More code to get right (streaming, parallel tools, refusals, caps), and it sits on the schedule's critical path in M4.
- API behavior to confirm in M4 against the current docs (plan section 5.6). As of 2026-12-11, Anthropic's docs say:
  - Forcing a tool with `tool_choice` returns a 400 on Sonnet 5.5 and Opus 5.5, so the loop uses `auto`, `strict` tools and a prompt that ends with `submit_finding`.
  - Non-default `temperature`, `top_p` and `top_k` values are rejected.
  - The loop checks the `max_tokens` and `refusal` stop reasons before running any tool.
  - History is append-only, thinking blocks included, and operator nudges go in mid-conversation `system` messages.

## Alternatives considered

- The SDK's Tool Runner drives the loop for you, with per-turn hooks. Anthropic's tool-use docs recommend a manual loop when you need human approval, custom logging or conditional execution, and the analyst needs all three. It would also hide the code this project wants to show.
- Managed Agents: Anthropic hosts the loop and a sandbox per session. The analyst needs no sandbox, its tools read our database, and replay mode and the budget guard must sit in our request path.
- Claude Agent SDK: a coding-agent harness with built-in file and shell tools, none of which the analyst should have.
