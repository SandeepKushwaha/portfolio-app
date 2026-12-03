import * as React from "react";
import { cn } from "../../lib/utils.ts";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "motion-safe:animate-pulse rounded-[var(--radius-md)] bg-surface-hover/70",
        className,
      )}
      {...props}
    />
  );
}
