import type { BaseEntity } from "@/core/types/common.types";
import type { UserRole } from "@/core/constants/roles";

export interface UserProfile extends BaseEntity {
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  dateOfBirth?: string;
  profileImageUrl?: string;
}

export interface DoctorProfile extends UserProfile {
  role: "doctor";
  clinicName?: string;
  specialty?: string;
}

export interface PatientProfile extends UserProfile {
  role: "patient";
  doctorId?: string;
  age?: number;
  gender?: string;
  phone?: string;
  heightCm?: number;
  weightKg?: number;
  diagnosis?: string;
}
