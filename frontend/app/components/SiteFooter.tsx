import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { ExternalLink } from "lucide-react";
import { checkSession } from "../auth/session.ts";
import { isSafeExternalUrl } from "../lib/utils.ts";

export interface FooterSocialLink {
  label?: string | null;
  url?: string | null;
}

export interface SiteFooterProps {
  ownerName?: string;
  footerNote?: string;
  links?: readonly FooterSocialLink[];
}

export function SiteFooter({
  ownerName = "Sandeep Kushwaha",
  footerNote = "Built with React 19, Deno 2, and Spring Boot.",
  links = [],
}: SiteFooterProps) {
  const safeLinks = links.filter((l) => isSafeExternalUrl(l.url));
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const controller = new AbortController();
    checkSession(controller.signal)
      .then((user) => {
        if (!controller.signal.aborted) {
          setIsAuthenticated(Boolean(user?.authenticated));
        }
      })
      .catch(() => {
        // Ignore abort/network errors in public footer
      });
    return () => controller.abort();
  }, [pathname]);

  return (
    <footer
      className="mt-auto border-t border-border bg-[var(--bg-header)] py-8 backdrop-blur-md"
      role="contentinfo"
    >
      <div className="mx-auto flex max-w-[var(--container-max-width)] flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">
            &copy; {new Date().getFullYear()} {ownerName}. All rights reserved.
          </p>
          <p className="text-xs text-foreground-secondary">{footerNote}</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-foreground-secondary">
          <a href="/projects" className="hover:text-foreground hover:underline">
            Projects
          </a>
          <a href="/articles" className="hover:text-foreground hover:underline">
            Articles
          </a>
          <a href="/contact" className="hover:text-foreground hover:underline">
            Contact
          </a>
          <a
            href="/sitemap.xml"
            className="hover:text-foreground hover:underline"
          >
            Sitemap
          </a>
          {isAuthenticated
            ? (
              <a
                href="/admin"
                className="hover:text-foreground hover:underline"
              >
                Admin CMS
              </a>
            )
            : (
              <a
                href="/login"
                className="hover:text-foreground hover:underline"
              >
                Owner Sign In
              </a>
            )}
          {safeLinks.map((link) => (
            <a
              key={link.url}
              href={link.url!}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground hover:underline"
            >
              {link.label || link.url}
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
