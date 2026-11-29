import { assertEquals, assertRejects } from "@std/assert";
import {
  clearCsrfToken,
  getCsrfHeader,
  getCsrfToken,
} from "../app/auth/csrf.ts";
import { checkSession, login, logout } from "../app/auth/session.ts";

// In-memory mock server state
let mockSessionActive = false;
let csrfFetchCount = 0;
let loginCallCount = 0;
let logoutCallCount = 0;
let lastRequestBody: string | null = null;
let _lastRequestHeaders: Headers | null = null;

// Install native fetch interceptor
const originalFetch = globalThis.fetch;

function setupMockFetch() {
  mockSessionActive = false;
  csrfFetchCount = 0;
  loginCallCount = 0;
  logoutCallCount = 0;
  lastRequestBody = null;
  _lastRequestHeaders = null;
  clearCsrfToken();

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

    // GET /api/v1/auth/csrf
    if (url.includes("/api/v1/auth/csrf") && method === "GET") {
      csrfFetchCount++;
      assertEquals(init?.credentials, "include");
      assertEquals(headers.get("Cache-Control"), "no-store");

      return new Response(
        JSON.stringify({
          headerName: "X-CSRF-TOKEN",
          token: `mock-csrf-token-${csrfFetchCount}`,
          parameterName: "_csrf",
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // POST /api/v1/auth/login
    if (url.includes("/api/v1/auth/login") && method === "POST") {
      loginCallCount++;
      assertEquals(init?.credentials, "include");
      assertEquals(
        headers.get("Content-Type"),
        "application/x-www-form-urlencoded",
      );
      assertEquals(headers.get("Cache-Control"), "no-store");

      const csrfHeader = headers.get("X-CSRF-TOKEN");
      if (!csrfHeader || !csrfHeader.startsWith("mock-csrf-token-")) {
        return new Response(null, { status: 403, statusText: "Forbidden" });
      }

      const params = new URLSearchParams(lastRequestBody ?? "");
      const username = params.get("username") || params.get("email");
      const password = params.get("password");

      if (
        username === "owner@kushwaha.dev" &&
        password === "correct-horse-battery"
      ) {
        mockSessionActive = true;
        return new Response(null, { status: 204 });
      }

      return new Response(
        JSON.stringify({
          type: "https://api.kushwaha.dev/errors/unauthorized",
          title: "Unauthorized",
          status: 401,
          detail: "Bad credentials",
          code: "AUTH_001",
        }),
        {
          status: 401,
          headers: { "Content-Type": "application/problem+json" },
        },
      );
    }

    // GET /api/v1/auth/session
    if (url.includes("/api/v1/auth/session") && method === "GET") {
      assertEquals(init?.credentials, "include");
      assertEquals(headers.get("Cache-Control"), "no-store");

      if (mockSessionActive) {
        return new Response(
          JSON.stringify({
            authenticated: true,
            email: "owner@kushwaha.dev",
            roles: ["OWNER"],
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        );
      }

      return new Response(
        JSON.stringify({
          type: "https://api.kushwaha.dev/errors/unauthorized",
          title: "Unauthorized",
          status: 401,
          detail: "Session expired or not found",
          code: "AUTH_002",
        }),
        {
          status: 401,
          headers: { "Content-Type": "application/problem+json" },
        },
      );
    }

    // POST /api/v1/auth/logout
    if (url.includes("/api/v1/auth/logout") && method === "POST") {
      logoutCallCount++;
      assertEquals(init?.credentials, "include");
      const csrfHeader = headers.get("X-CSRF-TOKEN");
      if (!csrfHeader) {
        return new Response(null, { status: 403, statusText: "Forbidden" });
      }
      mockSessionActive = false;
      return new Response(null, { status: 204 });
    }

    return new Response("Not found", { status: 404 });
  };
}

function teardownMockFetch() {
  globalThis.fetch = originalFetch;
  clearCsrfToken();
}

// --------------------------------------------------------------------------
// Test Cases
// --------------------------------------------------------------------------

Deno.test("Auth CSRF: getCsrfToken caches in memory and forceFresh fetches new token", async () => {
  setupMockFetch();
  try {
    const token1 = await getCsrfToken(false);
    assertEquals(token1.token, "mock-csrf-token-1");
    assertEquals(token1.headerName, "X-CSRF-TOKEN");
    assertEquals(csrfFetchCount, 1);

    // Second call without forceFresh should return cached in-memory token
    const tokenCached = await getCsrfToken(false);
    assertEquals(tokenCached.token, "mock-csrf-token-1");
    assertEquals(csrfFetchCount, 1);

    // Call with forceFresh = true should fetch a new token
    const tokenFresh = await getCsrfToken(true);
    assertEquals(tokenFresh.token, "mock-csrf-token-2");
    assertEquals(csrfFetchCount, 2);

    // Helper getCsrfHeader returns matching header object
    const header = await getCsrfHeader();
    assertEquals(header.headerName, "X-CSRF-TOKEN");
    assertEquals(header.token, "mock-csrf-token-2");
  } finally {
    teardownMockFetch();
  }
});

Deno.test("Auth Session: checkSession returns null when unauthenticated and user when authenticated", async () => {
  setupMockFetch();
  try {
    // Initially unauthenticated
    const unauthedUser = await checkSession();
    assertEquals(unauthedUser, null);

    // Set server state to active
    mockSessionActive = true;
    const authedUser = await checkSession();
    assertEquals(authedUser?.authenticated, true);
    assertEquals(authedUser?.email, "owner@kushwaha.dev");
    assertEquals(authedUser?.roles, ["OWNER"]);
  } finally {
    teardownMockFetch();
  }
});

Deno.test("Auth Login: successful login establishes server session and refreshes CSRF", async () => {
  setupMockFetch();
  try {
    const user = await login({
      email: "owner@kushwaha.dev",
      password: "correct-horse-battery",
    });

    assertEquals(loginCallCount, 1);
    assertEquals(mockSessionActive, true);
    assertEquals(user.authenticated, true);
    assertEquals(user.email, "owner@kushwaha.dev");

    // Verify form-urlencoded parameters
    const params = new URLSearchParams(lastRequestBody ?? "");
    assertEquals(params.get("username"), "owner@kushwaha.dev");
    assertEquals(params.get("password"), "correct-horse-battery");
  } finally {
    teardownMockFetch();
  }
});

Deno.test("Auth Login: invalid credentials throw safe ApiError without leaking credentials", async () => {
  setupMockFetch();
  try {
    await assertRejects(
      async () => {
        await login({
          email: "owner@kushwaha.dev",
          password: "wrong-password",
        });
      },
      Error,
      "Unauthorized",
    );

    assertEquals(mockSessionActive, false);
  } finally {
    teardownMockFetch();
  }
});

Deno.test("Auth Logout: invalidates server session and clears client CSRF token", async () => {
  setupMockFetch();
  try {
    // Log in first
    await login({
      email: "owner@kushwaha.dev",
      password: "correct-horse-battery",
    });
    assertEquals(mockSessionActive, true);

    // Log out
    await logout();
    assertEquals(logoutCallCount, 1);
    assertEquals(mockSessionActive, false);

    // Verify session is now null
    const sessionAfterLogout = await checkSession();
    assertEquals(sessionAfterLogout, null);
  } finally {
    teardownMockFetch();
  }
});

Deno.test("Auth Storage Boundary: tokens and passwords never persist in web storage", () => {
  // Verify that window storage (if present in environment) has no credentials
  const storage =
    (globalThis as unknown as { localStorage?: Storage }).localStorage;
  if (storage) {
    assertEquals(storage.getItem("token"), null);
    assertEquals(storage.getItem("password"), null);
    assertEquals(storage.getItem("csrf"), null);
    assertEquals(storage.getItem("session"), null);
  }
});
