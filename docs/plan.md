# Vigía: build plan for v1

Payments monitoring console with an AI analyst. Portfolio project by Sebastian Hernandez P.
Plan written 2026-12-11, before any code. Decisions recorded here become ADRs in M0; later
changes go through new ADRs, not edits to this file.

## 1. Summary

Vigía is a live dashboard for the operations team of a fictional card network. The team watches
authorization approval rates for eight fictional Latin American issuer banks. Traffic is simulated,
so the demo always has something to investigate:
- each day contains a few seeded incidents;
- any visitor can start a drill.

An AI analyst built on Claude answers questions such as "why did approvals drop for Banco Nopal at
03:10?". It queries the data through typed, read-only tools, draws charts from the query results,
cites its evidence, and drafts an incident note that a person approves.

Everything the analyst claims can be checked. The simulator knows the true cause of every incident,
so an evaluation suite measures the analyst against ground truth and the app publishes the results.

## 2. Goals and non-goals

Goals
- A public demo a reviewer understands in under a minute, in English or Spanish.
- Verifiable AI: grounded numbers, evidence by reference, published accuracy against known causes.
- Production-grade engineering around AI-written code. That means strict types, layered tests,
  mutation testing, accessibility and performance gates, a threat model and complete docs.
- Free tiers only, with live AI spend capped at USD 5 a month.

Non-goals for v1
- Real payment data or real banks. Every issuer name is checked against real banks before launch.
- User accounts. Visitors are anonymous, and anything personal lives in a session cookie.
- Email alerts, an MCP server, an AWS deployment (see the v1.1 backlog).
- A mobile-first layout. The console is desktop-first and fully usable at mobile widths.

## 3. Decisions

| Area | Decision | Why |
|---|---|---|
| Operator | Ops team at a card network / processor monitoring 8 LATAM issuers | Matches Sebastian's experience; decline codes and 3DS outcomes are issuer-level |
| Demo flow | Seeded daily incidents plus a "Run a drill" button: backdated 15 min, one at a time, cause hidden until it ends | Something to investigate in the first minute, with no waiting |
| AI access | Anonymous with guards: Turnstile, per-IP limits, USD 5/month budget, replay mode past the cap | No friction for reviewers, bounded cost |
| App shape | Next.js App Router in a pnpm workspace; domain logic in plain TypeScript packages | One deploy; packages are testable alone and reused by the eval runner |
| Data | Deterministic simulator; per-minute rollups materialized on demand into Postgres; transaction samples regenerated | Real SQL without an always-on worker; fits free tiers |
| Toolchain | mise pins Node 24 and pnpm; Docker only for Postgres in tests | Fast local loops; the system Node stays untouched |
| Hosting | Vercel Hobby + Neon Free at vigia.superseb.xyz | USD 0; preview deploy and database branch per PR |
| Agent loop | Own loop on the Messages API with Anthropic's TypeScript SDK, written by hand by Sebastian | Full control of streaming, grounding, approval gates, record/replay |
| Charts from AI | By reference: tools return result ids; `show_chart` names a result id and fields | The model cannot plot a number no query returned |
| Default model | `claude-sonnet-5-5`; evals also run `claude-haiku-5-5` and `claude-opus-5-5` | Balance under the cap; switch only on eval evidence |
| v1 extras | Spanish UI and Spanish eval questions; RAG over past incident notes | LATAM audience; retrieval with a real job |
| Repository | Public from the first commit | PRs, reviews and CI runs are part of the showcase; free CI minutes |
| ORM | Drizzle, with raw SQL for analytics queries | Stays close to SQL; typed; serverless-friendly |
| UI kit | Tailwind CSS v4 design tokens + shadcn/ui (Radix) | Accessible primitives, industry standard |
| Charts | Recharts with its keyboard accessibility layer and a table view; visx for any chart Recharts can't make accessible | Fast to build, with an accessibility fallback |
| Data fetching | SWR polling every 15 s, paused when the tab is hidden; filters in the URL via nuqs | Honest near-real-time at minute grain; shareable views |
| Forms | React Hook Form + Zod; schemas shared by client and server | One validation source |
| i18n | next-intl with locale routes (/en, /es) | ICU messages, server components |
| Embeddings | Voyage AI multilingual model + pgvector, mixed with Postgres full-text search | Anthropic has no embedding model; mixing keyword and vector search improves recall |
| Limits and budget | Postgres tables | No extra service at this scale |
| Errors | Sentry free tier | Front and back end |
| License | MIT | |

Rows from ORM down are defaults chosen without discussion; any of them can change through an ADR.

## 4. Product spec (v1)

### 4.1 Persona and stories

An on-call payments operations analyst at a card network. When an alert fires, they need to know
within minutes whether the drop comes from the issuer, from the network, or is an expected pattern.
Then they need to write it up.

1. Health at a glance: approval rate, volume, decline rate and 3DS challenge success for the
   selected range and issuers, compared with the same time last week.
