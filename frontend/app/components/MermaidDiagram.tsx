import { useEffect, useState } from "react";

export interface MermaidDiagramProps {
  chart: string;
  className?: string;
}

function getActiveMermaidTheme(): "dark" | "default" {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.getAttribute("data-theme") === "light"
    ? "default"
    : "dark";
}

export function MermaidDiagram({ chart, className = "" }: MermaidDiagramProps) {
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mermaidTheme, setMermaidTheme] = useState<"dark" | "default">(() =>
    getActiveMermaidTheme()
  );

  useEffect(() => {
    if (typeof document === "undefined") return;
    setMermaidTheme(getActiveMermaidTheme());

    const observer = new MutationObserver(() => {
      const next = getActiveMermaidTheme();
      setMermaidTheme((prev) => (prev !== next ? next : prev));
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function renderChart() {
      if (typeof globalThis.window === "undefined" || !chart.trim()) {
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const mermaidModule = await import("mermaid");
        const mermaid = mermaidModule.default;

        mermaid.initialize({
          startOnLoad: false,
          theme: mermaidTheme,
          securityLevel: "strict",
          fontFamily:
            "var(--font-display, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif)",
          flowchart: {
            htmlLabels: true,
            curve: "basis",
          },
        });

        const id = `mermaid-${Math.random().toString(36).substring(2, 9)}`;
        const { svg: renderedSvg } = await mermaid.render(id, chart);

        if (isMounted) {
          setSvg(renderedSvg);
          setIsLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Failed to render diagram",
          );
          setIsLoading(false);
        }
      }
    }

    renderChart();

    return () => {
      isMounted = false;
    };
  }, [chart, mermaidTheme]);

  if (error) {
    return (
      <div className={`mermaid-diagram-error-card not-prose ${className}`}>
        <div className="mermaid-error-label" role="alert">
          Unable to render visual diagram
        </div>
        <pre className="mermaid-fallback-code font-mono">
          <code>{chart}</code>
        </pre>
      </div>
    );
  }

  if (isLoading || !svg) {
    return (
      <div
        className={`mermaid-diagram-wrapper not-prose is-loading ${className}`}
        aria-busy="true"
        aria-label="Loading diagram..."
      >
        <div className="mermaid-loading-indicator">Rendering diagram...</div>
        <pre className="mermaid-fallback-code sr-only">
          <code>{chart}</code>
        </pre>
      </div>
    );
  }

  return (
    <div
      className={`mermaid-diagram-wrapper not-prose ${className}`}
      role="figure"
      aria-label="Mermaid architecture diagram"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export default MermaidDiagram;
