import { isValidEmail } from "@/core/utils/validation";

export function validateLoginInput(email: string, password: string) {
  if (!isValidEmail(email)) return "Please enter a valid email";
  if (password.trim().length < 6) return "Password must be at least 6 characters";
  return null;
}
