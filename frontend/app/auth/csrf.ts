/**
 * Contract-driven CSRF token acquisition for owner authentication and mutating operations.
 *
 * Rules:
 * 1. Tokens are held in-memory ONLY during the application lifecycle.
 * 2. NEVER persist tokens in localStorage, sessionStorage, or client-writable cookies.
 * 3. Invalidate or force-refresh before login, upon session rotation, or on 401/403 errors.
 */

import { apiRequest } from "../api/client.ts";

export interface CsrfTokenResponse {
  headerName: string;
  token: string;
  parameterName?: string;
}

let inMemoryCsrfToken: CsrfTokenResponse | null = null;

/**
 * Fetch a CSRF token from the backend /api/v1/auth/csrf.
 * If forceFresh is true, ignores any currently cached in-memory token.
 */
export async function getCsrfToken(
  forceFresh = false,
  signal?: AbortSignal,
): Promise<CsrfTokenResponse> {
  if (!forceFresh && inMemoryCsrfToken) {
    return inMemoryCsrfToken;
  }

  const tokenData = await apiRequest<CsrfTokenResponse>("/api/v1/auth/csrf", {
    method: "GET",
    credentials: "include",
    headers: {
      "Cache-Control": "no-store",
    },
    signal,
  });

  inMemoryCsrfToken = tokenData;
  return tokenData;
}

/**
 * Invalidate the active in-memory CSRF token.
 * Must be called upon logout, 401 Unauthorized, or 403 Forbidden.
 */
export function clearCsrfToken(): void {
  inMemoryCsrfToken = null;
}

/**
 * Helper to obtain the CSRF header object ready for fetch Headers.
 */
export async function getCsrfHeader(
  forceFresh = false,
  signal?: AbortSignal,
): Promise<{ headerName: string; token: string }> {
  const csrf = await getCsrfToken(forceFresh, signal);
  return {
    headerName: csrf.headerName || "X-CSRF-TOKEN",
    token: csrf.token,
  };
}
