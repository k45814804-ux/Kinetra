import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  type DocumentData
} from "firebase/firestore";
import { db } from "@/core/config/firebase";
import { AppError } from "@/core/errors/AppError";

export class BaseFirestoreService<T extends { id?: string }> {
  constructor(protected readonly collectionName: string) {}

  protected get collectionRef() {
    if (!db) throw new AppError("Firestore is not configured");
    return collection(db, this.collectionName);
  }

  async create(data: Omit<T, "id">) {
    const snapshot = await addDoc(this.collectionRef, data as DocumentData);
    return snapshot.id;
  }

  async createWithId(id: string, data: T) {
    if (!db) throw new AppError("Firestore is not configured");
    await setDoc(doc(db, this.collectionName, id), data as DocumentData);
  }

  async getById(id: string): Promise<T | null> {
    if (!db) throw new AppError("Firestore is not configured");
    const snapshot = await getDoc(doc(db, this.collectionName, id));
    if (!snapshot.exists()) return null;
    return { id: snapshot.id, ...(snapshot.data() as T) };
  }

  async getAll(): Promise<T[]> {
    const snapshot = await getDocs(this.collectionRef);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as T)
    }));
  }

  async update(id: string, data: Partial<T>) {
    if (!db) throw new AppError("Firestore is not configured");
    await updateDoc(doc(db, this.collectionName, id), data as DocumentData);
  }

  async delete(id: string) {
    if (!db) throw new AppError("Firestore is not configured");
    await deleteDoc(doc(db, this.collectionName, id));
  }
}