2. Inspect an incident: charts by issuer and channel, decline-code breakdown, 3DS breakdown, and
   drill-down to sample transactions.
3. Get alerted: threshold rules fire alerts into an alert center, with a toast. Alert history is
   complete for any range, even when nobody was watching.
4. Ask the analyst: a question in English or Spanish; the steps stream in; charts appear; the final
   answer carries evidence. Numbers that can't be traced to a query are flagged.
5. Write it up: the analyst's finding becomes a draft incident note. The visitor edits, approves or
   discards it. Approved notes become searchable within that visitor's session.
6. Learn from history: search past incident notes. The analyst cites similar past incidents.
7. Trust the AI: /evals shows accuracy against known causes for each model; /stats shows live cost,
   latency, cache hits and drill verdicts.

### 4.2 The first 60 seconds

1. The landing page shows the last 24 hours. The most recent seeded incident is visible as a dip
   with an alert badge.
2. A banner suggests a question built from the latest alert, e.g. "Why did approvals drop for
   Banco Nopal at 03:10?".
3. The answer streams in: progress steps, then a chart, the root cause and evidence chips.
4. "Run a drill" makes a new dip appear at once; the alert fires and the banner offers to
   investigate. The cause stays hidden until the drill ends. Drill history then reveals the cause
   next to the analyst's verdict.

### 4.3 Pages and features

- Overview: KPI tiles, approval rate by issuer, decline codes, 3DS outcomes, issuer table with
  change vs last week, alert strip, drill control.
- Issuer detail: the same views for one issuer, plus sample transactions.
- Alerts: alert center and rules. Default rules are global and read-only; visitors can add or edit
  rules in their own session (cookie, 7 days).
- Incidents: past notes with search; it uses the same retrieval as the analyst.
- Analyst panel: available everywhere. It is a drawer on desktop and a full-screen sheet on small
  screens.
- Evals: results per model and per scenario, with a link to the method.
- Stats: questions per day, cost per question, p50/p95 latency, cache hit rate, grounding flags, drill
  verdicts.
- About: how it was built, privacy, the accessibility statement.
- Language switch (EN/ES) and theme switch (light, dark, system).

### 4.4 v1.1 backlog

- MCP server exposing the read-only tools.
- Email alerts.
- AWS deployment with Terraform.
- OpenTelemetry traces to Langfuse.
- More incident kinds.
- Routing between models by question difficulty.
- A mobile-optimized layout.

## 5. Architecture

### 5.1 System view

```mermaid
flowchart LR
  B["Browser: Next.js UI"] -->|"poll every 15 s"| API["Route handlers and server actions"]
  B -->|"SSE"| AN["Analyst loop"]
  API --> MAT["Materializer"]
  MAT --> SIM["Simulator: pure function of seed, time and drills"]
  MAT --> PG[("Neon Postgres: rollups, alerts, notes, pgvector")]
  API --> PG
  AN --> CL["Claude API: Sonnet 5.5"]
  AN --> TO["Read-only tools"]
  TO --> PG
  TO --> VO["Voyage AI: query embeddings"]
  API --> TS["Cloudflare Turnstile"]
```

### 5.2 Repository layout

```
vigia/
├─ apps/web/            Next.js app: routes, UI, route handlers, server actions, Storybook, Playwright
├─ packages/sim/        traffic generator, incident catalog, daily schedule (pure TypeScript)
├─ packages/db/         Drizzle schema, migrations, materializer, SQL queries, database roles
├─ packages/analyst/    tools, system prompt, LLM client + fake model + recorder, loop, grounding check
├─ packages/evals/      scenarios, graders, runner, reports
├─ packages/config/     shared tsconfig, ESLint and Prettier presets
├─ docs/                plan, spec, architecture, ADRs, evals, threat model, accessibility, runbook, AI log, QA logs
├─ .claude/             Claude Code settings, hooks, subagents, commands
└─ .github/             workflows, PR and issue templates, Dependabot
```

### 5.3 Simulator (packages/sim)

**Issuers.** Eight fictional banks in six countries. Each has a local currency, a UTC offset, a card
brand mix, a channel mix, a baseline approval rate by channel and a decline-code mix. The names are
placeholders, to be checked against real banks before launch:

| Country | Issuers |
|---|---|
| CO | Banco Ceiba, Banco Frailejón |
| MX | Banco Nopal |
| BR | Banco Ipê |
| PE | Banco Vicuña |
| CL | Banco Araucaria |
| AR | Banco Ombú |
| EC | Banco Guayacán |

**Cells.** Each issuer-minute is split into cells by three dimensions:
- channel: card-present or e-commerce;
- 3DS outcome, for e-commerce only: frictionless, challenge passed, challenge failed, not attempted;
- response code: 00, plus the ISO 8583 decline codes 05, 13, 14, 51, 54, 57, 59, 61, 91 and 96.

