import type { BaseEntity } from "@/core/types/common.types";

export interface ChatThread extends BaseEntity {
  patientId: string;
  doctorId: string;
  participantIds: string[];
  lastMessage?: string;
  lastMessageAt?: string;
  doctorTyping?: boolean;
  patientTyping?: boolean;
}

export interface ChatMessage extends BaseEntity {
  threadId: string;
  senderId: string;
  senderRole: "doctor" | "patient";
  text?: string;
  status?: "sent" | "seen";
  seenAt?: string;
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
}