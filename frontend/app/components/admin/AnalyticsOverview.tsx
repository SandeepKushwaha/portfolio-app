import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Eye,
  FolderGit2,
  Inbox,
  MailWarning,
  RefreshCw,
} from "lucide-react";
import {
  type AdminAnalyticsSummary,
  getAdminAnalyticsSummary,
} from "../../api/owner.ts";
import { Alert, AlertDescription } from "../ui/alert.tsx";
import { Button } from "../ui/button.tsx";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card.tsx";
import { Skeleton } from "../ui/skeleton.tsx";

export function AnalyticsOverview() {
  const [summary, setSummary] = useState<AdminAnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminAnalyticsSummary();
      setSummary(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load analytics summary.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const kpis = summary
    ? [
      {
        label: "Published Articles",
        value: summary.totalPublishedArticles ?? 0,
        icon: BookOpen,
      },
      {
        label: "Published Projects",
        value: summary.totalPublishedProjects ?? 0,
        icon: FolderGit2,
      },
      {
        label: "Article Views",
        value: summary.totalArticleViews ?? 0,
        icon: Eye,
      },
      {
        label: "Project Views",
        value: summary.totalProjectViews ?? 0,
        icon: Eye,
      },
      {
        label: "New Inquiries",
        value: summary.newInquiriesCount ?? 0,
        icon: MailWarning,
      },
      {
        label: "Total Inquiries",
        value: summary.totalInquiriesCount ?? 0,
        icon: Inbox,
      },
    ]
    : [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">
          Portfolio Analytics Overview
        </h2>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void loadSummary()}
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-28 w-full" />
            ))}
          </div>
        )
        : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <Card key={kpi.label}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-[var(--text-secondary)]">
                      {kpi.label}
                    </CardTitle>
                    <Icon
                      className="h-4 w-4 text-[var(--accent)]"
                      aria-hidden="true"
                    />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-foreground">
                      {kpi.value.toLocaleString()}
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