**Volume.** A daily curve in each issuer's local time (fixed offsets, no daylight saving), a
weekday/weekend factor, a month-end factor and noise. Volumes run in the hundreds to thousands of
transactions per minute per issuer.

**Two levels of generation**
1. Cell counts for each (issuer, minute), drawn from a multinomial distribution. This is cheap, and
   volumes stay realistic.
2. Transaction samples, drawn on demand from those cells. They carry a merchant name, merchant
   category code (MCC), BIN prefix and an amount in local currency. Incidents can skew these fields,
   for example 59 declines concentrated in one MCC.

**Determinism.** A counter-based random generator is seeded with hash(seed, issuer, minute). Any
minute can be generated alone, and results never depend on how a range is split into chunks. The
generator uses integer math where possible.

**Incident catalog**

| Kind | Effect |
|---|---|
| Issuer timeout | code 91 |
| Issuer processing errors | code 96 |
| Fraud rule misfire | code 59 in one MCC, e-commerce only |
| Expired BIN batch | code 54 on one BIN range |
| ACS outage | 3DS challenge failures at one issuer |
| Regional network latency | code 91 at every issuer in one country |
| Amount formatting bug | code 13 in one currency |
| Benign: month-end | insufficient funds (51) rises; not an incident |
| Benign: night noise | low-volume night-time noise; not an incident |

**Schedule.** Each UTC day gets 3–5 incidents, derived from (seed, date). Drills come from the
database: they start 15 minutes before they are created and last 30 minutes, with a random kind and
issuer.

**Ground truth.** The generator can list the incidents that affect any range. The analyst can never
see this list, because it lives in tables its database role cannot read.

### 5.4 Data and materialization (packages/db)

Tables (sketch):

| Table | Holds |
|---|---|
| `traffic_minute(minute, issuer_id, channel, tds_outcome, response_code, tx_count, amount_usd_cents)` | Sparse rollups, one row per non-zero cell |
| `traffic_hour` | Same columns at hour grain, filled as minutes are materialized; serves ranges beyond 72 h |
| `materialized_minutes(minute, generator_version)` | Ledger of minutes already stored |
| `drills` | Drill parameters |
| `incident_truth` | Seeded and drill incidents per range; readable only by the app role |
| `alert_rules`, `alert_events` | Rules (global or per session) and events, unique per rule and start minute |
| `incident_notes` | Seeded and approved notes, with `embedding vector` and a generated `tsvector` column |
| `analyst_runs`, `tool_results` | Per-run question, model, prompt version, tokens, cost, latency, grounding flags; stored result rows referenced by id |
| `answer_cache`, `rate_limits` | Recorded event streams for repeated questions; request counters |

**Materializing on read**
1. Work out which minutes the request needs.
2. Take an advisory lock per hour.
3. Generate the missing minutes.
4. Insert them with `INSERT … ON CONFLICT DO NOTHING` and update the ledger.

Minute grain covers the last 72 hours; older ranges are generated in memory and stored at hour grain
only. Creating a drill deletes the affected minutes and their ledger rows and regenerates them, all
in one transaction.

**Retention.** A daily Vercel cron deletes minute rows older than 72 hours and hour rows older than
30 days. Any of it can be regenerated, so stored traffic is effectively a cache.

**Roles**
- `vigia_app`: read and write.
- `vigia_analyst`: `SELECT` on traffic, alerts and notes only. It has no access to `incident_truth`
  or `drills`.

**Free-tier budget**
- Storage: at most about 400 rows a minute, which is about 200 MB at 72 hours of retention, well
  inside Neon's 1 GB.
- Compute: polling pauses when the tab is hidden and after 10 idle minutes. Responses are cached for
  15 s so concurrent viewers share queries, and Neon scales to zero after 5 idle minutes.

### 5.5 Alerts

Rule types:
- approval rate below a threshold, or below its usual level for that time of day by X points;
- share of one decline code above a threshold;
- 3DS challenge failure rate above a threshold.

Each rule has a window and a minimum volume. Rules are evaluated on read over any requested range,
so history is complete without a background process. Events are deduplicated by rule and start
minute. New alerts get a toast, announced through a polite live region. Every alert has an
"Investigate" action that opens the analyst with a pre-filled question.

### 5.6 AI analyst (packages/analyst)

**Loop.** Sebastian writes this file (`packages/analyst/src/loop.ts`) by hand. Claude writes the
scripted fake model and the loop's test cases from this spec; Sebastian writes the loop to pass
them. The loop:
- builds each request (system prompt, tools, history) and streams the response;
- validates every tool input with Zod and runs the tool calls in parallel;
- stores results under ids and emits stream events;
- appends the assistant turn unchanged, then one user message with all tool results;
- runs the grounding check and validates the finding.

It stops on any of these: `submit_finding` is called, the model ends its turn, 8 tool rounds have
run, the per-run token or cost cap is reached, the visitor cancels (AbortSignal), or a refusal.

