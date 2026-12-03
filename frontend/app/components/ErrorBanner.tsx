import { AlertTriangle, RefreshCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert.tsx";
import { Button } from "./ui/button.tsx";

export interface ErrorBannerProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
  className?: string;
}

export function ErrorBanner({
  title = "Unable to complete request",
  message,
  onRetry,
  onDismiss,
  className,
}: ErrorBannerProps) {
  return (
    <Alert variant="destructive" onDismiss={onDismiss} className={className}>
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <div className="flex-1 space-y-1">
          <AlertTitle>{title}</AlertTitle>
          <AlertDescription>{message}</AlertDescription>
          {onRetry && (
            <div className="pt-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onRetry}
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Retry
              </Button>
            </div>
          )}
        </div>
      </div>
    </Alert>
  );
}
