import type { AnalysisSession } from "@/core/types/analysis.types";

export class AnalysisSessionEntity {
  constructor(private readonly data: AnalysisSession) {}

  get value() {
    return this.data;
  }
}
