import { AppError } from "@/core/errors/AppError";

export class AuthError extends AppError {
  constructor(message = "Authentication error", code = "AUTH_ERROR") {
    super(message, code, 401);
    this.name = "AuthError";
  }
}
