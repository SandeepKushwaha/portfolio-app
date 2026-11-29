import { Link, useLoaderData } from "react-router";
import {
  getPublicPageBySlug,
  type PageContentResponse,
} from "../api/public.ts";
import { MarkdownBody } from "../components/MarkdownBody.tsx";

export async function loader({ params }: { params: { slug?: string } }) {
  const slug = params.slug;
  if (!slug) {
    throw new Response("Page slug is required", { status: 400 });
  }

  try {
    const page = await getPublicPageBySlug(slug);
    return { page };
  } catch (err: unknown) {
    const errorObj = err as { status?: number };
    if (errorObj?.status === 404) {
      throw new Response("Page not found", { status: 404 });
    }
    throw err;
  }
}

export function meta({ data }: { data?: { page?: PageContentResponse } }) {
  if (!data?.page) {
    return [
      { title: "Page Not Found | Sandeep Kushwaha" },
      { name: "description", content: "The requested page does not exist." },
    ];
  }

  const page = data.page;
  return [
    { title: `${page.title} | Sandeep Kushwaha` },
    { name: "description", content: page.summary || page.title },
  ];
}

export default function GenericPage() {
  const { page } = useLoaderData<typeof loader>();

  return (
    <article className="page-section generic-page" aria-labelledby="page-title">
      <header className="page-header">
        <h1 id="page-title" className="page-title">
          {page.title}
        </h1>
        {page.summary && <p className="page-summary">{page.summary}</p>}
      </header>

      <div className="page-body">
        <MarkdownBody content={page.bodyMarkdown} />
      </div>

      <footer className="page-footer">
        <Link to="/" className="btn btn-outline">
          &larr; Back to Home
        </Link>
      </footer>
    </article>
  );
}
