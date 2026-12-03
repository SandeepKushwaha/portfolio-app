import * as React from "react";
import { cn } from "../../lib/utils.ts";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
  ref?: React.Ref<HTMLTextAreaElement>;
}

export function Textarea({
  className,
  error = false,
  ref,
  ...props
}: TextareaProps) {
  return (
    <textarea
      ref={ref}
      aria-invalid={error || props["aria-invalid"]}
      className={cn(
        "flex min-h-[110px] w-full rounded-[var(--radius-md)] border bg-background-secondary px-3 py-2 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50",
        error ? "border-danger focus-visible:ring-danger" : "border-border",
        className,
      )}
      {...props}
    />
  );
}
