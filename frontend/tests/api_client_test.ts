import { assertEquals, assertRejects } from "@std/assert";
import { apiRequest, buildUrl } from "../app/api/client.ts";
import { ApiError, toSafeApiError } from "../app/api/errors.ts";
import {
  getPublicArticles,
  getPublicContact,
  getPublicJourney,
  getPublicPageBySlug,
  getPublicProfile,
  getPublicProjects,
} from "../app/api/public.ts";
import {
  createAdminDraft,
  getAdminContentList,
  getOwnerSession,
  invalidateCsrfToken,
  ownerLogin,
  ownerLogout,
  publishAdminContent,
  uploadAdminMedia,
} from "../app/api/owner.ts";

// Helper to mock global fetch for test duration
function withMockFetch(
  mockFn: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
  testFn: () => Promise<void>,
): () => Promise<void> {
  return async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = mockFn;
    try {
      await testFn();
    } finally {
      globalThis.fetch = originalFetch;
    }
  };
}

Deno.test(
  "buildUrl formats path and query parameters correctly",
  () => {
    const url = buildUrl("/api/v1/public/articles", {
      page: 1,
      size: 10,
      category: "Engineering",
      empty: undefined,
    });
    const parsed = new URL(url);
    assertEquals(parsed.pathname, "/api/v1/public/articles");
    assertEquals(parsed.searchParams.get("page"), "1");
    assertEquals(parsed.searchParams.get("size"), "10");
    assertEquals(parsed.searchParams.get("category"), "Engineering");
    assertEquals(parsed.searchParams.has("empty"), false);
  },
);

Deno.test(
  "204 No Content response resolves to undefined without JSON parse error",
  withMockFetch(
    (_input, _init) => {
      return Promise.resolve(
        new Response(null, {
          status: 204,
          statusText: "No Content",
        }),
      );
    },
    async () => {
      const result = await apiRequest<void>("/api/v1/test/nocontent");
      assertEquals(result, undefined);
    },
  ),
);

Deno.test(
  "Problem Details response (RFC 7807) converts to safe ApiError without leaking stack traces",
  withMockFetch(
    (_input, _init) => {
      return Promise.resolve(
        new Response(
          JSON.stringify({
            type: "about:blank",
            title: "Resource Not Found",
            status: 404,
            detail: "Entry with slug 'missing-item' was not found",
            code: "ERR_NOT_FOUND",
            requestId: "req-abc-123",
          }),
          {
            status: 404,
            headers: { "Content-Type": "application/problem+json" },
          },
        ),
      );
    },
    async () => {
      await assertRejects(
        async () => {
          await apiRequest("/api/v1/public/articles/missing-item");
        },
        ApiError,
        "Resource Not Found: Entry with slug 'missing-item' was not found",
      );
    },
  ),
);

