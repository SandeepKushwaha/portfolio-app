import { assertEquals, assertStringIncludes } from "@std/assert";
import { renderToString } from "react-dom/server";
import React from "react";
import {
  defaultUrlTransform,
  MarkdownBody,
} from "../src/components/MarkdownBody.tsx";
import {
  loader as articleLoader,
  meta as articleMeta,
} from "../app/routes/article.$slug.tsx";
import {
  loader as pageLoader,
  meta as pageMeta,
} from "../app/routes/page.$slug.tsx";
import { meta as articlesMeta } from "../app/routes/articles.tsx";
import { meta as projectsMeta } from "../app/routes/projects.tsx";
import { meta as journeyMeta } from "../app/routes/journey.tsx";
import { meta as aboutMeta } from "../app/routes/about.tsx";
import { meta as contactMeta } from "../app/routes/contact.tsx";
import type { ArticleResponse } from "../app/api/public.ts";

Deno.test("Security: defaultUrlTransform blocks malicious URL schemes", () => {
  // Disallowed / dangerous protocols
  assertEquals(defaultUrlTransform("javascript:alert(1)"), "");
  assertEquals(defaultUrlTransform("JAVASCRIPT:alert(document.cookie)"), "");
  assertEquals(
    defaultUrlTransform("data:text/html,<script>alert(1)</script>"),
    "",
  );
  assertEquals(defaultUrlTransform("vbscript:msgbox(1)"), "");

  // Allowed safe protocols
  assertEquals(
    defaultUrlTransform("https://example.com/test"),
    "https://example.com/test",
  );
  assertEquals(
    defaultUrlTransform("http://localhost:8080/api"),
    "http://localhost:8080/api",
  );
  assertEquals(
    defaultUrlTransform("mailto:sandeep@example.com"),
    "mailto:sandeep@example.com",
  );
  assertEquals(defaultUrlTransform("tel:+1234567890"), "tel:+1234567890");

  // Relative and fragment links
  assertEquals(
    defaultUrlTransform("/projects/my-project"),
    "/projects/my-project",
  );
  assertEquals(defaultUrlTransform("#section-2"), "#section-2");
});

Deno.test("Security: MarkdownBody renders hostile inputs safely without executing HTML", () => {
  const hostileMarkdown = `
# Safe Title

<script>alert("xss")</script>

<img src=x onerror="alert('pwned')">

[Malicious Link](javascript:alert('xss'))

[Safe Link](https://example.com)
  `;

  const html = renderToString(
    React.createElement(MarkdownBody, { content: hostileMarkdown }),
  );

  // Proof 1: <script> tag is escaped as plain text and NOT rendered as an active HTML tag
  assertStringIncludes(html, "&lt;script&gt;");
  assertEquals(html.includes("<script>alert"), false);

  // Proof 2: <img onerror> is escaped
  assertStringIncludes(html, "&lt;img");
  assertEquals(html.includes("<img src=x"), false);

  // Proof 3: javascript: link is neutralized
  assertEquals(html.includes('href="javascript:'), false);

  // Proof 4: Safe link is preserved with external attributes
  assertStringIncludes(html, 'href="https://example.com"');
  assertStringIncludes(html, 'target="_blank"');
  assertStringIncludes(html, 'rel="noopener noreferrer"');
});

Deno.test("Security & Rendering: MarkdownBody handles mermaid blocks safely with SSR fallback", () => {
  const mermaidMarkdown = `
# Architecture Overview

\`\`\`mermaid
flowchart TD
    A["Client"] --> B["API Gateway"]
\`\`\`
  `;

  const html = renderToString(
    React.createElement(MarkdownBody, { content: mermaidMarkdown }),
  );

  // Verifies the mermaid wrapper and fallback code are safely rendered in SSR stream
  assertStringIncludes(html, "mermaid-diagram-wrapper");
  assertStringIncludes(html, "flowchart TD");
});

Deno.test("Routes: Article meta and loader error contracts", async () => {
  const sampleArticle: ArticleResponse = {
    slug: "clean-architecture-in-go",
    title: "Clean Architecture in Practice",
    summary: "Architecting scalable systems with clean layer boundaries.",
    bodyMarkdown: "## Principles\nDomain centric design.",
    category: "Architecture",
    tags: ["architecture", "go"],
    publishedAt: "2026-01-15T10:00:00Z",
  };

  const metaTags = articleMeta({ data: { article: sampleArticle } });
  assertEquals(
    metaTags[0].title,
    "Clean Architecture in Practice | Sandeep Kushwaha",
  );
  assertEquals(
    metaTags[1].content,
    "Architecting scalable systems with clean layer boundaries.",
  );

  // Test missing article meta
  const missingMeta = articleMeta({ data: undefined });
  assertEquals(missingMeta[0].title, "Article Not Found | Sandeep Kushwaha");

  // Test loader requires slug
  try {
    await articleLoader({ params: { slug: "" } });
    throw new Error("Should have thrown Response");
  } catch (err: unknown) {
    if (err instanceof Response) {
      assertEquals(err.status, 400);
    } else {
      throw err;
    }
  }
});

Deno.test("Routes: Page meta and loader error contracts", async () => {
  const pageTags = pageMeta({
    data: {
      page: {
        slug: "privacy-policy",
        title: "Privacy Policy",
        summary: "Data handling and privacy disclosures.",
        bodyMarkdown: "We do not track or sell personal information.",
        publishedAt: "2026-01-01T00:00:00Z",
      },
    },
  });

  assertEquals(pageTags[0].title, "Privacy Policy | Sandeep Kushwaha");

  // Loader requires slug
  try {
    await pageLoader({ params: { slug: "" } });
    throw new Error("Should have thrown Response");
  } catch (err: unknown) {
    if (err instanceof Response) {
      assertEquals(err.status, 400);
    } else {
      throw err;
    }
  }
});

Deno.test("Routes: Static meta headers are declared for all public pages", () => {
  const articles = articlesMeta();
  assertStringIncludes(articles[0].title || "", "Articles");

  const projects = projectsMeta();
  assertStringIncludes(projects[0].title || "", "Projects");

  const journey = journeyMeta();
  assertStringIncludes(journey[0].title || "", "Journey");

  const about = aboutMeta({});
  assertStringIncludes(about[0].title || "", "About");

  const contact = contactMeta();
  assertStringIncludes(contact[0].title || "", "Contact");
});
