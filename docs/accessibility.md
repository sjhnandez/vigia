# Accessibility statement (draft)

Vigía aims to conform to the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA, in English and Spanish. This statement is completed at launch with the results of the manual audits.

## Status

The application is under construction and hasn't been audited yet. At M0, the placeholder home page passes automated checks with no violations: axe with the WCAG 2.2 A and AA rules, in both languages, and Lighthouse accessibility 100.

## How it's tested

- Lint rules (jsx-a11y, strict set) on every change.
- axe in the end-to-end tests, in Chromium, Firefox, WebKit and a mobile viewport. Storybook's accessibility addon joins from M2.
- Keyboard-only journeys in the end-to-end tests: the skip link is the first tab stop and moves focus to the main content.
- Lighthouse accessibility at 100 as a CI gate.
- Manual passes each milestone with NVDA, Narrator and VoiceOver, logged in [qa/](qa/README.md).

## Commitments for v1

- Every chart has a one-sentence summary, a "view as table" toggle and keyboard-focusable data points. Meaning is never carried by color alone.
- The analyst's progress is announced through one polite live region; the final answer is announced once, and streamed tokens are never announced.
- Focus is managed for the analyst drawer and dialogs. Visible focus, reduced motion support, and `lang` following the locale.
- The demo video has captions.

## Feedback

Report accessibility problems as a GitHub issue in this repository.
