import React from "react";
import {
  AlertCircle,
  AlertTriangle,
  Flame,
  Info,
  OctagonAlert,
} from "lucide-react";

export type CalloutType = "note" | "tip" | "important" | "warning" | "caution";

export interface CalloutProps {
  type: CalloutType;
  title?: string;
  children: React.ReactNode;
}

const CALLOUT_CONFIG: Record<
  CalloutType,
  { defaultTitle: string; icon: React.ReactNode; className: string }
> = {
  note: {
    defaultTitle: "Note",
    className: "callout-note",
    icon: <Info className="size-[18px]" aria-hidden="true" />,
  },
  tip: {
    defaultTitle: "Tip",
    className: "callout-tip",
    icon: <Flame className="size-[18px]" aria-hidden="true" />,
  },
  important: {
    defaultTitle: "Important",
    className: "callout-important",
    icon: <AlertCircle className="size-[18px]" aria-hidden="true" />,
  },
  warning: {
    defaultTitle: "Warning",
    className: "callout-warning",
    icon: <AlertTriangle className="size-[18px]" aria-hidden="true" />,
  },
  caution: {
    defaultTitle: "Caution",
    className: "callout-caution",
    icon: <OctagonAlert className="size-[18px]" aria-hidden="true" />,
  },
};

export function parseCalloutMarker(
  text: string,
): { type: CalloutType; title?: string; remainingText: string } | null {
  if (!text) {
    return null;
  }
  const trimmed = text.trim();
  const match =
    /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION|INFO|SUCCESS|ERROR|DANGER)\][ \t]*(.*)$/m
      .exec(trimmed);
  if (!match) {
    return null;
  }

  const tag = match[1].toUpperCase();
  let type: CalloutType = "note";
  if (tag === "TIP" || tag === "SUCCESS") {
    type = "tip";
  } else if (tag === "IMPORTANT") {
    type = "important";
  } else if (tag === "WARNING") {
    type = "warning";
  } else if (tag === "CAUTION" || tag === "DANGER" || tag === "ERROR") {
    type = "caution";
  }

  const lineEnd = trimmed.indexOf("\n");
  const title = match[2]?.trim() || undefined;
  const remainingText = lineEnd !== -1 ? trimmed.slice(lineEnd + 1).trim() : "";

  return { type, title, remainingText };
}

export function Callout({ type, title, children }: CalloutProps) {
  const config = CALLOUT_CONFIG[type] || CALLOUT_CONFIG.note;
  const displayTitle = title || config.defaultTitle;

  return (
    <div
      className={`markdown-callout not-prose ${config.className}`}
      role="region"
      aria-label={displayTitle}
    >
      <div className="callout-header">
        <span className="callout-icon">{config.icon}</span>
        <span className="callout-title">{displayTitle}</span>
      </div>
      <div className="callout-content">
        {children}
      </div>
    </div>
  );
}

export default Callout;
