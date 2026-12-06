import { recordArticleView, recordProjectView } from "../api/public.ts";

/**
 * Fire an anonymous view beacon once per browser session per item.
 * Silently ignores any network or storage errors so reading is never disrupted.
 */
export function fireViewBeacon(
  kind: "articles" | "projects",
  slug: string,
): void {
  if (typeof window === "undefined" || !slug) {
    return;
  }

  const key = `viewed:${kind}:${slug}`;
  try {
    if (globalThis.sessionStorage.getItem(key)) {
      return;
    }
    globalThis.sessionStorage.setItem(key, "1");
  } catch {
    // Ignore sessionStorage access errors (e.g. private browsing restrictions)
  }

  const promise = kind === "articles"
    ? recordArticleView(slug)
    : recordProjectView(slug);

  promise.catch(() => {
    // Silently swallow network errors for view beacons
  });
}
