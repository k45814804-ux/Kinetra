import { Navigate, Route, Routes } from "react-router-dom";
import { AuthPage } from "@/features/auth/pages/AuthPage";
import { UnauthorizedPage } from "@/app/routes/UnauthorizedPage";

import { RoleGuard } from "@/app/routes/RoleGuard";
import { ProtectedRoute } from "@/app/routes/ProtectedRoute";

import { AuthLayout } from "@/app/layouts/AuthLayout";
import { DoctorLayout } from "@/app/layouts/DoctorLayout";
import { PatientLayout } from "@/app/layouts/PatientLayout";

import { DoctorDashboardPage } from "@/features/doctor/dashboard/pages/DoctorDashboardPage";
import { DoctorChatPage } from "@/features/doctor/chat/pages/DoctorChatPage";
import { DoctorPatientsPage } from "@/features/doctor/patients/pages/DoctorPatientsPage";
import { DoctorPatientDetailsPage } from "@/features/doctor/patients/pages/DoctorPatientDetailsPage";
import { DoctorPatientProfilePage } from "@/features/doctor/patients/pages/DoctorPatientProfilePage";
import { DoctorPatientProgressPage } from "@/features/doctor/patients/pages/DoctorPatientProgressPage";
import { DoctorPatientAnalysisPage } from "@/features/doctor/analysis/pages/DoctorPatientAnalysisPage";
import { DoctorPatientReportsPage } from "@/features/doctor/reports/pages/DoctorPatientReportsPage";
import { DoctorPrintableReportPage } from "@/features/doctor/reports/pages/DoctorPrintableReportPage";
import { DoctorPatientExercisesPage } from "@/features/doctor/exercises/pages/DoctorPatientExercisesPage";
import { DoctorNotificationsPage } from "@/features/doctor/notifications/pages/DoctorNotificationsPage";

import { PatientDashboardPage } from "@/features/patient/dashboard/pages/PatientDashboardPage";
import { PatientProfilePage } from "@/features/patient/profile/pages/PatientProfilePage";
import { PatientReportsPage } from "@/features/patient/reports/pages/PatientReportsPage";
import { PatientPrintableReportPage } from "@/features/patient/reports/pages/PatientPrintableReportPage";
import { PatientExercisesPage } from "@/features/patient/exercises/pages/PatientExercisesPage";
import { PatientProgressPage } from "@/features/patient/progress/pages/PatientProgressPage";
import { PatientChatPage } from "@/features/patient/chat/pages/PatientChatPage";
import { PatientNotificationsPage } from "@/features/patient/notifications/pages/PatientNotificationsPage";

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/" element={<Navigate to="/auth" replace />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
      </Route>

      <Route
        path="/doctor"
        element={
          <ProtectedRoute>
            <RoleGuard role="doctor">
              <DoctorLayout />
            </RoleGuard>
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<DoctorDashboardPage />} />
        <Route path="patients" element={<DoctorPatientsPage />} />
        <Route path="chat" element={<DoctorChatPage />} />
        <Route path="notifications" element={<DoctorNotificationsPage />} />

        <Route path="patients/:patientId" element={<DoctorPatientDetailsPage />} />
        <Route path="patients/:patientId/profile" element={<DoctorPatientProfilePage />} />
        <Route path="patients/:patientId/progress" element={<DoctorPatientProgressPage />} />
        <Route path="patients/:patientId/analysis" element={<DoctorPatientAnalysisPage />} />
        <Route path="patients/:patientId/reports" element={<DoctorPatientReportsPage />} />
        <Route
          path="patients/:patientId/reports/:reportId/print"
          element={<DoctorPrintableReportPage />}
        />
        <Route path="patients/:patientId/exercises" element={<DoctorPatientExercisesPage />} />

        <Route path="*" element={<Navigate to="/doctor/dashboard" replace />} />
      </Route>

      <Route
        path="/patient"
        element={
          <ProtectedRoute>
            <RoleGuard role="patient">
              <PatientLayout />
            </RoleGuard>
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<PatientDashboardPage />} />
        <Route path="profile" element={<PatientProfilePage />} />
        <Route path="reports" element={<PatientReportsPage />} />
        <Route path="reports/:reportId/print" element={<PatientPrintableReportPage />} />
        <Route path="exercises" element={<PatientExercisesPage />} />
        <Route path="progress" element={<PatientProgressPage />} />
        <Route path="chat" element={<PatientChatPage />} />
        <Route path="notifications" element={<PatientNotificationsPage />} />

        <Route path="*" element={<Navigate to="/patient/dashboard" replace />} />
      </Route>

      <Route path="*" element={<Navigate to="/auth" replace />} />
    </Routes>
  );
}