import * as React from "react";
import { cn } from "../../lib/utils.ts";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  ref?: React.Ref<HTMLInputElement>;
}

export function Input({
  className,
  type = "text",
  error = false,
  ref,
  ...props
}: InputProps) {
  return (
    <input
      ref={ref}
      type={type}
      aria-invalid={error || props["aria-invalid"]}
      className={cn(
        "flex h-10 w-full rounded-[var(--radius-md)] border bg-background-secondary px-3 py-2 text-sm text-foreground transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50",
        error ? "border-danger focus-visible:ring-danger" : "border-border",
        className,
      )}
      {...props}
    />
  );
}
