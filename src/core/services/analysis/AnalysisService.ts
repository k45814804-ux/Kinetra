import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  where,
  type DocumentData
} from "firebase/firestore";
import { db } from "@/core/config/firebase";
import { COLLECTIONS } from "@/core/constants/collections";
import { AppError } from "@/core/errors/AppError";
import type { AnalysisSession } from "@/core/types/analysis.types";

function removeUndefinedFields<T extends Record<string, unknown>>(data: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined)
  ) as Partial<T>;
}

export class AnalysisService {
  async createSession(data: Omit<AnalysisSession, "id">): Promise<string> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const cleaned = removeUndefinedFields(data);

    const created = await addDoc(
      collection(db, COLLECTIONS.ANALYSIS_SESSIONS),
      cleaned as DocumentData
    );

    return created.id;
  }

  async getSessionsByPatient(patientId: string): Promise<AnalysisSession[]> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const q = query(
      collection(db, COLLECTIONS.ANALYSIS_SESSIONS),
      where("patientId", "==", patientId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((docItem) => ({
      id: docItem.id,
      ...(docItem.data() as Omit<AnalysisSession, "id">)
    }));
  }

  async getSessionsByDoctor(doctorId: string): Promise<AnalysisSession[]> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const q = query(
      collection(db, COLLECTIONS.ANALYSIS_SESSIONS),
      where("doctorId", "==", doctorId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((docItem) => ({
      id: docItem.id,
      ...(docItem.data() as Omit<AnalysisSession, "id">)
    }));
  }
}

export const analysisService = new AnalysisService();