import {
  addDoc,
  collection,
  getDocs,
  getDoc,
  doc,
  orderBy,
  query,
  where,
  type DocumentData
} from "firebase/firestore";
import { COLLECTIONS } from "@/core/constants/collections";
import { db } from "@/core/config/firebase";
import { AppError } from "@/core/errors/AppError";
import type { ClinicalReport } from "@/core/types/report.types";

function removeUndefinedFields<T extends Record<string, unknown>>(data: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined)
  ) as Partial<T>;
}

export class ReportService {
  async createReport(data: Omit<ClinicalReport, "id">) {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const cleanedData = removeUndefinedFields(data);

    const snapshot = await addDoc(
      collection(db, COLLECTIONS.REPORTS),
      cleanedData as DocumentData
    );

    return snapshot.id;
  }

  async getReportsByPatient(patientId: string): Promise<ClinicalReport[]> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const q = query(
      collection(db, COLLECTIONS.REPORTS),
      where("patientId", "==", patientId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((docItem) => ({
      id: docItem.id,
      ...(docItem.data() as Omit<ClinicalReport, "id">)
    }));
  }

  async getReportsByDoctor(doctorId: string): Promise<ClinicalReport[]> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const q = query(
      collection(db, COLLECTIONS.REPORTS),
      where("doctorId", "==", doctorId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((docItem) => ({
      id: docItem.id,
      ...(docItem.data() as Omit<ClinicalReport, "id">)
    }));
  }

  async getReportById(reportId: string): Promise<ClinicalReport | null> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const snapshot = await getDoc(doc(db, COLLECTIONS.REPORTS, reportId));

    if (!snapshot.exists()) {
      return null;
    }

    return {
      id: snapshot.id,
      ...(snapshot.data() as Omit<ClinicalReport, "id">)
    };
  }
}

export const reportService = new ReportService();