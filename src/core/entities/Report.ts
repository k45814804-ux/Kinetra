import type { ClinicalReport } from "@/core/types/report.types";

export class ReportEntity {
  constructor(private readonly data: ClinicalReport) {}

  get value() {
    return this.data;
  }
}
