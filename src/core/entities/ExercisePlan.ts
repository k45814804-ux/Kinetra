import type { ExercisePlan } from "@/core/types/exercise.types";

export class ExercisePlanEntity {
  constructor(private readonly data: ExercisePlan) {}

  get value() {
    return this.data;
  }
}
