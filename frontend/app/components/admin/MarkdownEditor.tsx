import React, { useRef, useState } from "react";
import { MarkdownBody } from "../MarkdownBody.tsx";

export interface MarkdownEditorProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minRows?: number;
}

type EditorMode = "write" | "split" | "preview";

interface HistoryState {
  past: string[];
  future: string[];
}

export function MarkdownEditor({
  id = "markdown-editor",
  value,
  onChange,
  placeholder = "# Start writing Markdown here...",
  disabled = false,
  minRows = 12,
}: MarkdownEditorProps) {
  const [mode, setMode] = useState<EditorMode>("split");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<HistoryState>({
    past: [],
    future: [],
  });

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const editorContainerRef = useRef<HTMLDivElement>(null);

  // Synchronize history for undo / redo
  const pushHistory = (newVal: string) => {
    setHistory((prev) => ({
      past: [...prev.past.slice(-20), value],
      future: [],
    }));
    onChange(newVal);
  };

  const handleUndo = () => {
    if (history.past.length === 0) return;
    const previous = history.past[history.past.length - 1];
    const newPast = history.past.slice(0, history.past.length - 1);
    setHistory({
      past: newPast,
      future: [value, ...history.future],
    });
    onChange(previous);
  };

  const handleRedo = () => {
    if (history.future.length === 0) return;
    const next = history.future[0];
    const newFuture = history.future.slice(1);
    setHistory({
      past: [...history.past, value],
      future: newFuture,
    });
    onChange(next);
  };

  // Helper to insert or wrap markdown syntax at cursor
  const wrapOrInsert = (
    prefix: string,
    suffix: string = "",
    defaultText: string = "",
  ) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = value.substring(start, end) || defaultText;

    const replacement = `${prefix}${selected}${suffix}`;
    const updated = value.substring(0, start) + replacement +
      value.substring(end);
    pushHistory(updated);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + selected.length,
      );
    }, 0);
  };

  // Insert text on new line
  const insertBlock = (blockText: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    // Ensure leading newline if not at start of line
    const needsLeadingNewline = start > 0 && value[start - 1] !== "\n";
    const needsTrailingNewline = end < value.length && value[end] !== "\n";

    const insert = `${needsLeadingNewline ? "\n" : ""}${blockText}${
      needsTrailingNewline ? "\n" : ""
    }`;
    const updated = value.substring(0, start) + insert + value.substring(end);
    pushHistory(updated);

    setTimeout(() => {
      textarea.focus();
      const pos = start + insert.length;
      textarea.setSelectionRange(pos, pos);
    }, 0);
  };

  // Handle Tab, shortcuts (Ctrl+B, Ctrl+I, Ctrl+K, Escape)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape" && isFullscreen) {
      e.preventDefault();
      setIsFullscreen(false);
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      if (e.shiftKey) {
        // Outdent (remove 2 leading spaces)
        if (value.substring(start - 2, start) === "  ") {
          const updated = value.substring(0, start - 2) +
            value.substring(start);
          pushHistory(updated);
          setTimeout(() => textarea.setSelectionRange(start - 2, start - 2), 0);
        }
      } else {
        // Indent (insert 2 spaces)
        const updated = value.substring(0, start) + "  " + value.substring(end);
        pushHistory(updated);
        setTimeout(() => textarea.setSelectionRange(start + 2, start + 2), 0);
      }
      return;
    }

    // Ctrl / Cmd shortcuts
    if (e.ctrlKey || e.metaKey) {
      if (e.key.toLowerCase() === "b") {
        e.preventDefault();
        wrapOrInsert("**", "**", "bold text");
      } else if (e.key.toLowerCase() === "i") {
        e.preventDefault();
        wrapOrInsert("*", "*", "italic text");
      } else if (e.key.toLowerCase() === "k") {
        e.preventDefault();
        wrapOrInsert("[", "](https://example.com)", "link text");
      } else if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if (e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      }
    }
  };

  const handleCopySource = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (_err) {
      // Ignore
    }
  };

  // Calculate statistics
  const characters = value.length;
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const lines = value.split("\n").length;

  return (
    <div
      ref={editorContainerRef}
      className={`markdown-editor-container ${
        isFullscreen ? "markdown-editor-fullscreen" : ""
      }`}
    >
      {/* Editor Main Toolbar */}
      <div
        className="editor-toolbar"
        role="toolbar"
        aria-label="Markdown formatting tools"
      >
        {/* Undo / Redo */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={handleUndo}
            disabled={disabled || history.past.length === 0}
            className="toolbar-btn"
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
          >
            ↺
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={disabled || history.future.length === 0}
            className="toolbar-btn"
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
          >
            ↻
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Headings */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => wrapOrInsert("# ", "", "Heading 1")}
            disabled={disabled}
            className="toolbar-btn"
            title="Heading 1"
          >
            H1
          </button>
          <button
            type="button"
            onClick={() => wrapOrInsert("## ", "", "Heading 2")}
            disabled={disabled}
            className="toolbar-btn"
            title="Heading 2"
          >
            H2
          </button>
          <button
            type="button"
            onClick={() => wrapOrInsert("### ", "", "Heading 3")}
            disabled={disabled}
            className="toolbar-btn"
            title="Heading 3"
          >
            H3
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Text Styles */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => wrapOrInsert("**", "**", "bold text")}
            disabled={disabled}
            className="toolbar-btn font-bold"
            title="Bold (Ctrl+B)"
          >
            B
          </button>
          <button
            type="button"
            onClick={() => wrapOrInsert("*", "*", "italic text")}
            disabled={disabled}
            className="toolbar-btn italic"
            title="Italic (Ctrl+I)"
          >
            I
          </button>
          <button
            type="button"
            onClick={() => wrapOrInsert("~~", "~~", "strikethrough text")}
            disabled={disabled}
            className="toolbar-btn line-through"
            title="Strikethrough"
          >
            S
          </button>
          <button
            type="button"
            onClick={() => wrapOrInsert("<u>", "</u>", "underlined text")}
            disabled={disabled}
            className="toolbar-btn underline"
            title="Underline"
          >
            U
          </button>
          <button
            type="button"
            onClick={() =>
              wrapOrInsert("<mark>", "</mark>", "highlighted text")}
            disabled={disabled}
            className="toolbar-btn"
            title="Highlight"
          >
            Mark
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Lists */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => wrapOrInsert("- ", "", "List item")}
            disabled={disabled}
            className="toolbar-btn"
            title="Bullet list"
          >
            • List
          </button>
          <button
            type="button"
            onClick={() => wrapOrInsert("1. ", "", "List item")}
            disabled={disabled}
            className="toolbar-btn"
            title="Numbered list"
          >
            1. List
          </button>
          <button
            type="button"
            onClick={() => wrapOrInsert("- [ ] ", "", "Task description")}
            disabled={disabled}
            className="toolbar-btn"
            title="Task checkbox list"
          >
            ☑ Task
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Quotes & Callouts */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => wrapOrInsert("> ", "", "Quote text")}
            disabled={disabled}
            className="toolbar-btn"
            title="Blockquote"
          >
            “ Quote
          </button>
          <button
            type="button"
            onClick={() =>
              insertBlock(
                "> [!NOTE]\n> Highlights information that users should know.",
              )}
            disabled={disabled}
            className="toolbar-btn"
            title="Note Callout"
          >
            ℹ Note
          </button>
          <button
            type="button"
            onClick={() =>
              insertBlock(
                "> [!TIP]\n> Helpful advice for doing things better.",
              )}
            disabled={disabled}
            className="toolbar-btn"
            title="Tip Callout"
          >
            💡 Tip
          </button>
          <button
            type="button"
            onClick={() =>
              insertBlock(
                "> [!WARNING]\n> Critical content demanding immediate user attention.",
              )}
            disabled={disabled}
            className="toolbar-btn"
            title="Warning Callout"
          >
            ⚠️ Warning
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Code & Media */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => wrapOrInsert("`", "`", "code")}
            disabled={disabled}
            className="toolbar-btn font-mono"
            title="Inline code"
          >
            `code`
          </button>
          <button
            type="button"
            onClick={() =>
              insertBlock(
                "```typescript\n// Write code here\nconsole.log('Hello, world!');\n```",
              )}
            disabled={disabled}
            className="toolbar-btn font-mono"
            title="Code block"
          >
            {"</>"} Code
          </button>
          <button
            type="button"
            onClick={() =>
              wrapOrInsert("[", "](https://example.com)", "link title")}
            disabled={disabled}
            className="toolbar-btn"
            title="Insert link (Ctrl+K)"
          >
            🔗 Link
          </button>
          <button
            type="button"
            onClick={() =>
              wrapOrInsert(
                "![",
                "](https://example.com/image.jpg)",
                "Image alt text",
              )}
            disabled={disabled}
            className="toolbar-btn"
            title="Insert image"
          >
            🖼️ Img
          </button>
          <button
            type="button"
            onClick={() =>
              insertBlock(
                "| Feature | Description | Status |\n| :--- | :--- | :---: |\n| Item 1 | Details | Done |\n| Item 2 | Details | Pending |",
              )}
            disabled={disabled}
            className="toolbar-btn"
            title="Insert table"
          >
            ⊞ Table
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Math & Diagrams */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => wrapOrInsert("$", "$", "E = mc^2")}
            disabled={disabled}
            className="toolbar-btn"
            title="Inline math"
          >
            $fx$
          </button>
          <button
            type="button"
            onClick={() =>
              insertBlock(
                "$$\n\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}\n$$",
              )}
            disabled={disabled}
            className="toolbar-btn"
            title="Block math formula"
          >
            $$ Math
          </button>
          <button
            type="button"
            onClick={() =>
              insertBlock(
                "```mermaid\nflowchart TD\n  A[Start] --> B{Decision}\n  B -->|Yes| C[Success]\n  B -->|No| D[Retry]\n```",
              )}
            disabled={disabled}
            className="toolbar-btn"
            title="Mermaid diagram"
          >
            📊 Diagram
          </button>
        </div>

        {/* Right actions: Mode Selector, Copy, Fullscreen */}
        <div className="toolbar-group ml-auto">
          <div
            className="mode-tabs"
            role="tablist"
            aria-label="Editor view modes"
          >
            <button
              type="button"
              onClick={() => setMode("write")}
              className={`mode-tab ${mode === "write" ? "active" : ""}`}
              role="tab"
              aria-selected={mode === "write"}
            >
              Write
            </button>
            <button
              type="button"
              onClick={() => setMode("split")}
              className={`mode-tab ${mode === "split" ? "active" : ""}`}
              role="tab"
              aria-selected={mode === "split"}
            >
              Split
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              className={`mode-tab ${mode === "preview" ? "active" : ""}`}
              role="tab"
              aria-selected={mode === "preview"}
            >
              Preview
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopySource}
            className="toolbar-btn copy-source-btn"
            title="Copy Markdown Source"
            aria-label="Copy Markdown Source"
          >
            {copied ? "✓ Copied" : "Copy"}
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="toolbar-btn fullscreen-btn"
            title={isFullscreen
              ? "Exit Fullscreen (Esc)"
              : "Fullscreen Editing"}
            aria-label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          >
            {isFullscreen ? "⛶ Exit" : "⛶ Fullscreen"}
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div className={`editor-body mode-${mode}`}>
        {/* Left: Raw Markdown Textarea */}
        {(mode === "write" || mode === "split") && (
          <div className="editor-pane editor-write-pane">
            <textarea
              id={id}
              ref={textareaRef}
              rows={isFullscreen ? 24 : minRows}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={disabled}
              placeholder={placeholder}
              className="editor-textarea font-mono"
              aria-label="Markdown raw content input"
            />
          </div>
        )}

        {/* Right: Live Rendered Preview */}
        {(mode === "preview" || mode === "split") && (
          <div
            className="editor-pane editor-preview-pane"
            aria-label="Markdown live preview"
          >
            <div className="preview-scroll-wrapper">
              {value.trim()
                ? <MarkdownBody content={value} />
                : (
                  <div className="preview-empty-placeholder">
                    <em>Live preview will appear here as you type...</em>
                  </div>
                )}
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <footer className="editor-status-bar">
        <div className="status-item">
          <span>
            Words: <strong>{words}</strong>
          </span>
          <span className="status-separator">|</span>
          <span>
            Chars: <strong>{characters}</strong>
          </span>
          <span className="status-separator">|</span>
          <span>
            Lines: <strong>{lines}</strong>
          </span>
        </div>
        <div className="status-item ml-auto">
          <span className="status-hint">Markdown (GFM, KaTeX & Mermaid)</span>
        </div>
      </footer>
    </div>
  );
}

export default MarkdownEditor;
