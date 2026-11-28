#!/usr/bin/env bash
# Helper script to execute gh CLI using Git Credential Manager credentials

if [ -z "$GH_TOKEN" ]; then
  TOKEN=$(printf "protocol=https\nhost=github.com\n" | git credential fill | grep '^password=' | cut -d'=' -f2)
  if [ -n "$TOKEN" ]; then
    export GH_TOKEN="$TOKEN"
  fi
fi

if command -v gh >/dev/null 2>&1; then
  gh "$@"
elif [ -x "/c/Program Files/GitHub CLI/gh.exe" ]; then
  "/c/Program Files/GitHub CLI/gh.exe" "$@"
else
  echo "Error: gh CLI not found" >&2
  exit 1
fi
