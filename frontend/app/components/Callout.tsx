import React from "react";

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
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    ),
  },
  tip: {
    defaultTitle: "Tip",
    className: "callout-tip",
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
      </svg>
    ),
  },
  important: {
    defaultTitle: "Important",
    className: "callout-important",
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    ),
  },
  warning: {
    defaultTitle: "Warning",
    className: "callout-warning",
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
  },
  caution: {
    defaultTitle: "Caution",
    className: "callout-caution",
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    ),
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
      className={`markdown-callout ${config.className}`}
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
