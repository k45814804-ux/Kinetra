import type { GaitInsightBundle } from "@/core/types/insight.types";
import type {
  ClinicalPriority,
  ClinicalRecommendationBundle,
  ClinicalRecommendationItem
} from "@/core/types/recommendation.types";

export type ClinicalRecommendationInput = {
  gaitSpeed?: number | string | null;
  cadence?: number | string | null;
  stepLength?: number | string | null;
  balance?: number | string | null;
  notes?: string | null;
};

function safeNumber(value: unknown) {
  if (value === null || value === undefined || value === "") return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function overallPriority(
  session: ClinicalRecommendationInput,
  insightBundle: GaitInsightBundle
): ClinicalPriority {
  const balance = safeNumber(session.balance);
  const gaitSpeed = safeNumber(session.gaitSpeed);

  if (
    insightBundle.attentionLevel === "severe" ||
    (balance > 0 && balance <= 55) ||
    (gaitSpeed > 0 && gaitSpeed <= 0.75)
  ) {
    return "urgent";
  }

  if (
    insightBundle.attentionLevel === "moderate" ||
    (balance > 0 && balance <= 70) ||
    (gaitSpeed > 0 && gaitSpeed <= 0.95)
  ) {
    return "priority";
  }

  return "routine";
}

function nextReviewWindow(priority: ClinicalPriority) {
  if (priority === "urgent") return "Reassess within 1-2 sessions";
  if (priority === "priority") return "Reassess within 2-3 sessions";
  return "Routine follow-up next scheduled visit";
}

function buildHeadline(priority: ClinicalPriority) {
  if (priority === "urgent") return "Immediate Clinical Focus Recommended";
  if (priority === "priority") return "Structured Clinical Progression Recommended";
  return "Continue Routine Progression";
}

export class ClinicalRecommendationService {
  buildBundle(params: {
    session: ClinicalRecommendationInput;
    insightBundle: GaitInsightBundle;
  }): ClinicalRecommendationBundle {
    const { session, insightBundle } = params;

    const gaitSpeed = safeNumber(session.gaitSpeed);
    const cadence = safeNumber(session.cadence);
    const stepLength = safeNumber(session.stepLength);
    const balance = safeNumber(session.balance);

    const priority = overallPriority(session, insightBundle);

    const actions: ClinicalRecommendationItem[] = [];

    if (gaitSpeed > 0 && gaitSpeed <= 0.95) {
      actions.push({
        id: "gait-speed-progression",
        title: "Progress Walking Capacity",
        rationale: "Reduced gait speed suggests decreased efficiency and functional mobility reserve.",
        action: "Add structured walking blocks, progressive distance dosing, and repeated gait progression drills.",
        priority: gaitSpeed <= 0.75 ? "urgent" : "priority",
        category: "gait_training"
      });
    }

    if (balance > 0 && balance <= 70) {
      actions.push({
        id: "balance-program",
        title: "Escalate Balance Training",
        rationale: "Current balance performance indicates instability and reduced gait confidence.",
        action: "Use static-to-dynamic balance progression, weight shifting, and task-specific stability practice.",
        priority: balance <= 55 ? "urgent" : "priority",
        category: "balance"
      });
    }

    if (stepLength > 0 && stepLength <= 0.45) {
      actions.push({
        id: "step-length-program",
        title: "Improve Step Length Mechanics",
        rationale: "Short step length may reflect reduced propulsion, confidence, or asymmetrical loading strategy.",
        action: "Emphasize step-length cueing, terminal stance progression, and functional walking symmetry drills.",
        priority: stepLength <= 0.35 ? "priority" : "routine",
        category: "symmetry"
      });
    }

    if (cadence > 0 && cadence <= 95) {
      actions.push({
        id: "cadence-rhythm",
        title: "Improve Gait Rhythm",
        rationale: "Low cadence may reflect cautious gait, weak rhythm control, or reduced walking confidence.",
        action: "Use rhythmic cueing, treadmill pacing, or metronome-guided stepping for controlled cadence progression.",
        priority: cadence <= 80 ? "priority" : "routine",
        category: "gait_training"
      });
    }

    if (insightBundle.insights.length >= 3) {
      actions.push({
        id: "multi-domain-review",
        title: "Schedule Structured Clinical Review",
        rationale: "Multiple simultaneous gait alerts indicate the need for closer clinical follow-up.",
        action: "Review short-term response after 1-2 sessions and adjust treatment priorities based on change pattern.",
        priority: priority === "urgent" ? "urgent" : "priority",
        category: "follow_up"
      });
    }

    if (actions.length === 0) {
      actions.push({
        id: "routine-progression",
        title: "Maintain Progressive Program",
        rationale: "Current session does not show major clinical alerts requiring escalation.",
        action: "Continue current exercise and gait program with routine monitoring and objective reassessment.",
        priority: "routine",
        category: "exercise"
      });
    }

    const summary =
      priority === "urgent"
        ? "The current clinical picture suggests elevated rehabilitation priority. Treatment should focus on safety, gait stability, and near-term reassessment."
        : priority === "priority"
        ? "The patient shows measurable gait limitations that justify structured progression and closer monitoring."
        : "The current pattern supports continued routine rehabilitation progression with standard review timing.";

    return {
      headline: buildHeadline(priority),
      priority,
      summary,
      nextReviewWindow: nextReviewWindow(priority),
      actions
    };
  }
}

export const clinicalRecommendationService = new ClinicalRecommendationService();