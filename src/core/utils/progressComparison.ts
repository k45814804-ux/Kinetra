import type { AnalysisSession } from "@/core/types/analysis.types";
import type { MetricComparison, InsightTrend } from "@/core/types/insight.types";

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function buildTrend(delta: number): InsightTrend {
  if (delta > 0) return "improving";
  if (delta < 0) return "declining";
  return "stable";
}

function compareMetric(
  label: string,
  metricKey: "gaitSpeed" | "cadence" | "stepLength" | "balance",
  baselineValue: unknown,
  latestValue: unknown
): MetricComparison {
  const baseline = toNumber(baselineValue);
  const latest = toNumber(latestValue);

  if (baseline === null || latest === null) {
    return {
      label,
      metricKey,
      baseline,
      latest,
      delta: 0,
      deltaPercent: 0,
      trend: "stable"
    };
  }

  const delta = Number((latest - baseline).toFixed(2));
  const deltaPercent =
    baseline === 0 ? 0 : Number((((latest - baseline) / baseline) * 100).toFixed(1));

  return {
    label,
    metricKey,
    baseline,
    latest,
    delta,
    deltaPercent,
    trend: buildTrend(delta)
  };
}

export function buildSessionComparison(sessions: AnalysisSession[]) {
  if (sessions.length === 0) {
    return {
      baseline: null,
      latest: null,
      metrics: [] as MetricComparison[]
    };
  }

  const sorted = [...sessions].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const baseline = sorted[0];
  const latest = sorted[sorted.length - 1];

  return {
    baseline,
    latest,
    metrics: [
      compareMetric("Gait Speed", "gaitSpeed", baseline.gaitSpeed, latest.gaitSpeed),
      compareMetric("Cadence", "cadence", baseline.cadence, latest.cadence),
      compareMetric("Step Length", "stepLength", baseline.stepLength, latest.stepLength),
      compareMetric("Balance", "balance", baseline.balance, latest.balance)
    ]
  };
}