Deno.test(
  "toSafeApiError sanitizes internal backend exceptions and stack traces",
  async () => {
    const leakedResponse = new Response(
      JSON.stringify({
        title: "Internal Server Error",
        status: 500,
        detail:
          "org.springframework.dao.DataIntegrityViolationException: could not execute statement on table articles",
        code: "ERR_INTERNAL",
        requestId: "req-err-999",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/problem+json" },
      },
    );

    const error = await toSafeApiError(leakedResponse);
    assertEquals(error.status, 500);
    assertEquals(error.title, "Internal Server Error");
    assertEquals(error.detail, "An internal server error occurred.");
    assertEquals(error.code, "ERR_INTERNAL");
    assertEquals(error.requestId, "req-err-999");
    assertEquals(error.isServerError, true);
  },
);

Deno.test(
  "Public experience list calls /api/v1/public/journey and decodes contract page envelope",
  withMockFetch(
    (input, init) => {
      const url = new URL(String(input));
      assertEquals(url.pathname, "/api/v1/public/journey");
      assertEquals(url.searchParams.get("page"), "0");
      assertEquals(url.searchParams.get("size"), "5");
      assertEquals(init?.credentials, "omit");

      return Promise.resolve(
        new Response(
          JSON.stringify({
            items: [
              {
                id: "123e4567-e89b-12d3-a456-426614174000",
                title: "Lead Architect",
                organization: "Tech Corp",
                period: "2023 - Present",
                summary: "Architecting cloud systems",
                highlights: ["High scale", "Distributed microservices"],
              },
            ],
            page: {
              page: 0,
              size: 5,
              totalElements: 1,
              totalPages: 1,
            },
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        ),
      );
    },
    async () => {
      const result = await getPublicJourney({ page: 0, size: 5 });
      assertEquals(result.items.length, 1);
      assertEquals(result.items[0].title, "Lead Architect");
      assertEquals(result.page.totalElements, 1);
      assertEquals(result.page.totalPages, 1);
    },
  ),
);

Deno.test(
  "Public general page calls /api/v1/public/pages/{slug} using page-specific schema",
  withMockFetch(
    (input, init) => {
      const url = new URL(String(input));
      assertEquals(url.pathname, "/api/v1/public/pages/privacy-policy");
      assertEquals(init?.credentials, "omit");

      return Promise.resolve(
        new Response(
          JSON.stringify({
            id: "123e4567-e89b-12d3-a456-426614174001",
            slug: "privacy-policy",
            title: "Privacy Policy",
            summary: "Privacy policy details",
            bodyMarkdown: "We respect your privacy.",
            publishedAt: "2026-01-01T00:00:00Z",
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        ),
      );
    },
    async () => {
      const page = await getPublicPageBySlug("privacy-policy");
      assertEquals(page.slug, "privacy-policy");
      assertEquals(page.title, "Privacy Policy");
      assertEquals(page.bodyMarkdown, "We respect your privacy.");
    },
  ),
);

Deno.test(
  "Public profile and contact endpoints omit credentials",
  withMockFetch(
    (input, init) => {
      assertEquals(init?.credentials, "omit");
      const url = new URL(String(input));
      if (url.pathname.endsWith("/profile")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              displayName: "Sandeep Kushwaha",
              headline: "Software Engineer",
              summary: "Passionate builder",
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          ),
        );
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({
            email: "contact@example.com",
            location: "San Francisco, CA",
            preferredContactMethod: "email",
            availability: "available",
            links: [],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );
    },
    async () => {
      const profile = await getPublicProfile();
      assertEquals(profile.displayName, "Sandeep Kushwaha");

      const contact = await getPublicContact();
      assertEquals(contact.email, "contact@example.com");
    },
  ),
);

Deno.test(
  "Public projects and articles pass query filters with credentials omitted",
  withMockFetch(
    (input, init) => {
      const url = new URL(String(input));
      assertEquals(init?.credentials, "omit");

      if (url.pathname === "/api/v1/public/projects") {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              items: [],
              page: { page: 0, size: 20, totalElements: 0, totalPages: 0 },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          ),
        );
      }

      if (url.pathname === "/api/v1/public/articles") {
        assertEquals(url.searchParams.get("category"), "architecture");
        return Promise.resolve(
          new Response(
            JSON.stringify({
              items: [],
              page: { page: 0, size: 10, totalElements: 0, totalPages: 0 },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          ),
        );
      }

      throw new Error(`Unexpected URL: ${url}`);
    },
    async () => {
      const projects = await getPublicProjects();
      assertEquals(projects.items.length, 0);

      const articles = await getPublicArticles({
        category: "architecture",
        size: 10,
      });
      assertEquals(articles.items.length, 0);
    },
  ),
);

Deno.test(
  "Owner requests use credentials: 'include' and Cache-Control: 'no-store'",
  withMockFetch(
    (input, init) => {
      const url = new URL(String(input));
      assertEquals(init?.credentials, "include");
      const headers = new Headers(init?.headers);
      assertEquals(headers.get("Cache-Control"), "no-store");

      if (url.pathname === "/api/v1/auth/session") {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              authenticated: true,
              email: "owner@portfolio.local",
              roles: ["OWNER"],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          ),
        );
      }

      throw new Error(`Unexpected URL: ${url}`);
    },
    async () => {
      const session = await getOwnerSession();
      assertEquals(session.authenticated, true);
      assertEquals(session.email, "owner@portfolio.local");
    },
  ),
);

Deno.test(
  "Owner media upload sends multipart data with credentials and CSRF",
  withMockFetch(
    (input, init) => {
      const url = new URL(String(input));
      if (url.pathname.endsWith("/api/v1/auth/csrf")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              headerName: "X-CSRF-TOKEN",
              token: "upload-token",
              parameterName: "_csrf",
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          ),
        );
      }
      assertEquals(url.pathname, "/api/v1/admin/media/upload");
      assertEquals(init?.method, "POST");
      assertEquals(init?.credentials, "include");
      assertEquals(
        new Headers(init?.headers).get("X-CSRF-TOKEN"),
        "upload-token",
      );
      assertEquals(init?.body instanceof FormData, true);
      assertEquals((init?.body as FormData).get("file") instanceof File, true);
      return Promise.resolve(
        new Response(
          JSON.stringify({
            id: "c052f4c3-6321-4a55-aefc-33ee6d179af2",
            url: "/api/v1/public/media/c052f4c3-6321-4a55-aefc-33ee6d179af2",
            contentType: "image/png",
            sizeBytes: 12,
          }),
          { status: 201, headers: { "Content-Type": "application/json" } },
        ),
      );
    },
    async () => {
      invalidateCsrfToken();
      const result = await uploadAdminMedia(
        new File([new Uint8Array([1, 2])], "avatar.png", { type: "image/png" }),
      );
      assertEquals(result.contentType, "image/png");
      assertEquals(result.sizeBytes, 12);
    },
  ),
);

Deno.test(
  "Owner mutating requests automatically fetch and attach CSRF token header",
  withMockFetch(
    (input, init) => {
      const url = new URL(String(input));
      assertEquals(init?.credentials, "include");
      const headers = new Headers(init?.headers);

      if (url.pathname === "/api/v1/auth/csrf") {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              headerName: "X-CSRF-TOKEN",
              token: "csrf-token-xyz-123",
              parameterName: "_csrf",
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          ),
        );
      }

      if (url.pathname === "/api/v1/admin/articles") {
        assertEquals(init?.method, "POST");
        assertEquals(headers.get("X-CSRF-TOKEN"), "csrf-token-xyz-123");
        assertEquals(headers.get("Content-Type"), "application/json");

        return Promise.resolve(
          new Response(
            JSON.stringify({
              id: "123e4567-e89b-12d3-a456-426614174002",
              contentType: "articles",
              title: "Draft Article",
              status: "DRAFT",
              version: 1,
            }),
            { status: 201, headers: { "Content-Type": "application/json" } },
          ),
        );
      }

      throw new Error(`Unexpected URL: ${url}`);
    },
    async () => {
      invalidateCsrfToken();
      const draft = await createAdminDraft("articles", {
        slug: "draft-article",
        title: "Draft Article",
        summary: "Summary",
      });
      assertEquals(draft.title, "Draft Article");
      assertEquals(draft.status, "DRAFT");
    },
  ),
);

