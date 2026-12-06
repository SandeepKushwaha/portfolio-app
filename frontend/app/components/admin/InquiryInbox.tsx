import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Mail, RefreshCw, Trash2 } from "lucide-react";
import {
  deleteAdminInquiry,
  listAdminInquiries,
  updateAdminInquiryStatus,
  type VisitorInquiryResponse,
} from "../../api/owner.ts";
import { Alert, AlertDescription } from "../ui/alert.tsx";
import { Badge } from "../ui/badge.tsx";
import { Button, buttonVariants } from "../ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog.tsx";
import { Skeleton } from "../ui/skeleton.tsx";

const STATUS_FILTERS = ["ALL", "NEW", "READ", "REPLIED", "ARCHIVED"] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

function statusBadgeVariant(
  status?: string,
): "default" | "secondary" | "outline" | "mono" {
  switch (status) {
    case "NEW":
      return "default";
    case "REPLIED":
      return "secondary";
    case "ARCHIVED":
      return "outline";
    default:
      return "mono";
  }
}

export interface InquiryInboxProps {
  onUnreadCountChange?: (count: number) => void;
}

export function InquiryInbox({ onUnreadCountChange }: InquiryInboxProps = {}) {
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [inquiries, setInquiries] = useState<VisitorInquiryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedInquiry, setSelectedInquiry] = useState<
    VisitorInquiryResponse | null
  >(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const page = await listAdminInquiries({
        page: 0,
        size: 50,
        status: filter === "ALL" ? undefined : filter,
      });
      const items = page.items ?? [];
      setInquiries(items);
      if (filter === "ALL" && onUnreadCountChange) {
        onUnreadCountChange(items.filter((i) => i.status === "NEW").length);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load inquiries.",
      );
    } finally {
      setLoading(false);
    }
  }, [filter, onUnreadCountChange]);

  useEffect(() => {
    void loadInquiries();
  }, [loadInquiries]);

  async function handleStatusChange(id: string, nextStatus: string) {
    setBusyId(id);
    setError(null);
    try {
      const updated = await updateAdminInquiryStatus(id, nextStatus);
      setInquiries((prev) => {
        const next = prev.map((item) => (item.id === id ? updated : item));
        if (filter === "ALL" && onUnreadCountChange) {
          onUnreadCountChange(next.filter((i) => i.status === "NEW").length);
        }
        return next;
      });
      setSelectedInquiry((prev) => (prev?.id === id ? updated : prev));
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to update inquiry status.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    setError(null);
    try {
      await deleteAdminInquiry(id);
      setInquiries((prev) => {
        const next = prev.filter((item) => item.id !== id);
        if (filter === "ALL" && onUnreadCountChange) {
          onUnreadCountChange(next.filter((i) => i.status === "NEW").length);
        }
        return next;
      });
      setConfirmDeleteId(null);
      setSelectedInquiry((prev) => (prev?.id === id ? null : prev));
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to delete inquiry.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleCopyEmail(id: string, email: string) {
    try {
      await navigator.clipboard?.writeText(email);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      setError("Failed to copy email address to clipboard.");
    }
  }

  function buildMailtoHref(inquiry: VisitorInquiryResponse): string {
    return `mailto:${encodeURIComponent(inquiry.email)}?subject=${
      encodeURIComponent(`Re: ${inquiry.subject || "Your portfolio inquiry"}`)
    }`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter inquiries by status"
        >
          {STATUS_FILTERS.map((status) => (
            <Button
              key={status}
              type="button"
              size="sm"
              variant={filter === status ? "default" : "outline"}
              onClick={() => setFilter(status)}
            >
              {status}
            </Button>
          ))}
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void loadInquiries()}
          disabled={loading}
        >
          <RefreshCw
            className={`h-4 w-4 mr-1.5 ${loading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          Refresh
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading
        ? (
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        )
        : inquiries.length === 0
        ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-[var(--text-muted)]">
              No inquiries found for the selected filter.
            </CardContent>
          </Card>
        )
        : (
          <div className="space-y-4">
            {inquiries.map((inquiry) => {
              const isBusy = busyId === inquiry.id;
              const mailtoHref = buildMailtoHref(inquiry);
              const isCopied = copiedId === inquiry.id;
              const isConfirmingDelete = confirmDeleteId === inquiry.id;

              return (
                <Card
                  key={inquiry.id}
                  className="transition-colors hover:border-[var(--border-hover)]"
                >
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedInquiry(inquiry)}
                        className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-[var(--radius-sm)]"
                      >
                        <CardTitle className="text-base hover:text-primary transition-colors">
                          {inquiry.subject || "Portfolio Inquiry"}
                        </CardTitle>
                        <CardDescription>
                          {inquiry.name} ({inquiry.email})
                          {inquiry.inquiryCategory
                            ? ` • ${inquiry.inquiryCategory}`
                            : ""}
                        </CardDescription>
                      </button>
                      <div className="flex items-center gap-2">
                        <Badge variant={statusBadgeVariant(inquiry.status)}>
                          {inquiry.status}
                        </Badge>
                        {inquiry.createdAt && (
                          <span className="text-xs text-[var(--text-muted)]">
                            {new Date(inquiry.createdAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {(inquiry.projectBudget || inquiry.timeline) && (
                      <div className="flex flex-wrap gap-4 text-xs text-[var(--text-secondary)]">
                        {inquiry.projectBudget && (
                          <span>
                            <strong>Budget:</strong> {inquiry.projectBudget}
                          </span>
                        )}
                        {inquiry.timeline && (
                          <span>
                            <strong>Timeline:</strong> {inquiry.timeline}
                          </span>
                        )}
                      </div>
                    )}

                    <p className="whitespace-pre-wrap text-sm text-foreground">
                      {inquiry.message}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                      <div className="flex flex-wrap gap-2">
                        {(["NEW", "READ", "REPLIED", "ARCHIVED"] as const).map(
                          (nextStatus) => (
                            <Button
                              key={nextStatus}
                              type="button"
                              size="sm"
                              variant={inquiry.status === nextStatus
                                ? "secondary"
                                : "outline"}
                              disabled={isBusy || inquiry.status === nextStatus}
                              onClick={() =>
                                void handleStatusChange(inquiry.id, nextStatus)}
                            >
                              Mark {nextStatus}
                            </Button>
                          ),
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            void handleCopyEmail(inquiry.id, inquiry.email)}
                          aria-label={`Copy email ${inquiry.email}`}
                        >
                          {isCopied
                            ? (
                              <>
                                <Check
                                  className="h-3.5 w-3.5 mr-1 text-emerald-500"
                                  aria-hidden="true"
                                />
                                Copied
                              </>
                            )
                            : (
                              <>
                                <Copy
                                  className="h-3.5 w-3.5 mr-1"
                                  aria-hidden="true"
                                />
                                Copy Email
                              </>
                            )}
                        </Button>
                        <a
                          href={mailtoHref}
                          onClick={() => {
                            if (inquiry.status !== "REPLIED") {
                              void handleStatusChange(inquiry.id, "REPLIED");
                            }
                          }}
                          className={buttonVariants({
                            variant: "outline",
                            size: "sm",
                          })}
                        >
                          <Mail
                            className="h-3.5 w-3.5 mr-1"
                            aria-hidden="true"
                          />
                          Reply via Email
                        </a>
                        {isConfirmingDelete
                          ? (
                            <div className="flex items-center gap-1.5">
                              <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                disabled={isBusy}
                                onClick={() => void handleDelete(inquiry.id)}
                              >
                                Confirm Delete
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          )
                          : (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(inquiry.id)}
                              aria-label={`Delete inquiry from ${inquiry.name}`}
                            >
                              <Trash2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </Button>
                          )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      <Dialog
        open={Boolean(selectedInquiry)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedInquiry(null);
            setConfirmDeleteId(null);
          }
        }}
      >
        {selectedInquiry && (
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
                <DialogTitle>
                  {selectedInquiry.subject || "Portfolio Inquiry"}
                </DialogTitle>
                <Badge variant={statusBadgeVariant(selectedInquiry.status)}>
                  {selectedInquiry.status}
                </Badge>
              </div>
              <DialogDescription>
                From {selectedInquiry.name} ({selectedInquiry.email})
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 text-sm">
              <dl className="grid grid-cols-1 gap-3 rounded-[var(--radius-md)] border border-border bg-surface p-3 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium text-foreground-secondary">
                    Category
                  </dt>
                  <dd className="mt-0.5 text-foreground">
                    {selectedInquiry.inquiryCategory || "General"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-foreground-secondary">
                    Received
                  </dt>
                  <dd className="mt-0.5 text-foreground">
                    {selectedInquiry.createdAt
                      ? new Date(selectedInquiry.createdAt).toLocaleString()
                      : "Unknown"}
                  </dd>
                </div>
                {selectedInquiry.projectBudget && (
                  <div>
                    <dt className="text-xs font-medium text-foreground-secondary">
                      Project Budget
                    </dt>
                    <dd className="mt-0.5 text-foreground">
                      {selectedInquiry.projectBudget}
                    </dd>
                  </div>
                )}
                {selectedInquiry.timeline && (
                  <div>
                    <dt className="text-xs font-medium text-foreground-secondary">
                      Timeline
                    </dt>
                    <dd className="mt-0.5 text-foreground">
                      {selectedInquiry.timeline}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="rounded-[var(--radius-md)] border border-border bg-background p-4">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {selectedInquiry.message}
                </p>
              </div>
            </div>

            <DialogFooter className="flex-wrap gap-2 sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void handleCopyEmail(
                      selectedInquiry.id,
                      selectedInquiry.email,
                    )}
                >
                  {copiedId === selectedInquiry.id
                    ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 mr-1 text-emerald-500"
                          aria-hidden="true"
                        />
                        Copied
                      </>
                    )
                    : (
                      <>
                        <Copy
                          className="h-3.5 w-3.5 mr-1"
                          aria-hidden="true"
                        />
                        Copy Email
                      </>
                    )}
                </Button>
                <a
                  href={buildMailtoHref(selectedInquiry)}
                  onClick={() => {
                    if (selectedInquiry.status !== "REPLIED") {
                      void handleStatusChange(selectedInquiry.id, "REPLIED");
                    }
                  }}
                  className={buttonVariants({
                    variant: "default",
                    size: "sm",
                  })}
                >
                  <Mail className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
                  Reply via Email
                </a>
              </div>

              {confirmDeleteId === selectedInquiry.id
                ? (
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={busyId === selectedInquiry.id}
                      onClick={() => void handleDelete(selectedInquiry.id)}
                    >
                      Confirm Delete
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                )
                : (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busyId === selectedInquiry.id}
                    onClick={() => setConfirmDeleteId(selectedInquiry.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
                    Delete
                  </Button>
                )}
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
