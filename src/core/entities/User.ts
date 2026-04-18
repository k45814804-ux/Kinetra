import type { UserProfile } from "@/core/types/user.types";

export class UserEntity {
  constructor(private readonly data: UserProfile) {}

  get value() {
    return this.data;
  }

  get displayName() {
    return this.data.fullName;
  }

  get isDoctor() {
    return this.data.role === "doctor";
  }

  get isPatient() {
    return this.data.role === "patient";
  }
}
