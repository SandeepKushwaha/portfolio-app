import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../lib/utils.ts";
import { buttonVariants } from "./ui/button.tsx";

export interface PaginationBarProps {
  page: number;
  totalPages: number;
  buildHref: (targetPage: number) => string;
  ariaLabel?: string;
  className?: string;
}

export function PaginationBar({
  page,
  totalPages,
  buildHref,
  ariaLabel = "Pagination",
  className,
}: PaginationBarProps) {
  if (totalPages <= 1) return null;

  const hasPrev = page > 0;
  const hasNext = page + 1 < totalPages;

  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        "mt-10 flex items-center justify-between gap-4 border-t border-border pt-6",
        className,
      )}
    >
      {hasPrev
        ? (
          <a
            href={buildHref(page - 1)}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous
          </a>
        )
        : (
          <span
            aria-disabled="true"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "pointer-events-none opacity-45",
            )}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous
          </span>
        )}

      <span className="font-mono text-xs text-foreground-secondary">
        {`Page ${page + 1} of ${totalPages}`}
      </span>

      {hasNext
        ? (
          <a
            href={buildHref(page + 1)}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </a>
        )
        : (
          <span
            aria-disabled="true"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "pointer-events-none opacity-45",
            )}
          >
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </span>
        )}
    </nav>
  );
}
