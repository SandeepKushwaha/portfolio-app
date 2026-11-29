import ReactMarkdown from "react-markdown";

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
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default MarkdownBody;
