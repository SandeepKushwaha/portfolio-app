import { assertEquals, assertRejects } from "@std/assert";
import {
  type AdminContentResponse,
  archiveAdminContent,
  type ContentInput,
  createAdminDraft,
  getAdminContentById,
  getAdminContentList,
  publishAdminContent,
  unpublishAdminContent,
  updateAdminContent,
} from "../app/api/owner.ts";
import { clearCsrfToken } from "../app/auth/csrf.ts";
import { ApiError } from "../app/api/errors.ts";

const originalFetch = globalThis.fetch;

// Mock database storage
let mockItems: AdminContentResponse[] = [];
let lastRequestBody: string | null = null;
let _lastRequestHeaders: Headers | null = null;

function setupMockFetch() {
  clearCsrfToken();
  lastRequestBody = null;
  _lastRequestHeaders = null;
  mockItems = [
    {
      id: "11111111-1111-1111-1111-111111111111",
      slug: "first-article",
      title: "First Article",
      summary: "First summary text",
      bodyMarkdown: "# Hello world",
      category: "Engineering",
      tags: ["tech", "architecture"],
      status: "DRAFT",
      createdAt: "2026-11-28T12:00:00Z",
      updatedAt: "2026-11-28T12:00:00Z",
    },
    {
      id: "22222222-2222-2222-2222-222222222222",
      slug: "live-project",
      title: "Live Project",
      summary: "Published production project",
      status: "PUBLISHED",
      publishedAt: "2026-11-28T12:30:00Z",
      createdAt: "2026-11-28T12:00:00Z",
      updatedAt: "2026-11-28T12:30:00Z",
    },
  ];

  globalThis.fetch = async (
    input: string | URL | Request,
    init?: RequestInit,
  ): Promise<Response> => {
    await Promise.resolve();
    const url = typeof input === "string"
      ? input
      : input instanceof URL
      ? input.toString()
      : input.url;
    const method = init?.method?.toUpperCase() ?? "GET";
    const headers = new Headers(init?.headers);
    _lastRequestHeaders = headers;

    if (init?.body) {
      lastRequestBody = typeof init.body === "string"
        ? init.body
        : "non-string-body";
    }

    // CSRF endpoint
    if (url.includes("/api/v1/auth/csrf") && method === "GET") {
      return new Response(
        JSON.stringify({
          headerName: "X-CSRF-TOKEN",
          token: "mock-csrf-token-12345",
          parameterName: "_csrf",
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // LIST: GET /api/v1/admin/{contentType}
    if (
      url.includes("/api/v1/admin/") && method === "GET" &&
      !url.match(/admin\/[a-z]+\/[a-f0-9-]+$/)
    ) {
      assertEquals(init?.credentials, "include");
      assertEquals(headers.get("Cache-Control"), "no-store");

      return new Response(
        JSON.stringify({
          items: mockItems,
          page: 0,
          size: 50,
          totalElements: mockItems.length,
          totalPages: 1,
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // GET by ID: GET /api/v1/admin/{contentType}/{id}
    const getByIdMatch = url.match(/\/api\/v1\/admin\/([a-z]+)\/([a-f0-9-]+)$/);
    if (getByIdMatch && method === "GET") {
      const id = getByIdMatch[2];
      const found = mockItems.find((item) => item.id === id);
      if (!found) {
        return new Response(
          JSON.stringify({
            type: "about:blank",
            title: "Not Found",
            status: 404,
            detail: `Content entry ${id} not found`,
          }),
          {
            status: 404,
            headers: { "Content-Type": "application/problem+json" },
          },
        );
      }
      return new Response(JSON.stringify(found), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    // CREATE: POST /api/v1/admin/{contentType}
    if (url.match(/\/api\/v1\/admin\/([a-z]+)$/) && method === "POST") {
      assertEquals(init?.credentials, "include");
      assertEquals(headers.get("X-CSRF-TOKEN"), "mock-csrf-token-12345");
      assertEquals(headers.get("Content-Type"), "application/json");

      const parsedBody = JSON.parse(lastRequestBody ?? "{}");
      if (parsedBody.title === "VALIDATION_ERROR") {
        return new Response(
          JSON.stringify({
            type: "https://api.portfolio.dev/errors/validation-failed",
            title: "Bad Request",
            status: 400,
            detail: "Validation failed for one or more fields",
            code: "VALIDATION_FAILED",
            errors: [
              {
                field: "coverImageUrl",
                message:
                  "coverImageUrl must be an absolute HTTP or HTTPS URL or root-relative path starting with '/'",
              },
            ],
          }),
          {
            status: 400,
            headers: { "Content-Type": "application/problem+json" },
          },
        );
      }
      if (!parsedBody.title || !parsedBody.slug) {
        return new Response(
          JSON.stringify({
            type: "about:blank",
            title: "Bad Request",
            status: 400,
            detail: "Title and slug are required fields.",
          }),
          {
            status: 400,
            headers: { "Content-Type": "application/problem+json" },
          },
        );
      }

      const newItem: AdminContentResponse = {
        ...parsedBody,
        id: "33333333-3333-3333-3333-333333333333",
        status: "DRAFT",
        createdAt: "2026-11-29T00:00:00Z",
        updatedAt: "2026-11-29T00:00:00Z",
      };
      mockItems.push(newItem);

      return new Response(JSON.stringify(newItem), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      });
    }

    // UPDATE: PUT /api/v1/admin/{contentType}/{id}
    const updateMatch = url.match(/\/api\/v1\/admin\/([a-z]+)\/([a-f0-9-]+)$/);
    if (updateMatch && method === "PUT") {
      assertEquals(init?.credentials, "include");
      assertEquals(headers.get("X-CSRF-TOKEN"), "mock-csrf-token-12345");
      const id = updateMatch[2];
      const parsedBody = JSON.parse(lastRequestBody ?? "{}");
      const item = mockItems.find((i) => i.id === id);
      if (item) {
        Object.assign(item, parsedBody, { updatedAt: "2026-11-29T01:00:00Z" });
        return new Response(JSON.stringify(item), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    // PUBLISH: POST /api/v1/admin/{contentType}/{id}/publish
    const publishMatch = url.match(
      /\/api\/v1\/admin\/([a-z]+)\/([a-f0-9-]+)\/publish$/,
    );
    if (publishMatch && method === "POST") {
      assertEquals(init?.credentials, "include");
      assertEquals(headers.get("X-CSRF-TOKEN"), "mock-csrf-token-12345");
      const id = publishMatch[2];
      const item = mockItems.find((i) => i.id === id);
      if (item) {
        item.status = "PUBLISHED";
        item.publishedAt = "2026-11-29T01:05:00Z";
        return new Response(JSON.stringify(item), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    // UNPUBLISH: POST /api/v1/admin/{contentType}/{id}/unpublish
    const unpublishMatch = url.match(
      /\/api\/v1\/admin\/([a-z]+)\/([a-f0-9-]+)\/unpublish$/,
    );
    if (unpublishMatch && method === "POST") {
      assertEquals(init?.credentials, "include");
      assertEquals(headers.get("X-CSRF-TOKEN"), "mock-csrf-token-12345");
      const id = unpublishMatch[2];
      const item = mockItems.find((i) => i.id === id);
      if (item) {
        item.status = "DRAFT";
        item.publishedAt = undefined;
        return new Response(JSON.stringify(item), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    // ARCHIVE: DELETE /api/v1/admin/{contentType}/{id}
    const archiveMatch = url.match(/\/api\/v1\/admin\/([a-z]+)\/([a-f0-9-]+)$/);
    if (archiveMatch && method === "DELETE") {
      assertEquals(init?.credentials, "include");
      assertEquals(headers.get("X-CSRF-TOKEN"), "mock-csrf-token-12345");
      const id = archiveMatch[2];
      const item = mockItems.find((i) => i.id === id);
      if (item) {
        item.status = "ARCHIVED";
        return new Response(null, { status: 204 });
      }
    }

    return new Response("Not Found", { status: 404 });
  };
}

function restoreFetch() {
  globalThis.fetch = originalFetch;
}

Deno.test({
  name: "CMS Content: list retrieves paginated items with credentials included",
  fn: async () => {
    setupMockFetch();
    try {
      const response = await getAdminContentList("articles", {
        page: 0,
        size: 50,
      });
      assertEquals(response.items.length, 2);
      assertEquals(response.items[0].slug, "first-article");
      assertEquals(response.items[1].status, "PUBLISHED");
    } finally {
      restoreFetch();
    }
  },
});

Deno.test({
  name:
    "CMS Content: getAdminContentById retrieves item or throws 404 ApiError",
  fn: async () => {
    setupMockFetch();
    try {
      const item = await getAdminContentById(
        "articles",
        "11111111-1111-1111-1111-111111111111",
      );
      assertEquals(item.id, "11111111-1111-1111-1111-111111111111");
      assertEquals(item.title, "First Article");

      await assertRejects(
        () =>
          getAdminContentById(
            "articles",
            "00000000-0000-0000-0000-000000000000",
          ),
        ApiError,
        "Not Found",
      );
    } finally {
      restoreFetch();
    }
  },
});

Deno.test({
  name:
    "CMS Content: createAdminDraft automatically attaches CSRF and establishes new DRAFT",
  fn: async () => {
    setupMockFetch();
    try {
      const payload: ContentInput = {
        title: "New Cloud Architecture",
        slug: "new-cloud-architecture",
        summary: "Exploring multi-cloud event-driven pipelines",
        bodyMarkdown: "# Multi-cloud\nEvent streams with Apache Kafka.",
        category: "Cloud",
        tags: ["cloud", "architecture"],
      };

      const result = await createAdminDraft("articles", payload);
      assertEquals(result.id, "33333333-3333-3333-3333-333333333333");
      assertEquals(result.status, "DRAFT");
      assertEquals(result.title, "New Cloud Architecture");
      assertEquals(result.tags, ["cloud", "architecture"]);
    } finally {
      restoreFetch();
    }
  },
});

Deno.test({
  name:
    "CMS Content: createAdminDraft displays safe Problem Details error on validation failure",
  fn: async () => {
    setupMockFetch();
    try {
      const invalidPayload: ContentInput = {
        title: "",
        slug: "",
        summary: "Missing title and slug",
      };

      const err = await assertRejects(
        () => createAdminDraft("articles", invalidPayload),
        ApiError,
      );
      assertEquals(err.status, 400);
      assertEquals(
        err.problemDetail?.detail,
        "Title and slug are required fields.",
      );
      assertEquals(
        err.message,
        "Bad Request: Title and slug are required fields.",
      );
    } finally {
      restoreFetch();
    }
  },
});

Deno.test({
  name:
    "CMS Content: createAdminDraft handles granular validation field errors from Problem Details",
  fn: async () => {
    setupMockFetch();
    try {
      const invalidPayload: ContentInput = {
        title: "VALIDATION_ERROR",
        slug: "valid-slug",
        summary: "Valid summary",
        coverImageUrl: "invalid-url",
      };

      const err = await assertRejects(
        () => createAdminDraft("projects", invalidPayload),
        ApiError,
      );
      assertEquals(err.status, 400);
      assertEquals(err.errors?.length, 1);
      assertEquals(err.errors?.[0].field, "coverImageUrl");
      assertEquals(
        err.message,
        "Bad Request: Validation failed for one or more fields (coverImageUrl: coverImageUrl must be an absolute HTTP or HTTPS URL or root-relative path starting with '/')",
      );
    } finally {
      restoreFetch();
    }
  },
});

Deno.test({
  name:
    "CMS Content: updateAdminContent modifies existing entry without changing status",
  fn: async () => {
    setupMockFetch();
    try {
      const updatePayload: ContentInput = {
        title: "Updated First Article",
        slug: "first-article",
        summary: "Updated summary text",
      };

      const updated = await updateAdminContent(
        "articles",
        "11111111-1111-1111-1111-111111111111",
        updatePayload,
      );
      assertEquals(updated.title, "Updated First Article");
      assertEquals(updated.status, "DRAFT");
    } finally {
      restoreFetch();
    }
  },
});

Deno.test({
  name:
    "CMS Content: publishAdminContent transitions item from DRAFT to PUBLISHED with timestamp",
  fn: async () => {
    setupMockFetch();
    try {
      const published = await publishAdminContent(
        "articles",
        "11111111-1111-1111-1111-111111111111",
      );
      assertEquals(published.status, "PUBLISHED");
      assertEquals(published.publishedAt, "2026-11-29T01:05:00Z");
    } finally {
      restoreFetch();
    }
  },
});

Deno.test({
  name:
    "CMS Content: unpublishAdminContent reverts PUBLISHED item back to DRAFT",
  fn: async () => {
    setupMockFetch();
    try {
      const unpublished = await unpublishAdminContent(
        "projects",
        "22222222-2222-2222-2222-222222222222",
      );
      assertEquals(unpublished.status, "DRAFT");
      assertEquals(unpublished.publishedAt, undefined);
    } finally {
      restoreFetch();
    }
  },
});

Deno.test({
  name:
    "CMS Content: archiveAdminContent performs soft archive and returns 204 No Content",
  fn: async () => {
    setupMockFetch();
    try {
      await archiveAdminContent(
        "articles",
        "11111111-1111-1111-1111-111111111111",
      );
      const item = mockItems.find((i) =>
        i.id === "11111111-1111-1111-1111-111111111111"
      );
      assertEquals(item?.status, "ARCHIVED");
    } finally {
      restoreFetch();
    }
  },
});
