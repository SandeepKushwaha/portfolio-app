import { useMemo, useState } from "react";
import { useLoaderData, useNavigate } from "react-router";
import { Search } from "lucide-react";
import { type ArticlePageResponse, getPublicArticles } from "../api/public.ts";
import { PageHeader } from "../components/PageHeader.tsx";
import { FilterPills } from "../components/FilterPills.tsx";
import { ContentCard } from "../components/ContentCard.tsx";
import { PaginationBar } from "../components/PaginationBar.tsx";
import { EmptyState } from "../components/EmptyState.tsx";
import { StaggerGrid } from "../components/motion/MotionPrimitives.tsx";
import { Input } from "../components/ui/input.tsx";

export async function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const pageStr = url.searchParams.get("page");
  const sizeStr = url.searchParams.get("size");
  const category = url.searchParams.get("category") || undefined;

  const page = pageStr ? parseInt(pageStr, 10) : 0;
  const size = sizeStr ? parseInt(sizeStr, 10) : 10;

  try {
    const data = await getPublicArticles({ page, size, category });
    return { data, category, page, size };
  } catch (_err) {
    return {
      data: {
        items: [],
        page: { page: 0, size: 10, totalElements: 0, totalPages: 0 },
      } as ArticlePageResponse,
      category,
      page,
      size,
    };
  }
}

export function meta() {
  return [
    { title: "Articles & Technical Writing | Sandeep Kushwaha" },
    {
      name: "description",
      content:
        "Essays on software architecture, distributed systems, clean APIs, and engineering practices by Sandeep Kushwaha.",
    },
  ];
}

export default function ArticlesIndex() {
  const { data, category, page } = useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const articles = data.items || [];
  const pagination = data.page ||
    { page: 0, size: 10, totalElements: 0, totalPages: 0 };

  const [searchQuery, setSearchQuery] = useState("");

  const categoryOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of articles) {
      const cat = (a as { category?: string }).category;
      if (cat) {
        counts.set(cat, (counts.get(cat) || 0) + 1);
      }
    }
    if (category && !counts.has(category)) {
      counts.set(category, articles.length);
    }
    const cats = Array.from(counts.entries()).map(([cat, count]) => ({
      label: cat,
      value: cat,
      count,
    }));
    return [
      { label: "All", value: "all", count: articles.length },
      ...cats,
    ];
  }, [articles, category]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter((a) =>
      a.title.toLowerCase().includes(q) ||
      (a.summary || "").toLowerCase().includes(q) ||
      ((a as { category?: string }).category || "").toLowerCase().includes(q)
    );
  }, [articles, searchQuery]);

  const handleCategorySelect = (value: string) => {
    if (value === "all") {
      navigate("/articles");
    } else {
      navigate(`/articles?category=${encodeURIComponent(value)}`);
    }
  };

  return (
    <section
      className="page-section space-y-10 pt-2 pb-6"
      aria-labelledby="articles-heading"
    >
      <PageHeader
        headingId="articles-heading"
        title="Articles & Technical Writing"
        description="Essays on software architecture, distributed systems, clean APIs, and engineering practices."
      />

      {(articles.length > 0 || category) && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <FilterPills
            options={categoryOptions}
            activeValue={category || "all"}
            onSelect={handleCategorySelect}
            ariaLabel="Filter articles by category"
          />
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search articles"
              className="pl-9"
            />
          </div>
        </div>
      )}

      {articles.length === 0
        ? (
          <EmptyState
            title={category
              ? `No articles found in "${category}"`
              : "No articles published yet."}
            message={category
              ? "Try viewing all categories to explore available technical writing."
              : "Check back soon for new essays and architectural deep dives."}
            actionLabel={category ? "Clear Filter" : "Return Home"}
            actionHref={category ? "/articles" : "/"}
          />
        )
        : filteredArticles.length === 0
        ? (
          <EmptyState
            title="No matching articles"
            message="Try clearing your search query."
            actionLabel="Clear Search"
            onAction={() => setSearchQuery("")}
          />
        )
        : (
          <>
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map((article) => (
                <ContentCard
                  key={article.slug}
                  kind="article"
                  item={article}
                />
              ))}
            </StaggerGrid>

            <PaginationBar
              page={page}
              totalPages={pagination.totalPages ?? 0}
              buildHref={(p) =>
                category
                  ? `/articles?category=${
                    encodeURIComponent(category)
                  }&page=${p}`
                  : `/articles?page=${p}`}
            />
          </>
        )}
    </section>
  );
}
