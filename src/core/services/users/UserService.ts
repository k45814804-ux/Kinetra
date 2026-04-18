import {
  collection,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
  type DocumentData
} from "firebase/firestore";
import { COLLECTIONS } from "@/core/constants/collections";
import { db } from "@/core/config/firebase";
import { AppError } from "@/core/errors/AppError";
import { BaseFirestoreService } from "@/core/services/base/BaseFirestoreService";
import type { UserProfile } from "@/core/types/user.types";

export class UserService extends BaseFirestoreService<UserProfile> {
  constructor() {
    super(COLLECTIONS.USERS);
  }

  async getPatientUserByEmail(email: string): Promise<UserProfile | null> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const q = query(
      collection(db, COLLECTIONS.USERS),
      where("email", "==", email.trim().toLowerCase()),
      where("role", "==", "patient")
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return null;
    }

    const docItem = snapshot.docs[0];

    return {
      id: docItem.id,
      ...(docItem.data() as Omit<UserProfile, "id">)
    };
  }

  async updateUser(id: string, data: Partial<UserProfile>) {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    await updateDoc(doc(db, COLLECTIONS.USERS, id), data as DocumentData);
  }
}

export const userService = new UserService();