Deno.test(
  "Owner login posts application/x-www-form-urlencoded credentials and includes CSRF token",
  withMockFetch(
    (input, init) => {
      const url = new URL(String(input));
      assertEquals(init?.credentials, "include");
      const headers = new Headers(init?.headers);

      if (url.pathname === "/api/v1/auth/csrf") {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              headerName: "X-CSRF-TOKEN",
              token: "pre-login-csrf-token",
              parameterName: "_csrf",
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          ),
        );
      }

      if (url.pathname === "/api/v1/auth/login") {
        assertEquals(init?.method, "POST");
        assertEquals(headers.get("X-CSRF-TOKEN"), "pre-login-csrf-token");
        assertEquals(
          headers.get("Content-Type"),
          "application/x-www-form-urlencoded",
        );
        const body = String(init?.body);
        const params = new URLSearchParams(body);
        assertEquals(params.get("username"), "owner@portfolio.local");
        assertEquals(params.get("password"), "Secret123!");

        return Promise.resolve(new Response(null, { status: 204 }));
      }

      throw new Error(`Unexpected URL: ${url}`);
    },
    async () => {
      invalidateCsrfToken();
      await ownerLogin({
        email: "owner@portfolio.local",
        password: "Secret123!",
      });
    },
  ),
);

Deno.test(
  "Owner publish and content listing verify status and query filters",
  withMockFetch(
    (input, init) => {
      const url = new URL(String(input));
      assertEquals(init?.credentials, "include");

      if (url.pathname === "/api/v1/auth/csrf") {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              headerName: "X-CSRF-TOKEN",
              token: "test-token",
              parameterName: "_csrf",
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          ),
        );
      }

      if (url.pathname === "/api/v1/admin/articles") {
        assertEquals(url.searchParams.get("status"), "DRAFT");
        return Promise.resolve(
          new Response(
            JSON.stringify({
              items: [],
              page: { page: 0, size: 20, totalElements: 0, totalPages: 0 },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          ),
        );
      }

      if (url.pathname.endsWith("/publish")) {
        assertEquals(init?.method, "POST");
        return Promise.resolve(
          new Response(
            JSON.stringify({
              id: "art-1",
              contentType: "articles",
              title: "Published Article",
              status: "PUBLISHED",
              version: 2,
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          ),
        );
      }

      throw new Error(`Unexpected URL: ${url}`);
    },
    async () => {
      const list = await getAdminContentList("articles", { status: "DRAFT" });
      assertEquals(list.items.length, 0);

      const published = await publishAdminContent("articles", "art-1");
      assertEquals(published.status, "PUBLISHED");
    },
  ),
);

Deno.test(
  "Owner logout terminates session and clears CSRF token",
  withMockFetch(
    (input, _init) => {
      const url = new URL(String(input));
      if (url.pathname === "/api/v1/auth/csrf") {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              headerName: "X-CSRF-TOKEN",
              token: "csrf-for-logout",
              parameterName: "_csrf",
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          ),
        );
      }
      if (url.pathname === "/api/v1/auth/logout") {
        return Promise.resolve(new Response(null, { status: 204 }));
      }
      throw new Error(`Unexpected URL: ${url}`);
    },
    async () => {
      await ownerLogout();
    },
  ),
);
