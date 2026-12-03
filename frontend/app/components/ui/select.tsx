import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils.ts";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
  ref?: React.Ref<HTMLSelectElement>;
}

export function Select({
  className,
  children,
  error = false,
  ref,
  ...props
}: SelectProps) {
  return (
    <div className="relative w-full">
      <select
        ref={ref}
        aria-invalid={error || props["aria-invalid"]}
        className={cn(
          "flex h-10 w-full appearance-none rounded-[var(--radius-md)] border bg-background-secondary px-3 py-2 pr-9 text-sm text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50",
          error ? "border-danger focus-visible:ring-danger" : "border-border",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}
