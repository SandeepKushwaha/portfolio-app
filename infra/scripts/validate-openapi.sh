#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
echo "Validating OpenAPI specification using redocly/cli:2.82.0..."

docker run --rm --mount "type=bind,source=$ROOT_DIR,target=/spec,readonly" redocly/cli:2.82.0 lint /spec/contracts/openapi.yaml --config=/spec/.redocly.yaml

echo "OpenAPI specification is valid."
