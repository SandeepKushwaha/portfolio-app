import { Link, useLoaderData } from "react-router";
import { type ArticlePageResponse, getPublicArticles } from "../api/public.ts";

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
  const articles = data.items || [];
  const pagination = data.page ||
    { page: 0, size: 10, totalElements: 0, totalPages: 0 };

  return (
    <section className="page-section" aria-labelledby="articles-heading">
      <header className="page-header">
        <h1 id="articles-heading" className="page-title">
          Articles & Technical Writing
        </h1>
        <p className="page-description">
          Essays on software architecture, distributed systems, clean APIs, and
          engineering practices.
        </p>
        {category && (
          <div className="active-filter-bar">
            <span>
              Filtering by category: <strong>{category}</strong>
            </span>
            <Link to="/articles" className="btn-text">
              Clear filter
            </Link>
          </div>
        )}
      </header>

      {articles.length === 0
        ? (
          <div className="empty-state" role="status">
            <p className="empty-message">
              No articles published yet in this category.
            </p>
            <Link to="/" className="btn btn-outline">
              Return Home
            </Link>
          </div>
        )
        : (
          <div className="card-grid">
            {articles.map((article) => (
              <article key={article.slug} className="content-card">
                <header className="card-header">
                  <h2 className="card-title">
                    <Link to={`/articles/${article.slug}`}>
                      {article.title}
                    </Link>
                  </h2>
                  {article.publishedAt && (
                    <time dateTime={article.publishedAt} className="card-date">
                      {new Date(article.publishedAt).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        },
                      )}
                    </time>
                  )}
                </header>

                {article.summary && (
                  <p className="card-summary">{article.summary}</p>
                )}

                <footer className="card-footer">
                  <Link to={`/articles/${article.slug}`} className="btn-text">
                    Read article &rarr;
                  </Link>
                </footer>
              </article>
            ))}
          </div>
        )}

      {pagination.totalPages > 1 && (
        <nav className="pagination-nav" aria-label="Articles Pagination">
          {page > 0
            ? (
              <Link
                to={`/articles?page=${page - 1}${
                  category ? `&category=${category}` : ""
                }`}
                className="btn btn-secondary"
              >
                &larr; Previous Page
              </Link>
            )
            : <span className="btn btn-disabled">&larr; Previous Page</span>}
          <span className="pagination-info">
            Page {pagination.page + 1} of {pagination.totalPages}
          </span>
          {page + 1 < pagination.totalPages
            ? (
              <Link
                to={`/articles?page=${page + 1}${
                  category ? `&category=${category}` : ""
                }`}
                className="btn btn-secondary"
              >
                Next Page &rarr;
              </Link>
            )
            : <span className="btn btn-disabled">Next Page &rarr;</span>}
        </nav>
      )}
    </section>
  );
}
