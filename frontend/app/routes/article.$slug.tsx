import { useEffect } from "react";
import { Link, useLoaderData } from "react-router";
import { ArrowLeft, Calendar, Clock, ListTree } from "lucide-react";
import { type ArticleResponse, getPublicArticleBySlug } from "../api/public.ts";
import { MarkdownBody } from "../components/MarkdownBody.tsx";
import { ShareButtons } from "../components/ShareButtons.tsx";
import { ScrollProgressLine } from "../components/motion/MotionPrimitives.tsx";
import { Badge } from "../components/ui/badge.tsx";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card.tsx";
import { calculateReadingTime } from "../lib/readingTime.ts";
import { extractHeadings } from "../lib/headings.ts";
import { fireViewBeacon } from "../lib/viewBeacon.ts";

export async function loader({ params }: { params: { slug?: string } }) {
  const slug = params.slug;
  if (!slug) {
    throw new Response("Article slug is required", { status: 400 });
  }

  try {
    const article = await getPublicArticleBySlug(slug);
    return { article };
  } catch (err: unknown) {
    const errorObj = err as { status?: number; title?: string };
    if (errorObj?.status === 404) {
      throw new Response("Article not found", { status: 404 });
    }
    throw err;
  }
}

export function meta({ data }: { data?: { article?: ArticleResponse } }) {
  if (!data?.article) {
    return [
      { title: "Article Not Found | Sandeep Kushwaha" },
      {
        name: "description",
        content: "The requested article could not be found.",
      },
    ];
  }

  const article = data.article;
  return [
    { title: `${article.title} | Sandeep Kushwaha` },
    { name: "description", content: article.summary || article.title },
    { property: "og:title", content: article.title },
    { property: "og:description", content: article.summary || "" },
    { property: "og:type", content: "article" },
  ];
}

export default function ArticleDetail() {
  const { article } = useLoaderData<typeof loader>();
  const readingMinutes = calculateReadingTime(article.bodyMarkdown || "");
  const headings = extractHeadings(article.bodyMarkdown || "");
  const sharePath = `/articles/${article.slug}`;

  useEffect(() => {
    fireViewBeacon("articles", article.slug);
  }, [article.slug]);

  return (
    <>
      <ScrollProgressLine variant="top" />
      <article
        className="article-container space-y-8"
        aria-labelledby="article-heading"
      >
        <header className="space-y-4 border-b border-border pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/articles"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to all articles
            </Link>
            {article.category && (
              <Badge variant="secondary">{article.category}</Badge>
            )}
          </div>

          <h1
            id="article-heading"
            className="text-3xl sm:text-4xl font-bold tracking-tight"
          >
            {article.title}
          </h1>

          {article.summary && (
            <p className="text-lg text-[var(--text-secondary)] leading-relaxed">
              {article.summary}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-sm text-[var(--text-muted)]">
            <div className="flex flex-wrap items-center gap-4">
              {article.publishedAt && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  <time dateTime={article.publishedAt}>
                    {new Date(article.publishedAt).toLocaleDateString()}
                  </time>
                </span>
              )}
              {readingMinutes > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  {readingMinutes} min read
                </span>
              )}
            </div>
            <ShareButtons title={article.title} url={sharePath} />
          </div>
        </header>

        {headings.length > 0 && (
          <details className="lg:hidden rounded-lg border border-border bg-[var(--bg-secondary)] p-4">
            <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
              <ListTree
                className="h-4 w-4 text-[var(--accent)]"
                aria-hidden="true"
              />
              Table of Contents
            </summary>
            <nav aria-label="Table of Contents" className="mt-3 space-y-1.5">
              {headings.map((h) => (
                <a
                  key={h.id}
                  href={`#${h.id}`}
                  className={`block text-sm text-[var(--text-muted)] hover:text-[var(--accent)] ${
                    h.level === 3 ? "pl-4" : ""
                  }`}
                >
                  {h.text}
                </a>
              ))}
            </nav>
          </details>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          <div className="lg:col-span-3 space-y-8">
            <div className="rounded-xl border border-border bg-[var(--bg-secondary)]/85 backdrop-blur-sm p-6 sm:p-10">
              <MarkdownBody content={article.bodyMarkdown} />
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Written by Sandeep Kushwaha
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-[var(--text-muted)]">
                  Senior Software Engineer &amp; Distributed Systems Architect.
                </p>
                <Link
                  to="/about"
                  className="text-sm font-medium text-[var(--accent)] hover:underline shrink-0"
                >
                  More about the author &rarr;
                </Link>
              </CardContent>
            </Card>
          </div>

          {headings.length > 0 && (
            <aside
              className="hidden lg:block lg:sticky lg:top-24"
              aria-label="Table of Contents"
            >
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-sm uppercase tracking-wider text-[var(--text-muted)]">
                    <ListTree
                      className="h-4 w-4 text-[var(--accent)]"
                      aria-hidden="true"
                    />
                    On this page
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <nav className="space-y-2">
                    {headings.map((h) => (
                      <a
                        key={h.id}
                        href={`#${h.id}`}
                        className={`block text-sm text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors ${
                          h.level === 3 ? "pl-3 text-xs" : ""
                        }`}
                      >
                        {h.text}
                      </a>
                    ))}
                  </nav>
                </CardContent>
              </Card>
            </aside>
          )}
        </div>
      </article>
    </>
  );
}
