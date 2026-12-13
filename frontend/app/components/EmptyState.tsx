import * as React from "react";
import { Inbox } from "lucide-react";
import { cn } from "../lib/utils.ts";
import { Card, CardContent } from "./ui/card.tsx";
import { Button } from "./ui/button.tsx";

export interface EmptyStateProps {
  title: string;
  message: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  className?: string;
}

export function EmptyState({
  title,
  message,
  icon,
  actionLabel,
  onAction,
  actionHref,
  className,
}: EmptyStateProps) {
  return (
    <Card
      variant="outline"
      role="status"
      className={cn(
        "border-dashed border-border-strong bg-surface/50 text-center",
        className,
      )}
    >
      <CardContent className="flex flex-col items-center justify-center gap-3 py-12 px-6">
        <div className="flex size-12 items-center justify-center rounded-full border border-border bg-surface-elevated text-primary-text">
          {icon ?? <Inbox className="size-5" aria-hidden="true" />}
        </div>
        <div className="space-y-1 max-w-md">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <p className="text-sm text-foreground-secondary">{message}</p>
        </div>
        {actionLabel && actionHref && (
          <Button asChild variant="outline" size="sm" className="mt-2">
            <a href={actionHref}>{actionLabel}</a>
          </Button>
        )}
        {actionLabel && onAction && !actionHref && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onAction}
            className="mt-2"
          >
            {actionLabel}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
