/**
 * Public portfolio API operations.
 * Strictly consumes public endpoints (/api/v1/public/**) with credentials: "omit".
 * Public calls never include owner cookies and never touch CMS draft data.
 */

import { apiRequest } from "./client.ts";
import type { components, operations } from "./openapi.d.ts";

export type ProfileResponse =
  operations["getPublicProfile"]["responses"][200]["content"][
    "application/json"
  ];
export type ContactResponse =
  operations["getPublicContact"]["responses"][200]["content"][
    "application/json"
  ];
export type JourneyPageResponse =
  operations["listPublicJourney"]["responses"][200]["content"][
    "application/json"
  ];
export type ProjectPageResponse =
  operations["listPublicProjects"]["responses"][200]["content"][
    "application/json"
  ];
export type ArticlePageResponse =
  operations["listPublicArticles"]["responses"][200]["content"][
    "application/json"
  ];
export type ArticleResponse =
  operations["getPublicArticle"]["responses"][200]["content"][
    "application/json"
  ];
export type PageContentResponse =
  operations["getPublicPage"]["responses"][200]["content"]["application/json"];

export type PageMetadata = components["schemas"]["PageMetadata"];
export type JourneyItem = components["schemas"]["Journey"];
export type ProjectItem = components["schemas"]["Project"];
export type ArticleItem = components["schemas"]["Article"];
export type LinkItem = components["schemas"]["Link"];

export interface PaginationParams {
  page?: number;
  size?: number;
}

export interface ArticleQueryParams extends PaginationParams {
  category?: string;
}

/**
 * Fetch the public profile information.
 */
export async function getPublicProfile(
  signal?: AbortSignal,
): Promise<ProfileResponse> {
  return await apiRequest<ProfileResponse>("/api/v1/public/profile", {
    method: "GET",
    credentials: "omit",
    signal,
  });
}

/**
 * Fetch the public contact details.
 * Sourced from YAML/Markdown configuration; no submission endpoint exists in v1.
 */
export async function getPublicContact(
  signal?: AbortSignal,
): Promise<ContactResponse> {
  return await apiRequest<ContactResponse>("/api/v1/public/contact", {
    method: "GET",
    credentials: "omit",
    signal,
  });
}

/**
 * Fetch published journey and experience items with pagination.
 * Maps backend experience content to the public /journey route.
 */
export async function getPublicJourney(
  params?: PaginationParams,
  signal?: AbortSignal,
): Promise<JourneyPageResponse> {
  return await apiRequest<JourneyPageResponse>("/api/v1/public/journey", {
    method: "GET",
    params: {
      page: params?.page,
      size: params?.size,
    },
    credentials: "omit",
    signal,
  });
}

/**
 * Fetch published projects with pagination.
 */
export async function getPublicProjects(
  params?: PaginationParams,
  signal?: AbortSignal,
): Promise<ProjectPageResponse> {
  return await apiRequest<ProjectPageResponse>("/api/v1/public/projects", {
    method: "GET",
    params: {
      page: params?.page,
      size: params?.size,
    },
    credentials: "omit",
    signal,
  });
}

/**
 * Fetch published articles with pagination and optional category filtering.
 */
export async function getPublicArticles(
  params?: ArticleQueryParams,
  signal?: AbortSignal,
): Promise<ArticlePageResponse> {
  return await apiRequest<ArticlePageResponse>("/api/v1/public/articles", {
    method: "GET",
    params: {
      page: params?.page,
      size: params?.size,
      category: params?.category,
    },
    credentials: "omit",
    signal,
  });
}

/**
 * Fetch one published article by slug.
 */
export async function getPublicArticleBySlug(
  slug: string,
  signal?: AbortSignal,
): Promise<ArticleResponse> {
  return await apiRequest<ArticleResponse>(
    `/api/v1/public/articles/${encodeURIComponent(slug)}`,
    {
      method: "GET",
      credentials: "omit",
      signal,
    },
  );
}

/**
 * Fetch one published general page by slug.
 * Uses the distinct page response schema.
 */
export async function getPublicPageBySlug(
  slug: string,
  signal?: AbortSignal,
): Promise<PageContentResponse> {
  return await apiRequest<PageContentResponse>(
    `/api/v1/public/pages/${encodeURIComponent(slug)}`,
    {
      method: "GET",
      credentials: "omit",
      signal,
    },
  );
}

export type SiteSettingsResponse = components["schemas"]["SiteSettings"];

/**
 * Fetch live site settings and owner metadata.
 */
export async function getPublicSettings(
  signal?: AbortSignal,
): Promise<SiteSettingsResponse> {
  return await apiRequest<SiteSettingsResponse>("/api/v1/public/settings", {
    method: "GET",
    credentials: "omit",
    signal,
  });
}

export type VisitorInquiryResponse = components["schemas"]["VisitorInquiry"];
export type VisitorInquiryInput = components["schemas"]["VisitorInquiryInput"];

/**
 * Submit a public visitor inquiry ("Work with Me" contact form).
 */
export async function submitPublicInquiry(
  input: VisitorInquiryInput,
  signal?: AbortSignal,
): Promise<VisitorInquiryResponse> {
  return await apiRequest<VisitorInquiryResponse>("/api/v1/public/inquiries", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
    credentials: "omit",
    signal,
  });
}

/**
 * Record an anonymous article view beacon.
 */
export async function recordArticleView(slug: string): Promise<void> {
  await apiRequest<void>(
    `/api/v1/public/articles/${encodeURIComponent(slug)}/view`,
    {
      method: "POST",
      credentials: "omit",
    },
  );
}

/**
 * Record an anonymous project view beacon.
 */
export async function recordProjectView(slug: string): Promise<void> {
  await apiRequest<void>(
    `/api/v1/public/projects/${encodeURIComponent(slug)}/view`,
    {
      method: "POST",
      credentials: "omit",
    },
  );
}
