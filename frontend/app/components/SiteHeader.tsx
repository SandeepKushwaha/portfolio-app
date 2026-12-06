import { useState } from "react";
import { Menu } from "lucide-react";
import { type AccentPreset, type ThemeMode } from "../lib/theme.ts";
import { cn } from "../lib/utils.ts";
import { StatusBeacon } from "./StatusBeacon.tsx";
import { ThemeToggle } from "./ThemeToggle.tsx";
import { ThemeCustomizer } from "./ThemeCustomizer.tsx";
import { Button } from "./ui/button.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog.tsx";

export interface SiteHeaderProps {
  ownerName?: string;
  siteTitle?: string;
  logoUrl?: string;
  availabilityStatus?: string;
  isAvailable?: boolean;
  defaultTheme?: ThemeMode;
  defaultAccent?: AccentPreset;
  currentPath?: string;
}

function isSafeLogoUrl(url?: string | null): url is string {
  if (!url) return false;
  const trimmed = url.trim().toLowerCase();
  return (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    (trimmed.startsWith("/") && !trimmed.startsWith("//"))
  );
}

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/journey", label: "Journey" },
  { href: "/projects", label: "Projects" },
  { href: "/articles", label: "Articles" },
  { href: "/contact", label: "Contact" },
] as const;

export function SiteHeader({
  ownerName = "Sandeep Kushwaha",
  siteTitle,
  logoUrl,
  availabilityStatus = "Available for select engineering opportunities",
  isAvailable = true,
  defaultTheme,
  defaultAccent,
  currentPath = "",
}: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const displayBrand = siteTitle?.trim() || ownerName;
  const hasLogo = isSafeLogoUrl(logoUrl);

  const isNavActive = (href: string) => {
    if (!currentPath) return false;
    return href === "/"
      ? currentPath === "/"
      : currentPath === href || currentPath.startsWith(`${href}/`);
  };

  return (
    <header
      className="sticky top-0 z-50 h-[var(--header-height)] border-b border-border bg-[var(--bg-header)] backdrop-blur-md"
      role="banner"
    >
      <div className="mx-auto flex h-full max-w-[var(--container-max-width)] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <a
            href="/"
            className="inline-flex items-center gap-2.5 font-extrabold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-[var(--radius-md)]"
            aria-label={`${displayBrand} Portfolio Home`}
          >
            {hasLogo
              ? (
                <img
                  src={logoUrl}
                  alt={`${displayBrand} logo`}
                  className="size-9 rounded-[var(--radius-md)] border border-[var(--border-glow)] object-cover"
                />
              )
              : (
                <span className="inline-flex size-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-glow)] bg-[var(--accent-soft)] font-mono text-sm font-bold text-primary-text">
                  SK
                </span>
              )}
            <span className="hidden text-sm font-semibold sm:inline-block">
              {displayBrand}
            </span>
          </a>
          <StatusBeacon
            variant="dot"
            status={availabilityStatus}
            available={isAvailable}
            className="hidden sm:inline-flex"
          />
        </div>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-1 rounded-full border border-border bg-surface px-2 py-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.href);
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground-secondary hover:bg-surface-hover hover:text-foreground",
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle
            defaultTheme={defaultTheme}
            className="text-foreground-secondary hover:text-foreground"
          />
          <ThemeCustomizer
            defaultTheme={defaultTheme}
            defaultAccent={defaultAccent}
            className="text-foreground-secondary hover:text-foreground"
          />

          <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
            <DialogTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="size-5" aria-hidden="true" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>{ownerName}</DialogTitle>
                <DialogDescription>
                  Navigate portfolio sections.
                </DialogDescription>
              </DialogHeader>
              <nav
                aria-label="Mobile Navigation"
                className="flex flex-col gap-1.5"
              >
                {NAV_ITEMS.map((item) => {
                  const active = isNavActive(item.href);
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground-secondary hover:bg-surface-hover hover:text-foreground",
                      )}
                    >
                      {item.label}
                    </a>
                  );
                })}
              </nav>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
