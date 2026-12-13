import { ArrowRight, Clock, ExternalLink, Eye } from "lucide-react";
import { cn, formatDisplayDate, isSafeExternalUrl } from "../lib/utils.ts";
import { SpotlightCard } from "./motion/MotionPrimitives.tsx";
import { Badge } from "./ui/badge.tsx";
import { buttonVariants } from "./ui/button.tsx";
import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card.tsx";

export interface ContentCardLink {
  label?: string | null;
  url?: string | null;
}

export interface ContentCardItem {
  slug?: string;
  title?: string;
  summary?: string;
  category?: string | null;
  tags?: readonly string[];
  technologies?: readonly string[];
  coverImageUrl?: string | null;
  publishedAt?: string | null;
  viewCount?: number | null;
  readingTimeMinutes?: number | null;
  links?: readonly ContentCardLink[];
}

export interface ContentCardProps {
  item: ContentCardItem;
  kind: "project" | "article";
  readingTimeMinutes?: number;
  showViews?: boolean;
  onExternalAction?: (slug: string) => void;
  className?: string;
}

export function ContentCard({
  item,
  kind,
  readingTimeMinutes,
  showViews = true,
  onExternalAction,
  className,
}: ContentCardProps) {
  const slug = item.slug ?? "";
  const title = item.title ?? "Untitled";
  const summary = item.summary ?? "";
  const pills = kind === "project"
    ? (item.technologies ?? item.tags ?? [])
    : (item.tags ?? []);
  const visiblePills = pills.slice(0, 4);
  const extraCount = Math.max(0, pills.length - visiblePills.length);
  const effectiveReadTime = readingTimeMinutes ?? item.readingTimeMinutes;
  const safeCover = isSafeExternalUrl(item.coverImageUrl)
    ? item.coverImageUrl
    : null;
  const safeLinks = (item.links ?? []).filter((l) => isSafeExternalUrl(l.url));
  const detailHref = kind === "article" && slug ? `/articles/${slug}` : null;

  return (
    <SpotlightCard className={cn("flex h-full flex-col", className)}>
      {safeCover && (
        <div className="aspect-video w-full overflow-hidden border-b border-border bg-background-secondary">
          <img
            src={safeCover}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
      )}

      <CardHeader className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {item.category && <Badge variant="accent">{item.category}</Badge>}
            {item.publishedAt && (
              <time
                dateTime={item.publishedAt}
                className="font-mono text-xs text-muted-foreground"
              >
                {formatDisplayDate(item.publishedAt)}
              </time>
            )}
          </div>

          <div className="flex items-center gap-2.5 font-mono text-xs text-muted-foreground">
            {typeof effectiveReadTime === "number" && effectiveReadTime > 0 && (
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" aria-hidden="true" />
                {effectiveReadTime} min
              </span>
            )}
            {showViews && typeof item.viewCount === "number" && (
              <span
                className="inline-flex items-center gap-1"
                aria-label={`${item.viewCount} views`}
              >
                <Eye className="size-3.5" aria-hidden="true" />
                {item.viewCount}
              </span>
            )}
          </div>
        </div>

        <CardTitle>
          {detailHref
            ? (
              <a
                href={detailHref}
                className="transition-colors hover:text-primary-text focus-visible:outline-none focus-visible:underline"
              >
                {title}
              </a>
            )
            : title}
        </CardTitle>
        {summary && (
          <CardDescription className="line-clamp-3">{summary}</CardDescription>
        )}
      </CardHeader>

      <CardContent className="flex-1">
        {visiblePills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {visiblePills.map((tag) => (
              <Badge key={tag} variant="mono">
                {tag}
              </Badge>
            ))}
            {extraCount > 0 && (
              <Badge variant="outline" className="font-mono text-[11px]">
                +{extraCount}
              </Badge>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
        {detailHref && (
          <a
            href={detailHref}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-text transition-colors hover:underline"
          >
            Read article
            <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        )}

        {safeLinks.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {safeLinks.map((link) => (
              <a
                key={link.url}
                href={link.url!}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => slug && onExternalAction?.(slug)}
                className={buttonVariants({ variant: "secondary", size: "sm" })}
              >
                {link.label || "View Link"}
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </CardFooter>
    </SpotlightCard>
  );
}
