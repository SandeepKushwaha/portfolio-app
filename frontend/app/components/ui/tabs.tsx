import * as React from "react";
import { Tabs as RadixTabs } from "radix-ui";
import { cn } from "../../lib/utils.ts";

export const Tabs = RadixTabs.Root;

export function TabsList({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof RadixTabs.List> & {
  ref?: React.Ref<HTMLDivElement>;
}) {
  return (
    <RadixTabs.List
      ref={ref}
      className={cn(
        "inline-flex flex-wrap items-center gap-1 rounded-[var(--radius-md)] border border-border bg-background-secondary p-1 text-foreground-secondary",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof RadixTabs.Trigger> & {
  ref?: React.Ref<HTMLButtonElement>;
}) {
  return (
    <RadixTabs.Trigger
      ref={ref}
      className={cn(
        "inline-flex min-h-9 items-center justify-center whitespace-nowrap rounded-[var(--radius-sm)] px-3 py-1.5 text-sm font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof RadixTabs.Content> & {
  ref?: React.Ref<HTMLDivElement>;
}) {
  return (
    <RadixTabs.Content
      ref={ref}
      className={cn(
        "mt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-[var(--radius-md)]",
        className,
      )}
      {...props}
    />
  );
}
