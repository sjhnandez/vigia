#!/bin/sh
# PostToolUse hook: after Claude edits a file, lint that file and typecheck its package.
# Failures exit with code 2, which hands the output back to Claude. Logic lives in
# scripts/check-packages.mjs, shared with the pre-commit hook.
cd "$CLAUDE_PROJECT_DIR" || exit 0
exec ./scripts/with-tools.sh node scripts/check-packages.mjs --hook
