import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/shared/hooks/useAuth";
import { notificationService } from "@/core/services/notifications/NotificationService";
import type { AppNotification, ToastNotificationItem } from "@/core/types/notification.types";

function resolvePath(userRole: "doctor" | "patient", item: AppNotification): string | null {
  if (userRole === "doctor") {
    if (item.type === "chat" && item.relatedThreadId) {
      return `/doctor/chat/${item.relatedThreadId}`;
    }

    if (item.type === "report" && item.relatedPatientId && item.relatedReportId) {
      return `/doctor/patients/${item.relatedPatientId}/reports/${item.relatedReportId}/print`;
    }

    if (item.type === "report" && item.relatedPatientId) {
      return `/doctor/patients/${item.relatedPatientId}/reports`;
    }

    if (item.type === "exercise" && item.relatedPatientId) {
      return `/doctor/patients/${item.relatedPatientId}/exercises`;
    }

    if (item.relatedPatientId) {
      return `/doctor/patients/${item.relatedPatientId}`;
    }

    return null;
  }

  if (item.type === "chat" && item.relatedThreadId) {
    return `/patient/chat/${item.relatedThreadId}`;
  }

  if (item.type === "report") {
    return `/patient/reports`;
  }

  if (item.type === "exercise") {
    return `/patient/exercises`;
  }

  if (item.type === "system") {
    return `/patient/dashboard`;
  }

  return null;
}

function toastAccent(type: AppNotification["type"]) {
  switch (type) {
    case "chat":
      return "#2563eb";
    case "report":
      return "#7c3aed";
    case "exercise":
      return "#059669";
    default:
      return "#374151";
  }
}

export function NotificationToastCenter() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [items, setItems] = useState<AppNotification[]>([]);
  const [toasts, setToasts] = useState<ToastNotificationItem[]>([]);
  const seenIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!user?.id) {
      setItems([]);
      setToasts([]);
      seenIdsRef.current = new Set();
      return;
    }

    let initialized = false;

    const unsubscribe = notificationService.subscribeToNotifications(
      user.id,
      (data) => {
        setItems(data);

        if (!initialized) {
          data.forEach((item) => {
            seenIdsRef.current.add(item.id);
          });
          initialized = true;
          return;
        }

        const incoming = data.filter((item) => !seenIdsRef.current.has(item.id));

        if (incoming.length > 0) {
          incoming.forEach((item) => {
            seenIdsRef.current.add(item.id);
          });

          setToasts((prev) =>
            [
              ...incoming.map((item) => ({
                id: item.id,
                title: item.title,
                message: item.message,
                type: item.type
              })),
              ...prev
            ].slice(0, 4)
          );
        }
      },
      () => {
        setItems([]);
      }
    );

    return () => unsubscribe();
  }, [user?.id]);

  useEffect(() => {
    if (toasts.length === 0) return;

    const timers = toasts.map((toast) =>
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== toast.id));
      }, 4500)
    );

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [toasts]);

  const itemMap = useMemo(() => {
    return new Map(items.map((item) => [item.id, item]));
  }, [items]);

  async function handleToastClick(toastId: string) {
    const item = itemMap.get(toastId);

    setToasts((prev) => prev.filter((toast) => toast.id !== toastId));

    if (!item || !user) return;

    if (!item.read) {
      await notificationService.markAsRead(item.id);
    }

    const safeRole: "doctor" | "patient" = user.role === "patient" ? "patient" : "doctor";
    const path = resolvePath(safeRole, item);

    if (path) {
      navigate(path);
    }
  }

  function dismissToast(toastId: string) {
    setToasts((prev) => prev.filter((toast) => toast.id !== toastId));
  }

  if (!user || toasts.length === 0) {
    return null;
  }

  return (
    <div
      style={{
        position: "fixed",
        top: 20,
        right: 20,
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        width: 340,
        maxWidth: "calc(100vw - 24px)"
      }}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          style={{
            background: "#ffffff",
            border: "1px solid #e5e7eb",
            borderLeft: `5px solid ${toastAccent(toast.type)}`,
            borderRadius: 14,
            boxShadow: "0 10px 30px rgba(15, 23, 42, 0.12)",
            padding: 14
          }}
        >
          <div className="stack" style={{ gap: 10 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
                alignItems: "flex-start"
              }}
            >
              <div className="stack" style={{ gap: 4 }}>
                <strong>{toast.title}</strong>
                <span style={{ color: "#4b5563" }}>{toast.message}</span>
              </div>

              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                style={{
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  fontSize: 16,
                  lineHeight: 1
                }}
              >
                ×
              </button>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={() => void handleToastClick(toast.id)}
                style={{
                  border: "1px solid #d1d5db",
                  background: "#f9fafb",
                  borderRadius: 10,
                  padding: "8px 12px",
                  cursor: "pointer",
                  fontWeight: 600
                }}
              >
                Open
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}