import { assertEquals, assertStringIncludes } from "@std/assert";
import { renderToString } from "react-dom/server";
import React from "react";
import { MarkdownBody } from "../app/components/MarkdownBody.tsx";
import { parseCalloutMarker } from "../app/components/Callout.tsx";

Deno.test("Markdown: Headings render H1..H6 with auto-generated IDs and anchor links", () => {
  const content =
    `# Architecture Overview\n\n## Core Components\n\n### Database Layer\n\n#### Cache Mechanism\n\n##### Sharding Strategy\n\n###### Metric Collection`;
  const html = renderToString(React.createElement(MarkdownBody, { content }));

  assertStringIncludes(
    html,
    '<h1 id="architecture-overview" class="heading-level-1"',
  );
  assertStringIncludes(html, 'href="#architecture-overview"');
  assertStringIncludes(
    html,
    '<h2 id="core-components" class="heading-level-2"',
  );
  assertStringIncludes(html, '<h3 id="database-layer" class="heading-level-3"');
  assertStringIncludes(
    html,
    '<h4 id="cache-mechanism" class="heading-level-4"',
  );
  assertStringIncludes(
    html,
    '<h5 id="sharding-strategy" class="heading-level-5"',
  );
  assertStringIncludes(
    html,
    '<h6 id="metric-collection" class="heading-level-6"',
  );
});

Deno.test("Markdown: Text formatting supports bold, italic, strikethrough, underline, highlight, and inline code", () => {
  const content =
    `**bold text** and *italic text* and ***bold italic*** and ~~strikethrough~~ and <u>underlined</u> and <mark>highlighted</mark> and \`const a = 10;\` and <sub>sub</sub> and <sup>sup</sup>`;
  const html = renderToString(React.createElement(MarkdownBody, { content }));

  assertStringIncludes(html, "<strong>bold text</strong>");
  assertStringIncludes(html, "<em>italic text</em>");
  assertStringIncludes(html, "<del>strikethrough</del>");
  assertStringIncludes(html, "<u>underlined</u>");
  assertStringIncludes(html, "<mark>highlighted</mark>");
  assertStringIncludes(html, '<code class="inline-code">const a = 10;</code>');
  assertStringIncludes(html, "<sub>sub</sub>");
  assertStringIncludes(html, "<sup>sup</sup>");
});

Deno.test("Markdown: GFM Task Lists and Checkboxes render properly", () => {
  const content = `- [x] Completed task item\n- [ ] Pending task item`;
  const html = renderToString(React.createElement(MarkdownBody, { content }));

  assertStringIncludes(html, 'type="checkbox"');
  assertStringIncludes(html, 'checked=""');
  assertStringIncludes(html, 'class="task-list-checkbox"');
  assertStringIncludes(html, "Completed task item");
  assertStringIncludes(html, "Pending task item");
});

Deno.test("Markdown: GFM Tables render inside responsive wrapper with alignments", () => {
  const content = `
| Endpoint | Method | Status |
| :--- | :---: | ---: |
| /api/v1/projects | GET | 200 |
| /api/v1/articles | POST | 201 |
`;
  const html = renderToString(React.createElement(MarkdownBody, { content }));

  assertStringIncludes(html, '<div class="markdown-table-wrapper"');
  assertStringIncludes(html, '<table class="markdown-table"');
  assertStringIncludes(html, "Endpoint</th>");
  assertStringIncludes(html, "Method</th>");
  assertStringIncludes(html, "Status</th>");
  assertStringIncludes(html, ">/api/v1/projects</td>");
  assertStringIncludes(html, ">GET</td>");
  assertStringIncludes(html, ">200</td>");
});

Deno.test("Markdown: Code blocks support syntax highlighting, line numbers, and copy", () => {
  const content =
    "```typescript:src/app.ts\nconst greeting: string = 'Hello World';\nconsole.log(greeting);\n```";
  const html = renderToString(React.createElement(MarkdownBody, { content }));

  assertStringIncludes(html, '<div class="code-block-wrapper"');
  assertStringIncludes(html, '<span class="code-block-lang">TypeScript</span>');
  assertStringIncludes(
    html,
    '<span class="code-block-title">src/app.ts</span>',
  );
  assertStringIncludes(html, '<button type="button" class="code-copy-btn');
  assertStringIncludes(html, '<span class="code-line-number"');
});

