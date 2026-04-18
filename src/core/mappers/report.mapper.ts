import type { ClinicalReport } from "@/core/types/report.types";

export function toClinicalReport(id: string, data: Record<string, unknown>): ClinicalReport {
  return {
    id,
    patientId: String(data.patientId ?? ""),
    doctorId: String(data.doctorId ?? ""),
    analysisSessionId: data.analysisSessionId ? String(data.analysisSessionId) : undefined,
    title: String(data.title ?? ""),
    summary: String(data.summary ?? ""),
    recommendations: data.recommendations ? String(data.recommendations) : undefined,
    exercisePlanId: data.exercisePlanId ? String(data.exercisePlanId) : undefined,
    pdfUrl: data.pdfUrl ? String(data.pdfUrl) : undefined,
    createdAt: String(data.createdAt ?? ""),
    updatedAt: String(data.updatedAt ?? "")
  };
}
