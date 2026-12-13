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
  getAdminSettings,
  listAdminInquiries,
  publishAdminContent,
  type SiteSettingsResponse,
  unpublishAdminContent,
  updateAdminContent,
} from "../api/owner.ts";
import { AnalyticsOverview } from "../components/admin/AnalyticsOverview.tsx";
import { ContactSettingsForm } from "../components/admin/ContactSettingsForm.tsx";
import { ContentForm } from "../components/admin/ContentForm.tsx";
import { ContentStatusActions } from "../components/admin/ContentStatusActions.tsx";
import { InquiryInbox } from "../components/admin/InquiryInbox.tsx";
import { Badge } from "../components/ui/badge.tsx";
import { Button, buttonVariants } from "../components/ui/button.tsx";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card.tsx";
import { Skeleton } from "../components/ui/skeleton.tsx";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs.tsx";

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

  const [activeTab, setActiveTab] = useState<string>("overview");
  const [unreadInquiriesCount, setUnreadInquiriesCount] = useState<number>(0);
  const [siteSettings, setSiteSettings] = useState<SiteSettingsResponse | null>(
    null,
  );
  const [isLoadingSettings, setIsLoadingSettings] = useState(false);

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

  useEffect(() => {
    if (session.status !== "authenticated") return;
    listAdminInquiries({ page: 0, size: 1, status: "NEW" })
      .then((page) => {
        setUnreadInquiriesCount(
          page.page?.totalElements ?? page.items?.length ?? 0,
        );
      })
      .catch(() => {
        // Non-blocking badge count
      });
  }, [session.status]);

  useEffect(() => {
    if (
      session.status !== "authenticated" ||
      activeTab !== "settings" ||
      siteSettings !== null
    ) {
      return;
    }
    setIsLoadingSettings(true);
    getAdminSettings()
      .then((data) => setSiteSettings(data))
      .catch((err: unknown) => {
        setErrorMessage(
          err instanceof Error ? err.message : "Failed to load site settings.",
        );
      })
      .finally(() => setIsLoadingSettings(false));
  }, [session.status, activeTab, siteSettings]);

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
    <div className="mx-auto max-w-[var(--container-max-width)] px-4 py-8 sm:px-6">
      {/* Admin Top Navigation Bar */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            CMS Administration
          </h1>
          <Badge variant="default">OWNER</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {session.user?.email && (
            <span className="text-sm text-foreground-secondary">
              {session.user.email}
            </span>
          )}
          <Link
            to="/"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            View Public Site
          </Link>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={handleLogout}
          >
            Sign Out
          </Button>
        </div>
      </header>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="inquiries" className="gap-2">
            Inquiries
            {unreadInquiriesCount > 0 && (
              <Badge variant="default" className="px-1.5 py-0 text-[10px]">
                {unreadInquiriesCount} NEW
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="settings">Site Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <AnalyticsOverview />
        </TabsContent>

        <TabsContent value="content">
          {/* Admin Main Layout */}
          <div className="admin-layout flex flex-col gap-6 lg:flex-row lg:items-start">
            {/* Sidebar Navigation */}
            <aside
              className="admin-sidebar w-full shrink-0 lg:w-56"
              aria-label="Content sections"
            >
              <nav className="admin-nav-list flex flex-wrap gap-2 lg:flex-col">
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
                    className={`admin-nav-item rounded-lg px-3.5 py-2 text-left text-sm font-medium transition-colors ${
                      activeType === sec.type
                        ? "active bg-primary text-primary-foreground shadow-sm"
                        : "text-foreground-secondary hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {sec.label}
                  </button>
                ))}
              </nav>
            </aside>

            {/* Content Management Workspace */}
            <main className="admin-workspace min-w-0 flex-1 space-y-6">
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
                    <div className="admin-workspace-header flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-1">
                        <h2 className="text-xl font-semibold tracking-tight text-foreground">
                          Manage {activeSectionInfo.label}
                        </h2>
                        <p className="admin-section-subtitle text-sm text-foreground-secondary">
                          Create, edit, publish, or soft-archive{" "}
                          {activeSectionInfo.label.toLowerCase()} entries.
                        </p>
                      </div>

                      <div className="admin-workspace-actions flex flex-wrap items-center gap-3">
                        <Button
                          type="button"
                          onClick={handleOpenCreate}
                          size="sm"
                          className="btn-primary"
                        >
                          + New {activeSectionInfo.singular}
                        </Button>

                        <div
                          className="admin-filter-bar flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-muted/40 p-1"
                          role="group"
                          aria-label="Filter by Status"
                        >
                          {(
                            [
                              { value: "ALL", label: "All" },
                              { value: "DRAFT", label: "Drafts" },
                              { value: "PUBLISHED", label: "Published" },
                              { value: "ARCHIVED", label: "Archived" },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setFilterStatus(opt.value)}
                              aria-pressed={filterStatus === opt.value}
                              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                                filterStatus === opt.value
                                  ? "bg-background text-foreground shadow-sm"
                                  : "text-foreground-secondary hover:text-foreground"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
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
                            No {activeType}{" "}
                            entries found for the selected filter.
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
                                <th className="text-right">
                                  Lifecycle Actions
                                </th>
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
                                      onUnpublish={() =>
                                        handleUnpublish(item.id)}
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
        </TabsContent>

        <TabsContent value="inquiries">
          <InquiryInbox onUnreadCountChange={setUnreadInquiriesCount} />
        </TabsContent>

        <TabsContent value="settings">
          {isLoadingSettings
            ? (
              <Card>
                <CardHeader>
                  <CardTitle>Site Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-24 w-full" />
                </CardContent>
              </Card>
            )
            : siteSettings
            ? (
              <ContactSettingsForm
                initialSettings={siteSettings}
                onSaved={setSiteSettings}
              />
            )
            : (
              <Card>
                <CardContent className="py-8 text-center text-sm text-foreground-secondary">
                  Unable to load site settings.
                </CardContent>
              </Card>
            )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
