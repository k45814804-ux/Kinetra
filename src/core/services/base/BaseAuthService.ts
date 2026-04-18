import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  type UserCredential
} from "firebase/auth";
import { auth } from "@/core/config/firebase";
import { AuthError } from "@/core/errors/AuthError";

export class BaseAuthService {
  async register(email: string, password: string): Promise<UserCredential> {
    if (!auth) throw new AuthError("Firebase Auth is not configured");
    return createUserWithEmailAndPassword(auth, email, password);
  }

  async login(email: string, password: string): Promise<UserCredential> {
    if (!auth) throw new AuthError("Firebase Auth is not configured");
    return signInWithEmailAndPassword(auth, email, password);
  }

  async logout() {
    if (!auth) throw new AuthError("Firebase Auth is not configured");
    await signOut(auth);
  }
}
