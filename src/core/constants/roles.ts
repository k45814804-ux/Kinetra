export const ROLES = {
  DOCTOR: "doctor",
  PATIENT: "patient"
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];
export const ALL_ROLES: UserRole[] = [ROLES.DOCTOR, ROLES.PATIENT];

export function isValidRole(value: string): value is UserRole {
  return ALL_ROLES.includes(value as UserRole);
}
