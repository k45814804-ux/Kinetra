import type { UserProfile } from "@/core/types/user.types";

export function canAccessPatientRecord(
  currentUser: UserProfile | null,
  patientUserId?: string,
  patientDoctorId?: string
) {
  if (!currentUser) return false;
  if (currentUser.role === "doctor") return currentUser.id === patientDoctorId;
  if (currentUser.role === "patient") return currentUser.id === patientUserId;
  return false;
}
