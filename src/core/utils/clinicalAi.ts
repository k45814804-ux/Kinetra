import type {
  PatientRecord,
  PatientConditionType
} from "@/core/types/patient.types";
import type { AnalysisSession } from "@/core/types/analysis.types";
import type { GaitAnalysisPreview } from "@/core/services/analysis/GaitAnalysisService";

type MetricSource = Partial<
  Pick<
    AnalysisSession,
    | "gaitSpeed"
    | "cadence"
    | "stepLength"
    | "balance"
    | "leftKneeAngle"
    | "rightKneeAngle"
    | "leftHipAngle"
    | "rightHipAngle"
    | "leftAnkleAngle"
    | "rightAnkleAngle"
    | "pelvicSymmetry"
    | "confidence"
  >
> &
  Partial<
    Pick<
      GaitAnalysisPreview,
      | "gaitSpeed"
      | "cadence"
      | "stepLength"
      | "balance"
      | "leftKneeAngle"
      | "rightKneeAngle"
      | "leftHipAngle"
      | "rightHipAngle"
      | "leftAnkleAngle"
      | "rightAnkleAngle"
      | "pelvicSymmetry"
      | "confidence"
    >
  >;

export type ClinicalSeverity = "low" | "moderate" | "high";

export type ClinicalAiOutput = {
  severity: ClinicalSeverity;
  interpretation: string;
  recommendations: string[];
};

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function getConditionType(patient: PatientRecord | null | undefined): PatientConditionType | "general" {
  return patient?.conditionType ?? "general";
}

export function getPatientDeviceLabel(patient: PatientRecord | null | undefined): string {
  if (!patient) return "-";
  if (patient.deviceType) return patient.deviceType;
  if (patient.prostheticType) return patient.prostheticType;
  return "-";
}

export function buildClinicalSeverity(
  metrics: MetricSource | null | undefined
): ClinicalSeverity {
  if (!metrics) return "low";

  const speed = asNumber(metrics.gaitSpeed) ?? 0;
  const balance = asNumber(metrics.balance) ?? 100;
  const pelvicSymmetry = asNumber(metrics.pelvicSymmetry) ?? 100;
  const confidence = asNumber(metrics.confidence) ?? 100;

  let score = 0;

  if (speed > 0 && speed < 1) score += 1;
  if (speed > 0 && speed < 0.75) score += 1;

  if (balance < 70) score += 1;
  if (balance < 55) score += 1;

  if (pelvicSymmetry < 75) score += 1;
  if (pelvicSymmetry < 60) score += 1;

  if (confidence < 70) score += 1;
  if (confidence < 55) score += 1;

  if (score >= 5) return "high";
  if (score >= 2) return "moderate";
  return "low";
}

export function buildClinicalInterpretation(
  patient: PatientRecord | null | undefined,
  metrics: MetricSource | null | undefined
): string {
  if (!patient || !metrics) {
    return "No clinical interpretation available.";
  }

  const speed = asNumber(metrics.gaitSpeed) ?? 0;
  const balance = asNumber(metrics.balance) ?? 0;
  const pelvicSymmetry = asNumber(metrics.pelvicSymmetry) ?? 0;
  const stepLength = asNumber(metrics.stepLength) ?? 0;
  const confidence = asNumber(metrics.confidence) ?? 100;

  const notes: string[] = [];
  const condition = getConditionType(patient);

  switch (condition) {
    case "amputee":
    case "prosthetic_followup":
      if (speed < 1) {
        notes.push(
          "Reduced gait speed may reflect reduced prosthetic efficiency or cautious progression."
        );
      }
      if (balance < 60) {
        notes.push(
          "Lower balance may indicate reduced confidence during prosthetic stance."
        );
      }
      if (pelvicSymmetry > 0 && pelvicSymmetry < 70) {
        notes.push(
          "Pelvic asymmetry may suggest compensatory loading or alignment-related gait deviation."
        );
      }
      if (stepLength > 0 && stepLength < 0.3) {
        notes.push(
          "Shortened step length may reflect asymmetrical propulsion or limited prosthetic confidence."
        );
      }
      notes.push(
        "Interpretation should consider prosthetic alignment, socket fit, and stance-swing symmetry."
      );
      break;

    case "stroke":
    case "neurological":
      if (speed < 1) {
        notes.push(
          "Reduced gait speed may reflect neuromotor limitation and reduced functional gait efficiency."
        );
      }
      if (balance < 60) {
        notes.push(
          "Balance deficit suggests continued need for gait stability and weight-shift training."
        );
      }
      if (pelvicSymmetry > 0 && pelvicSymmetry < 70) {
        notes.push(
          "Pelvic asymmetry may reflect reduced motor control or asymmetrical loading."
        );
      }
      notes.push(
        "Interpretation should focus on gait symmetry, coordination, and progressive rehabilitation."
      );
      break;

    case "orthopedic":
      if (speed < 1) {
        notes.push(
          "Reduced gait speed may be influenced by pain avoidance, joint limitation, or protective gait."
        );
      }
      if (balance < 60) {
        notes.push(
          "Functional instability may be contributing to gait deviation."
        );
      }
      if (stepLength > 0 && stepLength < 0.3) {
        notes.push(
          "Shortened step length may reflect pain-related compensation or restricted joint motion."
        );
      }
      notes.push(
        "Interpretation should consider joint mobility, pain-related compensation, and loading strategy."
      );
      break;

    default:
      if (speed < 1) {
        notes.push("Reduced gait speed is present.");
      }
      if (balance < 60) {
        notes.push("Balance instability is present.");
      }
      if (pelvicSymmetry > 0 && pelvicSymmetry < 70) {
        notes.push("Pelvic asymmetry is present.");
      }
      if (stepLength > 0 && stepLength < 0.3) {
        notes.push("Short step pattern is present.");
      }
      break;
  }

  if (confidence > 0 && confidence < 60) {
    notes.push(
      "AI confidence is lower than preferred, so clinical review and repeat assessment may be helpful."
    );
  }

  return notes.join(" ") || "No major abnormality signal detected.";
}