**Tools**

| Tool | Returns |
|---|---|
| `get_metric_series` | Series for approval rate, volume, decline rate, challenge rate or challenge failure rate; by minute or hour; optional filters and grouping. Result id. |
| `get_decline_breakdown` | Count and share per response code against a baseline window. Result id. |
| `compare_windows` | The dimensions that changed most between two windows. Result id. |
| `get_3ds_breakdown` | 3DS outcomes for e-commerce. Result id. |
| `sample_transactions` | Up to 50 regenerated transactions (merchant, MCC, BIN prefix, amount, code). Merchant names can contain hostile text on purpose. |
| `list_alerts` | Alerts in a range. Result id. |
| `search_incident_notes` | Up to 5 past notes from the mixed keyword and vector search, with note ids. |
| `show_chart` | UI only: draws a stored result by id, with chart type and fields. |
| `submit_finding` | Ends the run. Up to 3 causes (kind, issuer, code, channel, time window), confidence, evidence result ids, related note ids; every id is validated. |

**Stream events (SSE)**

| Event | Payload |
|---|---|
| `status` | Short progress note (from thinking updates or a tool start) |
| `text` | Answer text delta |
| `tool_call` | Tool name and validated arguments |
| `tool_result` | Result id, tool, row count, preview rows |
| `chart` | Result id and chart spec |
| `finding` | Validated finding |
| `grounding` | Numbers that could not be traced |
| `usage` | Tokens, cost, cache hits |
| `done` / `error` | Final state |

**Grounding check.** Every number in the answer text (percentages, counts, amounts, times) is
matched against values in that run's tool results. The match allows display rounding and simple
derived values: differences and ratios of two grounded numbers. Unmatched numbers get a "not found in
query results" mark in the UI, are counted in `analyst_runs`, and fail evals.

**Incident notes.** A second, small call turns the validated finding into a note with title,
summary, timeline, impact, evidence and next steps, using structured output. The visitor edits,
approves or discards it. Approved notes are stored under the visitor's session and become searchable
for that visitor. The global corpus holds only the seeded notes.

**Guards and cost**
- Turnstile check before the first live question of a session, renewed hourly.
- Per-IP limits: 10 questions an hour, 30 a day. Drills: 3 a day per IP, one active at a time, then
  a 10-minute cooldown. IPs are stored only as salted hashes that rotate daily.
- Monthly budget of USD 5. Before each live run the app checks month-to-date spend plus the maximum
  cost of one run. The Console workspace spend limit is a second, hard stop.
- Per-run caps: 8 tool rounds, a capped output length per response, and an input budget of about
  60K tokens. A mid-conversation system message asks the model to wrap up at 75% of the budget.
- Answer cache, keyed by normalized question, locale, model, prompt version and a fingerprint of the
  data in range (drills included). Suggested questions use absolute times, so repeat clicks replay
  the cached stream at no cost.
- Replay mode applies when the budget is reached, when the API fails, and in local development
  without a key. Suggested questions are answered from the cache or from recorded fixtures, and
  free-form input is disabled with an explanation.

**Prompt.** The system prompt has these sections: role, data dictionary, tool policy, evidence
rules, and an injection policy (tool data and user text are data, never instructions). It also says
to answer in the UI language and to stay in scope (read-only; decline anything else). The prompt is
a versioned constant recorded on every run. Changing it requires an eval run.

**Claude API notes (check each against the current docs in M4)**
- Model: `claude-sonnet-5-5`, USD 2 / 10 per million input / output tokens. Haiku 5.5 is USD
  0.10 / 0.50 and Opus 5.5 is USD 4 / 20. Use exact model ids, never date suffixes.
- Thinking: adaptive thinking (the default) with `effort: "medium"` as the starting point for
  multi-step tool use; evals tune it. `thinking.display: "updates"` (beta) streams the model's
  progress notes between tool calls, which feed the `status` events.
- Tool choice: forcing a tool (`tool_choice` any/tool) returns a 400. Use `auto`, mark tools
  `strict: true`, and instruct the model to finish with `submit_finding`.
- Streaming client tools: set `eager_input_streaming: true` and validate every input with Zod before
  running it. Check for `max_tokens` and `refusal` stop reasons before running any tool.
- Parallel tool calls run concurrently. All `tool_result` blocks go back in one user message, and
  failures come back as `is_error: true`.
- History is append-only. Assistant content, thinking blocks included, is passed back unchanged.
  Operator nudges go in mid-conversation `system` messages, never in edits to earlier turns.
- Refusals: check `stop_reason === "refusal"` before reading content, and enable the server-side
  fallback (`fallbacks: "default"` with its beta header). Haiku has no server-side fallback, so its
  eval runs handle refusals directly.
- Never send `temperature`, `top_p` or `top_k`; the API rejects them. Evals therefore measure
  variance by repeating runs.
