import { AppError } from "@/core/errors/AppError";

export class ValidationError extends AppError {
  constructor(message = "Validation error", code = "VALIDATION_ERROR") {
    super(message, code, 400);
    this.name = "ValidationError";
  }
}
