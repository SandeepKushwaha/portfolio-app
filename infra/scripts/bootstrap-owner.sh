#!/usr/bin/env bash
# Bootstraps the single initial owner account in the local running backend.
set -euo pipefail

EMAIL="${1:-owner@kushwaha.dev}"
PASSWORD="${2:-Owner@12345}"
BASE_URL="${3:-http://localhost:8080}"

echo "Fetching CSRF token from ${BASE_URL}/api/v1/auth/csrf..."
COOKIE_JAR=$(mktemp)
trap 'rm -f "${COOKIE_JAR}"' EXIT

CSRF_JSON=$(curl -s -c "${COOKIE_JAR}" "${BASE_URL}/api/v1/auth/csrf")
CSRF_TOKEN=$(echo "${CSRF_JSON}" | grep -o '"token":"[^"]*' | cut -d'"' -f4)

echo "Submitting bootstrap request for owner: ${EMAIL}..."
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -c "${COOKIE_JAR}" -b "${COOKIE_JAR}" \
  -X POST "${BASE_URL}/api/v1/auth/bootstrap" \
  -H "X-CSRF-TOKEN: ${CSRF_TOKEN}" \
  -d "email=${EMAIL}&password=${PASSWORD}")

if [ "${HTTP_STATUS}" -eq 204 ]; then
  echo "Owner account [${EMAIL}] successfully bootstrapped!"
elif [ "${HTTP_STATUS}" -eq 403 ]; then
  echo "Bootstrap refused: Owner account already provisioned in database."
else
  echo "Bootstrap failed with HTTP status ${HTTP_STATUS}"
  exit 1
fi
