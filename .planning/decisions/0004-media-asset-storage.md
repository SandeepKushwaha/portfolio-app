# ADR 0004: Store validated raster media on a named volume

- **Status:** Accepted
- **Date:** 2026-12-07
- **Decision owners:** Product owner

## Context

The owner CMS needs image upload for profile branding and content covers. The backend and database run as separate Docker services. Arbitrary files must not be written into the application image, public web root, or database rows, and uploaded media becomes intentionally public when referenced by published content.

## Decision

- Store media metadata in PostgreSQL and bytes in a configurable filesystem directory mounted from a named Docker volume.
- Accept PNG and JPEG up to 5 MB. Decode and re-encode to a server-selected format, use generated UUID storage names, and ignore client filenames and MIME claims.
- Reject WebP until a maintained decoder is selected; reject SVG because it is active content and a sanitizer/serving policy is not established.
- Serve by UUID through the public API with the stored safe MIME type, `X-Content-Type-Options: nosniff`, and immutable cache headers.
- Back up and restore the media volume together with the PostgreSQL database.

## Consequences

- Docker Compose mounts `portfolio_media_data` at `/var/lib/portfolio/media`; the backend container's non-root user owns the directory.
- Local native runs default to `./data/media`; deployments can override `MEDIA_STORAGE_PATH`.
- Image uploads remain available without storing binary payloads in PostgreSQL. Recovery must restore metadata and matching files together.
- Supporting WebP or SVG requires an explicit decoder/sanitizer design and corresponding contract, tests, and threat-model updates.

## References

- [Backend architecture](../../docs/architecture/backend.md)
- [Backend security model](../phases/02-backend-platform/SECURITY.md)
