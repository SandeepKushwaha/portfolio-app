import { resolveCanonicalOrigin } from "../lib/seo.ts";

export function loader({ request }: { request: Request }) {
  const origin = resolveCanonicalOrigin(request);
  const body =
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /login\nSitemap: ${origin}/sitemap.xml\n`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
