#!/bin/sh
# Runs a command with the tool versions pinned in mise.toml (Node, pnpm, gitleaks).
# Git hooks and Claude Code hooks can start without mise on PATH (for example a
# commit made from an editor's UI), so they go through this wrapper.
set -eu
if command -v mise >/dev/null 2>&1; then
  exec mise exec -- "$@"
elif [ -x "$HOME/.local/bin/mise" ]; then
  exec "$HOME/.local/bin/mise" exec -- "$@"
fi
exec "$@"
