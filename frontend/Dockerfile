# syntax=docker/dockerfile:1

# Stage 1: Build production assets and SSR bundle
FROM denoland/deno:alpine AS builder
WORKDIR /app

# Copy dependency configuration first to leverage Docker layer caching
COPY deno.json deno.lock vite.config.ts react-router.config.ts ./

# Cache and install dependencies
RUN deno install && deno cache npm:@react-router/serve@^7.2.0

# Copy application source code and public static assets
COPY app/ app/
COPY public/ public/

# Build client assets and SSR bundle
RUN deno task build

# Stage 2: Minimal, secure production runtime
FROM denoland/deno:alpine AS runner
WORKDIR /app

# Configure production environment variables
ENV NODE_ENV=production \
    PORT=3000

# Copy pre-cached Deno dependencies with non-root ownership
COPY --from=builder --chown=deno:deno /deno-dir /deno-dir

# Copy built server bundle, client assets, public assets, node_modules, and config with non-root ownership
COPY --from=builder --chown=deno:deno /app/build ./build
COPY --from=builder --chown=deno:deno /app/public ./public
COPY --from=builder --chown=deno:deno /app/node_modules ./node_modules
COPY --from=builder --chown=deno:deno /app/deno.json ./deno.json
COPY --from=builder --chown=deno:deno /app/deno.lock ./deno.lock
COPY --from=builder --chown=deno:deno /app/react-router.config.ts ./react-router.config.ts

# Run as non-root deno user (UID 1000)
USER deno

EXPOSE 3000

# Container healthcheck testing HTTP root endpoint
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

ENTRYPOINT ["deno"]
CMD ["task", "start"]
