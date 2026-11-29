import { assertEquals } from "@std/assert";
import { getApiBaseUrl } from "../app/api/client.ts";
import { loader } from "../app/routes/home.tsx";

Deno.test("API Base URL resolves PORTFOLIO_API_BASE_URL when present", () => {
  const originalEnv = Deno.env.get("PORTFOLIO_API_BASE_URL");
  try {
    Deno.env.set("PORTFOLIO_API_BASE_URL", "http://custom-api-host:9090");
    assertEquals(getApiBaseUrl(), "http://custom-api-host:9090");
  } finally {
    if (originalEnv) {
      Deno.env.set("PORTFOLIO_API_BASE_URL", originalEnv);
    } else {
      Deno.env.delete("PORTFOLIO_API_BASE_URL");
    }
  }
});

Deno.test("API Base URL strips trailing slashes", () => {
  const originalEnv = Deno.env.get("PORTFOLIO_API_BASE_URL");
  try {
    Deno.env.set("PORTFOLIO_API_BASE_URL", "http://backend-service:8080///");
    assertEquals(getApiBaseUrl(), "http://backend-service:8080");
  } finally {
    if (originalEnv) {
      Deno.env.set("PORTFOLIO_API_BASE_URL", originalEnv);
    } else {
      Deno.env.delete("PORTFOLIO_API_BASE_URL");
    }
  }
});

Deno.test("Home loader loads published profile and returns fallback if API is unreachable", async () => {
  const originalFetch = globalThis.fetch;
  try {
    // Test resilient loader fallback when API error occurs
    globalThis.fetch = () =>
      Promise.reject(new Error("Simulated network outage"));
    const data = await loader();
    assertEquals(typeof data.profile.displayName, "string");
    assertEquals(Array.isArray(data.projects), true);
    assertEquals(Array.isArray(data.articles), true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

Deno.test("Home loader parses profile when API responds with 200", async () => {
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = (input: string | URL | Request) => {
      const url = typeof input === "string"
        ? input
        : input instanceof URL
        ? input.href
        : input.url;
      if (url.includes("/api/v1/public/profile")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              displayName: "Test Owner",
              headline: "Lead Architect",
              summary: "Building distributed systems.",
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          ),
        );
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({
            items: [],
            page: 0,
            size: 3,
            totalItems: 0,
            totalPages: 0,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );
    };

    const data = await loader();
    assertEquals(data.profile.displayName, "Test Owner");
    assertEquals(data.profile.headline, "Lead Architect");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
