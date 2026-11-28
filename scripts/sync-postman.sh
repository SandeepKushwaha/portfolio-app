#!/usr/bin/env bash
# Synchronize Postman Collection from contracts/openapi.yaml
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
deno run -A "$SCRIPT_DIR/sync-postman.ts"
