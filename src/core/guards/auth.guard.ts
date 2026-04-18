import type { UserProfile } from "@/core/types/user.types";

export function isAuthenticated(user: UserProfile | null) {
  return Boolean(user?.id);
}
