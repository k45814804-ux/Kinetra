import {
  addDoc,
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Firestore
} from "firebase/firestore";
import { db } from "@/core/config/firebase";
import type {
  ExerciseCompletion,
  ExerciseItem,
  ExercisePlan
} from "@/core/types/exercise.types";

type CreateExercisePlanInput = {
  patientId: string;
  doctorId: string;
  title: string;
  notes?: string;
  exercises: ExerciseItem[];
  createdAt?: string;
  updatedAt?: string;
};

type SaveExerciseCompletionInput = {
  patientId: string;
  planId: string;
  exerciseName: string;
  completed: boolean;
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;
};

function getDbOrThrow(): Firestore {
  if (!db) {
    throw new Error("Firestore is not initialized.");
  }

  return db;
}

function toStringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function toBooleanValue(value: unknown): boolean {
  return Boolean(value);
}

function toExercises(value: unknown): ExerciseItem[] {
  return Array.isArray(value) ? (value as ExerciseItem[]) : [];
}

function mapExercisePlan(docSnap: {
  id: string;
  data: () => Record<string, unknown>;
}): ExercisePlan {
  const data = docSnap.data();

  return {
    id: docSnap.id,
    patientId: toStringValue(data.patientId),
    doctorId: toStringValue(data.doctorId),
    title: toStringValue(data.title, "Exercise Plan"),
    notes: toStringValue(data.notes),
    exercises: toExercises(data.exercises),
    createdAt: toStringValue(data.createdAt),
    updatedAt: toStringValue(data.updatedAt)
  };
}

function mapExerciseCompletion(docSnap: {
  id: string;
  data: () => Record<string, unknown>;
}): ExerciseCompletion {
  const data = docSnap.data();

  return {
    id: docSnap.id,
    patientId: toStringValue(data.patientId),
    planId: toStringValue(data.planId),
    exerciseName: toStringValue(data.exerciseName),
    completed: toBooleanValue(data.completed),
    completedAt: data.completedAt ? toStringValue(data.completedAt) : undefined,
    createdAt: toStringValue(data.createdAt),
    updatedAt: toStringValue(data.updatedAt)
  };
}

export class ExerciseService {
  async createPlan(input: CreateExercisePlanInput): Promise<string> {
    const firestore = getDbOrThrow();

    const payload = {
      patientId: input.patientId,
      doctorId: input.doctorId,
      title: input.title,
      notes: input.notes ?? "",
      exercises: input.exercises,
      createdAt: input.createdAt ?? new Date().toISOString(),
      updatedAt: input.updatedAt ?? new Date().toISOString(),
      timestamp: serverTimestamp()
    };

    const ref = await addDoc(collection(firestore, "exercisePlans"), payload);
    return ref.id;
  }

  async getPlansByPatient(patientId: string): Promise<ExercisePlan[]> {
    const firestore = getDbOrThrow();

    const q = query(
      collection(firestore, "exercisePlans"),
      where("patientId", "==", patientId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => mapExercisePlan(docSnap));
  }

  async getPlansByDoctor(doctorId: string): Promise<ExercisePlan[]> {
    const firestore = getDbOrThrow();

    const q = query(
      collection(firestore, "exercisePlans"),
      where("doctorId", "==", doctorId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => mapExercisePlan(docSnap));
  }

  async saveCompletion(input: SaveExerciseCompletionInput): Promise<void> {
    const firestore = getDbOrThrow();

    const completionId = `${input.patientId}__${input.planId}__${input.exerciseName
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_")}`;

    const completionRef = doc(firestore, "exerciseCompletions", completionId);

    await setDoc(
      completionRef,
      {
        patientId: input.patientId,
        planId: input.planId,
        exerciseName: input.exerciseName,
        completed: input.completed,
        completedAt: input.completed ? input.completedAt ?? new Date().toISOString() : null,
        createdAt: input.createdAt ?? new Date().toISOString(),
        updatedAt: input.updatedAt ?? new Date().toISOString(),
        timestamp: serverTimestamp()
      },
      { merge: true }
    );
  }

  async getCompletionsByPatient(patientId: string): Promise<ExerciseCompletion[]> {
    const firestore = getDbOrThrow();

    const q = query(
      collection(firestore, "exerciseCompletions"),
      where("patientId", "==", patientId),
      orderBy("updatedAt", "desc")
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => mapExerciseCompletion(docSnap));
  }
}

export const exerciseService = new ExerciseService();