import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeRaw from "rehype-raw";
import rehypeKatex from "rehype-katex";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";

import { CodeBlock } from "./CodeBlock.tsx";
import { Callout, parseCalloutMarker } from "./Callout.tsx";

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

  // Allow safe relative paths and anchor hashes (block protocol-relative //)
  if (
    (trimmed.startsWith("/") && !trimmed.startsWith("//") &&
      !trimmed.includes("\\")) ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("./") ||
    trimmed.startsWith("../")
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
 * Generates URL-friendly anchor slug from heading text.
 */
function slugifyHeading(children: React.ReactNode): string {
  const text = React.Children.toArray(children)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") {
        return String(child);
      }
      if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
        return slugifyHeading(child.props.children);
      }
      return "";
    })
    .join("");

  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Extracts plain text from React nodes to inspect callout markers.
 */
function extractFirstParagraphText(children: React.ReactNode): string {
  const array = React.Children.toArray(children);
  for (const child of array) {
    if (typeof child === "string" && child.trim().length > 0) {
      return child;
    }
    if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
      const nested = extractFirstParagraphText(child.props.children);
      if (nested) {
        return nested;
      }
    }
  }
  return "";
}

/**
 * Custom Sanitize Schema:
 * Extends defaultSchema with safe formatting elements (mark, u, sub, sup, kbd, details, etc.)
 * and MathML elements used by KaTeX, while strictly blocking script, style injection, and dangerous attributes.
 */
const customSanitizeSchema = {
  ...defaultSchema,
  tagNames: [
    ...(defaultSchema.tagNames || []),
    "u",
    "mark",
    "sub",
    "sup",
    "abbr",
    "kbd",
    "details",
    "summary",
    "figure",
    "figcaption",
    "section",
    // MathML elements for KaTeX
    "math",
    "semantics",
    "annotation",
    "mrow",
    "mi",
    "mo",
    "mn",
    "mfrac",
    "msup",
    "msub",
    "msubsup",
    "msqrt",
    "mtable",
    "mtr",
    "mtd",
  ],
  attributes: {
    ...defaultSchema.attributes,
    "*": [
      ...(defaultSchema.attributes?.["*"] || []),
      "className",
      "style",
      "ariaHidden",
      "ariaLabel",
      "role",
      "id",
      "tabIndex",
    ],
    a: [...(defaultSchema.attributes?.a || []), "target", "rel", "href"],
    th: [...(defaultSchema.attributes?.th || []), "align"],
    td: [...(defaultSchema.attributes?.td || []), "align"],
    img: [...(defaultSchema.attributes?.img || []), "loading", "decoding"],
    input: [
      ...(defaultSchema.attributes?.input || []),
      "type",
      "checked",
      "disabled",
    ],
  },
};

/**
 * Heading with Anchor Link Component
 */
function HeadingWithAnchor({
  level,
  children,
  ...props
}: {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  children: React.ReactNode;
}) {
  const id = slugifyHeading(children);
  const Tag = `h${level}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

  return (
    <Tag id={id || undefined} className={`heading-level-${level}`} {...props}>
      <span className="heading-text">{children}</span>
      {id && (
        <a
          href={`#${id}`}
          className="heading-anchor"
          aria-label="Direct link to section"
          tabIndex={-1}
        >
          #
        </a>
      )}
    </Tag>
  );
}

/**
 * Shared Comprehensive Markdown Body Component.
 * Supports:
 * - GFM (Tables, Task Lists, Strikethrough, Autolinks, Footnotes)
 * - KaTeX Math (Inline $...$ and Block $$...$$)
 * - GitHub-style Alert Callouts ([!NOTE], [!TIP], [!IMPORTANT], [!WARNING], [!CAUTION])
 * - Fenced Code Blocks with Prism syntax highlighting, language badges, copy button & line numbers
 * - Mermaid diagrams
 * - Safe HTML tags (u, mark, sub, sup, kbd, details, summary) with strict XSS sanitization
 * - Auto heading IDs and anchor links
 * - Responsive table containers and images
 */
