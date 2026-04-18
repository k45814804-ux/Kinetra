export const ROUTES = {
  ROOT: "/",
  AUTH: "/auth",
  UNAUTHORIZED: "/unauthorized",
  DOCTOR: {
    ROOT: "/doctor",
    DASHBOARD: "/doctor/dashboard",
    PATIENTS: "/doctor/patients",
    PATIENT_DETAILS: "/doctor/patients/:patientId",
    PATIENT_ANALYSIS: "/doctor/patients/:patientId/analysis",
    PATIENT_REPORTS: "/doctor/patients/:patientId/reports",
    PATIENT_EXERCISES: "/doctor/patients/:patientId/exercises",
    PATIENT_PROGRESS: "/doctor/patients/:patientId/progress",
    PATIENT_PRINTABLE_REPORT: "/doctor/patients/:patientId/reports/:reportId/print",
    CHAT: "/doctor/chat",
    CHAT_THREAD: "/doctor/chat/:threadId",
    NOTIFICATIONS: "/doctor/notifications"
  },
  PATIENT: {
    ROOT: "/patient",
    DASHBOARD: "/patient/dashboard",
    PROFILE: "/patient/profile",
    REPORTS: "/patient/reports",
    REPORT_PRINT: "/patient/reports/:reportId/print",
    EXERCISES: "/patient/exercises",
    PROGRESS: "/patient/progress",
    CHAT: "/patient/chat",
    CHAT_THREAD: "/patient/chat/:threadId",
    NOTIFICATIONS: "/patient/notifications"
  }
} as const;