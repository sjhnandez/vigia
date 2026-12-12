---
description: Add an entry to the AI log in docs/ai-log.md
argument-hint: <what went wrong>
---

Add an AI log entry for: $ARGUMENTS

The AI log records substantive mistakes the AI made while building Vigía (docs/plan.md section 7.4). It's public, so be specific and plain about what went wrong.

1. Read docs/ai-log.md for the format and the last entry's number.
2. From the conversation, the diff and the PR, work out what was wrong, how it was caught (a test, a review, an eval, CI, or a person), the fix, and the lesson. If any of these is unclear, ask instead of guessing.
3. Append the entry with today's date and links to the PR or commit.
4. Log mistakes that reached a commit, a review or a test run, or that would have been costly. Skip slips fixed before they were committed.
