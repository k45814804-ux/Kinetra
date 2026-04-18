import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/shared/hooks/useAuth";

export function RoleGuard({
  children,
  role
}: {
  children: ReactNode;
  role: "doctor" | "patient";
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const safeRole: "doctor" | "patient" =
    user.role === "patient" ? "patient" : "doctor";

  if (safeRole !== role) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}