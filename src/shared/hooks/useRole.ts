import { useAuth } from "@/shared/hooks/useAuth";

export function useRole() {
  const { user } = useAuth();

  return {
    role: user?.role ?? null,
    isDoctor: user?.role === "doctor",
    isPatient: user?.role === "patient"
  };
}
