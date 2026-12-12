# 0018. Forms: React Hook Form and Zod

- Status: Accepted (default chosen without discussion; open to change through a new ADR)
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan section 3

## Decision

React Hook Form for forms (alert rules, incident notes), with Zod schemas shared by the client and the server.

Why: one source of validation.

## Consequences

The server validates every input with the same schema the form uses, and error messages go through next-intl in both languages.