export function MarkdownBody(
  { content, className = "prose max-w-none leading-relaxed space-y-5" }:
    MarkdownBodyProps,
) {
  if (!content || !content.trim()) {
    return null;
  }

  return (
    <div className={`markdown-body ${className}`}>
      <ReactMarkdown
        urlTransform={defaultUrlTransform}
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[
          [rehypeRaw, { passThrough: ["math", "inlineMath"] }],
          [rehypeSanitize, customSanitizeSchema],
          rehypeKatex,
        ]}
        components={{
          // Heading anchor support
          h1: ({ children, ...props }) => (
            <HeadingWithAnchor level={1} {...props}>
              {children}
            </HeadingWithAnchor>
          ),
          h2: ({ children, ...props }) => (
            <HeadingWithAnchor level={2} {...props}>
              {children}
            </HeadingWithAnchor>
          ),
          h3: ({ children, ...props }) => (
            <HeadingWithAnchor level={3} {...props}>
              {children}
            </HeadingWithAnchor>
          ),
          h4: ({ children, ...props }) => (
            <HeadingWithAnchor level={4} {...props}>
              {children}
            </HeadingWithAnchor>
          ),
          h5: ({ children, ...props }) => (
            <HeadingWithAnchor level={5} {...props}>
              {children}
            </HeadingWithAnchor>
          ),
          h6: ({ children, ...props }) => (
            <HeadingWithAnchor level={6} {...props}>
              {children}
            </HeadingWithAnchor>
          ),

          // Safe Link Handling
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

          // Unwrap code blocks from parent pre to prevent CSS conflicts
          pre: ({ node: _node, children, ...props }) => {
            const firstChild = React.Children.toArray(children)[0];
            if (
              React.isValidElement<{ className?: string }>(firstChild) &&
              (typeof firstChild.props.className === "string" &&
                (firstChild.props.className.includes("language-") ||
                  firstChild.props.className.includes("code-block")))
            ) {
              return <>{children}</>;
            }
            return <pre {...props}>{children}</pre>;
          },

          // Code: distinguish inline code from fenced block code
          code: ({ node: _node, className, children, ...props }) => {
            const codeString = String(children || "");
            const hasLang = Boolean(className && /language-/.test(className));
            const isMultiline = codeString.includes("\n");

            // Fenced code block
            if (hasLang || isMultiline) {
              return (
                <CodeBlock className={className} {...props}>
                  {codeString}
                </CodeBlock>
              );
            }

            // Inline code
            return (
              <code className="inline-code" {...props}>
                {children}
              </code>
            );
          },

          // Blockquote and Callouts ([!NOTE], [!TIP], etc.)
          blockquote: ({ node: _node, children, ...props }) => {
            const firstText = extractFirstParagraphText(children);
            const callout = parseCalloutMarker(firstText);

            if (callout) {
              const childrenArray = React.Children.toArray(children);
              let replaced = false;
              const processedChildren = childrenArray.map((child, idx) => {
                if (
                  !replaced &&
                  React.isValidElement<{ children?: React.ReactNode }>(child)
                ) {
                  replaced = true;
                  return (
                    <p key={idx}>
                      {callout.remainingText}
                    </p>
                  );
                }
                return child;
              });

              return (
                <Callout type={callout.type} title={callout.title}>
                  {processedChildren}
                </Callout>
              );
            }

            return (
              <blockquote className="markdown-blockquote" {...props}>
                {children}
              </blockquote>
            );
          },

          // Tables: wrap in responsive horizontal scroll wrapper
          table: ({ node: _node, children, ...props }) => (
            <div
              className="markdown-table-wrapper not-prose"
              tabIndex={0}
              role="region"
              aria-label="Data table"
            >
              <table className="markdown-table" {...props}>
                {children}
              </table>
            </div>
          ),

          // Images: responsive sizing, lazy loading, and error boundaries
          img: ({ node: _node, src, alt, ...props }) => {
            const safeSrc = defaultUrlTransform(src || "");
            if (!safeSrc) {
              return null;
            }
            return (
              <img
                src={safeSrc}
                alt={alt || ""}
                loading="lazy"
                decoding="async"
                className="markdown-image"
                {...props}
              />
            );
          },

          // Checkboxes in task lists
          input: ({ node: _node, type, checked, disabled, ...props }) => {
            if (type === "checkbox") {
              return (
                <input
                  type="checkbox"
                  checked={Boolean(checked)}
                  disabled={Boolean(disabled ?? true)}
                  className="task-list-checkbox"
                  readOnly
                  aria-label={checked ? "Completed task" : "Incomplete task"}
                  {...props}
                />
              );
            }
            return <input type={type} {...props} />;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default MarkdownBody;
