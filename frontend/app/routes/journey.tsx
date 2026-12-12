import { useState } from "react";
import { useLoaderData } from "react-router";
import { Briefcase, Calendar, ChevronDown, ChevronUp } from "lucide-react";
import { getPublicJourney, type JourneyPageResponse } from "../api/public.ts";
import { PageHeader } from "../components/PageHeader.tsx";
import { EmptyState } from "../components/EmptyState.tsx";
import {
  AnimatedSection,
  ScrollProgressLine,
} from "../components/motion/MotionPrimitives.tsx";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card.tsx";
import { Badge } from "../components/ui/badge.tsx";
import { Button } from "../components/ui/button.tsx";

export async function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const pageStr = url.searchParams.get("page");
  const sizeStr = url.searchParams.get("size");

  const page = pageStr ? parseInt(pageStr, 10) : 0;
  const size = sizeStr ? parseInt(sizeStr, 10) : 20;

  try {
    const data = await getPublicJourney({ page, size });
    return { data, page, size };
  } catch (_err) {
    return {
      data: {
        items: [],
        page: { page: 0, size: 20, totalElements: 0, totalPages: 0 },
      } as JourneyPageResponse,
      page,
      size,
    };
  }
}

export function meta() {
  return [
    { title: "Engineering Journey & Experience | Sandeep Kushwaha" },
    {
      name: "description",
      content:
        "Career timeline, leadership milestones, and architectural experience of Sandeep Kushwaha.",
    },
  ];
}

export default function JourneyTimeline() {
  const { data } = useLoaderData<typeof loader>();
  const items = data.items || [];
  const [expandedSlugs, setExpandedSlugs] = useState<Record<string, boolean>>(
    {},
  );

  const toggleExpand = (slug: string) => {
    setExpandedSlugs((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  return (
    <section
      className="page-section space-y-10 pt-2 pb-6"
      aria-labelledby="journey-heading"
    >
      <PageHeader
        headingId="journey-heading"
        title="Engineering Journey"
        description="A chronicle of roles, system challenges tackled, and engineering teams led over the years."
      />

      {items.length === 0
        ? (
          <EmptyState
            title="No journey entries published yet."
            message="Check back soon for career milestones and architectural highlights."
            actionLabel="Return Home"
            actionHref="/"
          />
        )
        : (
          <div
            className="relative pl-6 sm:pl-10 space-y-8"
            role="feed"
            aria-label="Career Timeline"
          >
            <ScrollProgressLine variant="spine" />
            {items.map((item, idx) => {
              const summary = item.summary || "";
              const isLong = summary.length > 240;
              const isExpanded = !!expandedSlugs[item.slug];
              const displaySummary = isLong && !isExpanded
                ? `${summary.slice(0, 240).trimEnd()}…`
                : summary;

              return (
                <AnimatedSection
                  key={item.slug}
                  delay={Math.min(idx * 0.05, 0.25)}
                  className="relative"
                >
                  <article>
                    <span
                      className="absolute -left-[29px] sm:-left-[45px] top-6 h-3.5 w-3.5 rounded-full bg-[var(--accent)] ring-4 ring-[var(--bg-primary)] shadow-[0_0_12px_var(--accent)]"
                      aria-hidden="true"
                    />
                    <Card>
                      <CardHeader className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <CardTitle className="text-xl">
                            {item.role || item.title}
                          </CardTitle>
                          <Badge
                            variant="outline"
                            className="inline-flex items-center gap-1.5"
                          >
                            <Calendar
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <time>{item.startDate || "Earlier"}</time>
                            <span>&mdash;</span>
                            <time>{item.endDate || "Present"}</time>
                          </Badge>
                        </div>
                        {item.organization && (
                          <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)]">
                            <Briefcase
                              className="h-4 w-4 text-[var(--accent)]"
                              aria-hidden="true"
                            />
                            <span>{item.organization}</span>
                          </div>
                        )}
                      </CardHeader>
                      {summary && (
                        <CardContent className="space-y-3">
                          <p className="text-[var(--text-muted)] leading-relaxed">
                            {displaySummary}
                          </p>
                          {isLong && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-expanded={isExpanded}
                              onClick={() => toggleExpand(item.slug)}
                              className="px-0 text-[var(--accent)]"
                            >
                              {isExpanded
                                ? (
                                  <>
                                    Show less
                                    <ChevronUp
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                  </>
                                )
                                : (
                                  <>
                                    Read full summary
                                    <ChevronDown
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                  </>
                                )}
                            </Button>
                          )}
                        </CardContent>
                      )}
                    </Card>
                  </article>
                </AnimatedSection>
              );
            })}
          </div>
        )}
    </section>
  );
}
