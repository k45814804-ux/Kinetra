import type { BaseEntity } from "@/core/types/common.types";

export interface ExerciseItem {
  name: string;
  instructions: string;
  repetitions?: string;
  sets?: string;
  duration?: string;
  demoVideoUrl?: string;
}

export interface ExercisePlan extends BaseEntity {
  patientId: string;
  doctorId: string;
  title: string;
  notes?: string;
  exercises: ExerciseItem[];
}

export interface ExerciseCompletion extends BaseEntity {
  patientId: string;
  planId: string;
  exerciseName: string;
  completed: boolean;
  completedAt?: string;
}