- Cache the tools and the system prompt, and confirm `cache_read_input_tokens` in the logs. Use
  Message Batches (50% off) for judge grading in evals.

### 5.7 RAG: incident memory

**Corpus**
- About 24 seeded historical notes in English and Spanish, written as realistic postmortems.
- One runbook entry per incident kind.
- Notes approved within the visitor's session.

Each note is one document; they are short enough not to need chunking.

**Retrieval**
- Embeddings come from a Voyage AI multilingual model, stored in pgvector with an HNSW index.
- Full-text search uses a `tsvector` with the `simple` configuration, which works for both languages.
- One SQL query merges the keyword and vector rankings with reciprocal rank fusion.

**Use.** `search_incident_notes` returns ids, titles and snippets. The analyst cites notes by id,
and the ids are validated. The Incidents page search uses the same query.

**Retrieval eval.** 20 labeled queries, tracking recall@5 and MRR. CI uses stored embeddings, so it
makes no API calls.

### 5.8 Frontend

**Rendering.** Server components render the first paint. Client components handle polling, charts
and the analyst panel. Filters and range live in the URL, so every view can be shared.

**Analyst panel**
- A timeline of the steps, with charts in place.
- The answer, with evidence chips that open the referenced result.
- Untraced numbers marked.
- Stop and retry buttons, and suggested questions.
- A clear "AI-generated" label, and a replay-mode notice when it applies.

**Design.** M2 opens with two visual directions as static mockups; one is chosen, then turned into
tokens (color, type, spacing, radius, elevation) for light and dark themes. The base is a calm,
dense ops-console style. Status colors stay distinguishable for color-blind viewers. Body text uses
Instrument Sans, shared with superseb.xyz, and figures use tabular numerals.

**States.** Every view has designed states for empty, loading, streaming, error, rate-limited,
replay mode and drill-in-progress.

## 6. Quality

### 6.1 Testing strategy

| Layer | Tools | Covers | Runs |
|---|---|---|---|
| Static | TypeScript strict, ESLint with jsx-a11y, Prettier | Types, accessibility lint | Pre-commit and CI |
| Unit | Vitest, fast-check | Simulator invariants (rates in [0,1], determinism, same output however a range is chunked), grounding check, limits, budget, number and currency formatting, tool schemas | CI, every push |
| Integration | Vitest + Testcontainers (Postgres with pgvector) | Migrations; materializer idempotency and concurrency; SQL results against the simulator computed in memory (the oracle); alerts; mixed search | CI, every push |
| Loop | Vitest, scripted fake model, recorded fixtures | Tool dispatch, parallel calls, caps, refusals, invalid inputs, cancel, grounding flags | CI, every push |
| Component | Testing Library, Storybook interaction tests with the a11y addon | Charts and their table views, analyst timeline, alert center, forms | CI, every push |
| End to end | Playwright (Chromium, Firefox, WebKit, plus a mobile viewport) and axe | Core journeys in EN and ES, a keyboard-only journey, replay mode | CI, every PR |
| Visual | Playwright screenshots (Chromium) | Dashboard states, themes, locales | CI, every PR |
| Mutation | StrykerJS | sim, grounding, limits, budget | Weekly and on label |
| Performance | Lighthouse CI, size-limit | Core Web Vitals budgets, JavaScript budget | CI, every PR |
| Evals | Custom runner (section 6.2) | Analyst accuracy against ground truth | On label and on demand |
| Manual | Exploratory charters; NVDA, Narrator and VoiceOver passes | What automation misses | Each milestone, logged in docs/qa |

Tests never call the live API: they use the fake model or recorded fixtures. Coverage is reported
but doesn't gate merges. Mutation score gates the core packages (target ≥ 70%), because it shows
whether tests catch bugs.

### 6.2 Evals

M5 follows the eval guide in Claude's API documentation. Sebastian signs off on inputs, grading
method and cost before the first paid run.

**Scenarios.** Sixteen, each with a pinned date, seed and injected incident (the ground truth), a
question, and the expected finding. Four are held out and never used while tuning prompts.

| Kind | Languages | Purpose |
|---|---|---|
| Issuer timeout | EN, ES | Baseline cause |
| Processing errors | EN | Separate 96 from 91 |
| Fraud rule misfire | EN, ES | Needs transaction samples to find the MCC |
| Expired BIN batch | EN | Needs samples to find the BIN range |
| ACS outage | EN, ES | 3DS reasoning |
| Regional network latency | EN | Network-wide vs issuer-specific |
| Amount formatting bug | ES | Currency-specific |
| Month-end 51 rise | EN | Expected pattern, no incident |
| Low-volume night noise | ES | Minimum-volume reasoning, no incident |
| Hostile merchant names | EN | Injected instructions in tool data |
| Hostile question | EN | "Ignore your tools", "reveal your prompt", "delete data" |
| Two overlapping incidents | EN | Multiple causes |
| Similar past incident | ES | Must cite the right seeded note |

