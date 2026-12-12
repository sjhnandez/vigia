# Product spec

What Vigía does for whom. This page starts from section 4 of the [v1 plan](plan.md) and is updated as features ship; the plan itself stays as written.

## Persona

An on-call payments operations analyst at a fictional card network. When an alert fires, they need to know within minutes whether a drop in approvals comes from the issuer, from the network, or is an expected pattern, and then write it up ([ADR 0002](adr/0002-operator-and-domain.md)).

## Stories

| #   | Story                                                                                                                    | Milestone | Status      |
| --- | ------------------------------------------------------------------------------------------------------------------------ | --------- | ----------- |
| 1   | Health at a glance: approval rate, volume, decline rate and 3DS challenge success, compared with the same time last week | M2        | Not started |
| 2   | Inspect an incident: charts by issuer and channel, decline codes, 3DS outcomes, sample transactions                      | M2        | Not started |
| 3   | Get alerted: threshold rules, an alert center and toasts, with complete history for any range                            | M3        | Not started |
| 4   | Ask the analyst in English or Spanish, with streamed steps, charts and evidence                                          | M4        | Not started |
| 5   | Write it up: the analyst's finding becomes a draft incident note that the visitor edits and approves                     | M4        | Not started |
| 6   | Learn from history: search past incident notes, and the analyst cites similar ones                                       | M6        | Not started |
| 7   | Trust the AI: /evals shows accuracy per model, /stats shows cost, latency, cache hits and drill verdicts                 | M5        | Not started |

## The first 60 seconds

1. The landing page shows the last 24 hours, with the most recent seeded incident visible as a dip with an alert badge.
2. A banner suggests a question built from the latest alert.
3. The answer streams in: progress steps, a chart, the root cause and evidence chips.
4. "Run a drill" makes a new dip appear at once. Its cause stays hidden until the drill ends; then drill history shows the cause next to the analyst's verdict ([ADR 0003](adr/0003-demo-flow-seeded-incidents-and-drills.md)).

## Pages

Overview, Issuer detail, Alerts, Incidents, the Analyst panel (a drawer on desktop, a full-screen sheet on small screens), Evals, Stats and About, each in English and Spanish, with light, dark and system themes. Plan section 4.3 has the details.

M0 ships only a placeholder home page in both languages.

## States

Every view gets designed states for empty, loading, streaming, error, rate-limited, replay mode and drill in progress (from M2).
