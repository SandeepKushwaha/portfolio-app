import * as React from "react";
import { Popover as RadixPopover } from "radix-ui";
import { cn } from "../../lib/utils.ts";

export const Popover = RadixPopover.Root;
export const PopoverTrigger = RadixPopover.Trigger;
export const PopoverAnchor = RadixPopover.Anchor;

export function PopoverContent({
  className,
  align = "end",
  sideOffset = 8,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof RadixPopover.Content> & {
  ref?: React.Ref<HTMLDivElement>;
}) {
  return (
    <RadixPopover.Portal>
      <RadixPopover.Content
        ref={ref}
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "z-50 w-72 rounded-[var(--radius-lg)] border border-border bg-surface-elevated p-4 text-foreground shadow-card backdrop-blur-xl focus-visible:outline-none",
          className,
        )}
        {...props}
      />
    </RadixPopover.Portal>
  );
}
