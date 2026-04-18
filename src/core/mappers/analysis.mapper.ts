import type { AnalysisSession } from "@/core/types/analysis.types";

export function toAnalysisSession(id: string, data: Record<string, unknown>): AnalysisSession {
  return {
    id,
    patientId: String(data.patientId ?? ""),
    doctorId: String(data.doctorId ?? ""),
    videoUrl: data.videoUrl ? String(data.videoUrl) : undefined,
    gaitParameters:
      typeof data.gaitParameters === "object" && data.gaitParameters !== null
        ? (data.gaitParameters as AnalysisSession["gaitParameters"])
        : {},
    jointAngles:
      typeof data.jointAngles === "object" && data.jointAngles !== null
        ? (data.jointAngles as AnalysisSession["jointAngles"])
        : {},
    problemOverview: data.problemOverview ? String(data.problemOverview) : undefined,
    recommendations: data.recommendations ? String(data.recommendations) : undefined,
    notes: data.notes ? String(data.notes) : undefined,
    createdAt: String(data.createdAt ?? ""),
    updatedAt: String(data.updatedAt ?? "")
  };
}
