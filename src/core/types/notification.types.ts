import type { BaseEntity } from "@/core/types/common.types";

export interface AppNotification extends BaseEntity {
  userId: string;
  title: string;
  message: string;
  type: "report" | "exercise" | "chat" | "system";
  read: boolean;
  relatedPatientId?: string;
  relatedReportId?: string;
  relatedThreadId?: string;
}

export interface ToastNotificationItem {
  id: string;
  title: string;
  message: string;
  type: AppNotification["type"];
}