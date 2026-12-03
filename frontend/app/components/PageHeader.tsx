import * as React from "react";
import { cn } from "../lib/utils.ts";
import { Badge } from "./ui/badge.tsx";

export interface PageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  headingId?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  eyebrow,
  headingId,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="space-y-2.5 max-w-3xl">
        {eyebrow && (
          <Badge variant="mono" className="w-fit">
            {eyebrow}
          </Badge>
        )}
        <h1
          id={headingId}
          className="font-bold tracking-tight text-foreground"
          style={{
            fontSize: "clamp(1.75rem, 2.5vw + 0.85rem, 2.75rem)",
            lineHeight: 1.18,
          }}
        >
          {title}
        </h1>
        {description && (
          <p className="text-base leading-relaxed text-foreground-secondary">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </header>
  );
}
