import type { UserProfile } from "@/core/types/user.types";

export function toUserProfile(id: string, data: Record<string, unknown>): UserProfile {
  return {
    id,
    email: String(data.email ?? ""),
    fullName: String(data.fullName ?? ""),
    role: data.role === "doctor" ? "doctor" : "patient",
    isActive: Boolean(data.isActive ?? true),
    createdAt: String(data.createdAt ?? ""),
    updatedAt: String(data.updatedAt ?? ""),
    dateOfBirth: data.dateOfBirth ? String(data.dateOfBirth) : undefined,
    profileImageUrl: data.profileImageUrl ? String(data.profileImageUrl) : undefined
  };
}
