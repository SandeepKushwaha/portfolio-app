import { assertStringIncludes } from "@std/assert";
import { MemoryRouter } from "react-router";
import { renderToString } from "react-dom/server";
import {
  AnimatedSection,
  AppMotionProvider,
  PageTransition,
  ScrollProgressLine,
  SpotlightCard,
  StaggerGrid,
  StaggerItem,
} from "../app/components/motion/MotionPrimitives.tsx";
import { ThreeBackground } from "../app/components/ThreeBackground.tsx";
import { SiteHeader } from "../app/components/SiteHeader.tsx";
import { SiteFooter } from "../app/components/SiteFooter.tsx";
import { PageHeader } from "../app/components/PageHeader.tsx";
import { StatusBeacon } from "../app/components/StatusBeacon.tsx";
import { ContentCard } from "../app/components/ContentCard.tsx";
import { FilterPills } from "../app/components/FilterPills.tsx";
import { ShareButtons } from "../app/components/ShareButtons.tsx";
import { PaginationBar } from "../app/components/PaginationBar.tsx";
import { EmptyState } from "../app/components/EmptyState.tsx";
import { ErrorBanner } from "../app/components/ErrorBanner.tsx";
import { MarkdownBody } from "../app/components/MarkdownBody.tsx";
import { MermaidDiagram } from "../app/components/MermaidDiagram.tsx";

Deno.test("MotionPrimitives and ThreeBackground render safely during SSR without hiding HTML", () => {
  const html = renderToString(
    <AppMotionProvider>
      <ThreeBackground />
      <ScrollProgressLine variant="top" />
      <PageTransition routeKey="/projects">
        <AnimatedSection>
          <StaggerGrid>
            <StaggerItem>
              <SpotlightCard>
                <span>Visible SSR Card</span>
              </SpotlightCard>
            </StaggerItem>
          </StaggerGrid>
        </AnimatedSection>
      </PageTransition>
    </AppMotionProvider>,
  );

  assertStringIncludes(html, "Visible SSR Card");
  assertStringIncludes(html, "<canvas");
});

Deno.test("Shared portfolio composites render complete accessible markup", () => {
  const html = renderToString(
    <MemoryRouter>
      <div>
        <SiteHeader currentPath="/projects" />
        <PageHeader
          eyebrow="Portfolio"
          title="Selected Work"
          description="Production systems"
        />
        <StatusBeacon status="Available" available />
        <FilterPills
          activeValue="all"
          options={[
            { label: "All", value: "all", count: 2 },
            { label: "Java", value: "java", count: 1 },
          ]}
        />
        <ContentCard
          kind="project"
          item={{
            slug: "distributed-cache",
            title: "Distributed Cache",
            summary: "Low latency replication engine",
            technologies: ["Java", "Spring Boot", "Redis"],
            viewCount: 42,
            links: [{ label: "GitHub", url: "https://github.com/example" }],
          }}
        />
        <ShareButtons title="Distributed Cache" url="https://example.com" />
        <PaginationBar
          page={0}
          totalPages={2}
          buildHref={(p) => `?page=${p}`}
        />
        <EmptyState title="No items" message="Try clearing filters." />
        <ErrorBanner message="Network timeout" />
        <SiteFooter links={[{ label: "GitHub", url: "https://github.com" }]} />
      </div>
    </MemoryRouter>,
  );

  assertStringIncludes(html, "Selected Work");
  assertStringIncludes(html, "Distributed Cache");
  assertStringIncludes(html, "42");
  assertStringIncludes(html, 'rel="noopener noreferrer"');
  assertStringIncludes(html, "Page 1 of 2");
  assertStringIncludes(html, 'role="alert"');
});

Deno.test("Dual-theme MarkdownBody, CodeBlock, Callout, and MermaidDiagram add not-prose isolation", () => {
  const md = `
# Architecture Overview

> [!NOTE]
> Dual-theme callout content.

\`\`\`ts
const x = 1;
\`\`\`

| Feature | Status |
|---|---|
| Light Mode | Ready |
`;
  const html = renderToString(<MarkdownBody content={md} />);
  assertStringIncludes(html, "markdown-callout not-prose");
  assertStringIncludes(html, "code-block-wrapper not-prose");
  assertStringIncludes(html, "markdown-table-wrapper not-prose");

  const mermaidHtml = renderToString(
    <MermaidDiagram chart="flowchart TD\nA-->B" />,
  );
  assertStringIncludes(mermaidHtml, "mermaid-diagram-wrapper not-prose");
});
