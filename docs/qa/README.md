# Manual QA logs

What automation misses: exploratory charters and screen-reader passes, run at the end of each milestone and logged here as `mN.md` (for example `m2.md`).

## Screen-reader matrix

| Screen reader | Browser            | Platform      |
| ------------- | ------------------ | ------------- |
| NVDA          | Firefox and Chrome | Windows       |
| Narrator      | Edge               | Windows       |
| VoiceOver     | Safari             | macOS and iOS |

Run each pass in English and in Spanish.

## Template

```markdown
# Mn manual QA (YYYY-MM-DD)

## Charter: <what to explore, and why>

- Setup: <build or URL, browser, screen reader, language, theme>
- Notes: <what was tried and what happened>
- Issues: <links to the issues filed>

## Screen-reader pass

| Journey | NVDA      | Narrator  | VoiceOver | Notes |
| ------- | --------- | --------- | --------- | ----- |
| ...     | pass/fail | pass/fail | pass/fail | ...   |
```
