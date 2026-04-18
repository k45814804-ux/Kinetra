import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { useAuth } from "@/shared/hooks/useAuth";
import { notificationService } from "@/core/services/notifications/NotificationService";
import { formatDate } from "@/core/utils/date";
import type { AppNotification } from "@/core/types/notification.types";

function notificationBadge(type?: string) {
  if (type === "warning") return "badge badge-warning";
  if (type === "success") return "badge badge-success";
  return "badge badge-primary";
}

export function PatientNotificationsPage() {
  const { user } = useAuth();

  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    if (!user?.id) return;

    setLoading(true);
    setError(null);

    try {
      const data = await notificationService.getNotificationsByUser(user.id);
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [user?.id]);

  async function markAllRead() {
    if (!user?.id) return;

    try {
      await notificationService.markAllAsRead(user.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to mark notifications as read.");
    }
  }

  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();

    return items.filter((item) => {
      if (!value) return true;

      return [item.title, item.message, item.type]
        .filter(Boolean)
        .some((entry) => String(entry).toLowerCase().includes(value));
    });
  }, [items, query]);

  return (
    <div className="stack">
      <div className="hero-card">
        <PageHeader
          title="Patient Notifications"
          subtitle="Stay updated with reminders, exercise prompts, and care updates."
          actions={<Button onClick={markAllRead}>Mark All as Read</Button>}
        />
      </div>

      {error ? <ErrorMessage message={error} /> : null}

      <Card className="card-premium">
        <Input
          placeholder="Search notifications..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </Card>

      <Card className="card-premium">
        {loading ? (
          <span className="muted">Loading notifications...</span>
        ) : filtered.length === 0 ? (
          <span className="muted">
            {items.length === 0 ? "No notifications yet." : "No matching notifications found."}
          </span>
        ) : (
          <div className="stack">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="list-row"
                style={{
                  background: item.read ? "#ffffff" : "#f8fbff"
                }}
              >
                <div className="stack" style={{ gap: 8 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      alignItems: "center",
                      flexWrap: "wrap"
                    }}
                  >
                    <strong>{item.title}</strong>
                    <span className={notificationBadge(item.type)}>{item.type ?? "info"}</span>
                  </div>

                  <span className="muted">{item.message}</span>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      alignItems: "center",
                      flexWrap: "wrap"
                    }}
                  >
                    <span className="muted">{formatDate(item.createdAt)}</span>
                    <span className={item.read ? "badge badge-success" : "badge badge-warning"}>
                      {item.read ? "Read" : "Unread"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}