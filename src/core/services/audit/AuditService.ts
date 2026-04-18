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
import type { AuditLog } from "@/core/types/audit.types";

function removeUndefinedFields<T extends Record<string, unknown>>(data: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined)
  ) as Partial<T>;
}

export class AuditService {
  async createLog(data: Omit<AuditLog, "id">): Promise<string> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const cleaned = removeUndefinedFields(data);

    const snapshot = await addDoc(
      collection(db, COLLECTIONS.AUDIT_LOGS),
      cleaned as DocumentData
    );

    return snapshot.id;
  }

  async getLogsByActor(actorId: string): Promise<AuditLog[]> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const q = query(
      collection(db, COLLECTIONS.AUDIT_LOGS),
      where("actorId", "==", actorId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((docItem) => ({
      id: docItem.id,
      ...(docItem.data() as Omit<AuditLog, "id">)
    }));
  }

  async getLogsByPatient(patientId: string): Promise<AuditLog[]> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const q = query(
      collection(db, COLLECTIONS.AUDIT_LOGS),
      where("patientId", "==", patientId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((docItem) => ({
      id: docItem.id,
      ...(docItem.data() as Omit<AuditLog, "id">)
    }));
  }
}

export const auditService = new AuditService();