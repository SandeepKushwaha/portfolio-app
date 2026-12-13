import { cn } from "../lib/utils.ts";

export interface FilterOption {
  label: string;
  value: string;
  count?: number;
}

export interface FilterPillsProps {
  options: readonly FilterOption[];
  activeValue: string;
  onSelect?: (value: string) => void;
  buildHref?: (value: string) => string;
  ariaLabel?: string;
  className?: string;
}

export function FilterPills({
  options,
  activeValue,
  onSelect,
  buildHref,
  ariaLabel = "Filter items",
  className,
}: FilterPillsProps) {
  if (options.length === 0) return null;

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {options.map((opt) => {
        const isActive = opt.value === activeValue;
        const pillClasses = cn(
          "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
          isActive
            ? "border-primary bg-primary text-primary-foreground shadow-sm"
            : "border-border bg-surface text-foreground-secondary hover:border-border-strong hover:bg-surface-hover hover:text-foreground",
        );

        if (buildHref) {
          return (
            <a
              key={opt.value}
              href={buildHref(opt.value)}
              aria-current={isActive ? "true" : undefined}
              className={pillClasses}
            >
              <span>{opt.label}</span>
              {typeof opt.count === "number" && (
                <span className="font-mono text-[10px] opacity-80">
                  {opt.count}
                </span>
              )}
            </a>
          );
        }

        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onSelect?.(opt.value)}
            aria-pressed={isActive}
            className={pillClasses}
          >
            <span>{opt.label}</span>
            {typeof opt.count === "number" && (
              <span className="font-mono text-[10px] opacity-80">
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
