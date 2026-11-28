import { assertEquals } from "@std/assert";
import routes from "../app/routes.ts";
import { meta } from "../app/routes/home.tsx";

Deno.test("Routes configuration defines home route as index", () => {
  assertEquals(Array.isArray(routes), true);
  assertEquals(routes.length >= 1, true);
  // @ts-ignore index route inspection
  assertEquals(routes[0].index, true);
});

Deno.test("Home route meta defines page title and description", () => {
  const metaTags = meta();
  assertEquals(Array.isArray(metaTags), true);
  const titleTag = metaTags.find((m: Record<string, unknown>) =>
    "title" in m
  ) as
    | { title: string }
    | undefined;
  assertEquals(titleTag !== undefined, true);
  assertEquals(typeof titleTag?.title, "string");
  assertEquals(Boolean(titleTag?.title.includes("Sandeep Kushwaha")), true);

  const descTag = metaTags.find((m: Record<string, unknown>) =>
    m.name === "description"
  ) as {
    name: string;
    content: string;
  } | undefined;
  assertEquals(descTag !== undefined, true);
  assertEquals(typeof descTag?.content, "string");
});
