import { useEffect, useState } from "react";
import { Check, ExternalLink, Link2, Share2 } from "lucide-react";
import { cn } from "../lib/utils.ts";
import { Button, buttonVariants } from "./ui/button.tsx";

export interface ShareButtonsProps {
  title: string;
  url?: string;
  className?: string;
}

export function ShareButtons({ title, url, className }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [resolvedUrl, setResolvedUrl] = useState(url ?? "");

  useEffect(() => {
    if (url) {
      setResolvedUrl(url);
    } else if (typeof globalThis.location !== "undefined") {
      setResolvedUrl(globalThis.location.href);
    }
  }, [url]);

  const encodedUrl = encodeURIComponent(resolvedUrl);
  const encodedTitle = encodeURIComponent(title);

  const handleCopy = async () => {
    if (
      !resolvedUrl || typeof navigator === "undefined" || !navigator.clipboard
    ) {
      return;
    }
    try {
      await navigator.clipboard.writeText(resolvedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div
      className={cn("flex flex-wrap items-center gap-2", className)}
      role="group"
      aria-label="Share this content"
    >
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        <ExternalLink className="size-3.5" aria-hidden="true" />
        LinkedIn
      </a>

      <a
        href={`https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        <Share2 className="size-3.5" aria-hidden="true" />
        Share on X
      </a>

      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={handleCopy}
        aria-label="Copy link to clipboard"
      >
        {copied
          ? (
            <Check
              className="size-3.5 text-[var(--status-success-text)]"
              aria-hidden="true"
            />
          )
          : <Link2 className="size-3.5" aria-hidden="true" />}
        <span>{copied ? "Copied!" : "Copy Link"}</span>
      </Button>

      <span className="sr-only" aria-live="polite">
        {copied ? "Link copied to clipboard" : ""}
      </span>
    </div>
  );
}
