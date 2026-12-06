import { Palette, RotateCcw, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useStore } from "@tanstack/react-store";
import {
  ACCENT_PRESETS,
  type AccentPreset,
  type ThemeMode,
} from "../lib/theme.ts";
import {
  type LayoutWidthPref,
  resetUiPreferences,
  setAccent,
  setAmbient,
  setLayoutWidth,
  setMotion,
  setTheme,
  uiStore,
} from "../lib/uiStore.ts";
import { cn } from "../lib/utils.ts";
import { Button } from "./ui/button.tsx";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover.tsx";

export interface ThemeCustomizerProps {
  defaultTheme?: ThemeMode;
  defaultAccent?: AccentPreset;
  className?: string;
}

export function ThemeCustomizer({
  defaultTheme: _defaultTheme,
  defaultAccent: _defaultAccent,
  className,
}: ThemeCustomizerProps) {
  const theme = useStore(uiStore, (state) => state.theme);
  const accent = useStore(uiStore, (state) => state.accent);
  const layoutWidth = useStore(uiStore, (state) => state.layoutWidth);
  const motion = useStore(uiStore, (state) => state.motion);
  const ambient = useStore(uiStore, (state) => state.ambient);

  const layoutWidthOptions: readonly { id: LayoutWidthPref; label: string }[] =
    [
      { id: "standard", label: "Standard" },
      { id: "wide", label: "Wide" },
      { id: "full", label: "Full" },
    ];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={className}
          aria-label="Customize appearance and accessibility preferences"
          title="Customize theme & appearance"
        >
          <Palette className="size-4" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="space-y-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">
            Appearance &amp; Motion
          </p>
          <p className="text-xs text-foreground-secondary">
            Saved locally to your browser.
          </p>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
            Color Mode
          </span>
          <div
            className="grid grid-cols-2 gap-2"
            role="group"
            aria-label="Color mode"
          >
            <Button
              type="button"
              size="sm"
              variant={theme === "dark" ? "default" : "outline"}
              onClick={() => setTheme("dark")}
              aria-pressed={theme === "dark"}
            >
              Dark
            </Button>
            <Button
              type="button"
              size="sm"
              variant={theme === "light" ? "default" : "outline"}
              onClick={() => setTheme("light")}
              aria-pressed={theme === "light"}
            >
              Light
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
            Accent Palette
          </span>
          <div
            className="grid grid-cols-4 gap-2"
            role="group"
            aria-label="Accent color preset"
          >
            {ACCENT_PRESETS.map((preset) => {
              const selected = accent === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setAccent(preset.id)}
                  aria-label={`Select ${preset.label} accent`}
                  aria-pressed={selected}
                  title={preset.label}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-[var(--radius-md)] border p-2 text-[11px] font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    selected
                      ? "border-primary bg-[var(--accent-soft)] text-foreground"
                      : "border-border bg-transparent text-foreground-secondary hover:bg-surface-hover",
                  )}
                >
                  <span
                    className="size-4 rounded-full border border-white/20"
                    style={{ backgroundColor: preset.swatch }}
                    aria-hidden="true"
                  />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2 border-t border-border pt-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
              {motion === "reduced"
                ? <VolumeX className="size-3.5" aria-hidden="true" />
                : <Volume2 className="size-3.5" aria-hidden="true" />}
              Animations
            </span>
            <Button
              type="button"
              size="sm"
              variant={motion === "reduced" ? "outline" : "secondary"}
              onClick={() =>
                setMotion(motion === "reduced" ? "auto" : "reduced")}
              aria-pressed={motion === "reduced"}
            >
              {motion === "reduced" ? "Reduced" : "Full"}
            </Button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
              <Sparkles className="size-3.5" aria-hidden="true" />
              3D Background
            </span>
            <Button
              type="button"
              size="sm"
              variant={ambient === "on" && motion !== "reduced"
                ? "secondary"
                : "outline"}
              disabled={motion === "reduced"}
              onClick={() => setAmbient(ambient === "on" ? "off" : "on")}
              aria-pressed={ambient === "on"}
            >
              {motion === "reduced"
                ? "Off (Reduced)"
                : ambient === "on"
                ? "On"
                : "Off"}
            </Button>
          </div>
        </div>

        <div className="space-y-2 border-t border-border pt-3">
          <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
            Layout Width
          </span>
          <p className="text-[11px] text-muted-foreground leading-snug">
            Controls page content width: Standard (1024px), Wide (1440px), or
            Full (100% edge-to-edge).
          </p>
          <div
            className="grid grid-cols-3 gap-2"
            role="group"
            aria-label="Layout width"
          >
            {layoutWidthOptions.map((option) => (
              <Button
                key={option.id}
                type="button"
                size="sm"
                variant={layoutWidth === option.id ? "default" : "outline"}
                onClick={() => setLayoutWidth(option.id)}
                aria-pressed={layoutWidth === option.id}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="border-t border-border pt-3">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="w-full justify-center gap-1.5 text-xs text-foreground-secondary"
            onClick={() => resetUiPreferences()}
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
