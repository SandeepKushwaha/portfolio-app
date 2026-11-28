import { useEffect, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router";
import { useSession } from "../auth/session.ts";
import {
  getAdminContentList,
  publishAdminContent,
  unpublishAdminContent,
  archiveAdminContent,
  type ContentType,
  type AdminContentResponse,
} from "../api/owner.ts";

export function meta() {
  return [
    { title: "CMS Dashboard | Admin Console" },
    { name: "description", content: "Portfolio administrative management and content publishing." },
    { name: "robots", content: "noindex, nofollow" },
  ];
}

const CONTENT_SECTIONS: { type: ContentType; label: string }[] = [
  { type: "articles", label: "Articles" },
  { type: "projects", label: "Projects" },
  { type: "experience", label: "Journey / Experience" },
  { type: "pages", label: "General Pages" },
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
        size: 20,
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

  const handlePublish = async (id: string) => {
    try {
      setStatusMessage("Publishing item...");
      await publishAdminContent(activeType, id);
      setStatusMessage("Item published successfully.");
      loadContent();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Publish action failed");
    }
  };

  const handleUnpublish = async (id: string) => {
    try {
      setStatusMessage("Unpublishing item...");
      await unpublishAdminContent(activeType, id);
      setStatusMessage("Item reverted to draft.");
      loadContent();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Unpublish action failed");
    }
  };

  const handleArchive = async (id: string) => {
    if (!window.confirm("Are you sure you want to archive this item?")) return;
    try {
      setStatusMessage("Archiving item...");
      await archiveAdminContent(activeType, id);
      setStatusMessage("Item archived successfully.");
      loadContent();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Archive action failed");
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
          <button onClick={handleLogout} className="btn-danger btn-sm">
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
                key={sec.type}
                onClick={() => {
                  setActiveType(sec.type);
                  setStatusMessage(null);
                  setErrorMessage(null);
                }}
                className={`admin-nav-item ${activeType === sec.type ? "active" : ""}`}
              >
                {sec.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content Management Workspace */}
        <main className="admin-workspace">
          <div className="admin-workspace-header">
            <h2>
              Manage {CONTENT_SECTIONS.find((s) => s.type === activeType)?.label}
            </h2>
            <div className="admin-filter-bar">
              <label htmlFor="status-filter" className="sr-only">Filter by Status</label>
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

          {statusMessage && (
            <div className="admin-status-alert" role="status">
              <span>{statusMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="admin-error-alert" role="alert">
              <span>{errorMessage}</span>
            </div>
          )}

          {isLoadingContent ? (
            <div className="admin-content-loading" role="status">
              <p>Loading {activeType}...</p>
            </div>
          ) : contentList.length === 0 ? (
            <div className="admin-empty-state">
              <p>No {activeType} entries found for the selected filter.</p>
            </div>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Title / Slug</th>
                    <th>Status</th>
                    <th>Last Modified</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contentList.map((item) => (
                    <tr key={item.id}>
                      <td className="admin-table-title-cell">
                        <strong>{item.title}</strong>
                        <span className="admin-table-slug">{item.slug}</span>
                      </td>
                      <td>
                        <span className={`status-pill status-${item.status.toLowerCase()}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="admin-table-date">
                        {item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="admin-table-actions">
                        {item.status === "DRAFT" && (
                          <button
                            onClick={() => handlePublish(item.id)}
                            className="btn-action btn-publish"
                            title="Publish item to public site"
                          >
                            Publish
                          </button>
                        )}
                        {item.status === "PUBLISHED" && (
                          <button
                            onClick={() => handleUnpublish(item.id)}
                            className="btn-action btn-unpublish"
                            title="Revert to draft"
                          >
                            Unpublish
                          </button>
                        )}
                        {item.status !== "ARCHIVED" && (
                          <button
                            onClick={() => handleArchive(item.id)}
                            className="btn-action btn-archive"
                            title="Archive item"
                          >
                            Archive
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
