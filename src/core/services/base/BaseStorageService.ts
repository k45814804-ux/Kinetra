import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "@/core/config/firebase";
import { AppError } from "@/core/errors/AppError";

export class BaseStorageService {
  async uploadFile(path: string, file: File) {
    if (!storage) throw new AppError("Firebase Storage is not configured");
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  }
}
