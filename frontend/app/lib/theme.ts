import { useCallback, useEffect, useState } from "react";

export type ThemeMode = "dark" | "light";
export type AccentPreset = "indigo" | "emerald" | "amber" | "violet";
export type MotionPref = "auto" | "reduced";
export type Ambient3DPref = "on" | "off";

export interface ThemePreferences {
  theme: ThemeMode;
  accent: AccentPreset;
  motion: MotionPref;
  ambient: Ambient3DPref;
}

export const THEME_STORAGE_KEYS = {
  theme: "portfolio_theme",
  legacyTheme: "theme",
  accent: "portfolio_accent",
  motion: "portfolio_motion",
  ambient: "portfolio_ambient",
} as const;

export const ACCENT_PRESETS: readonly {
  id: AccentPreset;
  label: string;
  swatch: string;
}[] = [
  { id: "indigo", label: "Indigo", swatch: "#6366F1" },
  { id: "emerald", label: "Emerald", swatch: "#10B981" },
  { id: "amber", label: "Amber", swatch: "#F59E0B" },
  { id: "violet", label: "Violet", swatch: "#8B5CF6" },
] as const;

const VALID_THEMES = new Set<string>(["dark", "light"]);
const VALID_ACCENTS = new Set<string>(["indigo", "emerald", "amber", "violet"]);
const VALID_MOTIONS = new Set<string>(["auto", "reduced"]);
const VALID_AMBIENTS = new Set<string>(["on", "off"]);

export function sanitizeThemeMode(
  value: string | null | undefined,
  fallback: ThemeMode = "dark",
): ThemeMode {
  return value && VALID_THEMES.has(value) ? (value as ThemeMode) : fallback;
}

export function sanitizeAccentPreset(
  value: string | null | undefined,
  fallback: AccentPreset = "indigo",
): AccentPreset {
  return value && VALID_ACCENTS.has(value) ? (value as AccentPreset) : fallback;
}

export function sanitizeMotionPref(
  value: string | null | undefined,
  fallback: MotionPref = "auto",
): MotionPref {
  return value && VALID_MOTIONS.has(value) ? (value as MotionPref) : fallback;
}

export function sanitizeAmbient3DPref(
  value: string | null | undefined,
  fallback: Ambient3DPref = "on",
): Ambient3DPref {
  return value && VALID_AMBIENTS.has(value)
    ? (value as Ambient3DPref)
    : fallback;
}

/**
 * Synchronous Zero-FOUC inline script injected into `<head>` before stylesheets/body.
 * Strictly validates all storage and attribute inputs against fixed allowlists (Threat T-05-01).
 */
export const THEME_INIT_SCRIPT = `(function(){try{
  var d=document.documentElement;
  var themes={dark:1,light:1};
  var accents={indigo:1,emerald:1,amber:1,violet:1};
  var widths={standard:1,wide:1,full:1};
  var motions={auto:1,reduced:1};
  var ambients={on:1,off:1};
  var uiPrefs=null;
  try{var raw=localStorage.getItem("portfolio-ui-prefs");if(raw)uiPrefs=JSON.parse(raw);}catch(_p){}
  var defTheme=d.getAttribute("data-default-theme");
  var defAccent=d.getAttribute("data-default-accent");
  var savedTheme=(uiPrefs&&uiPrefs.theme)||localStorage.getItem("portfolio_theme")||localStorage.getItem("theme");
  var sysTheme=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";
  var t=themes[savedTheme]===1?savedTheme:(themes[defTheme]===1?defTheme:sysTheme);
  var savedAccent=(uiPrefs&&uiPrefs.accent)||localStorage.getItem("portfolio_accent");
  var a=accents[savedAccent]===1?savedAccent:(accents[defAccent]===1?defAccent:"indigo");
  var savedWidth=uiPrefs&&uiPrefs.layoutWidth;
  var w=widths[savedWidth]===1?savedWidth:"standard";
  var savedMotion=(uiPrefs&&uiPrefs.motion)||localStorage.getItem("portfolio_motion");
  var sysMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches?"reduced":"auto";
  var m=motions[savedMotion]===1?savedMotion:sysMotion;
  var savedAmb=(uiPrefs&&uiPrefs.ambient)||localStorage.getItem("portfolio_ambient");
  var b=m==="reduced"?"off":(ambients[savedAmb]===1?savedAmb:"on");
  d.setAttribute("data-theme",t);
  d.setAttribute("data-accent",a);
  d.setAttribute("data-layout-width",w);
  d.setAttribute("data-motion",m);
  d.setAttribute("data-ambient",b);
  d.style.colorScheme=t;
}catch(_e){}})();`;

export function readDomPreferences(
  defaults: Partial<ThemePreferences> = {},
): ThemePreferences {
  const defaultTheme = sanitizeThemeMode(defaults.theme, "dark");
  const defaultAccent = sanitizeAccentPreset(defaults.accent, "indigo");
  const defaultMotion = sanitizeMotionPref(defaults.motion, "auto");
  const defaultAmbient = sanitizeAmbient3DPref(defaults.ambient, "on");

  if (typeof document === "undefined") {
    return {
      theme: defaultTheme,
      accent: defaultAccent,
      motion: defaultMotion,
      ambient: defaultAmbient,
    };
  }

  const root = document.documentElement;
  return {
    theme: sanitizeThemeMode(root.getAttribute("data-theme"), defaultTheme),
    accent: sanitizeAccentPreset(
      root.getAttribute("data-accent"),
      defaultAccent,
    ),
    motion: sanitizeMotionPref(root.getAttribute("data-motion"), defaultMotion),
    ambient: sanitizeAmbient3DPref(
      root.getAttribute("data-ambient"),
      defaultAmbient,
    ),
  };
}

