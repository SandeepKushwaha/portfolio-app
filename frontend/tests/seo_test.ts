import { assertEquals, assertMatch, assertStringIncludes } from "@std/assert";
import {
  buildMetaTags,
  resolveCanonicalOrigin,
  serializeJsonLd,
} from "../app/lib/seo.ts";
import { loader as robotsLoader } from "../app/routes/robots[.]txt.ts";
import { loader as sitemapLoader } from "../app/routes/sitemap[.]xml.ts";

Deno.test("resolveCanonicalOrigin prefers valid APP_CANONICAL_ORIGIN env var", () => {
  const previous = Deno.env.get("APP_CANONICAL_ORIGIN");
  try {
    Deno.env.set(
      "APP_CANONICAL_ORIGIN",
      "https://portfolio.example.com/some/path",
    );
    const req = new Request("http://localhost:3000/about");
    assertEquals(resolveCanonicalOrigin(req), "https://portfolio.example.com");
  } finally {
    if (previous === undefined) {
      Deno.env.delete("APP_CANONICAL_ORIGIN");
    } else {
      Deno.env.set("APP_CANONICAL_ORIGIN", previous);
    }
  }
});

Deno.test("resolveCanonicalOrigin falls back to request.url origin when env var is missing or invalid", () => {
  const previous = Deno.env.get("APP_CANONICAL_ORIGIN");
  try {
    Deno.env.set("APP_CANONICAL_ORIGIN", "ftp://invalid.example.com");
    const req = new Request("https://staging.example.org/projects");
    assertEquals(resolveCanonicalOrigin(req), "https://staging.example.org");
  } finally {
    if (previous === undefined) {
      Deno.env.delete("APP_CANONICAL_ORIGIN");
    } else {
      Deno.env.set("APP_CANONICAL_ORIGIN", previous);
    }
  }
});

Deno.test("resolveCanonicalOrigin defaults to http://localhost:3000 without env or request", () => {
  const previous = Deno.env.get("APP_CANONICAL_ORIGIN");
  try {
    Deno.env.delete("APP_CANONICAL_ORIGIN");
    assertEquals(resolveCanonicalOrigin(), "http://localhost:3000");
  } finally {
    if (previous === undefined) {
      Deno.env.delete("APP_CANONICAL_ORIGIN");
    } else {
      Deno.env.set("APP_CANONICAL_ORIGIN", previous);
    }
  }
});

Deno.test("buildMetaTags returns complete OpenGraph, Twitter, and canonical tags", () => {
  const tags = buildMetaTags({
    title: "Projects | Portfolio",
    description: "Selected engineering projects.",
    path: "/projects",
    origin: "https://example.com",
  });

  assertEquals(tags, [
    { title: "Projects | Portfolio" },
    { name: "description", content: "Selected engineering projects." },
    { property: "og:title", content: "Projects | Portfolio" },
    { property: "og:description", content: "Selected engineering projects." },
    { property: "og:type", content: "website" },
    { property: "og:url", content: "https://example.com/projects" },
    { property: "og:image", content: "https://example.com/og-default.svg" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: "Projects | Portfolio" },
    { name: "twitter:description", content: "Selected engineering projects." },
    { tagName: "link", rel: "canonical", href: "https://example.com/projects" },
  ]);
});

Deno.test("serializeJsonLd escapes '<' characters to prevent XSS", () => {
  const jsonLd = serializeJsonLd({
    "@context": "https://schema.org",
    name: "Test </script><script>alert(1)</script>",
  });
  assertEquals(jsonLd.includes("<"), false);
  assertStringIncludes(jsonLd, "\\u003c/script>");
});

Deno.test("robots.txt loader returns expected directives and sitemap URL", async () => {
  const previous = Deno.env.get("APP_CANONICAL_ORIGIN");
  try {
    Deno.env.delete("APP_CANONICAL_ORIGIN");
    const response = robotsLoader({
      request: new Request("https://example.com/robots.txt"),
    });
    assertEquals(
      response.headers.get("Content-Type"),
      "text/plain; charset=utf-8",
    );
    const body = await response.text();
    assertStringIncludes(body, "User-agent: *");
    assertStringIncludes(body, "Disallow: /admin");
    assertStringIncludes(body, "Disallow: /login");
    assertStringIncludes(body, "Sitemap: https://example.com/sitemap.xml");
  } finally {
    if (previous === undefined) {
      Deno.env.delete("APP_CANONICAL_ORIGIN");
    } else {
      Deno.env.set("APP_CANONICAL_ORIGIN", previous);
    }
  }
});

Deno.test("sitemap.xml loader returns valid XML with static routes even when API is unavailable", async () => {
  const previous = Deno.env.get("APP_CANONICAL_ORIGIN");
  try {
    Deno.env.delete("APP_CANONICAL_ORIGIN");
    const response = await sitemapLoader({
      request: new Request("https://example.com/sitemap.xml"),
    });
    assertEquals(
      response.headers.get("Content-Type"),
      "application/xml; charset=utf-8",
    );
    const xml = await response.text();
    assertMatch(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
    assertStringIncludes(xml, "<loc>https://example.com/</loc>");
    assertStringIncludes(xml, "<loc>https://example.com/about</loc>");
    assertStringIncludes(xml, "<loc>https://example.com/journey</loc>");
    assertStringIncludes(xml, "<loc>https://example.com/projects</loc>");
    assertStringIncludes(xml, "<loc>https://example.com/articles</loc>");
    assertStringIncludes(xml, "<loc>https://example.com/contact</loc>");
  } finally {
    if (previous === undefined) {
      Deno.env.delete("APP_CANONICAL_ORIGIN");
    } else {
      Deno.env.set("APP_CANONICAL_ORIGIN", previous);
    }
  }
});
