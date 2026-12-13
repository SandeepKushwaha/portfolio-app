import { assertEquals } from "@std/assert";
import { calculateReadingTime } from "../app/lib/readingTime.ts";
import { extractHeadings, slugifyHeadingText } from "../app/lib/headings.ts";

Deno.test("calculateReadingTime returns 0 for empty or whitespace content", () => {
  assertEquals(calculateReadingTime(""), 0);
  assertEquals(calculateReadingTime("   \n\t  "), 0);
});

Deno.test("calculateReadingTime returns >= 1 for short or code-only content", () => {
  assertEquals(calculateReadingTime("Hello world."), 1);
  assertEquals(
    calculateReadingTime("```ts\nconst x = 1;\nconsole.log(x);\n```"),
    1,
  );
});

Deno.test("calculateReadingTime scales at 200 wpm", () => {
  const words450 = Array.from({ length: 450 }, (_, i) => `word${i}`).join(" ");
  assertEquals(calculateReadingTime(words450), 3);
});

Deno.test("extractHeadings parses H2 and H3 while ignoring H1 and code fences", () => {
  const md = [
    "# Top Title",
    "## System Architecture",
    "Some intro text.",
    "```markdown",
    "## Not A Heading",
    "```",
    "### Data Flow & Caching",
    "## Conclusion!",
  ].join("\n");

  assertEquals(extractHeadings(md), [
    { id: "system-architecture", text: "System Architecture", level: 2 },
    { id: "data-flow-caching", text: "Data Flow & Caching", level: 3 },
    { id: "conclusion", text: "Conclusion!", level: 2 },
  ]);
  assertEquals(slugifyHeadingText("  Hello, World!  "), "hello-world");
});
