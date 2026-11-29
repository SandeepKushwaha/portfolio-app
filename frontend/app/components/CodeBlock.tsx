import React, { useEffect, useState } from "react";
import Prism from "prismjs";
import { MermaidDiagram } from "./MermaidDiagram.tsx";

// Ensure global Prism is defined for components loaded in CJS/ESM
if (
  typeof globalThis !== "undefined" &&
  !(globalThis as unknown as { Prism?: typeof Prism }).Prism
) {
  (globalThis as unknown as { Prism: typeof Prism }).Prism = Prism;
}

// Track registered languages to avoid duplicate dynamic imports
const loadedLanguages = new Set<string>([
  "javascript",
  "js",
  "css",
  "clike",
  "markup",
  "html",
  "xml",
  "svg",
]);

const LANGUAGE_ALIASES: Record<string, string> = {
  js: "javascript",
  ts: "typescript",
  py: "python",
  rb: "ruby",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  yml: "yaml",
  md: "markdown",
  html: "markup",
  xml: "markup",
  svg: "markup",
  cs: "csharp",
  "c#": "csharp",
  "c++": "cpp",
  dockerfile: "docker",
  golang: "go",
};

const DISPLAY_NAMES: Record<string, string> = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  python: "Python",
  java: "Java",
  c: "C",
  cpp: "C++",
  csharp: "C#",
  php: "PHP",
  markup: "HTML",
  css: "CSS",
  json: "JSON",
  xml: "XML",
  sql: "SQL",
  bash: "Bash",
  yaml: "YAML",
  markdown: "Markdown",
  go: "Go",
  rust: "Rust",
  docker: "Docker",
  mermaid: "Mermaid",
};

const LANGUAGE_LOADERS: Record<string, () => Promise<unknown>> = {
  typescript: () => import("prismjs/components/prism-typescript.js"),
  python: () => import("prismjs/components/prism-python.js"),
  java: () => import("prismjs/components/prism-java.js"),
  c: () => import("prismjs/components/prism-c.js"),
  cpp: () => import("prismjs/components/prism-cpp.js"),
  csharp: () => import("prismjs/components/prism-csharp.js"),
  php: () => import("prismjs/components/prism-php.js"),
  json: () => import("prismjs/components/prism-json.js"),
  sql: () => import("prismjs/components/prism-sql.js"),
  bash: () => import("prismjs/components/prism-bash.js"),
  yaml: () => import("prismjs/components/prism-yaml.js"),
  markdown: () => import("prismjs/components/prism-markdown.js"),
  go: () => import("prismjs/components/prism-go.js"),
  rust: () => import("prismjs/components/prism-rust.js"),
  docker: () => import("prismjs/components/prism-docker.js"),
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export interface CodeBlockProps {
  className?: string;
  children?: React.ReactNode;
  node?: unknown;
}

export function CodeBlock({ className, children, ...props }: CodeBlockProps) {
  const codeString = String(children || "").replace(/\n$/, "");
  const [copied, setCopied] = useState(false);
  const [, setRerender] = useState(0);

  // Extract language and optional title (e.g. language-typescript:src/app.ts or title="...")
  let rawLang = "";
  let title = "";

  if (className) {
    const match = /language-([^\s:]+)(?::([^\s]+))?/.exec(className);
    if (match) {
      rawLang = match[1]?.toLowerCase() || "";
      if (match[2]) {
        title = match[2];
      }
    }
  }

  // Handle title attribute if present in code block metadata
  if (!title && className && className.includes("title=")) {
    const titleMatch = /title=["']([^"']+)["']/.exec(className);
    if (titleMatch) {
      title = titleMatch[1];
    }
  }

  const normalizedLang = LANGUAGE_ALIASES[rawLang] || rawLang;

  // Delegate Mermaid diagrams directly to MermaidDiagram component
  if (normalizedLang === "mermaid") {
    return <MermaidDiagram chart={codeString} />;
  }

  // Load language grammar dynamically on client if not already loaded
  useEffect(() => {
    let isMounted = true;
    async function loadGrammar() {
      if (
        !normalizedLang ||
        loadedLanguages.has(normalizedLang) ||
        typeof window === "undefined"
      ) {
        return;
      }

      try {
        const loader = LANGUAGE_LOADERS[normalizedLang];
        if (loader) {
          await loader();
        }
        loadedLanguages.add(normalizedLang);
        if (isMounted) {
          setRerender((v) => v + 1);
        }
      } catch (_err) {
        // Fallback gracefully without throwing
      }
    }

    loadGrammar();
    return () => {
      isMounted = false;
    };
  }, [normalizedLang]);

  const handleCopy = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(codeString);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (_err) {
      // Ignore clipboard error
    }
  };

  // Generate highlighted HTML
  const grammar = Prism.languages[normalizedLang];
  let highlightedHtml = "";

  if (grammar) {
    try {
      highlightedHtml = Prism.highlight(codeString, grammar, normalizedLang);
    } catch (_err) {
      highlightedHtml = escapeHtml(codeString);
    }
  } else {
    highlightedHtml = escapeHtml(codeString);
  }

  // Split into lines for line numbering
  const lines = highlightedHtml.split("\n");
  const displayLang = DISPLAY_NAMES[normalizedLang] ||
    (normalizedLang ? normalizedLang.toUpperCase() : "TEXT");

  return (
    <div
      className="code-block-wrapper"
      role="region"
      aria-label={`${displayLang} code snippet`}
    >
      <div className="code-block-header">
        <div className="code-block-meta">
          <span className="code-block-lang">{displayLang}</span>
          {title && <span className="code-block-title">{title}</span>}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className={`code-copy-btn ${copied ? "is-copied" : ""}`}
          aria-label={copied
            ? "Code copied to clipboard"
            : "Copy code to clipboard"}
          title={copied ? "Copied!" : "Copy code"}
        >
          {copied
            ? (
              <>
                <svg
                  className="copy-icon"
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Copied!</span>
              </>
            )
            : (
              <>
                <svg
                  className="copy-icon"
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>Copy</span>
              </>
            )}
        </button>
      </div>

      <pre className={`code-block-pre language-${normalizedLang}`} {...props}>
        <code className={`code-block-content language-${normalizedLang}`}>
          {lines.map((lineHtml, idx) => (
            <span key={idx} className="code-line">
              <span className="code-line-number" aria-hidden="true">
                {idx + 1}
              </span>
              <span
                className="code-line-text"
                dangerouslySetInnerHTML={{ __html: lineHtml || "&nbsp;" }}
              />
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

export default CodeBlock;
