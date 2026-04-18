export type ClinicalPriority = "routine" | "priority" | "urgent";

export interface ClinicalRecommendationItem {
  id: string;
  title: string;
  rationale: string;
  action: string;
  priority: ClinicalPriority;
  category: "gait_training" | "balance" | "symmetry" | "follow_up" | "exercise";
}

export interface ClinicalRecommendationBundle {
  headline: string;
  priority: ClinicalPriority;
  summary: string;
  nextReviewWindow: string;
  actions: ClinicalRecommendationItem[];
}