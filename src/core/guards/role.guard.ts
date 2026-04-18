import type { UserRole } from "@/core/constants/roles";
import type { UserProfile } from "@/core/types/user.types";

export function hasRole(user: UserProfile | null, role: UserRole) {
  return Boolean(user && user.role === role);
}
