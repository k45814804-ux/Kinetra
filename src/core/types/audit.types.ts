import type { BaseEntity } from "@/core/types/common.types";

export type AuditActorRole = "doctor" | "patient" | "system";

export type AuditActionType =
  | "patient_created"
  | "analysis_session_created"
  | "report_created"
  | "exercise_plan_created"
  | "chat_message_sent"
  | "exercise_completed"
  | "exercise_uncompleted";

export interface AuditLog extends BaseEntity {
  actorId: string;
  actorRole: AuditActorRole;
  patientId?: string;
  actionType: AuditActionType;
  title: string;
  description: string;
  metadata?: Record<string, string | number | boolean | null>;
}