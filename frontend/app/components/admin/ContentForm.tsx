import React, { useEffect, useState } from "react";
import type {
  AdminContentResponse,
  ContentInput,
  ContentType,
} from "../../api/owner.ts";
import { MarkdownBody } from "../MarkdownBody.tsx";

export interface ContentFormProps {
  contentType: ContentType;
  initialData?: AdminContentResponse | null;
  onSubmit: (payload: ContentInput) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
  serverError?: string | null;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ContentForm({
  contentType,
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
  serverError = null,
}: ContentFormProps) {
  const isEditMode = Boolean(initialData?.id);

  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [isSlugManual, setIsSlugManual] = useState(Boolean(initialData?.slug));
  const [summary, setSummary] = useState(initialData?.summary || "");
  const [category, setCategory] = useState(initialData?.category || "");
  const [tagsInput, setTagsInput] = useState(
    initialData?.tags?.join(", ") || "",
  );
  const [coverImageUrl, setCoverImageUrl] = useState(
    initialData?.coverImageUrl || "",
  );
  const [sortOrder, setSortOrder] = useState<number | undefined>(
    initialData?.sortOrder,
  );
  const [bodyMarkdown, setBodyMarkdown] = useState(
    initialData?.bodyMarkdown || "",
  );
  const [showPreview, setShowPreview] = useState(false);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isSlugManual && !isEditMode) {
      setSlug(slugify(title));
    }
  }, [title, isSlugManual, isEditMode]);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!title.trim()) {
      errors.title = "Title is required.";
    }

    const cleanSlug = slug.trim();
    if (!cleanSlug) {
      errors.slug = "Slug identifier is required.";
    } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug)) {
      errors.slug =
        "Slug must contain only lowercase alphanumeric characters and hyphens (e.g. 'my-first-article').";
    }

    if (!summary.trim()) {
      errors.summary = "Summary is required.";
    }

    setClientErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!validate()) {
      return;
    }

    const parsedTags = tagsInput
      ? tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0)
      : undefined;

    const payload: ContentInput = {
      title: title.trim(),
      slug: slug.trim(),
      summary: summary.trim(),
      category: category.trim() || undefined,
      tags: parsedTags && parsedTags.length > 0 ? parsedTags : undefined,
      coverImageUrl: coverImageUrl.trim() || undefined,
      sortOrder: sortOrder !== undefined && !Number.isNaN(sortOrder)
        ? Number(sortOrder)
        : undefined,
      bodyMarkdown: bodyMarkdown || undefined,
    };

    await onSubmit(payload);
  };

  return (
    <div
      className="content-form-card"
      role="region"
      aria-label={`${isEditMode ? "Edit" : "Create"} ${contentType} editor`}
    >
      <div className="content-form-header">
        <h3>
          {isEditMode
            ? `Edit ${contentType.slice(0, -1)}: ${initialData?.title}`
            : `Create New ${contentType.slice(0, -1)}`}
        </h3>
        {initialData?.status && (
          <span
            className={`status-pill status-${initialData.status.toLowerCase()}`}
          >
            Status: {initialData.status}
          </span>
        )}
      </div>

      {serverError && (
        <div className="admin-error-alert" role="alert" aria-live="assertive">
          <strong>Error saving content:</strong> {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="admin-editor-form" noValidate>
        {/* Title */}
        <div className="form-group">
          <label htmlFor="content-title" className="form-label required">
            Title
          </label>
          <input
            id="content-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isSubmitting}
            className={`form-input ${clientErrors.title ? "input-error" : ""}`}
            placeholder="e.g. Distributed Consensus in Modern Microservices"
            aria-invalid={Boolean(clientErrors.title)}
            aria-describedby={clientErrors.title ? "title-error" : undefined}
          />
          {clientErrors.title && (
            <span id="title-error" className="field-error-text" role="alert">
              {clientErrors.title}
            </span>
          )}
        </div>

        {/* Slug */}
        <div className="form-group">
          <label htmlFor="content-slug" className="form-label required">
            URL Slug
          </label>
          <input
            id="content-slug"
            type="text"
            required
            value={slug}
            onChange={(e) => {
              setIsSlugManual(true);
              setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"));
            }}
            disabled={isSubmitting || isEditMode}
            className={`form-input ${clientErrors.slug ? "input-error" : ""}`}
            placeholder="e.g. distributed-consensus-microservices"
            aria-invalid={Boolean(clientErrors.slug)}
            aria-describedby={clientErrors.slug ? "slug-error" : undefined}
          />
          {clientErrors.slug && (
            <span id="slug-error" className="field-error-text" role="alert">
              {clientErrors.slug}
            </span>
          )}
          <small className="field-hint">
            {isEditMode
              ? "Slug is fixed after creation to preserve canonical URL indexing."
              : "Unique URL identifier for this item."}
          </small>
        </div>

        {/* Summary */}
        <div className="form-group">
          <label htmlFor="content-summary" className="form-label required">
            Summary / Lead Text
          </label>
          <textarea
            id="content-summary"
            required
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            disabled={isSubmitting}
            className={`form-input form-textarea ${
              clientErrors.summary ? "input-error" : ""
            }`}
            placeholder="Brief overview summarizing the core focus of this piece..."
            aria-invalid={Boolean(clientErrors.summary)}
            aria-describedby={clientErrors.summary
              ? "summary-error"
              : undefined}
          />
          {clientErrors.summary && (
            <span id="summary-error" className="field-error-text" role="alert">
              {clientErrors.summary}
            </span>
          )}
        </div>

        {/* Secondary Metadata Grid */}
        <div className="form-row-grid">
          <div className="form-group">
            <label htmlFor="content-category" className="form-label">
              Category
            </label>
            <input
              id="content-category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={isSubmitting}
              className="form-input"
              placeholder="e.g. Architecture, Backend, AI"
            />
          </div>

          <div className="form-group">
            <label htmlFor="content-tags" className="form-label">
              Tags (comma separated)
            </label>
            <input
              id="content-tags"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              disabled={isSubmitting}
              className="form-input"
              placeholder="e.g. java, spring, distributed-systems"
            />
          </div>

          <div className="form-group">
            <label htmlFor="content-sort" className="form-label">
              Sort Order
            </label>
            <input
              id="content-sort"
              type="number"
              value={sortOrder !== undefined ? sortOrder : ""}
              onChange={(e) => setSortOrder(
                e.target.value ? Number(e.target.value) : undefined,
              )}
              disabled={isSubmitting}
              className="form-input"
              placeholder="0"
            />
          </div>
        </div>

        {/* Cover Image URL */}
        <div className="form-group">
          <label htmlFor="content-cover-url" className="form-label">
            Cover Image URL
          </label>
          <input
            id="content-cover-url"
            type="url"
            value={coverImageUrl}
            onChange={(e) => setCoverImageUrl(e.target.value)}
            disabled={isSubmitting}
            className="form-input"
            placeholder="https://example.com/images/cover.jpg"
          />
        </div>

        {/* Markdown Body with Preview Toggle */}
        <div className="form-group">
          <div className="form-label-with-action">
            <label htmlFor="content-body" className="form-label">
              Body Content (Markdown)
            </label>
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className="btn-toggle-preview"
            >
              {showPreview ? "Hide Preview" : "Show Live Preview"}
            </button>
          </div>

          <textarea
            id="content-body"
            rows={10}
            value={bodyMarkdown}
            onChange={(e) => setBodyMarkdown(e.target.value)}
            disabled={isSubmitting}
            className="form-input form-textarea font-mono"
            placeholder="# Write markdown here..."
          />

          {showPreview && (
            <div
              className="markdown-preview-pane"
              aria-label="Markdown content preview"
            >
              <span className="preview-label">Live Preview:</span>
              <div className="preview-content">
                <MarkdownBody
                  content={bodyMarkdown || "*No content to preview*"}
                />
              </div>
            </div>
          )}
        </div>

        {/* Form Submission Actions */}
        <div className="form-actions-bar">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="btn-secondary"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary"
          >
            {isSubmitting
              ? "Saving Draft..."
              : isEditMode
              ? "Save Changes"
              : "Create Draft"}
          </button>
        </div>
      </form>
    </div>
  );
}
