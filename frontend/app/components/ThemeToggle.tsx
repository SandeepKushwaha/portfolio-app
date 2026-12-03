import { Moon, Sun } from "lucide-react";
import { Button } from "./ui/button.tsx";
import { type ThemeMode, useThemePreferences } from "../lib/theme.ts";

export interface ThemeToggleProps {
  defaultTheme?: ThemeMode;
  className?: string;
}

export function ThemeToggle({ defaultTheme, className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useThemePreferences({ theme: defaultTheme });
  const isDark = theme === "dark";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className={className}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={!isDark}
    >
      {isDark
        ? <Sun className="size-4" aria-hidden="true" />
        : <Moon className="size-4" aria-hidden="true" />}
    </Button>
  );
}
