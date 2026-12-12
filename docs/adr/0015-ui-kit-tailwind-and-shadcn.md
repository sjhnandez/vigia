# 0015. UI kit: Tailwind CSS v4 tokens and shadcn/ui

- Status: Accepted (default chosen without discussion; open to change through a new ADR)
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3 and 5.8

## Decision

Tailwind CSS v4 for styling, with design tokens (color, type, spacing, radius, elevation) for light and dark themes, and shadcn/ui components built on Radix primitives.

Why: accessible primitives and an industry-standard stack.

## Consequences

- shadcn/ui copies component source into the repository, so we own and test those components.
- The tokens are defined in M2 from the chosen visual direction. M0 installs Tailwind with a placeholder theme for the skeleton.
