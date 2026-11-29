import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useSession } from "../auth/session.ts";
import { ApiError } from "../api/errors.ts";
import {
  type AdminContentResponse,
  archiveAdminContent,
  type ContentInput,
  type ContentType,
  createAdminDraft,
  getAdminContentList,
  publishAdminContent,
  unpublishAdminContent,
  updateAdminContent,
} from "../api/owner.ts";
import { ContentForm } from "../components/admin/ContentForm.tsx";
import { ContentStatusActions } from "../components/admin/ContentStatusActions.tsx";

export function meta() {
  return [
    { title: "CMS Dashboard | Admin Console" },
    {
      name: "description",
      content: "Portfolio administrative management and content publishing.",
    },
    { name: "robots", content: "noindex, nofollow" },
  ];
}

const CONTENT_SECTIONS: {
  type: ContentType;
  label: string;
  singular: string;
}[] = [
  { type: "articles", label: "Articles", singular: "Article" },
  { type: "projects", label: "Projects", singular: "Project" },
  { type: "experience", label: "Journey / Experience", singular: "Experience" },
  { type: "pages", label: "General Pages", singular: "Page" },
];

export default function AdminPage() {
  const { session, logout } = useSession();
  const navigate = useNavigate();

  const [activeType, setActiveType] = useState<ContentType>("articles");
  const [contentList, setContentList] = useState<AdminContentResponse[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [isLoadingContent, setIsLoadingContent] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Editor modal/view state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminContentResponse | null>(
    null,
  );
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [formServerError, setFormServerError] = useState<string | null>(null);
  const [formFieldErrors, setFormFieldErrors] = useState<
    Record<string, string> | null
  >(null);

  // Client-side guard check: redirect to /login when unauthenticated
  useEffect(() => {
    if (session.status === "unauthenticated") {
      navigate("/login", { replace: true });
    }
  }, [session.status, navigate]);

  // Load content items for active section and filter
  const loadContent = useCallback(async () => {
    if (session.status !== "authenticated") return;

    setIsLoadingContent(true);
    setErrorMessage(null);
    try {
      const statusParam = filterStatus === "ALL" ? undefined : filterStatus;
      const response = await getAdminContentList(activeType, {
        status: statusParam,
        page: 0,
        size: 50,
      });
      setContentList(response.items || []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load content";
      setErrorMessage(msg);
    } finally {
      setIsLoadingContent(false);
    }
  }, [activeType, filterStatus, session.status]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormServerError(null);
    setFormFieldErrors(null);
    setIsEditorOpen(true);
  };

  const handleOpenEdit = (item: AdminContentResponse) => {
    setEditingItem(item);
    setFormServerError(null);
    setFormFieldErrors(null);
    setIsEditorOpen(true);
  };

  const handleCloseEditor = () => {
    setIsEditorOpen(false);
    setEditingItem(null);
    setFormServerError(null);
    setFormFieldErrors(null);
  };

  const handleFormSubmit = async (payload: ContentInput) => {
    setIsSubmittingForm(true);
    setFormServerError(null);
    setFormFieldErrors(null);
    try {
      if (editingItem?.id) {
        await updateAdminContent(activeType, editingItem.id, payload);
        setStatusMessage(`Successfully updated "${payload.title}".`);
      } else {
        await createAdminDraft(activeType, payload);
        setStatusMessage(`Successfully created draft "${payload.title}".`);
      }
      setIsEditorOpen(false);
      setEditingItem(null);
      await loadContent();
    } catch (err: unknown) {
      if (err instanceof ApiError && err.errors && err.errors.length > 0) {
        const fieldErrors: Record<string, string> = {};
        for (const fe of err.errors) {
          const fieldKey = fe.field === "coverImageUrlSafe"
            ? "coverImageUrl"
            : fe.field;
          fieldErrors[fieldKey] = fe.message;
        }
        setFormFieldErrors(fieldErrors);
      }
      const msg = err instanceof Error
        ? err.message
        : "Failed to save content entry.";
      setFormServerError(msg);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handlePublish = async (id: string) => {
    try {
      setStatusMessage("Publishing item...");
      await publishAdminContent(activeType, id);
      setStatusMessage("Item published successfully to public site.");
      await loadContent();
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Publish action failed.",
      );
    }
  };

  const handleUnpublish = async (id: string) => {
    try {
      setStatusMessage("Unpublishing item...");
      await unpublishAdminContent(activeType, id);
      setStatusMessage("Item reverted to draft status.");
      await loadContent();
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unpublish action failed.",
      );
    }
  };

  const handleArchive = async (id: string) => {
    try {
      setStatusMessage("Archiving item...");
      await archiveAdminContent(activeType, id);
      setStatusMessage(
        "Item soft-archived successfully (removed from active lists).",
      );
      await loadContent();
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Archive action failed.",
      );
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      navigate("/login", { replace: true });
    }
  };

  // Safe SSR / Hydration Neutral Shell
  if (session.status === "loading") {
    return (
      <div className="admin-shell" role="status" aria-live="polite">
        <div className="admin-loading-spinner"></div>
        <p>Connecting to secure administration console...</p>
      </div>
    );
  }

  if (session.status === "unauthenticated") {
    return (
      <div className="admin-shell">
        <p>Session not verified. Redirecting to sign in...</p>
      </div>
    );
  }

  const activeSectionInfo =
    CONTENT_SECTIONS.find((s) => s.type === activeType) || CONTENT_SECTIONS[0];

  return (
    <div className="admin-dashboard-container">
      {/* Admin Top Navigation Bar */}
      <header className="admin-header">
        <div className="admin-header-brand">
          <h1>CMS Administration</h1>
          <span className="admin-badge">OWNER</span>
        </div>
        <div className="admin-header-actions">
          <span className="admin-user-email">{session.user?.email}</span>
          <Link to="/" className="btn-secondary btn-sm">View Public Site</Link>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-danger btn-sm"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Admin Main Layout */}
      <div className="admin-layout">
        {/* Sidebar Navigation */}
        <aside className="admin-sidebar" aria-label="Content sections">
          <nav className="admin-nav-list">
            {CONTENT_SECTIONS.map((sec) => (
              <button
                type="button"
                key={sec.type}
                onClick={() => {
                  setActiveType(sec.type);
                  setIsEditorOpen(false);
                  setEditingItem(null);
                  setStatusMessage(null);
                  setErrorMessage(null);
                }}
                className={`admin-nav-item ${
                  activeType === sec.type ? "active" : ""
                }`}
              >
                {sec.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content Management Workspace */}
        <main className="admin-workspace">
          {/* Notification Messages */}
          {statusMessage && (
            <div
              className="admin-status-alert"
              role="status"
              aria-live="polite"
            >
              <span>{statusMessage}</span>
              <button
                type="button"
                onClick={() => setStatusMessage(null)}
                className="btn-dismiss"
                aria-label="Dismiss notification"
              >
                ×
              </button>
            </div>
          )}

          {errorMessage && (
            <div
              className="admin-error-alert"
              role="alert"
              aria-live="assertive"
            >
              <span>{errorMessage}</span>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="btn-dismiss"
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          )}

          {/* Conditional Editor View or List View */}
          {isEditorOpen
            ? (
              <ContentForm
                contentType={activeType}
                initialData={editingItem}
                onSubmit={handleFormSubmit}
                onCancel={handleCloseEditor}
                isSubmitting={isSubmittingForm}
                serverError={formServerError}
                fieldErrors={formFieldErrors}
              />
            )
            : (
              <>
                <div className="admin-workspace-header">
                  <div>
                    <h2>Manage {activeSectionInfo.label}</h2>
                    <p className="admin-section-subtitle">
                      Create, edit, publish, or soft-archive{" "}
                      {activeSectionInfo.label.toLowerCase()} entries.
                    </p>
                  </div>

                  <div className="admin-workspace-actions">
                    <button
                      type="button"
                      onClick={handleOpenCreate}
                      className="btn-primary"
                    >
                      + New {activeSectionInfo.singular}
                    </button>

                    <div className="admin-filter-bar">
                      <label htmlFor="status-filter" className="sr-only">
                        Filter by Status
                      </label>
                      <select
                        id="status-filter"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="admin-select"
                      >
                        <option value="ALL">All Statuses</option>
                        <option value="DRAFT">Drafts</option>
                        <option value="PUBLISHED">Published</option>
                        <option value="ARCHIVED">Archived</option>
                      </select>
                    </div>
                  </div>
                </div>

                {isLoadingContent
                  ? (
                    <div className="admin-content-loading" role="status">
                      <p>Loading {activeType}...</p>
                    </div>
                  )
                  : contentList.length === 0
                  ? (
                    <div className="admin-empty-state">
                      <p>
                        No {activeType} entries found for the selected filter.
                      </p>
                      <button
                        type="button"
                        onClick={handleOpenCreate}
                        className="btn-secondary btn-sm"
                      >
                        Create the first{" "}
                        {activeSectionInfo.singular.toLowerCase()}
                      </button>
                    </div>
                  )
                  : (
                    <div className="admin-table-container">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Title / Slug</th>
                            <th>Category</th>
                            <th>Status</th>
                            <th>Last Modified</th>
                            <th className="text-right">Lifecycle Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {contentList.map((item) => (
                            <tr key={item.id}>
                              <td className="admin-table-title-cell">
                                <strong>{item.title}</strong>
                                <span className="admin-table-slug">
                                  {item.slug}
                                </span>
                              </td>
                              <td className="admin-table-category">
                                {item.category || "—"}
                              </td>
                              <td>
                                <span
                                  className={`status-pill status-${item.status.toLowerCase()}`}
                                >
                                  {item.status}
                                </span>
                              </td>
                              <td className="admin-table-date">
                                {item.updatedAt
                                  ? new Date(item.updatedAt)
                                    .toLocaleDateString()
                                  : "—"}
                              </td>
                              <td className="admin-table-actions text-right">
                                <ContentStatusActions
                                  status={item.status}
                                  onEdit={() => handleOpenEdit(item)}
                                  onPublish={() => handlePublish(item.id)}
                                  onUnpublish={() => handleUnpublish(item.id)}
                                  onArchive={() => handleArchive(item.id)}
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
              </>
            )}
        </main>
      </div>
    </div>
  );
}
