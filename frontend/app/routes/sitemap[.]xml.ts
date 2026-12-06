import { getPublicArticles, getPublicProjects } from "../api/public.ts";
import { resolveCanonicalOrigin } from "../lib/seo.ts";

const STATIC_PATHS = [
  "/",
  "/about",
  "/journey",
  "/projects",
  "/articles",
  "/contact",
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function loader({ request }: { request: Request }) {
  const origin = resolveCanonicalOrigin(request);

  const [_projectsPage, articlesPage] = await Promise.all([
    getPublicProjects({ page: 0, size: 100 }).catch(() => null),
    getPublicArticles({ page: 0, size: 100 }).catch(() => null),
  ]);

  const urls = new Set<string>(
    STATIC_PATHS.map((path) => `${origin}${path}`),
  );

  for (const article of articlesPage?.items ?? []) {
    if (article.slug) {
      urls.add(`${origin}/articles/${encodeURIComponent(article.slug)}`);
    }
  }

  const urlEntries = Array.from(urls)
    .map((loc) => `  <url>\n    <loc>${escapeXml(loc)}</loc>\n  </url>`)
    .join("\n");

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
