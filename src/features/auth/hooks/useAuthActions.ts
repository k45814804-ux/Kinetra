import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { LoginPayload, RegisterPayload } from "@/core/types/auth.types";
import type { UserProfile } from "@/core/types/user.types";
import { useAuth } from "@/shared/hooks/useAuth";

function normalizeUserProfile(user: {
  id: string;
  fullName?: string;
  email?: string;
  role?: string;
}): UserProfile {
  return {
    id: user.id,
    fullName: user.fullName ?? "",
    email: user.email ?? "",
    role: user.role === "patient" ? "patient" : "doctor",
    isActive: true,
    createdAt: "",
    updatedAt: ""
  };
}

function routeByRole(role?: string) {
  return role === "patient" ? "/patient/dashboard" : "/doctor/dashboard";
}

export function useAuthActions() {
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();
  const [loading, setLoading] = useState(false);

  async function login(payload: LoginPayload): Promise<UserProfile> {
    setLoading(true);

    try {
      const user = await signIn(payload.email.trim(), payload.password);
      const normalized = normalizeUserProfile(user);
      navigate(routeByRole(normalized.role), { replace: true });
      return normalized;
    } finally {
      setLoading(false);
    }
  }

  async function register(payload: RegisterPayload): Promise<UserProfile> {
    setLoading(true);

    try {
      const user = await signUp({
        fullName: payload.fullName.trim(),
        email: payload.email.trim(),
        dateOfBirth:
          "dateOfBirth" in payload && typeof payload.dateOfBirth === "string"
            ? payload.dateOfBirth
            : "",
        role: payload.role === "patient" ? "patient" : "doctor",
        password: payload.password
      });

      const normalized = normalizeUserProfile(user);
      navigate(routeByRole(normalized.role), { replace: true });
      return normalized;
    } finally {
      setLoading(false);
    }
  }

  return {
    loading,
    login,
    register
  };
}