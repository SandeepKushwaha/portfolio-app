import { QueryClient, queryOptions } from "@tanstack/react-query";
import {
  type ArticleQueryParams,
  getPublicArticles,
  getPublicProfile,
  getPublicProjects,
  getPublicSettings,
  type PaginationParams,
} from "../api/public.ts";

/**
 * Create a fresh TanStack QueryClient with portfolio defaults.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        retry: 1,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/**
 * Return a browser singleton QueryClient, or a fresh instance during SSR.
 */
export function getQueryClient(): QueryClient {
  if (typeof document === "undefined") {
    return createQueryClient();
  }
  if (!browserQueryClient) {
    browserQueryClient = createQueryClient();
  }
  return browserQueryClient;
}

/**
 * Query factories for public portfolio endpoints.
 */
export const publicQueries = {
  settings: () =>
    queryOptions({
      queryKey: ["public", "settings"] as const,
      queryFn: ({ signal }) => getPublicSettings(signal),
    }),
  profile: () =>
    queryOptions({
      queryKey: ["public", "profile"] as const,
      queryFn: ({ signal }) => getPublicProfile(signal),
    }),
  projects: (params?: PaginationParams) =>
    queryOptions({
      queryKey: ["public", "projects", params ?? {}] as const,
      queryFn: ({ signal }) => getPublicProjects(params, signal),
    }),
  articles: (params?: ArticleQueryParams) =>
    queryOptions({
      queryKey: ["public", "articles", params ?? {}] as const,
      queryFn: ({ signal }) => getPublicArticles(params, signal),
    }),
};
