import type { BaseEntity } from "@/core/types/common.types";

export interface AnalysisSession extends BaseEntity {
  patientId: string;
  doctorId: string;

  gaitSpeed?: number;
  cadence?: number;
  stepLength?: number;
  balance?: number;

  leftKneeAngle?: number;
  rightKneeAngle?: number;
  leftHipAngle?: number;
  rightHipAngle?: number;
  leftAnkleAngle?: number;
  rightAnkleAngle?: number;

  pelvicSymmetry?: number;
  confidence?: number;

  notes?: string;
}