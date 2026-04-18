import type { ReactNode } from "react";
import { ROUTES } from "@/core/constants/routes";
import { AuthPage } from "@/features/auth/pages/AuthPage";
import { DoctorDashboardPage } from "@/features/doctor/dashboard/pages/DoctorDashboardPage";
import { PatientDashboardPage } from "@/features/patient/dashboard/pages/PatientDashboardPage";
import { UnauthorizedPage } from "@/shared/components/feedback/UnauthorizedPage";
import { NotFoundPage } from "@/shared/components/feedback/NotFoundPage";

export type AppRoute = {
  path: string;
  element: ReactNode;
};

export const publicRoutes: AppRoute[] = [
  { path: ROUTES.AUTH, element: <AuthPage /> },
  { path: ROUTES.UNAUTHORIZED, element: <UnauthorizedPage /> }
];

export const protectedRoutes: AppRoute[] = [
  { path: ROUTES.DOCTOR.DASHBOARD, element: <DoctorDashboardPage /> },
  { path: ROUTES.PATIENT.DASHBOARD, element: <PatientDashboardPage /> }
];

export const fallbackRoute: AppRoute = {
  path: "*",
  element: <NotFoundPage />
};