export function buildClinicalRecommendations(
  patient: PatientRecord | null | undefined,
  metrics: MetricSource | null | undefined
): string[] {
  if (!patient || !metrics) {
    return ["Continue routine follow-up and reassess when new gait data becomes available."];
  }

  const condition = getConditionType(patient);

  switch (condition) {
    case "amputee":
    case "prosthetic_followup":
      return [
        "Review prosthetic alignment.",
        "Reassess socket comfort and fit.",
        "Monitor stance and swing symmetry.",
        "Continue prosthetic gait re-education."
      ];

    case "stroke":
    case "neurological":
      return [
        "Continue balance training.",
        "Reinforce symmetrical stepping practice.",
        "Progress weight-shift exercises.",
        "Continue functional gait rehabilitation."
      ];

    case "orthopedic":
      return [
        "Monitor pain-related gait deviation.",
        "Continue joint mobility work.",
        "Progress strengthening interventions.",
        "Reassess functional loading and joint limitation."
      ];

    default:
      return [
        "Continue rehabilitation progression.",
        "Monitor gait stability over time.",
        "Repeat assessment during follow-up visits."
      ];
  }
}

export function buildClinicalAiOutput(
  patient: PatientRecord | null | undefined,
  metrics: MetricSource | null | undefined
): ClinicalAiOutput {
  return {
    severity: buildClinicalSeverity(metrics),
    interpretation: buildClinicalInterpretation(patient, metrics),
    recommendations: buildClinicalRecommendations(patient, metrics)
  };
}

export function calculateMetricDelta(
  beforeValue: unknown,
  afterValue: unknown
): number | null {
  const before = asNumber(beforeValue);
  const after = asNumber(afterValue);

  if (before === null || after === null) return null;
  return Number((after - before).toFixed(2));
}

export function calculateMetricImprovementPercent(
  beforeValue: unknown,
  afterValue: unknown
): number | null {
  const before = asNumber(beforeValue);
  const after = asNumber(afterValue);

  if (before === null || after === null || before === 0) return null;

  return Number((((after - before) / before) * 100).toFixed(1));
}

export function buildProgressInterpretation(
  patient: PatientRecord | null | undefined,
  earliest: MetricSource | null | undefined,
  latest: MetricSource | null | undefined
): string {
  if (!patient || !earliest || !latest) {
    return "No progress interpretation available yet.";
  }

  const speedDelta = calculateMetricDelta(earliest.gaitSpeed, latest.gaitSpeed) ?? 0;
  const balanceDelta = calculateMetricDelta(earliest.balance, latest.balance) ?? 0;
  const condition = getConditionType(patient);

  switch (condition) {
    case "amputee":
    case "prosthetic_followup":
      return speedDelta > 0
        ? "Progress suggests better prosthetic control and improved functional adaptation."
        : "Limited improvement suggests the need to review prosthetic fit, alignment, or confidence during gait.";

    case "stroke":
    case "neurological":
      return balanceDelta > 0
        ? "Improvement suggests better balance control and functional gait recovery."
        : "Progress remains limited, so continued balance and coordination training is recommended.";

    case "orthopedic":
      return speedDelta > 0
        ? "Improvement suggests better joint function and reduced movement limitation."
        : "Progress may be limited by pain, stiffness, or protective movement patterns.";

    default:
      return speedDelta > 0 || balanceDelta > 0
        ? "The patient shows measurable functional improvement across follow-up sessions."
        : "Progress appears stable and should continue to be monitored during follow-up.";
  }
}

export function buildProgressRecommendations(
  patient: PatientRecord | null | undefined
): string[] {
  if (!patient) {
    return ["Continue rehabilitation and monitor future progress."];
  }

  switch (getConditionType(patient)) {
    case "amputee":
    case "prosthetic_followup":
      return [
        "Continue prosthetic gait training.",
        "Monitor alignment and symmetry.",
        "Reassess socket comfort during follow-up."
      ];

    case "stroke":
    case "neurological":
      return [
        "Continue balance and coordination exercises.",
        "Monitor step symmetry.",
        "Progress functional gait training."
      ];

    case "orthopedic":
      return [
        "Continue strengthening and mobility exercises.",
        "Monitor pain-related gait deviation.",
        "Reassess joint function during follow-up."
      ];

    default:
      return [
        "Continue rehabilitation progression.",
        "Repeat gait assessment at follow-up.",
        "Monitor functional walking performance over time."
      ];
  }
}

export function formatRecommendationsAsSentence(items: string[]): string {
  return items.filter(Boolean).join(" ");
}