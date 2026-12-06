import { Store } from "@tanstack/react-store";
import {
  type AccentPreset,
  type Ambient3DPref,
  type MotionPref,
  sanitizeAccentPreset,
  sanitizeAmbient3DPref,
  sanitizeMotionPref,
  sanitizeThemeMode,
  type ThemeMode,
} from "./theme.ts";

export type LayoutWidthPref = "standard" | "wide" | "full";

export interface UiPreferences {
  theme: ThemeMode;
  accent: AccentPreset;
  layoutWidth: LayoutWidthPref;
  motion: MotionPref;
  ambient: Ambient3DPref;
}

export const UI_PREFS_STORAGE_KEY = "portfolio-ui-prefs";

const DEFAULT_UI_PREFERENCES: UiPreferences = {
  theme: "dark",
  accent: "indigo",
  layoutWidth: "standard",
  motion: "auto",
  ambient: "on",
};

const VALID_LAYOUT_WIDTHS = new Set<string>(["standard", "wide", "full"]);

export function sanitizeLayoutWidth(
  value: string | null | undefined,
  fallback: LayoutWidthPref = "standard",
): LayoutWidthPref {
  return value && VALID_LAYOUT_WIDTHS.has(value)
    ? (value as LayoutWidthPref)
    : fallback;
}

export const uiStore = new Store<UiPreferences>({ ...DEFAULT_UI_PREFERENCES });

function syncDomAndStorage(prefs: UiPreferences): void {
  if (typeof document !== "undefined") {
    const root = document.documentElement;
    root.dataset.theme = prefs.theme;
    root.dataset.accent = prefs.accent;
    root.dataset.layoutWidth = prefs.layoutWidth;
    root.dataset.motion = prefs.motion;
    root.dataset.ambient = prefs.ambient;
    root.style.colorScheme = prefs.theme;
  }

  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(UI_PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota/privacy errors.
    }
  }
}

function updatePreferences(
  updater: (prev: UiPreferences) => UiPreferences,
): void {
  uiStore.setState((prev) => {
    const next = updater(prev);
    syncDomAndStorage(next);
    return next;
  });
}

export function setTheme(theme: ThemeMode): void {
  const sanitized = sanitizeThemeMode(theme);
  updatePreferences((prev) => ({ ...prev, theme: sanitized }));
}

export function setAccent(accent: AccentPreset): void {
  const sanitized = sanitizeAccentPreset(accent);
  updatePreferences((prev) => ({ ...prev, accent: sanitized }));
}

export function setLayoutWidth(layoutWidth: LayoutWidthPref): void {
  const sanitized = sanitizeLayoutWidth(layoutWidth);
  updatePreferences((prev) => ({ ...prev, layoutWidth: sanitized }));
}

export function setMotion(motion: MotionPref): void {
  const sanitized = sanitizeMotionPref(motion);
  updatePreferences((prev) => ({ ...prev, motion: sanitized }));
}

export function setAmbient(ambient: Ambient3DPref): void {
  const sanitized = sanitizeAmbient3DPref(ambient);
  updatePreferences((prev) => ({ ...prev, ambient: sanitized }));
}

export function resetUiPreferences(): void {
  const reset = { ...DEFAULT_UI_PREFERENCES };
  uiStore.setState(() => reset);
  syncDomAndStorage(reset);
}

/**
 * Hydrate `uiStore` from `localStorage` and `document.documentElement.dataset`.
 */
export function hydrateUiStoreFromDom(): void {
  if (typeof document === "undefined") return;

  let stored: Partial<UiPreferences> | null = null;
  if (typeof localStorage !== "undefined") {
    try {
      const raw = localStorage.getItem(UI_PREFS_STORAGE_KEY);
      if (raw) {
        stored = JSON.parse(raw) as Partial<UiPreferences>;
      }
    } catch {
      stored = null;
    }
  }

  const root = document.documentElement;
  const next: UiPreferences = {
    theme: sanitizeThemeMode(
      stored?.theme ?? root.dataset.theme ?? root.dataset.defaultTheme,
      DEFAULT_UI_PREFERENCES.theme,
    ),
    accent: sanitizeAccentPreset(
      stored?.accent ?? root.dataset.accent ?? root.dataset.defaultAccent,
      DEFAULT_UI_PREFERENCES.accent,
    ),
    layoutWidth: sanitizeLayoutWidth(
      stored?.layoutWidth ?? root.dataset.layoutWidth,
      DEFAULT_UI_PREFERENCES.layoutWidth,
    ),
    motion: sanitizeMotionPref(
      stored?.motion ?? root.dataset.motion,
      DEFAULT_UI_PREFERENCES.motion,
    ),
    ambient: sanitizeAmbient3DPref(
      stored?.ambient ?? root.dataset.ambient,
      DEFAULT_UI_PREFERENCES.ambient,
    ),
  };

  uiStore.setState(() => next);
  syncDomAndStorage(next);
}