Deno.test("Markdown: Callouts parse GitHub alert markers correctly", () => {
  const noteContent = `> [!NOTE]\n> This is an informational note.`;
  const tipContent = `> [!TIP]\n> This is a helpful tip.`;
  const warnContent = `> [!WARNING]\n> This is a critical warning.`;
  const cautionContent = `> [!CAUTION]\n> Danger ahead.`;

  const noteHtml = renderToString(
    React.createElement(MarkdownBody, { content: noteContent }),
  );
  const tipHtml = renderToString(
    React.createElement(MarkdownBody, { content: tipContent }),
  );
  const warnHtml = renderToString(
    React.createElement(MarkdownBody, { content: warnContent }),
  );
  const cautionHtml = renderToString(
    React.createElement(MarkdownBody, { content: cautionContent }),
  );

  assertStringIncludes(noteHtml, "callout-note");
  assertStringIncludes(noteHtml, "Note");
  assertStringIncludes(noteHtml, "This is an informational note.");

  assertStringIncludes(tipHtml, "callout-tip");
  assertStringIncludes(tipHtml, "Tip");

  assertStringIncludes(warnHtml, "callout-warning");
  assertStringIncludes(warnHtml, "Warning");

  assertStringIncludes(cautionHtml, "callout-caution");
  assertStringIncludes(cautionHtml, "Caution");
});

Deno.test("Markdown: parseCalloutMarker utility works accurately", () => {
  const res1 = parseCalloutMarker("[!NOTE] Custom Note Title\nBody");
  assertEquals(res1?.type, "note");
  assertEquals(res1?.title, "Custom Note Title");
  assertEquals(res1?.remainingText, "Body");

  const res2 = parseCalloutMarker("[!WARNING]\nWarning body text");
  assertEquals(res2?.type, "warning");
  assertEquals(res2?.title, undefined);
  assertEquals(res2?.remainingText, "Warning body text");

  assertEquals(parseCalloutMarker("Regular quote without marker"), null);
});

Deno.test("Markdown: KaTeX renders inline and block mathematical formulas", () => {
  const content =
    `Euler's identity is $e^{i\\pi} + 1 = 0$.\n\n$$\n\\int_{0}^{\\infty} x^2 dx\n$$`;
  const html = renderToString(React.createElement(MarkdownBody, { content }));

  assertStringIncludes(html, '<span class="katex">');
  assertStringIncludes(
    html,
    '<math xmlns="http://www.w3.org/1998/Math/MathML">',
  );
  assertStringIncludes(html, "Euler&#x27;s identity is");
});

Deno.test("Markdown: Fenced Mermaid blocks render into diagram wrapper", () => {
  const content = "```mermaid\nflowchart LR\n  A[Input] --> B[Output]\n```";
  const html = renderToString(React.createElement(MarkdownBody, { content }));

  assertStringIncludes(html, '<div class="mermaid-diagram-wrapper');
  assertStringIncludes(html, "Rendering diagram...");
});

Deno.test("Markdown: Footnotes render with anchor references and backlink list", () => {
  const content =
    `Here is a statement with a footnote[^1].\n\n[^1]: Here is the explanation.`;
  const html = renderToString(React.createElement(MarkdownBody, { content }));

  assertStringIncludes(html, 'data-footnote-ref=""');
  assertStringIncludes(
    html,
    '<section data-footnotes="" class="footnotes">',
  );
  assertStringIncludes(html, 'data-footnote-backref=""');
});

Deno.test("Markdown: Strict Sanitization strips XSS vectors while keeping safe markup", () => {
  const hostileContent = `<script>alert('xss')</script>
<img src="x" onerror="evil()">
<a href="javascript:alert(1)">Dangerous Link</a>
<iframe src="https://evil.com"></iframe>
<mark>Safe Highlight</mark>
<u>Safe Underline</u>
<details><summary>Toggle</summary>Body</details>`;

  const html = renderToString(
    React.createElement(MarkdownBody, { content: hostileContent }),
  );

  assertEquals(html.includes("<script"), false);
  assertEquals(html.includes("onerror"), false);
  assertEquals(html.includes("javascript:"), false);
  assertEquals(html.includes("<iframe"), false);
  assertStringIncludes(html, "<mark>Safe Highlight</mark>");
  assertStringIncludes(html, "<u>Safe Underline</u>");
  assertStringIncludes(
    html,
    "<details><summary>Toggle</summary>Body</details>",
  );
});

Deno.test("Markdown: Empty and malformed Markdown handled gracefully without throwing", () => {
  assertEquals(
    renderToString(React.createElement(MarkdownBody, { content: null })),
    "",
  );
  assertEquals(
    renderToString(React.createElement(MarkdownBody, { content: "" })),
    "",
  );
  assertEquals(
    renderToString(React.createElement(MarkdownBody, { content: "   " })),
    "",
  );

  // Malformed unclosed tags and backticks
  const malformed =
    "# Unclosed [link(url) and `inline code and ```\n\n| unclosed | table";
  const html = renderToString(
    React.createElement(MarkdownBody, { content: malformed }),
  );
  assertStringIncludes(html, '<h1 id="unclosed-linkurl-and-inline-code-and"');
});
