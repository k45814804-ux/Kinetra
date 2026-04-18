import type { AnalysisSession } from "@/core/types/analysis.types";
import type { PatientRecord } from "@/core/types/patient.types";
import type { ExerciseCompletion, ExercisePlan } from "@/core/types/exercise.types";

export type PatientRiskLevel = "low" | "moderate" | "high" | "critical";

export type PatientRiskCase = {
  patientId: string;
  patientName: string;
  diagnosis?: string;
  latestSessionDate?: string;
  gaitSpeed: number | null;
  cadence: number | null;
  stepLength: number | null;
  balance: number | null;
  adherenceRate: number;
  riskScore: number;
  riskLevel: PatientRiskLevel;
  alerts: string[];
  recommendations: string[];
};

export type ClinicIntelligenceSummary = {
  totalPatients: number;
  activePatients: number;
  highPriorityCount: number;
  criticalCount: number;
  averageAdherence: number;
  averageGaitSpeed: number;
  mostCommonAlert: string;
  recommendationSummary: string[];
  rankedCases: PatientRiskCase[];
};

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function average(values: number[]) {
  if (values.length === 0) return 0;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 100) / 100;
}

function riskLevelFromScore(score: number): PatientRiskLevel {
  if (score >= 80) return "critical";
  if (score >= 55) return "high";
  if (score >= 30) return "moderate";
  return "low";
}

function buildRiskCase(params: {
  patient: PatientRecord;
  latestSession: AnalysisSession | null;
  plans: ExercisePlan[];
  completions: ExerciseCompletion[];
}): PatientRiskCase {
  const { patient, latestSession, plans, completions } = params;

  const gaitSpeed = toNumber(latestSession?.gaitSpeed);
  const cadence = toNumber(latestSession?.cadence);
  const stepLength = toNumber(latestSession?.stepLength);
  const balance = toNumber(latestSession?.balance);

  const totalExercises = plans.reduce((sum, plan) => sum + plan.exercises.length, 0);
  const completedExercises = completions.filter((item) => item.completed).length;
  const adherenceRate =
    totalExercises === 0 ? 0 : Math.round((completedExercises / totalExercises) * 100);

  const alerts: string[] = [];
  const recommendations: string[] = [];
  let riskScore = 0;

  if (balance !== null) {
    if (balance <= 45) {
      alerts.push("Critical balance deficit");
      recommendations.push("Urgent balance-focused intervention and fall-risk review.");
      riskScore += 35;
    } else if (balance <= 55) {
      alerts.push("Low balance performance");
      recommendations.push("Increase dynamic balance training and safety monitoring.");
      riskScore += 25;
    } else if (balance <= 70) {
      alerts.push("Mild balance reduction");
      recommendations.push("Continue balance progression and reassess next sessions.");
      riskScore += 10;
    }
  }

  if (gaitSpeed !== null) {
    if (gaitSpeed <= 0.7) {
      alerts.push("Markedly reduced gait speed");
      recommendations.push("Add structured gait speed progression and endurance drills.");
      riskScore += 22;
    } else if (gaitSpeed <= 0.95) {
      alerts.push("Reduced gait speed");
      recommendations.push("Review walking efficiency and progressive gait training.");
      riskScore += 12;
    }
  }

  if (cadence !== null) {
    if (cadence <= 80) {
      alerts.push("Low cadence");
      recommendations.push("Use rhythm cueing or metronome-supported gait practice.");
      riskScore += 14;
    } else if (cadence <= 95) {
      alerts.push("Below-target cadence");
      recommendations.push("Monitor cadence progression across follow-up sessions.");
      riskScore += 8;
    }
  }

  if (stepLength !== null) {
    if (stepLength <= 0.35) {
      alerts.push("Very short step length");
      recommendations.push("Focus on propulsion, symmetry, and confidence-building drills.");
      riskScore += 16;
    } else if (stepLength <= 0.45) {
      alerts.push("Short step length");
      recommendations.push("Increase step progression and terminal stance training.");
      riskScore += 9;
    }
  }

  if (adherenceRate <= 25 && totalExercises > 0) {
    alerts.push("Very low exercise adherence");
    recommendations.push("Review barriers, simplify exercise delivery, and reinforce follow-up.");
    riskScore += 20;
  } else if (adherenceRate <= 50 && totalExercises > 0) {
    alerts.push("Low exercise adherence");
    recommendations.push("Improve patient follow-up and exercise engagement strategy.");
    riskScore += 12;
  } else if (adherenceRate <= 75 && totalExercises > 0) {
    alerts.push("Moderate exercise adherence");
    recommendations.push("Maintain adherence reminders and monitor consistency.");
    riskScore += 5;
  }

  if (!latestSession) {
    alerts.push("No recent analysis session");
    recommendations.push("Schedule a new gait assessment session for updated clinical review.");
    riskScore += 18;
  }

  const uniqueRecommendations = Array.from(new Set(recommendations)).slice(0, 4);
  const riskLevel = riskLevelFromScore(riskScore);

  return {
    patientId: patient.id,
    patientName: patient.fullName,
    diagnosis: patient.diagnosis,
    latestSessionDate: latestSession?.createdAt,
    gaitSpeed,
    cadence,
    stepLength,
    balance,
    adherenceRate,
    riskScore,
    riskLevel,
    alerts,
    recommendations: uniqueRecommendations
  };
}

export function buildClinicIntelligence(params: {
  patients: PatientRecord[];
  sessions: AnalysisSession[];
  plans: ExercisePlan[];
  completions: ExerciseCompletion[];
}): ClinicIntelligenceSummary {
  const { patients, sessions, plans, completions } = params;

  const rankedCases = patients
    .map((patient) => {
      const patientSessions = sessions.filter((session) => session.patientId === patient.id);
      const latestSession =
        [...patientSessions].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )[0] ?? null;

      const patientPlans = plans.filter((plan) => plan.patientId === patient.id);
      const patientCompletions = completions.filter((completion) => completion.patientId === patient.id);

      return buildRiskCase({
        patient,
        latestSession,
        plans: patientPlans,
        completions: patientCompletions
      });
    })
    .sort((a, b) => b.riskScore - a.riskScore);

  const highPriorityCases = rankedCases.filter(
    (item) => item.riskLevel === "high" || item.riskLevel === "critical"
  );

  const criticalCount = rankedCases.filter((item) => item.riskLevel === "critical").length;

  const averageAdherence = average(
    rankedCases
      .map((item) => item.adherenceRate)
      .filter((value) => Number.isFinite(value))
  );

  const averageGaitSpeed = average(
    rankedCases
      .map((item) => item.gaitSpeed)
      .filter((value): value is number => value !== null)
  );

  const alertMap = new Map<string, number>();

  rankedCases.forEach((item) => {
    item.alerts.forEach((alert) => {
      alertMap.set(alert, (alertMap.get(alert) ?? 0) + 1);
    });
  });

  const mostCommonAlert =
    [...alertMap.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "No dominant alert";

  const recommendationMap = new Map<string, number>();

  rankedCases.forEach((item) => {
    item.recommendations.forEach((recommendation) => {
      recommendationMap.set(recommendation, (recommendationMap.get(recommendation) ?? 0) + 1);
    });
  });

  const recommendationSummary = [...recommendationMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([text]) => text);

  return {
    totalPatients: patients.length,
    activePatients: rankedCases.filter((item) => !!item.latestSessionDate).length,
    highPriorityCount: highPriorityCases.length,
    criticalCount,
    averageAdherence,
    averageGaitSpeed,
    mostCommonAlert,
    recommendationSummary,
    rankedCases
  };
}