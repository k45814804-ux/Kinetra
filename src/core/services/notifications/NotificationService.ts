import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
  type DocumentData,
  type Unsubscribe
} from "firebase/firestore";
import { COLLECTIONS } from "@/core/constants/collections";
import { db } from "@/core/config/firebase";
import { AppError } from "@/core/errors/AppError";
import type { AppNotification } from "@/core/types/notification.types";

function removeUndefinedFields<T extends Record<string, unknown>>(data: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined)
  ) as Partial<T>;
}

export class NotificationService {
  async createNotification(data: Omit<AppNotification, "id">) {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const cleanedData = removeUndefinedFields(data);

    const snapshot = await addDoc(
      collection(db, COLLECTIONS.NOTIFICATIONS),
      cleanedData as DocumentData
    );

    return snapshot.id;
  }

  async getNotificationsByUser(userId: string): Promise<AppNotification[]> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const q = query(
      collection(db, COLLECTIONS.NOTIFICATIONS),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((docItem) => ({
      id: docItem.id,
      ...(docItem.data() as Omit<AppNotification, "id">)
    }));
  }

  subscribeToNotifications(
    userId: string,
    callback: (items: AppNotification[]) => void,
    onError?: (error: Error) => void
  ): Unsubscribe {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const q = query(
      collection(db, COLLECTIONS.NOTIFICATIONS),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const items: AppNotification[] = snapshot.docs.map((docItem) => ({
          id: docItem.id,
          ...(docItem.data() as Omit<AppNotification, "id">)
        }));

        callback(items);
      },
      (error) => {
        if (onError) {
          onError(error);
        }
      }
    );
  }

  async getUnreadCount(userId: string): Promise<number> {
    const items = await this.getNotificationsByUser(userId);
    return items.filter((item) => !item.read).length;
  }

  async markAsRead(notificationId: string): Promise<void> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    await updateDoc(doc(db, COLLECTIONS.NOTIFICATIONS, notificationId), {
      read: true,
      updatedAt: new Date().toISOString()
    });
  }

  async markAllAsRead(userId: string): Promise<void> {
    const items = await this.getNotificationsByUser(userId);

    await Promise.all(
      items
        .filter((item) => !item.read)
        .map((item) =>
          updateDoc(doc(db!, COLLECTIONS.NOTIFICATIONS, item.id), {
            read: true,
            updatedAt: new Date().toISOString()
          })
        )
    );
  }
}

export const notificationService = new NotificationService();