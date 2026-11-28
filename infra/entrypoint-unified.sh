#!/bin/sh
set -e

echo "================================================================="
echo "  Portfolio Unified Application Container Initialization"
echo "  Spring Boot 3.4.3 (Java 21) + React 19 SSR (Deno 2)"
echo "================================================================="

# Trap termination signals to shut down child processes gracefully
cleanup() {
  echo "Received termination signal. Shutting down services gracefully..."
  if [ -n "$FRONTEND_PID" ]; then
    kill -TERM "$FRONTEND_PID" 2>/dev/null || true
  fi
  if [ -n "$BACKEND_PID" ]; then
    kill -TERM "$BACKEND_PID" 2>/dev/null || true
  fi
  wait
  echo "All services stopped."
  exit 0
}

trap cleanup INT TERM

# 1. Database readiness check (if configured)
DB_HOST="${POSTGRES_HOST:-db}"
DB_PORT="${POSTGRES_PORT:-5432}"

if [ "$WAIT_FOR_DB" = "true" ] || [ -n "$SPRING_DATASOURCE_URL" ]; then
  echo "[INIT] Checking database connectivity at ${DB_HOST}:${DB_PORT}..."
  MAX_RETRIES=30
  COUNT=0
  until nc -z "$DB_HOST" "$DB_PORT" 2>/dev/null || [ $COUNT -ge $MAX_RETRIES ]; do
    echo "[INIT] Waiting for PostgreSQL database at ${DB_HOST}:${DB_PORT}... ($COUNT/$MAX_RETRIES)"
    sleep 2
    COUNT=$((COUNT + 1))
  done

  if [ $COUNT -ge $MAX_RETRIES ]; then
    echo "[WARN] Database not reachable within timeout. Backend may retry or start in degraded state."
  else
    echo "[INIT] Database is accepting connections!"
  fi
fi

# 2. Start Spring Boot Backend Service in background
echo "[INIT] Starting Spring Boot Backend API service..."
cd /app/backend
java org.springframework.boot.loader.launch.JarLauncher &
BACKEND_PID=$!
echo "[INIT] Backend process started with PID: $BACKEND_PID"

# 3. Wait for Backend Health Probe
BACKEND_HEALTH_URL="http://127.0.0.1:${SERVER_PORT:-8080}/api/v1/health"
echo "[INIT] Waiting for backend service readiness at $BACKEND_HEALTH_URL..."
MAX_BACKEND_RETRIES=30
BCOUNT=0
until wget -q -O - "$BACKEND_HEALTH_URL" 2>/dev/null | grep -q "UP" || [ $BCOUNT -ge $MAX_BACKEND_RETRIES ]; do
  sleep 1
  BCOUNT=$((BCOUNT + 1))
done

if [ $BCOUNT -ge $MAX_BACKEND_RETRIES ]; then
  echo "[WARN] Backend health probe timed out after 30s. Continuing startup..."
else
  echo "[INIT] Backend service is UP and healthy!"
fi

# 4. Optional Core Services Initialization: Owner Account Bootstrap
if [ "$BOOTSTRAP_OWNER" = "true" ] && [ -n "$OWNER_EMAIL" ] && [ -n "$OWNER_PASSWORD" ]; then
  echo "[INIT] Bootstrapping initial owner account for $OWNER_EMAIL..."
  BOOTSTRAP_URL="http://127.0.0.1:${SERVER_PORT:-8080}/api/v1/auth/bootstrap"
  wget -q -O - --post-data "email=${OWNER_EMAIL}&password=${OWNER_PASSWORD}" "$BOOTSTRAP_URL" 2>/dev/null || true
  echo "[INIT] Owner bootstrap invocation completed."
fi

# 5. Start React 19 / Deno 2 SSR Frontend Service
echo "[INIT] Starting React 19 / Deno 2 SSR Frontend service..."
cd /app/frontend
deno task start &
FRONTEND_PID=$!
echo "[INIT] Frontend process started with PID: $FRONTEND_PID"

echo "================================================================="
echo "  All services started successfully!"
echo "  - Frontend UI : http://localhost:${FRONTEND_PORT:-3000}"
echo "  - Backend API : http://localhost:${SERVER_PORT:-8080}"
echo "================================================================="

# Wait on background processes
wait "$BACKEND_PID" "$FRONTEND_PID"
