export interface MetaTagOptions {
  title: string;
  description: string;
  path: string;
  origin?: string;
  image?: string;
  type?: "website" | "article";
}

function isValidHttpOrigin(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function resolveCanonicalOrigin(request?: Request): string {
  const envOrigin = Deno.env.get("APP_CANONICAL_ORIGIN")?.trim();
  if (envOrigin && isValidHttpOrigin(envOrigin)) {
    return new URL(envOrigin).origin;
  }

  if (request?.url) {
    try {
      const requestOrigin = new URL(request.url).origin;
      if (isValidHttpOrigin(requestOrigin)) {
        return requestOrigin;
      }
    } catch {
      // Fall through to default localhost origin.
    }
  }

  return "http://localhost:3000";
}

export function buildMetaTags(opts: MetaTagOptions) {
  const origin = opts.origin ?? resolveCanonicalOrigin();
  const normalizedPath = opts.path.startsWith("/")
    ? opts.path
    : `/${opts.path}`;
  const canonicalUrl = `${origin}${normalizedPath}`;
  const imageUrl = opts.image
    ? (opts.image.startsWith("http://") || opts.image.startsWith("https://")
      ? opts.image
      : `${origin}${
        opts.image.startsWith("/") ? opts.image : `/${opts.image}`
      }`)
    : `${origin}/og-default.svg`;
  const ogType = opts.type ?? "website";

  return [
    { title: opts.title },
    { name: "description", content: opts.description },
    { property: "og:title", content: opts.title },
    { property: "og:description", content: opts.description },
    { property: "og:type", content: ogType },
    { property: "og:url", content: canonicalUrl },
    { property: "og:image", content: imageUrl },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: opts.title },
    { name: "twitter:description", content: opts.description },
    { tagName: "link", rel: "canonical", href: canonicalUrl },
  ];
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