const THEME_CHANGE_EVENT = "portfolio:theme-change";

export function applyThemePreferences(next: ThemePreferences): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const theme = sanitizeThemeMode(next.theme);
  const accent = sanitizeAccentPreset(next.accent);
  const motion = sanitizeMotionPref(next.motion);
  const ambient = motion === "reduced"
    ? "off"
    : sanitizeAmbient3DPref(next.ambient);

  root.setAttribute("data-theme", theme);
  root.setAttribute("data-accent", accent);
  root.setAttribute("data-motion", motion);
  root.setAttribute("data-ambient", ambient);
  root.style.colorScheme = theme;

  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(THEME_STORAGE_KEYS.theme, theme);
      localStorage.setItem(THEME_STORAGE_KEYS.legacyTheme, theme);
      localStorage.setItem(THEME_STORAGE_KEYS.accent, accent);
      localStorage.setItem(THEME_STORAGE_KEYS.motion, motion);
      localStorage.setItem(THEME_STORAGE_KEYS.ambient, ambient);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }

  try {
    globalThis.dispatchEvent(
      new CustomEvent<ThemePreferences>(THEME_CHANGE_EVENT, {
        detail: { theme, accent, motion, ambient },
      }),
    );
  } catch {
    // Ignore CustomEvent failures in restricted environments
  }
}

export function useThemePreferences(defaults: Partial<ThemePreferences> = {}) {
  const [prefs, setPrefs] = useState<ThemePreferences>(() =>
    readDomPreferences(defaults)
  );

  useEffect(() => {
    setPrefs(readDomPreferences(defaults));

    const handleStorage = (event: StorageEvent) => {
      if (
        !event.key ||
        Object.values(THEME_STORAGE_KEYS).includes(
          event
            .key as (typeof THEME_STORAGE_KEYS)[
              keyof typeof THEME_STORAGE_KEYS
            ],
        )
      ) {
        const next: ThemePreferences = {
          theme: sanitizeThemeMode(
            localStorage.getItem(THEME_STORAGE_KEYS.theme) ??
              localStorage.getItem(THEME_STORAGE_KEYS.legacyTheme),
            defaults.theme ?? "dark",
          ),
          accent: sanitizeAccentPreset(
            localStorage.getItem(THEME_STORAGE_KEYS.accent),
            defaults.accent ?? "indigo",
          ),
          motion: sanitizeMotionPref(
            localStorage.getItem(THEME_STORAGE_KEYS.motion),
            defaults.motion ?? "auto",
          ),
          ambient: sanitizeAmbient3DPref(
            localStorage.getItem(THEME_STORAGE_KEYS.ambient),
            defaults.ambient ?? "on",
          ),
        };
        applyThemePreferences(next);
        setPrefs(next);
      }
    };

    const handleSameWindowChange = (event: Event) => {
      const detail = (event as CustomEvent<ThemePreferences>).detail;
      if (detail) {
        setPrefs(detail);
      } else {
        setPrefs(readDomPreferences(defaults));
      }
    };

    globalThis.addEventListener("storage", handleStorage);
    globalThis.addEventListener(THEME_CHANGE_EVENT, handleSameWindowChange);
    return () => {
      globalThis.removeEventListener("storage", handleStorage);
      globalThis.removeEventListener(
        THEME_CHANGE_EVENT,
        handleSameWindowChange,
      );
    };
  }, [defaults.theme, defaults.accent, defaults.motion, defaults.ambient]);

  const updatePreferences = useCallback(
    (patch: Partial<ThemePreferences>) => {
      setPrefs((current) => {
        const merged: ThemePreferences = {
          theme: patch.theme
            ? sanitizeThemeMode(patch.theme, current.theme)
            : current.theme,
          accent: patch.accent
            ? sanitizeAccentPreset(patch.accent, current.accent)
            : current.accent,
          motion: patch.motion
            ? sanitizeMotionPref(patch.motion, current.motion)
            : current.motion,
          ambient: patch.ambient
            ? sanitizeAmbient3DPref(patch.ambient, current.ambient)
            : current.ambient,
        };
        if (patch.motion === "reduced") {
          merged.ambient = "off";
        }
        applyThemePreferences(merged);
        return merged;
      });
    },
    [],
  );

  const toggleTheme = useCallback(() => {
    setPrefs((current) => {
      const nextTheme: ThemeMode = current.theme === "dark" ? "light" : "dark";
      const merged = { ...current, theme: nextTheme };
      applyThemePreferences(merged);
      return merged;
    });
  }, []);

  return {
    ...prefs,
    setTheme: (theme: ThemeMode) => updatePreferences({ theme }),
    setAccent: (accent: AccentPreset) => updatePreferences({ accent }),
    setMotion: (motion: MotionPref) => updatePreferences({ motion }),
    setAmbient: (ambient: Ambient3DPref) => updatePreferences({ ambient }),
    toggleTheme,
    updatePreferences,
  };
}
