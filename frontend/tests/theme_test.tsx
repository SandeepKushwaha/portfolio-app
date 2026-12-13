import { assertEquals, assertStringIncludes } from "@std/assert";
import { renderToString } from "react-dom/server";
import {
  ACCENT_PRESETS,
  sanitizeAccentPreset,
  sanitizeAmbient3DPref,
  sanitizeMotionPref,
  sanitizeThemeMode,
  THEME_INIT_SCRIPT,
} from "../app/lib/theme.ts";
import { ThemeToggle } from "../app/components/ThemeToggle.tsx";
import { ThemeCustomizer } from "../app/components/ThemeCustomizer.tsx";

Deno.test("Theme sanitization enforces strict allowlists (T-05-01)", () => {
  assertEquals(sanitizeThemeMode("light"), "light");
  assertEquals(sanitizeThemeMode("dark"), "dark");
  assertEquals(sanitizeThemeMode("<script>alert(1)</script>"), "dark");
  assertEquals(sanitizeThemeMode(null, "light"), "light");

  assertEquals(sanitizeAccentPreset("emerald"), "emerald");
  assertEquals(sanitizeAccentPreset("amber"), "amber");
  assertEquals(sanitizeAccentPreset("violet"), "violet");
  assertEquals(sanitizeAccentPreset("invalid-accent"), "indigo");

  assertEquals(sanitizeMotionPref("reduced"), "reduced");
  assertEquals(sanitizeMotionPref("hacked"), "auto");

  assertEquals(sanitizeAmbient3DPref("off"), "off");
  assertEquals(sanitizeAmbient3DPref("bad"), "on");
});

Deno.test("Zero-FOUC script contains allowlist checks and no unsafe eval", () => {
  assertStringIncludes(THEME_INIT_SCRIPT, "portfolio_theme");
  assertStringIncludes(THEME_INIT_SCRIPT, "portfolio_accent");
  assertStringIncludes(THEME_INIT_SCRIPT, "data-theme");
  assertStringIncludes(THEME_INIT_SCRIPT, "data-accent");
  assertStringIncludes(THEME_INIT_SCRIPT, "prefers-reduced-motion");
  assertStringIncludes(THEME_INIT_SCRIPT, "===1");
  assertEquals(THEME_INIT_SCRIPT.includes("eval("), false);
});

Deno.test("ACCENT_PRESETS defines all 4 Phase 5 color palettes", () => {
  assertEquals(
    ACCENT_PRESETS.map((p) => p.id),
    ["indigo", "emerald", "amber", "violet"],
  );
});

Deno.test("ThemeToggle and ThemeCustomizer render cleanly during SSR", () => {
  const toggleHtml = renderToString(<ThemeToggle defaultTheme="dark" />);
  assertStringIncludes(toggleHtml, "Switch to light theme");
  assertStringIncludes(toggleHtml, "<button");

  const customizerHtml = renderToString(
    <ThemeCustomizer defaultTheme="dark" defaultAccent="indigo" />,
  );
  assertStringIncludes(
    customizerHtml,
    "Customize appearance and accessibility preferences",
  );
});
