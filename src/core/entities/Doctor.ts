import type { DoctorProfile } from "@/core/types/user.types";

export class DoctorEntity {
  constructor(private readonly data: DoctorProfile) {}

  get value() {
    return this.data;
  }
}
