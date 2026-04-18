import type { BaseEntity } from "@/core/types/common.types";

export interface ClinicalReport extends BaseEntity {
  patientId: string;
  doctorId: string;
  analysisSessionId?: string;
  title: string;
  summary: string;
  recommendations?: string;
  exercisePlanId?: string;
  pdfUrl?: string;
}