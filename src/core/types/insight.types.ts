export type InsightSeverity = "mild" | "moderate" | "severe";
export type InsightTrend = "improving" | "declining" | "stable";

export type GaitInsightType =
  | "reduced_gait_speed"
  | "low_cadence"
  | "short_step_length"
  | "balance_deficit"
  | "step_length_asymmetry"
  | "general_progress"
  | "clinical_attention";

export interface GaitInsight {
  id: string;
  type: GaitInsightType;
  title: string;
  summary: string;
  severity: InsightSeverity;
  confidence: number;
  recommendation: string;
  metric?: string;
  value?: number;
  reference?: string;
}

export interface MetricComparison {
  label: string;
  metricKey: "gaitSpeed" | "cadence" | "stepLength" | "balance";
  baseline: number | null;
  latest: number | null;
  delta: number;
  deltaPercent: number;
  trend: InsightTrend;
}

export interface GaitInsightBundle {
  insights: GaitInsight[];
  recommendations: string[];
  summary: string;
  attentionLevel: InsightSeverity;
}