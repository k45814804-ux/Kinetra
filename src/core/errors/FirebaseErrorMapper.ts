import { AuthError } from "@/core/errors/AuthError";
import { ValidationError } from "@/core/errors/ValidationError";
import { AppError } from "@/core/errors/AppError";

export function mapFirebaseError(error: unknown): AppError {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: string }).code)
      : "";

  switch (code) {
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return new AuthError("Invalid email or password.", code);

    case "auth/email-already-in-use":
      return new ValidationError("This email is already in use.", code);

    case "auth/weak-password":
      return new ValidationError("Password is too weak.", code);

    case "auth/invalid-email":
      return new ValidationError("Invalid email address.", code);

    case "auth/network-request-failed":
      return new AppError("Network error. Please check your connection.", code);

    case "AUTH_ERROR":
      return new AuthError("Firebase Auth is not configured.", code);

    default:
      if (error instanceof Error && error.message) {
        return new AppError(error.message, code || "UNKNOWN_ERROR");
      }

      return new AppError("Something went wrong. Please try again later.", code || "FIREBASE_ERROR");
  }
}