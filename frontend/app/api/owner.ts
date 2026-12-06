/**
 * Owner CMS and Authentication API client.
 * Uses session-backed fetch with credentials: "include" and Cache-Control: "no-store".
 * Automatically acquires and attaches CSRF tokens for unsafe HTTP operations.
 */

import { apiRequest } from "./client.ts";
import type { components, operations } from "./openapi.d.ts";

export type ContentType =
  operations["listAdminContent"]["parameters"]["path"]["contentType"];

export type AdminContentResponse = components["schemas"]["AdminContent"];
export type AdminContentPageResponse =
  components["schemas"]["AdminContentPage"];
export type ContentInput = components["schemas"]["ContentInput"];
export type SessionResponse =
  operations["getSession"]["responses"][200]["content"]["application/json"];

export interface CsrfTokenResponse {
  headerName: string;
  token: string;
  parameterName: string;
}

export interface AdminContentQueryParams {
  page?: number;
  size?: number;
  status?: "DRAFT" | "PUBLISHED" | "ARCHIVED" | string;
}

export type MediaUploadResponse = components["schemas"]["MediaUpload"];

export async function uploadAdminMedia(
  file: File,
): Promise<MediaUploadResponse> {
  const form = new FormData();
  form.append("file", file);
  return await ownerRequest<MediaUploadResponse>("/api/v1/admin/media/upload", {
    method: "POST",
    body: form,
  });
}

// In-memory CSRF token cache for the active owner session
let cachedCsrfToken: CsrfTokenResponse | null = null;

/**
 * Fetch a CSRF token from the backend.
 * If fresh is true, ignores any cached token.
 */
export async function getCsrfToken(
  fresh = false,
  signal?: AbortSignal,
): Promise<CsrfTokenResponse> {
  if (!fresh && cachedCsrfToken) {
    return cachedCsrfToken;
  }

  const tokenData = await apiRequest<CsrfTokenResponse>("/api/v1/auth/csrf", {
    method: "GET",
    credentials: "include",
    headers: {
      "Cache-Control": "no-store",
    },
    signal,
  });

  cachedCsrfToken = tokenData;
  return tokenData;
}

/**
 * Invalidate the in-memory CSRF token cache (e.g. upon logout or session rotation).
 */
export function invalidateCsrfToken(): void {
  cachedCsrfToken = null;
}

/**
 * Helper to execute owner-authenticated requests with credentials: "include"
 * and automatic CSRF header inclusion for mutating HTTP methods.
 */
export async function ownerRequest<T>(
  path: string,
  options: {
    method?: string;
    body?: BodyInit;
    headers?: HeadersInit;
    params?: Record<string, string | number | boolean | undefined | null>;
    signal?: AbortSignal;
  } = {},
): Promise<T> {
  const method = (options.method ?? "GET").toUpperCase();
  const headers = new Headers(options.headers);

  // Set no-store to prevent caching of sensitive draft or session data
  if (!headers.has("Cache-Control")) {
    headers.set("Cache-Control", "no-store");
  }

  // Attach CSRF header on unsafe HTTP methods
  if (["POST", "PUT", "DELETE", "PATCH"].includes(method)) {
    try {
      const csrf = await getCsrfToken(false, options.signal);
      headers.set(csrf.headerName || "X-CSRF-TOKEN", csrf.token);
    } catch {
      // Allow call to proceed if CSRF retrieval fails (will be rejected by backend filter with 403)
    }
  }

  return await apiRequest<T>(path, {
    ...options,
    method,
    headers,
    credentials: "include",
  });
}

/**
 * Authenticate owner with email and password via form-urlencoded submission.
 * Returns 204 No Content on success.
 */
export async function ownerLogin(
  credentials: { email: string; password: string },
  signal?: AbortSignal,
): Promise<void> {
  const csrf = await getCsrfToken(true, signal);

  const formBody = new URLSearchParams();
  formBody.set("username", credentials.email);
  formBody.set("email", credentials.email);
  formBody.set("password", credentials.password);

  const headers = new Headers({
    "Content-Type": "application/x-www-form-urlencoded",
    "Cache-Control": "no-store",
  });
  headers.set(csrf.headerName || "X-CSRF-TOKEN", csrf.token);

  await apiRequest<void>("/api/v1/auth/login", {
    method: "POST",
    headers,
    body: formBody.toString(),
    credentials: "include",
    signal,
  });

  // Re-fetch fresh CSRF token after login session fixation rotation
  await getCsrfToken(true, signal);
}

/**
 * Retrieve current owner session details.
 * Throws ApiError with 401 if not authenticated.
 */
export async function getOwnerSession(
  signal?: AbortSignal,
): Promise<SessionResponse> {
  return await ownerRequest<SessionResponse>("/api/v1/auth/session", {
    method: "GET",
    signal,
  });
}

/**
 * Terminate owner session.
 * Invalidates local CSRF cache.
 */
export async function ownerLogout(signal?: AbortSignal): Promise<void> {
  try {
    await ownerRequest<void>("/api/v1/auth/logout", {
      method: "POST",
      signal,
    });
  } finally {
    invalidateCsrfToken();
  }
}

/**
 * List admin content entries for a specific content type.
 */
