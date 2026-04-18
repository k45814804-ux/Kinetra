import {
  addDoc,
  collection,
  getDoc,
  getDocs,
  doc,
  orderBy,
  query,
  updateDoc,
  where,
  type DocumentData
} from "firebase/firestore";
import { COLLECTIONS } from "@/core/constants/collections";
import { db } from "@/core/config/firebase";
import { AppError } from "@/core/errors/AppError";
import { BaseFirestoreService } from "@/core/services/base/BaseFirestoreService";
import type { PatientRecord } from "@/core/types/patient.types";

export class PatientService extends BaseFirestoreService<PatientRecord> {
  constructor() {
    super(COLLECTIONS.PATIENTS);
  }

  async createPatient(data: Omit<PatientRecord, "id">) {
    if (!db) throw new AppError("Firestore is not configured");

    const snapshot = await addDoc(
      collection(db, COLLECTIONS.PATIENTS),
      data as DocumentData
    );

    return snapshot.id;
  }

  async getPatientsByDoctorId(doctorId: string): Promise<PatientRecord[]> {
    if (!db) throw new AppError("Firestore is not configured");

    const q = query(
      collection(db, COLLECTIONS.PATIENTS),
      where("doctorId", "==", doctorId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((docItem) => {
      const data = docItem.data() as Omit<PatientRecord, "id">;

      return {
        id: docItem.id,
        ...data
      };
    });
  }

  async getPatientById(patientId: string): Promise<PatientRecord | null> {
    if (!db) throw new AppError("Firestore is not configured");

    const snapshot = await getDoc(doc(db, COLLECTIONS.PATIENTS, patientId));

    if (!snapshot.exists()) {
      return null;
    }

    const data = snapshot.data() as Omit<PatientRecord, "id">;

    return {
      id: snapshot.id,
      ...data
    };
  }

  async getPatientByUserId(userId: string): Promise<PatientRecord | null> {
    if (!db) throw new AppError("Firestore is not configured");

    const q = query(
      collection(db, COLLECTIONS.PATIENTS),
      where("userId", "==", userId)
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return null;
    }

    const docItem = snapshot.docs[0];
    const data = docItem.data() as Omit<PatientRecord, "id">;

    return {
      id: docItem.id,
      ...data
    };
  }

  async linkPatientToUser(patientId: string, userId: string) {
    if (!db) throw new AppError("Firestore is not configured");

    await updateDoc(doc(db, COLLECTIONS.PATIENTS, patientId), {
      userId
    });
  }
}

export const patientService = new PatientService();