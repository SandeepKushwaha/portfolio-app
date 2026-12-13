/**
 * Calculates estimated reading time in minutes from Markdown prose.
 * Strips fenced code blocks and inline markdown syntax before counting words at 200 wpm.
 */
export function calculateReadingTime(
  markdown: string,
  wordsPerMinute = 200,
): number {
  if (!markdown || !markdown.trim()) {
    return 0;
  }

  const stripped = markdown
    // Remove fenced code blocks
    .replace(/```[\s\S]*?```/g, " ")
    // Remove inline code
    .replace(/`[^`]*`/g, " ")
    // Remove images ![alt](url)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    // Replace links [label](url) with label
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    // Remove markdown headings, blockquotes, emphasis, list markers
    .replace(/[#>*_~`|-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!stripped) {
    return 1;
  }

  const words = stripped.split(" ").filter(Boolean).length;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}