export async function getAdminContentList(
  contentType: ContentType,
  params?: AdminContentQueryParams,
  signal?: AbortSignal,
): Promise<AdminContentPageResponse> {
  return await ownerRequest<AdminContentPageResponse>(
    `/api/v1/admin/${contentType}`,
    {
      method: "GET",
      params: {
        page: params?.page,
        size: params?.size,
        status: params?.status,
      },
      signal,
    },
  );
}

/** Alias for getAdminContentList */
export const listAdminContent = getAdminContentList;

/**
 * Get a specific content entry by id.
 */
export async function getAdminContentById(
  contentType: ContentType,
  id: string,
  signal?: AbortSignal,
): Promise<AdminContentResponse> {
  return await ownerRequest<AdminContentResponse>(
    `/api/v1/admin/${contentType}/${id}`,
    {
      method: "GET",
      signal,
    },
  );
}

/**
 * Create a new draft content entry.
 */
export async function createAdminDraft(
  contentType: ContentType,
  payload: ContentInput,
  signal?: AbortSignal,
): Promise<AdminContentResponse> {
  const headers = new Headers({
    "Content-Type": "application/json",
  });

  return await ownerRequest<AdminContentResponse>(
    `/api/v1/admin/${contentType}`,
    {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal,
    },
  );
}

/**
 * Update an existing content entry.
 */
export async function updateAdminContent(
  contentType: ContentType,
  id: string,
  payload: ContentInput,
  signal?: AbortSignal,
): Promise<AdminContentResponse> {
  const headers = new Headers({
    "Content-Type": "application/json",
  });

  return await ownerRequest<AdminContentResponse>(
    `/api/v1/admin/${contentType}/${id}`,
    {
      method: "PUT",
      headers,
      body: JSON.stringify(payload),
      signal,
    },
  );
}

/**
 * Publish a draft or modified content entry.
 */
export async function publishAdminContent(
  contentType: ContentType,
  id: string,
  signal?: AbortSignal,
): Promise<AdminContentResponse> {
  return await ownerRequest<AdminContentResponse>(
    `/api/v1/admin/${contentType}/${id}/publish`,
    {
      method: "POST",
      signal,
    },
  );
}

/**
 * Unpublish an entry back to draft status.
 */
export async function unpublishAdminContent(
  contentType: ContentType,
  id: string,
  signal?: AbortSignal,
): Promise<AdminContentResponse> {
  return await ownerRequest<AdminContentResponse>(
    `/api/v1/admin/${contentType}/${id}/unpublish`,
    {
      method: "POST",
      signal,
    },
  );
}

/**
 * Archive a content entry (maps to DELETE /api/v1/admin/{contentType}/{id}).
 */
export async function archiveAdminContent(
  contentType: ContentType,
  id: string,
  signal?: AbortSignal,
): Promise<void> {
  return await ownerRequest<void>(`/api/v1/admin/${contentType}/${id}`, {
    method: "DELETE",
    signal,
  });
}

export type SiteSettingsResponse = components["schemas"]["SiteSettings"];
export type SiteSettingsInput = components["schemas"]["SiteSettingsInput"];

/**
 * Fetch site settings for the authenticated owner CMS.
 */
export async function getAdminSettings(
  signal?: AbortSignal,
): Promise<SiteSettingsResponse> {
  return await ownerRequest<SiteSettingsResponse>("/api/v1/admin/settings", {
    method: "GET",
    signal,
  });
}

/**
 * Update site settings in the owner CMS (automatically attaches CSRF token).
 */
export async function updateAdminSettings(
  input: SiteSettingsInput,
  signal?: AbortSignal,
): Promise<SiteSettingsResponse> {
  return await ownerRequest<SiteSettingsResponse>("/api/v1/admin/settings", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
    signal,
  });
}

export type VisitorInquiryPage = components["schemas"]["VisitorInquiryPage"];
export type VisitorInquiryResponse = components["schemas"]["VisitorInquiry"];
export type AdminAnalyticsSummary =
  components["schemas"]["AdminAnalyticsSummary"];

/**
 * List visitor inquiries in the owner CMS.
 */
export async function listAdminInquiries(
  params?: { page?: number; size?: number; status?: string },
  signal?: AbortSignal,
): Promise<VisitorInquiryPage> {
  return await ownerRequest<VisitorInquiryPage>("/api/v1/admin/inquiries", {
    method: "GET",
    params: {
      page: params?.page,
      size: params?.size,
      status: params?.status,
    },
    signal,
  });
}

/**
 * Update the status of a visitor inquiry (NEW, READ, REPLIED, ARCHIVED).
 */
export async function updateAdminInquiryStatus(
  id: string,
  status: string,
  signal?: AbortSignal,
): Promise<VisitorInquiryResponse> {
  return await ownerRequest<VisitorInquiryResponse>(
    `/api/v1/admin/inquiries/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
      signal,
    },
  );
}

/**
 * Delete a visitor inquiry permanently.
 */
export async function deleteAdminInquiry(
  id: string,
  signal?: AbortSignal,
): Promise<void> {
  return await ownerRequest<void>(
    `/api/v1/admin/inquiries/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      signal,
    },
  );
}

/**
 * Fetch analytics summary KPIs for the owner dashboard.
 */
export async function getAdminAnalyticsSummary(
  signal?: AbortSignal,
): Promise<AdminAnalyticsSummary> {
  return await ownerRequest<AdminAnalyticsSummary>(
    "/api/v1/admin/analytics/summary",
    {
      method: "GET",
      signal,
    },
  );
}
