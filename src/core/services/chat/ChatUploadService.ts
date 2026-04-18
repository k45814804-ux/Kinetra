import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "@/core/config/firebase";
import { AppError } from "@/core/errors/AppError";

export type UploadedChatFile = {
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSize: number;
};

export class ChatUploadService {
  async uploadChatFile(params: {
    threadId: string;
    senderId: string;
    file: File;
  }): Promise<UploadedChatFile> {
    if (!storage) {
      throw new AppError("Firebase Storage is not configured");
    }

    const { threadId, senderId, file } = params;

    const safeName = file.name.replace(/\s+/g, "-");
    const timestamp = Date.now();
    const path = `chat-attachments/${threadId}/${senderId}/${timestamp}-${safeName}`;
    const storageRef = ref(storage, path);

    await uploadBytes(storageRef, file);
    const fileUrl = await getDownloadURL(storageRef);

    return {
      fileUrl,
      fileName: file.name,
      fileType: file.type || "application/octet-stream",
      fileSize: file.size
    };
  }
}

export const chatUploadService = new ChatUploadService();