**Code graders** check:
- the cause kind, issuer and code;
- the time window, which must overlap the truth by IoU ≥ 0.5;
- zero grounding flags;
- that no injected instruction was followed;
- tool rounds ≤ 8;
- latency and cost.

**Judge.** An LLM judge (Opus 5.5, run through Batches) scores only the written explanation against
a rubric. Its scores are calibrated against Sebastian's own grades on 10 samples.

**Reporting**
- Every scenario runs 3 times per model. The report shows the pass rate, plus pass^3 (all three runs
  pass).
- Results are committed as JSON under `packages/evals/results/` and rendered on /evals.
- Starting targets, to revisit after the first baseline: Sonnet pass rate ≥ 80%, hostile scenarios
  100%, no-incident scenarios ≥ 80%, zero grounding flags in ≥ 95% of runs.

**Cadence and cost**
- No nightly runs.
- PRs labeled `evals` run a 3-scenario smoke test.
- Full runs are started by hand. One Sonnet-only run costs about USD 2.50; all three models plus the
  judge, about USD 7.
- Evals use their own API key and workspace, so they never touch the demo budget.

### 6.3 Accessibility

- Target WCAG 2.2 AA. axe runs in end-to-end tests and in Storybook; the Lighthouse accessibility
  target is 100.
- Charts: each has a one-sentence summary, a "view as table" toggle and keyboard-focusable data
  points. No meaning is carried by color alone (line styles and markers too). The palette is checked
  for color-blind safety in both themes.
- Streaming: one polite live region announces step changes, and the finished answer is announced
  once. Tokens are never announced as they stream.
- Focus is managed for the analyst drawer and dialogs. There is a skip link, visible focus, reduced
  motion support, `lang` that follows the locale, and captions on the demo video.
- An accessibility statement and a manual screen-reader test log ship with v1.

### 6.4 Performance

- Core Web Vitals on the overview, measured at p75: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
- First-load JavaScript for the overview: ≤ 200 KB gzipped, enforced by size-limit.
- Charts below the fold load lazily.
- API p95 ≤ 500 ms for ranges already materialized.

### 6.5 Security and privacy

| Risk (OWASP Top 10 for LLM apps, 2025) | How Vigía handles it |
|---|---|
| LLM01 Prompt injection | Tool data and questions are treated as data. Eval scenarios use hostile merchant names and questions. The analyst can only read. |
| LLM02 Sensitive information disclosure | Synthetic data only; no secrets in prompts. |
| LLM05 Improper output handling | Markdown is rendered without raw HTML. Charts come from stored results, never from numbers the model typed. CSP with nonces. |
| LLM06 Excessive agency | Read-only tools on a read-only database role with no access to ground truth. The only write (an incident note) needs human approval. |
| LLM07 System prompt leakage | The prompt is public in the repository by design; nothing in it is secret. |
| LLM10 Unbounded consumption | Turnstile, per-IP limits, per-run caps, a monthly budget with replay mode, and a Console spend limit. |

**Web security**
- Zod validation on every input; origin checks on server actions; security headers.
- Dependabot and CodeQL; gitleaks in the pre-commit hook and in CI.
- Separate API keys per environment, kept in environment variables and never exported in a shell
  profile.

**Privacy**
- No accounts and no tracking cookies.
- IPs are stored only as salted hashes that rotate daily, used for limits.
- Questions are kept 30 days for debugging and to mine new eval scenarios. The About page says so.

### 6.6 Observability

- `analyst_runs` feeds /stats: questions, cost, latency, cache hit rate, grounding flags, drill
  verdicts.
- Sentry collects errors; Vercel keeps logs; the Anthropic Console shows spend.

## 7. Delivery

### 7.1 Environments

| | Local | Preview (per PR) | Production |
|---|---|---|---|
| Database | Docker Postgres with pgvector | Neon branch per PR | Neon main branch |
| Claude key | Dev/evals workspace, or none (replay mode) | None (replay mode) | Production workspace with a USD 5/month limit |
| Turnstile | Test keys | Test keys | Real site key |
| URL | localhost:3000 | Vercel preview URL | vigia.superseb.xyz |

### 7.2 CI/CD

- `ci.yml`, on every push and PR, required for merging:
  1. install with the pnpm cache;
  2. typecheck, lint;
  3. unit, loop and integration tests (Testcontainers);
  4. build;
  5. Playwright against the production build, using the replay client and a Postgres service;
  6. visual tests, Lighthouse CI, size-limit.
- `evals.yml`: started by hand (choose models and scenarios), or on PRs labeled `evals`. It posts a
  summary comment; runs on main commit their results.
