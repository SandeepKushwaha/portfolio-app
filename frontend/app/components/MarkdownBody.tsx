import React from "react";
import ReactMarkdown from "react-markdown";
import { MermaidDiagram } from "./MermaidDiagram.tsx";

export interface MarkdownBodyProps {
  content?: string | null;
  className?: string;
}

/**
 * Validates and transforms URLs in Markdown to prevent javascript: or data: XSS attacks.
 * Allows only http, https, mailto, tel, relative paths, and anchor fragments.
 */
export function defaultUrlTransform(url: string): string {
  if (!url || typeof url !== "string") {
    return "";
  }
  const trimmed = url.trim();

  // Allow relative paths and anchor hashes
  if (
    trimmed.startsWith("/") || trimmed.startsWith("#") ||
    trimmed.startsWith("./") || trimmed.startsWith("../")
  ) {
    return trimmed;
  }

  // Check protocols
  const colonIndex = trimmed.indexOf(":");
  if (colonIndex === -1) {
    return trimmed;
  }

  const protocol = trimmed.slice(0, colonIndex).toLowerCase();
  const allowedProtocols = ["http", "https", "mailto", "tel"];

  if (allowedProtocols.includes(protocol)) {
    return trimmed;
  }

  // Block javascript:, data:, vbscript:, etc.
  return "";
}

/**
 * Shared Safe Markdown Body Component.
 * - Raw HTML is completely disabled (no rehype-raw).
 * - URLs are strictly sanitized.
 * - External links automatically get rel="noopener noreferrer".
 */
export function MarkdownBody(
  { content, className = "prose" }: MarkdownBodyProps,
) {
  if (!content) {
    return null;
  }

  return (
    <div className={`markdown-body ${className}`}>
      <ReactMarkdown
        urlTransform={defaultUrlTransform}
        components={{
          a: ({ node: _node, href, children, ...props }) => {
            const isExternal = href?.startsWith("http://") ||
              href?.startsWith("https://");
            return (
              <a
                href={href || "#"}
                {...props}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
              >
                {children}
              </a>
            );
          },
          pre: ({ node: _node, children, ...props }) => {
            const firstChild = React.Children.toArray(children)[0];
            if (
              React.isValidElement<{ className?: string }>(firstChild) &&
              typeof firstChild.props.className === "string" &&
              firstChild.props.className.includes("language-mermaid")
            ) {
              return <>{children}</>;
            }
            return <pre {...props}>{children}</pre>;
          },
          code: ({ node: _node, className, children, ...props }) => {
            const match = /language-(\w+)/.exec(className || "");
            const isMermaid = match && match[1] === "mermaid";
            const codeString = String(children).replace(/\n$/, "");

            if (isMermaid) {
              return <MermaidDiagram chart={codeString} />;
            }

            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default MarkdownBody;
