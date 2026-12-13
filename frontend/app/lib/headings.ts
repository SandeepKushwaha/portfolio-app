export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

/**
 * Generates URL-friendly anchor slug matching `MarkdownBody.tsx`'s `slugifyHeading`.
 */
export function slugifyHeadingText(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Extracts H2 (`## `) and H3 (`### `) headings from Markdown outside fenced code blocks.
 */
export function extractHeadings(markdown: string): TocHeading[] {
  if (!markdown || !markdown.trim()) {
    return [];
  }

  const headings: TocHeading[] = [];
  const lines = markdown.split(/\r?\n/);
  let inCodeFence = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) {
      continue;
    }

    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(trimmed);
    if (!match) {
      continue;
    }

    const level = match[1].length as 2 | 3;
    const rawText = match[2]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[`*_~]/g, "")
      .trim();

    if (!rawText) {
      continue;
    }

    const id = slugifyHeadingText(rawText);
    if (id) {
      headings.push({ id, text: rawText, level });
    }
  }

  return headings;
}
