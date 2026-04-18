import type {
  GaitInsight,
  GaitInsightBundle,
  InsightSeverity
} from "@/core/types/insight.types";

export type GaitInsightInput = {
  gaitSpeed?: number | string | null;
  cadence?: number | string | null;
  stepLength?: number | string | null;
  balance?: number | string | null;
  notes?: string | null;
};

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function severityFromRatio(
  value: number,
  mildThreshold: number,
  moderateThreshold: number,
  inverse = false
): InsightSeverity | null {
  if (!inverse) {
    if (value >= moderateThreshold) return "severe";
    if (value >= mildThreshold) return "moderate";
    if (value > 0) return "mild";
    return null;
  }

  if (value <= moderateThreshold) return "severe";
  if (value <= mildThreshold) return "moderate";
  return null;
}

function confidenceFor(severity: InsightSeverity) {
  if (severity === "severe") return 0.93;
  if (severity === "moderate") return 0.86;
  return 0.78;
}

function uniqueRecommendations(insights: GaitInsight[]) {
  return Array.from(new Set(insights.map((item) => item.recommendation)));
}

function overallAttention(insights: GaitInsight[]): InsightSeverity {
  if (insights.some((item) => item.severity === "severe")) return "severe";
  if (insights.some((item) => item.severity === "moderate")) return "moderate";
  return insights.length > 0 ? "mild" : "mild";
}

export class GaitInsightsService {
  generateInsights(input: GaitInsightInput): GaitInsightBundle {
    const insights: GaitInsight[] = [];

    const gaitSpeed = toNumber(input.gaitSpeed);
    const cadence = toNumber(input.cadence);
    const stepLength = toNumber(input.stepLength);
    const balance = toNumber(input.balance);

    if (gaitSpeed !== null) {
      const severity = severityFromRatio(gaitSpeed, 0.95, 0.75, true);

      if (severity) {
        insights.push({
          id: "reduced-gait-speed",
          type: "reduced_gait_speed",
          title: "Reduced Gait Speed",
          summary:
            severity === "severe"
              ? "Walking speed is markedly reduced and may affect safe community ambulation."
              : severity === "moderate"
              ? "Walking speed is below expected functional range."
              : "Walking speed shows mild reduction.",
          severity,
          confidence: confidenceFor(severity),
          recommendation:
            "Prioritize gait training with step progression, endurance dosing, and progressive walking drills.",
          metric: "Gait Speed",
          value: gaitSpeed,
          reference: "Expected functional gait speed is commonly around 1.0 m/s or above."
        });
      }
    }

    if (cadence !== null) {
      const severity = severityFromRatio(cadence, 95, 80, true);

      if (severity) {
        insights.push({
          id: "low-cadence",
          type: "low_cadence",
          title: "Low Cadence",
          summary:
            severity === "severe"
              ? "Cadence is substantially reduced, suggesting inefficient step rhythm."
              : severity === "moderate"
              ? "Cadence is below desired walking rhythm."
              : "Cadence shows mild reduction.",
          severity,
          confidence: confidenceFor(severity),
          recommendation:
            "Use rhythm-based gait drills, cueing, treadmill pacing, or metronome-supported progression.",
          metric: "Cadence",
          value: cadence,
          reference: "Lower cadence may reflect caution, weakness, or gait inefficiency."
        });
      }
    }

    if (stepLength !== null) {
      const severity = severityFromRatio(stepLength, 0.45, 0.35, true);

      if (severity) {
        insights.push({
          id: "short-step-length",
          type: "short_step_length",
          title: "Short Step Length",
          summary:
            severity === "severe"
              ? "Step length is notably short and may indicate reduced propulsion or confidence."
              : severity === "moderate"
              ? "Step length is below the desired functional pattern."
              : "Step length shows mild limitation.",
          severity,
          confidence: confidenceFor(severity),
          recommendation:
            "Focus on step-length progression, terminal stance push-off, and confidence-building walking tasks.",
          metric: "Step Length",
          value: stepLength,
          reference: "Short step length may reflect weakness, pain, asymmetry, or balance strategy."
        });
      }
    }

    if (balance !== null) {
      const severity = severityFromRatio(balance, 70, 55, true);

      if (severity) {
        insights.push({
          id: "balance-deficit",
          type: "balance_deficit",
          title: "Balance Deficit",
          summary:
            severity === "severe"
              ? "Balance score suggests substantial instability and elevated fall concern."
              : severity === "moderate"
              ? "Balance performance is below target and may affect gait confidence."
              : "Balance is mildly reduced.",
          severity,
          confidence: confidenceFor(severity),
          recommendation:
            "Add static and dynamic balance blocks, weight-shifting drills, and task-specific stability training.",
          metric: "Balance",
          value: balance,
          reference: "Lower balance scores often justify targeted stability intervention."
        });
      }
    }

    if (stepLength !== null && cadence !== null && gaitSpeed !== null) {
      const asymmetryIndex = Math.abs(cadence / 100 - stepLength / 0.5);
      const severity =
        asymmetryIndex >= 0.35
          ? "severe"
          : asymmetryIndex >= 0.2
          ? "moderate"
          : asymmetryIndex >= 0.1
          ? "mild"
          : null;

      if (severity) {
        insights.push({
          id: "step-rhythm-asymmetry",
          type: "step_length_asymmetry",
          title: "Step Rhythm / Length Inconsistency",
          summary:
            severity === "severe"
              ? "Combined cadence and step-length pattern suggests major gait inconsistency."
              : severity === "moderate"
              ? "Cadence and step length appear mismatched."
              : "Minor inconsistency detected between cadence and step pattern.",
          severity,
          confidence: confidenceFor(severity),
          recommendation:
            "Review gait symmetry, timing, and step progression with structured repetition and visual feedback.",
          metric: "Pattern Consistency",
          value: Number(asymmetryIndex.toFixed(2)),
          reference: "This is a rule-based indicator to flag potential inefficiency."
        });
      }
    }

    const recommendations = uniqueRecommendations(insights);

    const summary =
      insights.length === 0
        ? "Current session values do not trigger major clinical alerts. Continue routine monitoring and progression."
        : `${insights.length} gait insight(s) detected. Prioritize intervention based on severity and reassess in follow-up sessions.`;

    return {
      insights,
      recommendations,
      summary,
      attentionLevel: overallAttention(insights)
    };
  }
}

export const gaitInsightsService = new GaitInsightsService();