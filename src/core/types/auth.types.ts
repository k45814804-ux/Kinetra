import type { Nullable } from "@/core/types/common.types";
import type { UserProfile } from "@/core/types/user.types";
import type { UserRole } from "@/core/constants/roles";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
  dateOfBirth?: string;
}

export interface AuthSession {
  uid: string;
  email: string | null;
}

export interface AuthState {
  user: Nullable<UserProfile>;
  session: Nullable<AuthSession>;
  loading: boolean;
  initialized: boolean;
}
