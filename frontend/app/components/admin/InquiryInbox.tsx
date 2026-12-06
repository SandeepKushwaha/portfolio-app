import { useCallback, useEffect, useState } from "react";
import { Mail, RefreshCw, Trash2 } from "lucide-react";
import {
  deleteAdminInquiry,
  listAdminInquiries,
  updateAdminInquiryStatus,
  type VisitorInquiryResponse,
} from "../../api/owner.ts";
import { Alert, AlertDescription } from "../ui/alert.tsx";
import { Badge } from "../ui/badge.tsx";
import { Button } from "../ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card.tsx";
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

export function InquiryInbox() {
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [inquiries, setInquiries] = useState<VisitorInquiryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const page = await listAdminInquiries({
        page: 0,
        size: 50,
        status: filter === "ALL" ? undefined : filter,
      });
      setInquiries(page.items ?? []);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load inquiries.",
      );
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void loadInquiries();
  }, [loadInquiries]);

  async function handleStatusChange(id: string, nextStatus: string) {
    setBusyId(id);
    setError(null);
    try {
      const updated = await updateAdminInquiryStatus(id, nextStatus);
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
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
      setInquiries((prev) => prev.filter((item) => item.id !== id));
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to delete inquiry.",
      );
    } finally {
      setBusyId(null);
    }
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
              const mailtoHref = `mailto:${
                encodeURIComponent(inquiry.email)
              }?subject=${
                encodeURIComponent(
                  `Re: ${inquiry.subject || "Your portfolio inquiry"}`,
                )
              }`;

              return (
                <Card key={inquiry.id}>
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <CardTitle className="text-base">
                          {inquiry.subject || "Portfolio Inquiry"}
                        </CardTitle>
                        <CardDescription>
                          {inquiry.name} ({inquiry.email})
                          {inquiry.inquiryCategory
                            ? ` • ${inquiry.inquiryCategory}`
                            : ""}
                        </CardDescription>
                      </div>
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

                      <div className="flex items-center gap-2">
                        <a
                          href={mailtoHref}
                          className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                          Reply via Email
                        </a>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => void handleDelete(inquiry.id)}
                          aria-label={`Delete inquiry from ${inquiry.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
    </div>
  );
}
