import { Link, useLoaderData } from "react-router";
import { type ArticleResponse, getPublicArticleBySlug } from "../api/public.ts";
import { MarkdownBody } from "../components/MarkdownBody.tsx";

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

  return (
    <article className="article-container" aria-labelledby="article-heading">
      <header className="article-header">
        <div className="article-meta-bar">
          <Link to="/articles" className="back-link">
            &larr; Back to all articles
          </Link>
          {article.category && (
            <span className="badge badge-category">{article.category}</span>
          )}
        </div>
        <h1 id="article-heading" className="article-title">
          {article.title}
        </h1>
        {article.summary && (
          <p className="article-summary-lead">{article.summary}</p>
        )}
        <div className="article-dates">
          {article.publishedAt && (
            <time dateTime={article.publishedAt}>
              Published on{" "}
              {new Date(article.publishedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
          )}
        </div>
        {article.tags && article.tags.length > 0 && (
          <div className="tag-list" aria-label="Article tags">
            {article.tags.map((tag) => (
              <span key={tag} className="tag-pill">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </header>

      {article.coverImageUrl && (
        <div className="article-cover">
          <img
            src={article.coverImageUrl}
            alt={article.title}
            className="cover-image"
          />
        </div>
      )}

      <div className="article-content-body">
        <MarkdownBody content={article.bodyMarkdown} />
      </div>
    </article>
  );
}
