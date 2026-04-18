import type { BaseEntity } from "@/core/types/common.types";

export type PatientConditionType =
  | "general"
  | "amputee"
  | "stroke"
  | "orthopedic"
  | "neurological"
  | "prosthetic_followup";

export type PatientDeviceType =
  | "none"
  | "prosthesis"
  | "orthosis"
  | "walker"
  | "cane"
  | "crutch"
  | "wheelchair";

export type ProsthesisLevel =
  | "transtibial"
  | "transfemoral"
  | "upper_limb"
  | "other";

export type OrthosisType =
  | "afo"
  | "kafo"
  | "knee_brace"
  | "spinal_orthosis"
  | "other";

export interface PatientRecord extends BaseEntity {
  userId?: string;
  doctorId: string;

  fullName: string;
  email?: string;
  phone?: string;

  age?: number;
  gender?: string;
  heightCm?: number;
  weightKg?: number;

  diagnosis?: string;
  notes?: string;

  /**
   * Legacy field kept for backward compatibility
   * with any existing saved records or older forms.
   */
  prostheticType?: string;

  /**
   * Clinical classification
   */
  conditionType?: PatientConditionType;

  /**
   * Main assistive / prosthetic / orthotic device used by the patient
   */
  deviceType?: PatientDeviceType;

  /**
   * Used when deviceType = "prosthesis"
   */
  prosthesisLevel?: ProsthesisLevel;

  /**
   * Used when deviceType = "orthosis"
   */
  orthosisType?: OrthosisType;
}