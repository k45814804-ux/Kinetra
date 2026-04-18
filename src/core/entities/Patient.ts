import type { PatientProfile } from "@/core/types/user.types";

export class PatientEntity {
  constructor(private readonly data: PatientProfile) {}

  get value() {
    return this.data;
  }
}
