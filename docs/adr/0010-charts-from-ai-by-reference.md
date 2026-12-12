# 0010. Charts from the AI by reference

- Status: Accepted
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3 and 5.6

## Context

If the model can put numbers into a chart, it can chart numbers that no query returned, and a chart looks authoritative whether or not its data is real.

## Decision

Every data tool stores its result rows under an id and returns the id. `show_chart` names a stored result id, a chart type and the fields to plot, and the UI draws the chart from the stored rows. `submit_finding` cites its evidence by result id. Every id is validated.

## Consequences

- A chart can only show numbers a query returned, and evidence chips open the exact rows behind a claim.
- Results are stored (`tool_results`) for the life of the session, and chart specs are validated against the stored result's fields.
- Numbers in the answer text are a separate risk, which the grounding check covers.
