/**
 * Native Fetch HTTP client boundary.
 * Handles base URL configuration, query serialization, 204 No Content,
 * and RFC 7807 Problem Details parsing.
 */

import { toSafeApiError } from "./errors.ts";

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | null>;
}

/**
 * Resolves the API base URL from Deno / Vite environment or defaults to http://localhost:8080.
 */
export function getApiBaseUrl(): string {
  // Check Deno.env if available in server context
  try {
    if (typeof Deno !== "undefined" && Deno.env) {
      const envUrl = Deno.env.get("PORTFOLIO_API_BASE_URL") ||
        Deno.env.get("API_BASE_URL") ||
        Deno.env.get("VITE_API_BASE_URL");
      if (envUrl) return envUrl.replace(/\/+$/, "");
    }
  } catch {
    // Permission or browser environment where Deno.env is not accessible
  }

  // Check window or globalThis for client-side configuration
  if (typeof window !== "undefined") {
    const globalWithConfig = window as unknown as {
      __ENV__?: { API_BASE_URL?: string };
    };
    if (globalWithConfig.__ENV__?.API_BASE_URL) {
      return globalWithConfig.__ENV__.API_BASE_URL.replace(/\/+$/, "");
    }
  }

  return "http://localhost:8080";
}

/**
 * Construct an absolute URL with URLSearchParams query parameters.
 */
export function buildUrl(
  path: string,
  params?: Record<string, string | number | boolean | undefined | null>,
): string {
  const base = getApiBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${base}${normalizedPath}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

/**
 * Executes a native Fetch request against the API.
 * Automatically handles 204 No Content and transforms non-2xx responses into ApiError.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { params, headers, ...restInit } = options;
  const url = buildUrl(path, params);

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has("Accept")) {
    requestHeaders.set("Accept", "application/json");
  }

  const response = await fetch(url, {
    ...restInit,
    headers: requestHeaders,
  });

  if (!response.ok) {
    throw await toSafeApiError(response);
  }

  // 204 No Content or null content length has no JSON body to parse
  if (
    response.status === 204 ||
    response.headers.get("content-length") === "0"
  ) {
    return undefined as unknown as T;
  }

  return await response.json() as T;
}
