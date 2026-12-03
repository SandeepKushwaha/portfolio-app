import * as React from "react";
import { Label as RadixLabel } from "radix-ui";
import { cn } from "../../lib/utils.ts";

export interface LabelProps
  extends React.ComponentPropsWithoutRef<typeof RadixLabel.Root> {
  required?: boolean;
  ref?: React.Ref<HTMLLabelElement>;
}

export function Label({
  className,
  children,
  required = false,
  ref,
  ...props
}: LabelProps) {
  return (
    <RadixLabel.Root
      ref={ref}
      className={cn(
        "text-sm font-medium leading-none text-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
        className,
      )}
      {...props}
    >
      {children}
      {required && (
        <>
          <span aria-hidden="true" className="ml-1 text-danger">
            *
          </span>
          <span className="sr-only">(required)</span>
        </>
      )}
    </RadixLabel.Root>
  );
}