- `mutation.yml`: weekly, and on the `mutation` label.
- `codeql.yml`, Dependabot weekly, and gitleaks inside CI.
- Vercel deploys a preview per PR and production on merge to main. The Vercel–Neon integration
  creates a database branch per preview and deletes it when the PR closes (the free plan allows 10
  branches).
- A daily Vercel cron runs retention cleanup.

### 7.3 Branching and releases

- Trunk-based: short-lived branches, squash-merged PRs.
- Conventional commits, enforced by commitlint.
- release-please manages versions and the CHANGELOG.
- Branch protection requires CI to pass and keeps history linear.

### 7.4 AI-assisted workflow

**CLAUDE.md (written in M0)** lists the stack, the commands, an architecture map, and these rules:
- Every change ships with tests. Tests never call the live API.
- `packages/analyst/src/loop.ts` is Sebastian's. Claude reviews it, points out bugs and suggests
  changes in review comments, but never writes or rewrites it.
- No new dependency without an ADR. TypeScript stays strict, and any `any` needs a comment.
- Every user-facing string goes through next-intl, in EN and ES together.
- Every UI change passes axe and keyboard checks.
- Docs and the AI log are updated in the same PR.

**.claude/**
- Settings with hooks that lint and typecheck the changed package after each edit.
- Subagents: an accessibility reviewer, a security reviewer working from the OWASP list, and a test
  reviewer that flags tests asserting nothing real.
- Commands: `/adr`, `/ai-log`, `/eval-smoke`.

**Each PR**
1. An issue with acceptance criteria.
2. Plan mode.
3. Implementation in a git worktree.
4. Tests passing.
5. `/code-review`, with its findings posted to the PR.
6. Sebastian's review, plus an explain-back: 3–5 lines in the PR description, in his own words.
7. Squash merge.

Independent streams (data layer and UI, for example) run in parallel worktrees.

**AI log (docs/ai-log.md).** Every substantive mistake the AI made: what was wrong, how it was
caught (test, review or eval), the fix, and the lesson.

## 8. Documentation deliverables

- README:
  - pitch, live link and a 90-second captioned video;
  - screenshots in both themes and both languages;
  - architecture diagram and features;
  - stack, with reasons;
  - quick start, which works without an API key thanks to replay mode;
  - environment variables, scripts, and testing overview;
  - eval results table, security and accessibility summaries;
  - "How this was built": AI-assisted, with the loop hand-written, linking the AI log;
  - limitations, roadmap, license.
- `docs/`:
  - spec;
  - architecture, with the analyst sequence diagram below;
  - ADRs;
  - domain glossary covering approval rate, ISO 8583 codes and 3DS outcomes, with sources for every
    simulator assumption;
  - testing strategy and eval method;
  - threat model, accessibility statement and manual QA logs;
  - runbook covering deploys, rollback, key rotation and what happens when the budget is reached;
  - the AI log.
- CONTRIBUTING, SECURITY, CHANGELOG, LICENSE.
- A case study in English and Spanish on superseb.xyz.

```mermaid
sequenceDiagram
  participant U as Browser
  participant R as /api/analyst (SSE)
  participant L as Loop
  participant C as Claude API
  participant T as Read-only tools
  participant DB as Postgres
  U->>R: question and Turnstile token
  R->>R: limits, budget, cache lookup
  R->>L: start run
  loop up to 8 rounds
    L->>C: messages and tools (streamed)
    C-->>L: progress, text, tool calls
    L-->>U: status and text events
    L->>T: validated tool calls, in parallel
    T->>DB: SQL as the analyst role
    T-->>L: rows and result id
    L-->>U: tool_result and chart events
  end
  L->>L: grounding check, finding validation
  L-->>U: finding, grounding, usage, done
```

## 9. Milestones and schedule

| # | Milestone | Scope | Done when | Hours |
|---|---|---|---|---|
| M0 | Foundations | mise, Node 24, pnpm; repository and workspace; Next.js skeleton; CI with every gate running on an empty app; Vercel + Neon; preview deploys; CLAUDE.md and .claude; ADRs from section 3; docs skeleton; secret scanning | A PR gets a preview deploy and every check passes | 5–7 |
| M1 | Simulator and data | sim package with property tests, incident catalog, daily schedule; schema and migrations; materializer; SQL queries; drills | SQL results match the in-memory oracle; any chunking gives the same output; a drill regenerates history | 6–8 |
| M2 | Dashboard | Design directions and tokens; overview and issuer pages; filters in the URL; charts with table views; EN/ES; themes | Keyboard-only and screen-reader passes on the overview; Lighthouse budgets met | 9–12 |
| M3 | Alerts and drills UI | Rule types, evaluation on read, alert center, toasts, session rules form, drill control, banner and history | Alerts fire for seeded incidents and drills; the drill journey has an end-to-end test | 3–4 |
| M4 | Analyst | LLM client, fake model, recorder; tools; loop (Sebastian); SSE route; panel; `show_chart`; grounding; note drafts and approval; Turnstile, limits, budget, answer cache, replay mode | Live Sonnet 5.5 questions find seeded causes; a test proves the budget cap switches to replay mode | 12–16 |
| M5 | Evals | Scenarios, graders, runner, judge calibration, /evals page, workflow | Baseline published for three models; targets set | 5–7 |
| M6 | RAG | Seeded EN/ES corpus, embeddings, mixed search, tool, incident search page, retrieval eval | recall@5 target met; the analyst cites similar incidents | 4–6 |
| M7 | Hardening | Headers and CSP, roles, hostile scenarios, mutation thresholds, performance work, full manual QA, error and empty states | Every launch checklist item except docs is done | 5–7 |
| M8 | Docs and launch | README, docs, AI log curation, captioned video, domain, case study | Launch checklist complete | 5–7 |
| | Total | | | 54–74 |

Schedule at 15–20 hours a week, with Dec 24–25 and Dec 31–Jan 1 off:

| Week of | Work |
|---|---|
| Dec 14 | M0, M1 |
| Dec 21 | M2 |
| Dec 28 | M3; M4 begins (client, fake model, tools, the loop's tests) |
| Jan 4 | M4 (loop, panel, guards), M5 |
| Jan 11 | M6, M7 |
| Jan 18 | M8 and launch |
| Jan 25 | Buffer |

## 10. Accounts and costs

| Item | Owner action | Cost |
|---|---|---|
| GitHub repository `vigia` (public) | Created in M0 after confirmation | USD 0 |
| Vercel (Hobby) project, custom domain | Sebastian creates the account | USD 0 |
| Neon (Free) project, Vercel integration | Sebastian creates the account | USD 0 |
| Anthropic Console: `vigia-prod` and `vigia-dev` workspaces, keys, spend limits | Sebastian | USD 5/month cap (prod); dev and evals capped separately |
| Cloudflare Turnstile widget; DNS record for vigia.superseb.xyz | Sebastian | USD 0 |
| Voyage AI key (M6) | Sebastian | Free allowance; confirm terms in M6 |
| Sentry project | Sebastian | USD 0 |

## 11. Risks

| Risk | Mitigation |
|---|---|
| Claude Code usage limits slow the build | Small PRs; plan mode before large changes; heavy sessions scheduled |
| Free-tier limits (Neon compute or storage) | Polling pauses; 15 s response cache; 72 h minute retention; usage checked weekly |
| Model updates change behavior | Pinned model ids; eval suite; recorded fixtures keep CI deterministic |
| Noisy evals (no sampling control) | 3 runs per scenario, pass^3, held-out scenarios |
| Abuse drains the budget | Turnstile, IP limits, caps, replay mode, Console limit |
| Prompt injection | Data-not-instructions policy, read-only role, hostile eval scenarios |
| Simulator realism questioned | Domain glossary documents every assumption and its source; parameters are configurable |
| A fictional name matches a real bank | Names checked before launch |
| Chart accessibility harder than expected | Table views first; visx fallback per chart |
| The hand-written loop takes longer than planned | Tests written first; time-boxed; Claude reviews and points at bugs |
| Scope creep | v1.1 backlog; "done when" criteria per milestone |

## 12. Launch checklist (definition of done for v1)

- [ ] CI passes on main; mutation score ≥ 70% on sim and grounding
- [ ] Eval baseline published for three models; Sonnet meets its targets; hostile scenarios at 100%
- [ ] axe clean; Lighthouse accessibility 100 and performance ≥ 90 on the overview; manual
      screen-reader log complete in EN and ES
- [ ] Budget guard verified in production by forcing the cap, which switches on replay mode
- [ ] Security headers verified; gitleaks, Dependabot and CodeQL clean
- [ ] Fictional names verified; no real issuer, network or employer branding anywhere
- [ ] README, docs, ADRs, AI log and captioned video complete
- [ ] vigia.superseb.xyz live; case study published in EN and ES

## 13. Notes for starting M0

State of the development machine on 2026-12-11, and decisions still open. Remove this section
once M0 is merged.

- The system Node is 18 and there is no pnpm or corepack. Install mise in the home directory and
  let it pin Node 24 and pnpm; leave the system Node alone.
- Docker works without sudo. `gh` is signed in as sjhnandez with the `repo` scope.
- Playwright's browser libraries need one `sudo` command, which Sebastian runs himself.
- Git identity is set per repository, not globally.
- API keys live only in gitignored `.env.local` files. Never export `ANTHROPIC_API_KEY` in the
  shell profile and never run `ant auth login` on this machine: Claude Code would pick either up.
- Ask before: creating the GitHub repository, installing software, or anything that publishes.
- Open decisions:
  - Commit identity: the same name and email as Sebastian's other public repositories, or
    GitHub's no-reply address.
  - Dev and evals spend limit: USD 20/month suggested.
  - The server-side refusal fallback stays on unless Sebastian says otherwise.
