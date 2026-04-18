import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
  orderBy,
  onSnapshot,
  type DocumentData,
  type Unsubscribe
} from "firebase/firestore";
import { db } from "@/core/config/firebase";
import { COLLECTIONS } from "@/core/constants/collections";
import { AppError } from "@/core/errors/AppError";
import { auditService } from "@/core/services/audit/AuditService";
import type { ChatMessage, ChatThread } from "@/core/types/chat.types";

function removeUndefinedFields<T extends Record<string, unknown>>(data: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined)
  ) as Partial<T>;
}

export class ChatService {
  async getOrCreateThread(params: {
    patientId: string;
    doctorId: string;
    participantIds: string[];
  }): Promise<string> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const firestore = db;

    const q = query(
      collection(firestore, COLLECTIONS.CHAT_THREADS),
      where("patientId", "==", params.patientId),
      where("doctorId", "==", params.doctorId)
    );

    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      return snapshot.docs[0].id;
    }

    const now = new Date().toISOString();

    const threadData: Omit<ChatThread, "id"> = {
      patientId: params.patientId,
      doctorId: params.doctorId,
      participantIds: params.participantIds,
      createdAt: now,
      updatedAt: now,
      lastMessage: "",
      lastMessageAt: now,
      doctorTyping: false,
      patientTyping: false
    };

    const created = await addDoc(
      collection(firestore, COLLECTIONS.CHAT_THREADS),
      threadData as DocumentData
    );

    return created.id;
  }

  async getThreadsByDoctor(doctorId: string): Promise<ChatThread[]> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const firestore = db;

    const q = query(
      collection(firestore, COLLECTIONS.CHAT_THREADS),
      where("doctorId", "==", doctorId),
      orderBy("lastMessageAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((docItem) => ({
      id: docItem.id,
      ...(docItem.data() as Omit<ChatThread, "id">)
    }));
  }

  async getThreadsByPatient(patientId: string): Promise<ChatThread[]> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const firestore = db;

    const q = query(
      collection(firestore, COLLECTIONS.CHAT_THREADS),
      where("patientId", "==", patientId),
      orderBy("lastMessageAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((docItem) => ({
      id: docItem.id,
      ...(docItem.data() as Omit<ChatThread, "id">)
    }));
  }

  async getMessagesByThread(threadId: string): Promise<ChatMessage[]> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const firestore = db;

    const q = query(
      collection(firestore, COLLECTIONS.CHAT_MESSAGES),
      where("threadId", "==", threadId),
      orderBy("createdAt", "asc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((docItem) => ({
      id: docItem.id,
      ...(docItem.data() as Omit<ChatMessage, "id">)
    }));
  }

  subscribeToMessages(
    threadId: string,
    callback: (messages: ChatMessage[]) => void,
    onError?: (error: Error) => void
  ): Unsubscribe {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const firestore = db;

    const q = query(
      collection(firestore, COLLECTIONS.CHAT_MESSAGES),
      where("threadId", "==", threadId),
      orderBy("createdAt", "asc")
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const messages = snapshot.docs.map((docItem) => ({
          id: docItem.id,
          ...(docItem.data() as Omit<ChatMessage, "id">)
        }));

        callback(messages);
      },
      (error) => {
        if (onError) {
          onError(error);
        }
      }
    );
  }

  subscribeToThread(
    threadId: string,
    callback: (thread: ChatThread | null) => void,
    onError?: (error: Error) => void
  ): Unsubscribe {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const firestore = db;

    const q = query(
      collection(firestore, COLLECTIONS.CHAT_THREADS),
      where("__name__", "==", threadId)
    );

    return onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          callback(null);
          return;
        }

        const docItem = snapshot.docs[0];

        callback({
          id: docItem.id,
          ...(docItem.data() as Omit<ChatThread, "id">)
        });
      },
      (error) => {
        if (onError) {
          onError(error);
        }
      }
    );
  }

  async updateTypingStatus(
    threadId: string,
    role: "doctor" | "patient",
    isTyping: boolean
  ): Promise<void> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const firestore = db;

    await updateDoc(doc(firestore, COLLECTIONS.CHAT_THREADS, threadId), {
      [role === "doctor" ? "doctorTyping" : "patientTyping"]: isTyping,
      updatedAt: new Date().toISOString()
    });
  }

  async markThreadMessagesAsSeen(
    threadId: string,
    viewerRole: "doctor" | "patient"
  ): Promise<void> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const firestore = db;

    const q = query(
      collection(firestore, COLLECTIONS.CHAT_MESSAGES),
      where("threadId", "==", threadId),
      orderBy("createdAt", "asc")
    );

    const snapshot = await getDocs(q);

    const pending = snapshot.docs.filter((docItem) => {
      const data = docItem.data() as Omit<ChatMessage, "id">;
      return data.senderRole !== viewerRole && data.status !== "seen";
    });

    if (pending.length === 0) {
      return;
    }

    const seenAt = new Date().toISOString();

    await Promise.all(
      pending.map((docItem) =>
        updateDoc(doc(firestore, COLLECTIONS.CHAT_MESSAGES, docItem.id), {
          status: "seen",
          seenAt,
          updatedAt: seenAt
        })
      )
    );
  }

  async sendMessage(data: Omit<ChatMessage, "id">): Promise<string> {
    if (!db) {
      throw new AppError("Firestore is not configured");
    }

    const firestore = db;

    const cleaned = removeUndefinedFields({
      ...data,
      status: "sent" as const
    });

    const created = await addDoc(
      collection(firestore, COLLECTIONS.CHAT_MESSAGES),
      cleaned as DocumentData
    );

    const threadRef = doc(firestore, COLLECTIONS.CHAT_THREADS, data.threadId);
    const threadSnapshot = await getDoc(threadRef);

    if (!threadSnapshot.exists()) {
      throw new AppError("Chat thread not found");
    }

    const thread = {
      id: threadSnapshot.id,
      ...(threadSnapshot.data() as Omit<ChatThread, "id">)
    };

    const previewText =
      data.text?.trim() ||
      (data.fileName ? `File sent: ${data.fileName}` : "Message sent");

    await updateDoc(threadRef, {
      lastMessage: previewText,
      lastMessageAt: data.createdAt,
      updatedAt: data.updatedAt,
      ...(data.senderRole === "doctor"
        ? { doctorTyping: false }
        : { patientTyping: false })
    });

    await auditService.createLog({
      actorId: data.senderId,
      actorRole: data.senderRole,
      patientId: thread.patientId,
      actionType: "chat_message_sent",
      title: data.senderRole === "doctor" ? "Doctor Message Sent" : "Patient Message Sent",
      description:
        data.text?.trim()
          ? `Message sent: ${data.text.trim().slice(0, 120)}`
          : data.fileName
          ? `File sent: ${data.fileName}`
          : "A chat message was sent.",
      metadata: {
        threadId: data.threadId,
        hasText: !!data.text,
        hasFile: !!data.fileUrl
      },
      createdAt: data.createdAt,
      updatedAt: data.updatedAt
    });

    return created.id;
  }
}

export const chatService = new ChatService();