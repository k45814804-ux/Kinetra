import type { PatientRecord } from "@/core/types/patient.types";

export function toPatientRecord(id: string, data: Record<string, unknown>): PatientRecord {
  return {
    id,
    userId: String(data.userId ?? ""),
    doctorId: String(data.doctorId ?? ""),
    fullName: String(data.fullName ?? ""),
    email: data.email ? String(data.email) : undefined,
    phone: data.phone ? String(data.phone) : undefined,
    age: typeof data.age === "number" ? data.age : undefined,
    gender: data.gender ? String(data.gender) : undefined,
    heightCm: typeof data.heightCm === "number" ? data.heightCm : undefined,
    weightKg: typeof data.weightKg === "number" ? data.weightKg : undefined,
    diagnosis: data.diagnosis ? String(data.diagnosis) : undefined,
    prostheticType: data.prostheticType ? String(data.prostheticType) : undefined,
    notes: data.notes ? String(data.notes) : undefined,
    createdAt: String(data.createdAt ?? ""),
    updatedAt: String(data.updatedAt ?? "")
  };
}
