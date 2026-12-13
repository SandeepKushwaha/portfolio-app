import { cn } from "../lib/utils.ts";

export interface StatusBeaconProps {
  status?: string | null;
  available?: boolean;
  variant?: "pill" | "dot";
  className?: string;
}

export function StatusBeacon({
  status = "Available for select engineering opportunities",
  available = true,
  variant = "pill",
  className,
}: StatusBeaconProps) {
  const dotColor = available
    ? "bg-[var(--status-success)]"
    : "bg-[var(--status-warning)]";
  const ringColor = available
    ? "bg-[var(--status-success)]"
    : "bg-[var(--status-warning)]";

  if (variant === "dot") {
    return (
      <span
        className={cn("relative inline-flex size-2.5 shrink-0", className)}
        title={status ?? undefined}
        aria-label={status ?? "Availability status"}
      >
        {available && (
          <span
            aria-hidden="true"
            className={cn(
              "absolute inline-flex h-full w-full rounded-full opacity-75 motion-safe:animate-ping",
              ringColor,
            )}
          />
        )}
        <span
          aria-hidden="true"
          className={cn("relative inline-flex size-2.5 rounded-full", dotColor)}
        />
      </span>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-foreground-secondary backdrop-blur-md",
        className,
      )}
    >
      <StatusBeacon status={status} available={available} variant="dot" />
      <span>{status}</span>
    </div>
  );
}
