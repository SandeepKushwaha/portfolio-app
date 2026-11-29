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
  fieldErrors?: Record<string, string> | null;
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
  fieldErrors = null,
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

  // Merge client-side validation errors and API Problem Details field errors
  const activeErrors = { ...clientErrors, ...(fieldErrors || {}) };

  useEffect(() => {
    if (!isSlugManual && !isEditMode) {
      setSlug(slugify(title));
    }
  }, [title, isSlugManual, isEditMode]);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      errors.title = "Title is required.";
    } else if (cleanTitle.length > 180) {
      errors.title = "Title must not exceed 180 characters.";
    }

    const cleanSlug = slug.trim();
    if (!cleanSlug) {
      errors.slug = "Slug identifier is required.";
    } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug)) {
      errors.slug =
        "Slug must contain only lowercase alphanumeric characters and hyphens (e.g. 'my-first-article').";
    } else if (cleanSlug.length > 255) {
      errors.slug = "Slug must not exceed 255 characters.";
    }

    const cleanSummary = summary.trim();
    if (!cleanSummary) {
      errors.summary = "Summary is required.";
    } else if (cleanSummary.length > 1000) {
      errors.summary = "Summary must not exceed 1000 characters.";
    }

    const cleanCategory = category.trim();
    if (cleanCategory.length > 100) {
      errors.category = "Category must not exceed 100 characters.";
    }

    const cleanCoverUrl = coverImageUrl.trim();
    if (cleanCoverUrl) {
      const isRootRelative = cleanCoverUrl.startsWith("/") &&
        !cleanCoverUrl.startsWith("//") &&
        !cleanCoverUrl.includes("\\");
      let isValidAbsolute = false;
      try {
        const u = new URL(cleanCoverUrl);
        isValidAbsolute = (u.protocol === "http:" || u.protocol === "https:") &&
          Boolean(u.hostname);
      } catch {
        // Not a parseable absolute URL
      }

      if (!isRootRelative && !isValidAbsolute) {
        errors.coverImageUrl =
          "Cover image URL must be an absolute HTTP/HTTPS URL or root-relative path starting with '/' (e.g. /images/cover.jpg).";
      }
    }

    if (tagsInput.trim()) {
      const parsed = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0);
      if (parsed.length > 20) {
        errors.tags = "Cannot exceed 20 tags.";
      } else {
        const tooLong = parsed.find((t) => t.length > 50);
        if (tooLong) {
          errors.tags = `Tag "${
            tooLong.slice(0, 15)
          }..." exceeds maximum length of 50 characters.`;
        }
      }
    }

    if (sortOrder !== undefined && !Number.isNaN(sortOrder)) {
      if (sortOrder < -1000000 || sortOrder > 1000000) {
        errors.sortOrder =
          "Sort order must be between -1,000,000 and 1,000,000.";
      }
    }

    if (bodyMarkdown && bodyMarkdown.length > 100000) {
      errors.bodyMarkdown =
        "Body markdown content must not exceed 100,000 characters.";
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
            className={`form-input ${activeErrors.title ? "input-error" : ""}`}
            placeholder="e.g. Distributed Consensus in Modern Microservices"
            aria-invalid={Boolean(activeErrors.title)}
            aria-describedby={activeErrors.title ? "title-error" : undefined}
          />
          {activeErrors.title && (
            <span id="title-error" className="field-error-text" role="alert">
              {activeErrors.title}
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
            className={`form-input ${activeErrors.slug ? "input-error" : ""}`}
            placeholder="e.g. distributed-consensus-microservices"
            aria-invalid={Boolean(activeErrors.slug)}
            aria-describedby={activeErrors.slug ? "slug-error" : undefined}
          />
          {activeErrors.slug && (
            <span id="slug-error" className="field-error-text" role="alert">
              {activeErrors.slug}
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
              activeErrors.summary ? "input-error" : ""
            }`}
            placeholder="Brief overview summarizing the core focus of this piece..."
            aria-invalid={Boolean(activeErrors.summary)}
            aria-describedby={activeErrors.summary
              ? "summary-error"
              : undefined}
          />
          {activeErrors.summary && (
            <span id="summary-error" className="field-error-text" role="alert">
              {activeErrors.summary}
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
              className={`form-input ${
                activeErrors.category ? "input-error" : ""
              }`}
              placeholder="e.g. Architecture, Backend, AI"
              aria-invalid={Boolean(activeErrors.category)}
              aria-describedby={activeErrors.category
                ? "category-error"
                : undefined}
            />
            {activeErrors.category && (
              <span
                id="category-error"
                className="field-error-text"
                role="alert"
              >
                {activeErrors.category}
              </span>
            )}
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
              className={`form-input ${activeErrors.tags ? "input-error" : ""}`}
              placeholder="e.g. java, spring, distributed-systems"
              aria-invalid={Boolean(activeErrors.tags)}
              aria-describedby={activeErrors.tags ? "tags-error" : undefined}
            />
            {activeErrors.tags && (
              <span id="tags-error" className="field-error-text" role="alert">
                {activeErrors.tags}
              </span>
            )}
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
              className={`form-input ${
                activeErrors.sortOrder ? "input-error" : ""
              }`}
              placeholder="0"
              aria-invalid={Boolean(activeErrors.sortOrder)}
              aria-describedby={activeErrors.sortOrder
                ? "sort-error"
                : undefined}
            />
            {activeErrors.sortOrder && (
              <span id="sort-error" className="field-error-text" role="alert">
                {activeErrors.sortOrder}
              </span>
            )}
          </div>
        </div>

        {/* Cover Image URL */}
        <div className="form-group">
          <label htmlFor="content-cover-url" className="form-label">
            Cover Image URL
          </label>
          <input
            id="content-cover-url"
            type="text"
            value={coverImageUrl}
            onChange={(e) => setCoverImageUrl(e.target.value)}
            disabled={isSubmitting}
            className={`form-input ${
              activeErrors.coverImageUrl ? "input-error" : ""
            }`}
            placeholder="https://example.com/cover.jpg or /images/cover.jpg"
            aria-invalid={Boolean(activeErrors.coverImageUrl)}
            aria-describedby={activeErrors.coverImageUrl
              ? "cover-url-error"
              : undefined}
          />
          {activeErrors.coverImageUrl && (
            <span
              id="cover-url-error"
              className="field-error-text"
              role="alert"
            >
              {activeErrors.coverImageUrl}
            </span>
          )}
          <small className="field-hint">
            Absolute HTTP/HTTPS URL or root-relative path (e.g.
            /images/cover.jpg)
          </small>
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
            className={`form-input form-textarea font-mono ${
              activeErrors.bodyMarkdown ? "input-error" : ""
            }`}
            placeholder="# Write markdown here..."
            aria-invalid={Boolean(activeErrors.bodyMarkdown)}
            aria-describedby={activeErrors.bodyMarkdown
              ? "body-error"
              : undefined}
          />
          {activeErrors.bodyMarkdown && (
            <span id="body-error" className="field-error-text" role="alert">
              {activeErrors.bodyMarkdown}
            </span>
          )}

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
