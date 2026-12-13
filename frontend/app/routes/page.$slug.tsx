import { Link, useLoaderData } from "react-router";
import { ArrowLeft } from "lucide-react";
import {
  getPublicPageBySlug,
  type PageContentResponse,
} from "../api/public.ts";
import { MarkdownBody } from "../components/MarkdownBody.tsx";
import { PageHeader } from "../components/PageHeader.tsx";
import { Card, CardContent } from "../components/ui/card.tsx";
import { Button } from "../components/ui/button.tsx";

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
    <article
      className="page-section generic-page space-y-8"
      aria-labelledby="page-title"
    >
      <PageHeader
        headingId="page-title"
        title={page.title}
        description={page.summary || undefined}
      />

      <Card>
        <CardContent className="pt-6">
          <MarkdownBody content={page.bodyMarkdown} />
        </CardContent>
      </Card>

      <footer className="page-footer">
        <Button asChild variant="outline">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
        </Button>
      </footer>
    </article>
  );
}
