import fs from "fs";
import path from "path";

const root = process.cwd();

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeFile(relativePath, content) {
  const fullPath = path.join(root, relativePath);
  ensureDir(path.dirname(fullPath));
  fs.writeFileSync(fullPath, content.trimStart(), "utf8");
  console.log(`✔ ${relativePath}`);
}

const files = {
  ".gitignore": `
node_modules
dist
.vite
coverage
.env
playwright-report
test-results
`,

  ".env.example": `
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
`,

  ".env": `
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
`,

  "README.md": `
# Kinetra

Kinetra is a production-oriented starter platform for:
- Prosthetics & Orthotics clinics
- Rehabilitation centers
- Physical therapy clinics

## Tech Stack
- React + Vite + TypeScript
- Firebase (Auth + Firestore + Storage)
- Playwright
- GitHub Actions

## Commands
- npm install
- npm run dev
- npm run build
- npm run test:e2e
- npm run scaffold:full
`,

  "package.json": `
{
  "name": "kinetra",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test:e2e": "playwright test",
    "scaffold:full": "node scripts/create-kinetra-full.js"
  },
  "dependencies": {
    "firebase": "^10.12.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.23.1"
  },
  "devDependencies": {
    "@playwright/test": "^1.45.0",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "typescript": "^5.5.4",
    "vite": "^5.3.1"
  }
}
`,

  "index.html": `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Kinetra</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,

  "tsconfig.json": `
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
`,

  "tsconfig.app.json": `
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "Bundler",
    "allowImportingTsExtensions": false,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": "./src",
    "paths": {
      "@/*": ["*"]
    }
  },
  "include": ["src"]
}
`,

  "tsconfig.node.json": `
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts", "playwright.config.ts"]
}
`,

  "vite.config.ts": `
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src")
    }
  }
});
`,

  "playwright.config.ts": `
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  use: {
    baseURL: "http://127.0.0.1:5173",
    headless: true
  },
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:5173",
    reuseExistingServer: true,
    timeout: 120000
  }
});
`,

  "firebase.json": `
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"]
  }
}
`,

  ".github/workflows/ci.yml": `
name: CI

on:
  push:
  pull_request:

jobs:
  build-and-test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20

      - run: npm ci
      - run: npm run build
`,

  ".github/workflows/deploy.yml": `
name: Deploy Placeholder

on:
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - run: echo "Configure deployment later"
`,

  "public/favicon.svg": `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#111827"/>
  <path d="M18 46V18h8v12l12-12h10L35 31l14 15H38L26 33v13z" fill="#ffffff"/>
</svg>
`,

  "public/logo.svg": `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 40">
  <rect width="40" height="40" rx="8" fill="#111827"/>
  <path d="M12 30V10h5v8l8-8h7l-9 9 10 11h-7l-8-9v9z" fill="#fff"/>
  <text x="52" y="26" font-size="20" font-family="Arial, sans-serif" fill="#111827">Kinetra</text>
</svg>
`,

  "public/images/.gitkeep": ``,

  "docs/architecture.md": `
# Architecture

- app: providers, routes, layouts
- core: config, constants, entities, services, guards
- shared: reusable UI, hooks, utils
- features: feature modules
`,

  "docs/routing.md": `
# Routing

- /auth
- /doctor/dashboard
- /patient/dashboard
`,

  "docs/firestore-schema.md": `
# Firestore Schema

- users
- patients
- analysisSessions
- reports
- exercisePlans
- chatThreads
- chatMessages
- progressLogs
- notifications
`,

  "docs/roles-permissions.md": `
# Roles

- doctor
- patient
`,

  "docs/deployment.md": `
# Deployment

Add your hosting target and environment variables.
`,

  "firebase/firestore.rules": `
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
`,

  "firebase/firestore.indexes.json": `
{
  "indexes": [],
  "fieldOverrides": []
}
`,

  "firebase/storage.rules": `
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
`,

  "src/vite-env.d.ts": `
/// <reference types="vite/client" />
`,

  "src/main.tsx": `
import React from "react";
import ReactDOM from "react-dom/client";
import { AppProviders } from "@/app/providers/AppProviders";
import App from "@/app/App";
import "@/app/styles/reset.css";
import "@/app/styles/theme.css";
import "@/app/styles/globals.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </React.StrictMode>
);
`,

  "src/app/App.tsx": `
import { AppRouter } from "@/app/routes/AppRouter";

function App() {
  return <AppRouter />;
}

export default App;
`,

  "src/app/index.ts": `
export * from "./App";
`,

  "src/app/providers/AppProviders.tsx": `
import type { PropsWithChildren } from "react";
import { AuthProvider } from "@/app/providers/AuthProvider";
import { RouterProvider } from "@/app/providers/RouterProvider";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <AuthProvider>
      <RouterProvider>{children}</RouterProvider>
    </AuthProvider>
  );
}
`,

  "src/app/providers/RouterProvider.tsx": `
import type { PropsWithChildren } from "react";
import { BrowserRouter } from "react-router-dom";

export function RouterProvider({ children }: PropsWithChildren) {
  return <BrowserRouter>{children}</BrowserRouter>;
}
`,

  "src/app/providers/AuthProvider.tsx": `
import { createContext, useEffect, useMemo, useState, type PropsWithChildren } from "react";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { auth } from "@/core/config/firebase";
import type { AuthState } from "@/core/types/auth.types";
import { userService } from "@/core/services/users/UserService";

type AuthContextValue = AuthState & {
  firebaseUser: FirebaseUser | null;
  setAuthUser: (user: AuthState["user"]) => void;
};

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  loading: true,
  initialized: false,
  firebaseUser: null,
  setAuthUser: () => undefined
});

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthState["user"]>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      setInitialized(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setFirebaseUser(nextUser);

      if (!nextUser) {
        setUser(null);
        setLoading(false);
        setInitialized(true);
        return;
      }

      try {
        const profile = await userService.getById(nextUser.uid);
        setUser(profile);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
        setInitialized(true);
      }
    });

    return unsubscribe;
  }, []);

  const value = useMemo(
    () => ({
      user,
      session: firebaseUser
        ? {
            uid: firebaseUser.uid,
            email: firebaseUser.email
          }
        : null,
      loading,
      initialized,
      firebaseUser,
      setAuthUser: setUser
    }),
    [user, firebaseUser, loading, initialized]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
`,

  "src/app/routes/routeConfig.tsx": `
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
`,

  "src/app/routes/ProtectedRoute.tsx": `
import { Navigate } from "react-router-dom";
import type { PropsWithChildren } from "react";
import { ROUTES } from "@/core/constants/routes";
import { useAuth } from "@/shared/hooks/useAuth";
import { LoadingScreen } from "@/shared/components/feedback/LoadingScreen";

export function ProtectedRoute({ children }: PropsWithChildren) {
  const { initialized, loading, user } = useAuth();

  if (!initialized || loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to={ROUTES.AUTH} replace />;
  }

  return <>{children}</>;
}
`,

  "src/app/routes/RoleGuard.tsx": `
import { Navigate } from "react-router-dom";
import type { PropsWithChildren } from "react";
import type { UserRole } from "@/core/constants/roles";
import { ROUTES } from "@/core/constants/routes";
import { useAuth } from "@/shared/hooks/useAuth";

type RoleGuardProps = PropsWithChildren<{
  allowedRoles: UserRole[];
}>;

export function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to={ROUTES.AUTH} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
  }

  return <>{children}</>;
}
`,

  "src/app/routes/AppRouter.tsx": `
import { Navigate, Route, Routes } from "react-router-dom";
import { ROUTES } from "@/core/constants/routes";
import { ProtectedRoute } from "@/app/routes/ProtectedRoute";
import { RoleGuard } from "@/app/routes/RoleGuard";
import { DoctorLayout } from "@/app/layouts/DoctorLayout";
import { PatientLayout } from "@/app/layouts/PatientLayout";
import { AuthLayout } from "@/app/layouts/AuthLayout";
import { publicRoutes, fallbackRoute } from "@/app/routes/routeConfig";
import { ROLES } from "@/core/constants/roles";
import { DoctorDashboardPage } from "@/features/doctor/dashboard/pages/DoctorDashboardPage";
import { PatientDashboardPage } from "@/features/patient/dashboard/pages/PatientDashboardPage";

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        {publicRoutes.map((route) => (
          <Route key={route.path} path={route.path} element={route.element} />
        ))}
      </Route>

      <Route
        path={ROUTES.DOCTOR.ROOT}
        element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={[ROLES.DOCTOR]}>
              <DoctorLayout />
            </RoleGuard>
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<DoctorDashboardPage />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Route>

      <Route
        path={ROUTES.PATIENT.ROOT}
        element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={[ROLES.PATIENT]}>
              <PatientLayout />
            </RoleGuard>
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<PatientDashboardPage />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Route>

      <Route path="/" element={<Navigate to={ROUTES.AUTH} replace />} />
      <Route path={fallbackRoute.path} element={fallbackRoute.element} />
    </Routes>
  );
}
`,

  "src/app/layouts/AppLayout.tsx": `
import { Outlet } from "react-router-dom";
import { Topbar } from "@/shared/components/layout/Topbar";

export function AppLayout() {
  return (
    <div className="app-shell">
      <Topbar />
      <main className="page-container">
        <Outlet />
      </main>
    </div>
  );
}
`,

  "src/app/layouts/AuthLayout.tsx": `
import { Outlet } from "react-router-dom";

export function AuthLayout() {
  return (
    <div className="auth-layout">
      <div className="auth-card">
        <Outlet />
      </div>
    </div>
  );
}
`,

  "src/app/layouts/DoctorLayout.tsx": `
import { Outlet } from "react-router-dom";
import { Sidebar } from "@/shared/components/layout/Sidebar";
import { Topbar } from "@/shared/components/layout/Topbar";

export function DoctorLayout() {
  return (
    <div className="dashboard-shell">
      <Sidebar
        title="Doctor"
        items={[
          { label: "Dashboard", to: "/doctor/dashboard" }
        ]}
      />
      <div className="dashboard-content">
        <Topbar />
        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
`,

  "src/app/layouts/PatientLayout.tsx": `
import { Outlet } from "react-router-dom";
import { Sidebar } from "@/shared/components/layout/Sidebar";
import { Topbar } from "@/shared/components/layout/Topbar";

export function PatientLayout() {
  return (
    <div className="dashboard-shell">
      <Sidebar
        title="Patient"
        items={[
          { label: "Dashboard", to: "/patient/dashboard" }
        ]}
      />
      <div className="dashboard-content">
        <Topbar />
        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
`,

  "src/app/styles/reset.css": `
*,
*::before,
*::after {
  box-sizing: border-box;
}
html,
body,
#root {
  margin: 0;
  min-height: 100%;
}
body {
  font-family: Inter, Arial, sans-serif;
}
a {
  text-decoration: none;
  color: inherit;
}
button,
input,
textarea,
select {
  font: inherit;
}
`,

  "src/app/styles/theme.css": `
:root {
  --bg: #f5f7fb;
  --surface: #ffffff;
  --text: #111827;
  --muted: #6b7280;
  --border: #e5e7eb;
  --primary: #2563eb;
  --primary-foreground: #ffffff;
  --danger: #dc2626;
  --radius: 14px;
  --shadow: 0 10px 30px rgba(17, 24, 39, 0.06);
}
`,

  "src/app/styles/globals.css": `
body {
  background: var(--bg);
  color: var(--text);
}

.page-container {
  padding: 24px;
}

.auth-layout {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
}

.auth-card {
  width: 100%;
  max-width: 520px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 24px;
}

.dashboard-shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 260px 1fr;
}

.dashboard-content {
  min-width: 0;
}

.sidebar {
  border-right: 1px solid var(--border);
  background: var(--surface);
  padding: 20px;
}

.topbar {
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 20px;
}

.grid {
  display: grid;
  gap: 16px;
}

.grid-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.muted {
  color: var(--muted);
}

.input,
.textarea,
.select {
  width: 100%;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #fff;
  padding: 12px 14px;
  outline: none;
}

.input:focus,
.textarea:focus,
.select:focus {
  border-color: var(--primary);
}

.btn {
  border: none;
  border-radius: 12px;
  padding: 12px 16px;
  cursor: pointer;
}

.btn-primary {
  background: var(--primary);
  color: var(--primary-foreground);
}

.btn-secondary {
  background: #eef2ff;
  color: var(--primary);
}

.badge {
  display: inline-flex;
  align-items: center;
  padding: 6px 10px;
  border-radius: 999px;
  background: #eef2ff;
  color: var(--primary);
  font-size: 12px;
  font-weight: 600;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-item {
  padding: 10px 12px;
  border-radius: 10px;
}

.nav-item.active,
.nav-item:hover {
  background: #eff6ff;
  color: var(--primary);
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

@media (max-width: 900px) {
  .dashboard-shell {
    grid-template-columns: 1fr;
  }

  .sidebar {
    display: none;
  }

  .grid-3 {
    grid-template-columns: 1fr;
  }
}
`,

  "src/core/config/env.ts": `
function getEnv(name: string, required = false): string {
  const value = import.meta.env[name];
  if (required && (!value || String(value).trim() === "")) {
    throw new Error(\`Missing required environment variable: \${name}\`);
  }
  return value ?? "";
}

export const env = {
  firebaseApiKey: getEnv("VITE_FIREBASE_API_KEY"),
  firebaseAuthDomain: getEnv("VITE_FIREBASE_AUTH_DOMAIN"),
  firebaseProjectId: getEnv("VITE_FIREBASE_PROJECT_ID"),
  firebaseStorageBucket: getEnv("VITE_FIREBASE_STORAGE_BUCKET"),
  firebaseMessagingSenderId: getEnv("VITE_FIREBASE_MESSAGING_SENDER_ID"),
  firebaseAppId: getEnv("VITE_FIREBASE_APP_ID")
};

export function isFirebaseConfigured() {
  return Boolean(
    env.firebaseApiKey &&
      env.firebaseAuthDomain &&
      env.firebaseProjectId &&
      env.firebaseStorageBucket &&
      env.firebaseMessagingSenderId &&
      env.firebaseAppId
  );
}
`,

  "src/core/config/firebase.ts": `
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { env, isFirebaseConfigured } from "@/core/config/env";

const firebaseConfig = {
  apiKey: env.firebaseApiKey,
  authDomain: env.firebaseAuthDomain,
  projectId: env.firebaseProjectId,
  storageBucket: env.firebaseStorageBucket,
  messagingSenderId: env.firebaseMessagingSenderId,
  appId: env.firebaseAppId
};

export const firebaseApp = isFirebaseConfigured()
  ? getApps().length
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

export const auth = firebaseApp ? getAuth(firebaseApp) : null;
export const db = firebaseApp ? getFirestore(firebaseApp) : null;
export const storage = firebaseApp ? getStorage(firebaseApp) : null;
`,

  "src/core/config/appConfig.ts": `
export const appConfig = {
  appName: "Kinetra",
  enableMockMode: false,
  enableDebugLogs: true
};
`,

  "src/core/constants/roles.ts": `
export const ROLES = {
  DOCTOR: "doctor",
  PATIENT: "patient"
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];
export const ALL_ROLES: UserRole[] = [ROLES.DOCTOR, ROLES.PATIENT];

export function isValidRole(value: string): value is UserRole {
  return ALL_ROLES.includes(value as UserRole);
}
`,

  "src/core/constants/routes.ts": `
export const ROUTES = {
  ROOT: "/",
  AUTH: "/auth",
  UNAUTHORIZED: "/unauthorized",
  DOCTOR: {
    ROOT: "/doctor",
    DASHBOARD: "/doctor/dashboard",
    PATIENTS: "/doctor/patients",
    ANALYSIS: "/doctor/analysis",
    REPORTS: "/doctor/reports",
    EXERCISES: "/doctor/exercises",
    CHAT: "/doctor/chat"
  },
  PATIENT: {
    ROOT: "/patient",
    DASHBOARD: "/patient/dashboard",
    PROFILE: "/patient/profile",
    REPORTS: "/patient/reports",
    EXERCISES: "/patient/exercises",
    PROGRESS: "/patient/progress",
    CHAT: "/patient/chat"
  }
} as const;
`,

  "src/core/constants/collections.ts": `
export const COLLECTIONS = {
  USERS: "users",
  PATIENTS: "patients",
  ANALYSIS_SESSIONS: "analysisSessions",
  REPORTS: "reports",
  EXERCISE_PLANS: "exercisePlans",
  CHAT_THREADS: "chatThreads",
  CHAT_MESSAGES: "chatMessages",
  PROGRESS_LOGS: "progressLogs",
  NOTIFICATIONS: "notifications"
} as const;
`,

  "src/core/constants/appConstants.ts": `
export const APP_NAME = "Kinetra";

export const STORAGE_PATHS = {
  AVATARS: "avatars",
  REPORTS: "reports",
  VIDEOS: "videos",
  EXERCISE_MEDIA: "exercise-media"
} as const;
`,

  "src/core/types/common.types.ts": `
export type Nullable<T> = T | null;

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}
`,

  "src/core/types/user.types.ts": `
import type { BaseEntity } from "@/core/types/common.types";
import type { UserRole } from "@/core/constants/roles";

export interface UserProfile extends BaseEntity {
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  dateOfBirth?: string;
  profileImageUrl?: string;
}

export interface DoctorProfile extends UserProfile {
  role: "doctor";
  clinicName?: string;
  specialty?: string;
}

export interface PatientProfile extends UserProfile {
  role: "patient";
  doctorId?: string;
  age?: number;
  gender?: string;
  phone?: string;
  heightCm?: number;
  weightKg?: number;
  diagnosis?: string;
}
`,

  "src/core/types/auth.types.ts": `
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
`,

  "src/core/types/patient.types.ts": `
import type { BaseEntity } from "@/core/types/common.types";

export interface PatientRecord extends BaseEntity {
  userId: string;
  doctorId: string;
  fullName: string;
  email?: string;
  phone?: string;
  age?: number;
  gender?: string;
  heightCm?: number;
  weightKg?: number;
  diagnosis?: string;
  prostheticType?: string;
  notes?: string;
}
`,

  "src/core/types/analysis.types.ts": `
import type { BaseEntity } from "@/core/types/common.types";

export interface GaitParameters {
  speed?: number;
  cadence?: number;
  stepLength?: number;
  balanceScore?: number;
}

export interface JointAngles {
  hip?: number;
  knee?: number;
  ankle?: number;
}

export interface AnalysisSession extends BaseEntity {
  patientId: string;
  doctorId: string;
  videoUrl?: string;
  gaitParameters: GaitParameters;
  jointAngles: JointAngles;
  problemOverview?: string;
  recommendations?: string;
  notes?: string;
}
`,

  "src/core/types/report.types.ts": `
import type { BaseEntity } from "@/core/types/common.types";

export interface ClinicalReport extends BaseEntity {
  patientId: string;
  doctorId: string;
  analysisSessionId?: string;
  title: string;
  summary: string;
  recommendations?: string;
  exercisePlanId?: string;
  pdfUrl?: string;
}
`,

  "src/core/types/exercise.types.ts": `
import type { BaseEntity } from "@/core/types/common.types";

export interface ExerciseItem {
  id: string;
  name: string;
  instructions: string;
  repetitions?: string;
  sets?: string;
  duration?: string;
  demoVideoUrl?: string;
}

export interface ExercisePlan extends BaseEntity {
  patientId: string;
  doctorId: string;
  title: string;
  exercises: ExerciseItem[];
  notes?: string;
}
`,

  "src/core/types/chat.types.ts": `
import type { BaseEntity } from "@/core/types/common.types";

export interface ChatThread extends BaseEntity {
  participantIds: string[];
  patientId?: string;
  doctorId?: string;
  lastMessage?: string;
  lastMessageAt?: string;
}

export interface ChatMessage extends BaseEntity {
  threadId: string;
  senderId: string;
  receiverId: string;
  text: string;
  read: boolean;
}
`,

  "src/core/entities/User.ts": `
import type { UserProfile } from "@/core/types/user.types";

export class UserEntity {
  constructor(private readonly data: UserProfile) {}

  get value() {
    return this.data;
  }

  get displayName() {
    return this.data.fullName;
  }

  get isDoctor() {
    return this.data.role === "doctor";
  }

  get isPatient() {
    return this.data.role === "patient";
  }
}
`,

  "src/core/entities/Doctor.ts": `
import type { DoctorProfile } from "@/core/types/user.types";

export class DoctorEntity {
  constructor(private readonly data: DoctorProfile) {}

  get value() {
    return this.data;
  }
}
`,

  "src/core/entities/Patient.ts": `
import type { PatientProfile } from "@/core/types/user.types";

export class PatientEntity {
  constructor(private readonly data: PatientProfile) {}

  get value() {
    return this.data;
  }
}
`,

  "src/core/entities/AnalysisSession.ts": `
import type { AnalysisSession } from "@/core/types/analysis.types";

export class AnalysisSessionEntity {
  constructor(private readonly data: AnalysisSession) {}

  get value() {
    return this.data;
  }
}
`,

  "src/core/entities/Report.ts": `
import type { ClinicalReport } from "@/core/types/report.types";

export class ReportEntity {
  constructor(private readonly data: ClinicalReport) {}

  get value() {
    return this.data;
  }
}
`,

  "src/core/entities/ExercisePlan.ts": `
import type { ExercisePlan } from "@/core/types/exercise.types";

export class ExercisePlanEntity {
  constructor(private readonly data: ExercisePlan) {}

  get value() {
    return this.data;
  }
}
`,

  "src/core/entities/Message.ts": `
import type { ChatMessage } from "@/core/types/chat.types";

export class MessageEntity {
  constructor(private readonly data: ChatMessage) {}

  get value() {
    return this.data;
  }
}
`,

  "src/core/errors/AppError.ts": `
export class AppError extends Error {
  public readonly code: string;
  public readonly status?: number;

  constructor(message: string, code = "APP_ERROR", status?: number) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
  }
}
`,

  "src/core/errors/AuthError.ts": `
import { AppError } from "@/core/errors/AppError";

export class AuthError extends AppError {
  constructor(message = "Authentication error", code = "AUTH_ERROR") {
    super(message, code, 401);
    this.name = "AuthError";
  }
}
`,

  "src/core/errors/ValidationError.ts": `
import { AppError } from "@/core/errors/AppError";

export class ValidationError extends AppError {
  constructor(message = "Validation error", code = "VALIDATION_ERROR") {
    super(message, code, 400);
    this.name = "ValidationError";
  }
}
`,

  "src/core/errors/FirebaseErrorMapper.ts": `
import { AppError } from "@/core/errors/AppError";
import { AuthError } from "@/core/errors/AuthError";
import { ValidationError } from "@/core/errors/ValidationError";

export function mapFirebaseError(error: unknown): AppError {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: string }).code)
      : "";

  switch (code) {
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return new AuthError("Invalid email or password", code);
    case "auth/email-already-in-use":
      return new ValidationError("This email is already in use", code);
    case "auth/weak-password":
      return new ValidationError("Password is too weak", code);
    default:
      return new AppError("Something went wrong. Please try again later.", code || "FIREBASE_ERROR");
  }
}
`,

  "src/core/utils/date.ts": `
export function nowIso() {
  return new Date().toISOString();
}

export function formatDate(value?: string) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString();
}
`,

  "src/core/utils/id.ts": `
export function createId(prefix = "id") {
  return \`\${prefix}_\${Math.random().toString(36).slice(2, 10)}_\${Date.now()}\`;
}
`,

  "src/core/utils/format.ts": `
export function formatName(value?: string) {
  if (!value) return "";
  return value.trim().replace(/\\s+/g, " ");
}

export function formatEmail(value?: string) {
  if (!value) return "";
  return value.trim().toLowerCase();
}
`,

  "src/core/utils/validation.ts": `
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isValidEmail(value: string) {
  return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(value);
}
`,

  "src/core/guards/auth.guard.ts": `
import type { UserProfile } from "@/core/types/user.types";

export function isAuthenticated(user: UserProfile | null) {
  return Boolean(user?.id);
}
`,

  "src/core/guards/role.guard.ts": `
import type { UserRole } from "@/core/constants/roles";
import type { UserProfile } from "@/core/types/user.types";

export function hasRole(user: UserProfile | null, role: UserRole) {
  return Boolean(user && user.role === role);
}
`,

  "src/core/guards/permission.guard.ts": `
import type { UserProfile } from "@/core/types/user.types";

export function canAccessPatientRecord(
  currentUser: UserProfile | null,
  patientUserId?: string,
  patientDoctorId?: string
) {
  if (!currentUser) return false;
  if (currentUser.role === "doctor") return currentUser.id === patientDoctorId;
  if (currentUser.role === "patient") return currentUser.id === patientUserId;
  return false;
}
`,

  "src/core/mappers/user.mapper.ts": `
import type { UserProfile } from "@/core/types/user.types";

export function toUserProfile(id: string, data: Record<string, unknown>): UserProfile {
  return {
    id,
    email: String(data.email ?? ""),
    fullName: String(data.fullName ?? ""),
    role: data.role === "doctor" ? "doctor" : "patient",
    isActive: Boolean(data.isActive ?? true),
    createdAt: String(data.createdAt ?? ""),
    updatedAt: String(data.updatedAt ?? ""),
    dateOfBirth: data.dateOfBirth ? String(data.dateOfBirth) : undefined,
    profileImageUrl: data.profileImageUrl ? String(data.profileImageUrl) : undefined
  };
}
`,

  "src/core/mappers/patient.mapper.ts": `
import type { PatientRecord } from "@/core/types/patient.types";

export function toPatientRecord(id: string, data: Record<string, unknown>): PatientRecord {
  return {
    id,
    userId: String(data.userId ?? ""),
    doctorId: String(data.doctorId ?? ""),
    fullName: String(data.fullName ?? ""),
    email: data.email ? String(data.email) : undefined,
    phone: data.phone ? String(data.phone) : undefined,
    age: typeof data.age === "number" ? data.age : undefined,
    gender: data.gender ? String(data.gender) : undefined,
    heightCm: typeof data.heightCm === "number" ? data.heightCm : undefined,
    weightKg: typeof data.weightKg === "number" ? data.weightKg : undefined,
    diagnosis: data.diagnosis ? String(data.diagnosis) : undefined,
    prostheticType: data.prostheticType ? String(data.prostheticType) : undefined,
    notes: data.notes ? String(data.notes) : undefined,
    createdAt: String(data.createdAt ?? ""),
    updatedAt: String(data.updatedAt ?? "")
  };
}
`,

  "src/core/mappers/analysis.mapper.ts": `
import type { AnalysisSession } from "@/core/types/analysis.types";

export function toAnalysisSession(id: string, data: Record<string, unknown>): AnalysisSession {
  return {
    id,
    patientId: String(data.patientId ?? ""),
    doctorId: String(data.doctorId ?? ""),
    videoUrl: data.videoUrl ? String(data.videoUrl) : undefined,
    gaitParameters:
      typeof data.gaitParameters === "object" && data.gaitParameters !== null
        ? (data.gaitParameters as AnalysisSession["gaitParameters"])
        : {},
    jointAngles:
      typeof data.jointAngles === "object" && data.jointAngles !== null
        ? (data.jointAngles as AnalysisSession["jointAngles"])
        : {},
    problemOverview: data.problemOverview ? String(data.problemOverview) : undefined,
    recommendations: data.recommendations ? String(data.recommendations) : undefined,
    notes: data.notes ? String(data.notes) : undefined,
    createdAt: String(data.createdAt ?? ""),
    updatedAt: String(data.updatedAt ?? "")
  };
}
`,

  "src/core/mappers/report.mapper.ts": `
import type { ClinicalReport } from "@/core/types/report.types";

export function toClinicalReport(id: string, data: Record<string, unknown>): ClinicalReport {
  return {
    id,
    patientId: String(data.patientId ?? ""),
    doctorId: String(data.doctorId ?? ""),
    analysisSessionId: data.analysisSessionId ? String(data.analysisSessionId) : undefined,
    title: String(data.title ?? ""),
    summary: String(data.summary ?? ""),
    recommendations: data.recommendations ? String(data.recommendations) : undefined,
    exercisePlanId: data.exercisePlanId ? String(data.exercisePlanId) : undefined,
    pdfUrl: data.pdfUrl ? String(data.pdfUrl) : undefined,
    createdAt: String(data.createdAt ?? ""),
    updatedAt: String(data.updatedAt ?? "")
  };
}
`,

  "src/core/services/base/BaseFirestoreService.ts": `
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  type DocumentData
} from "firebase/firestore";
import { db } from "@/core/config/firebase";
import { AppError } from "@/core/errors/AppError";

export class BaseFirestoreService<T extends { id?: string }> {
  constructor(protected readonly collectionName: string) {}

  protected get collectionRef() {
    if (!db) throw new AppError("Firestore is not configured");
    return collection(db, this.collectionName);
  }

  async create(data: Omit<T, "id">) {
    const snapshot = await addDoc(this.collectionRef, data as DocumentData);
    return snapshot.id;
  }

  async createWithId(id: string, data: T) {
    if (!db) throw new AppError("Firestore is not configured");
    await setDoc(doc(db, this.collectionName, id), data as DocumentData);
  }

  async getById(id: string): Promise<T | null> {
    if (!db) throw new AppError("Firestore is not configured");
    const snapshot = await getDoc(doc(db, this.collectionName, id));
    if (!snapshot.exists()) return null;
    return { id: snapshot.id, ...(snapshot.data() as T) };
  }

  async getAll(): Promise<T[]> {
    const snapshot = await getDocs(this.collectionRef);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as T)
    }));
  }

  async update(id: string, data: Partial<T>) {
    if (!db) throw new AppError("Firestore is not configured");
    await updateDoc(doc(db, this.collectionName, id), data as DocumentData);
  }

  async delete(id: string) {
    if (!db) throw new AppError("Firestore is not configured");
    await deleteDoc(doc(db, this.collectionName, id));
  }
}
`,

  "src/core/services/base/BaseStorageService.ts": `
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "@/core/config/firebase";
import { AppError } from "@/core/errors/AppError";

export class BaseStorageService {
  async uploadFile(path: string, file: File) {
    if (!storage) throw new AppError("Firebase Storage is not configured");
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  }
}
`,

  "src/core/services/base/BaseAuthService.ts": `
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  type UserCredential
} from "firebase/auth";
import { auth } from "@/core/config/firebase";
import { AuthError } from "@/core/errors/AuthError";

export class BaseAuthService {
  async register(email: string, password: string): Promise<UserCredential> {
    if (!auth) throw new AuthError("Firebase Auth is not configured");
    return createUserWithEmailAndPassword(auth, email, password);
  }

  async login(email: string, password: string): Promise<UserCredential> {
    if (!auth) throw new AuthError("Firebase Auth is not configured");
    return signInWithEmailAndPassword(auth, email, password);
  }

  async logout() {
    if (!auth) throw new AuthError("Firebase Auth is not configured");
    await signOut(auth);
  }
}
`,

  "src/core/services/auth/AuthService.ts": `
import { BaseAuthService } from "@/core/services/base/BaseAuthService";

export class AuthService extends BaseAuthService {}

export const authService = new AuthService();
`,

  "src/core/services/users/UserService.ts": `
import { COLLECTIONS } from "@/core/constants/collections";
import { BaseFirestoreService } from "@/core/services/base/BaseFirestoreService";
import type { UserProfile } from "@/core/types/user.types";

export class UserService extends BaseFirestoreService<UserProfile> {
  constructor() {
    super(COLLECTIONS.USERS);
  }
}

export const userService = new UserService();
`,

  "src/core/services/patients/PatientService.ts": `
import { COLLECTIONS } from "@/core/constants/collections";
import { BaseFirestoreService } from "@/core/services/base/BaseFirestoreService";
import type { PatientRecord } from "@/core/types/patient.types";

export class PatientService extends BaseFirestoreService<PatientRecord> {
  constructor() {
    super(COLLECTIONS.PATIENTS);
  }
}

export const patientService = new PatientService();
`,

  "src/core/services/analysis/AnalysisService.ts": `
import { COLLECTIONS } from "@/core/constants/collections";
import { BaseFirestoreService } from "@/core/services/base/BaseFirestoreService";
import type { AnalysisSession } from "@/core/types/analysis.types";

export class AnalysisService extends BaseFirestoreService<AnalysisSession> {
  constructor() {
    super(COLLECTIONS.ANALYSIS_SESSIONS);
  }
}

export const analysisService = new AnalysisService();
`,

  "src/core/services/reports/ReportService.ts": `
import { COLLECTIONS } from "@/core/constants/collections";
import { BaseFirestoreService } from "@/core/services/base/BaseFirestoreService";
import type { ClinicalReport } from "@/core/types/report.types";

export class ReportService extends BaseFirestoreService<ClinicalReport> {
  constructor() {
    super(COLLECTIONS.REPORTS);
  }
}

export const reportService = new ReportService();
`,

  "src/core/services/exercises/ExerciseService.ts": `
import { COLLECTIONS } from "@/core/constants/collections";
import { BaseFirestoreService } from "@/core/services/base/BaseFirestoreService";
import type { ExercisePlan } from "@/core/types/exercise.types";

export class ExerciseService extends BaseFirestoreService<ExercisePlan> {
  constructor() {
    super(COLLECTIONS.EXERCISE_PLANS);
  }
}

export const exerciseService = new ExerciseService();
`,

  "src/core/services/chat/ChatService.ts": `
import { COLLECTIONS } from "@/core/constants/collections";
import { BaseFirestoreService } from "@/core/services/base/BaseFirestoreService";
import type { ChatMessage, ChatThread } from "@/core/types/chat.types";

export class ChatThreadService extends BaseFirestoreService<ChatThread> {
  constructor() {
    super(COLLECTIONS.CHAT_THREADS);
  }
}

export class ChatMessageService extends BaseFirestoreService<ChatMessage> {
  constructor() {
    super(COLLECTIONS.CHAT_MESSAGES);
  }
}

export const chatThreadService = new ChatThreadService();
export const chatMessageService = new ChatMessageService();
`,

  "src/shared/components/ui/Button/Button.tsx": `
import type { ButtonHTMLAttributes, PropsWithChildren } from "react";

type ButtonProps = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "secondary";
  }
>;

export function Button({ children, className = "", variant = "primary", ...props }: ButtonProps) {
  const variantClass = variant === "secondary" ? "btn btn-secondary" : "btn btn-primary";
  return (
    <button className={\`\${variantClass} \${className}\`.trim()} {...props}>
      {children}
    </button>
  );
}
`,

  "src/shared/components/ui/Button/index.ts": `
export * from "./Button";
`,

  "src/shared/components/ui/Input/Input.tsx": `
import type { InputHTMLAttributes } from "react";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className="input" {...props} />;
}
`,

  "src/shared/components/ui/Input/index.ts": `
export * from "./Input";
`,

  "src/shared/components/ui/Select/Select.tsx": `
import type { SelectHTMLAttributes } from "react";

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className="select" {...props} />;
}
`,

  "src/shared/components/ui/Select/index.ts": `
export * from "./Select";
`,

  "src/shared/components/ui/Modal/Modal.tsx": `
import type { PropsWithChildren } from "react";

type ModalProps = PropsWithChildren<{
  open: boolean;
}>;

export function Modal({ open, children }: ModalProps) {
  if (!open) return null;
  return (
    <div className="auth-layout">
      <div className="auth-card">{children}</div>
    </div>
  );
}
`,

  "src/shared/components/ui/Modal/index.ts": `
export * from "./Modal";
`,

  "src/shared/components/ui/Card/Card.tsx": `
import type { PropsWithChildren } from "react";

export function Card({ children }: PropsWithChildren) {
  return <div className="card">{children}</div>;
}
`,

  "src/shared/components/ui/Card/index.ts": `
export * from "./Card";
`,

  "src/shared/components/ui/Badge/Badge.tsx": `
import type { PropsWithChildren } from "react";

export function Badge({ children }: PropsWithChildren) {
  return <span className="badge">{children}</span>;
}
`,

  "src/shared/components/ui/Badge/index.ts": `
export * from "./Badge";
`,

  "src/shared/components/ui/Table/Table.tsx": `
import type { PropsWithChildren } from "react";

export function Table({ children }: PropsWithChildren) {
  return <div className="card">{children}</div>;
}
`,

  "src/shared/components/ui/Table/index.ts": `
export * from "./Table";
`,

  "src/shared/components/ui/Tabs/Tabs.tsx": `
import type { PropsWithChildren } from "react";

export function Tabs({ children }: PropsWithChildren) {
  return <div className="card">{children}</div>;
}
`,

  "src/shared/components/ui/Tabs/index.ts": `
export * from "./Tabs";
`,

  "src/shared/components/ui/TextArea/TextArea.tsx": `
import type { TextareaHTMLAttributes } from "react";

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className="textarea" rows={5} {...props} />;
}
`,

  "src/shared/components/ui/TextArea/index.ts": `
export * from "./TextArea";
`,

  "src/shared/components/ui/Spinner/Spinner.tsx": `
export function Spinner() {
  return <span className="muted">Loading...</span>;
}
`,

  "src/shared/components/ui/Spinner/index.ts": `
export * from "./Spinner";
`,

  "src/shared/components/ui/EmptyState/EmptyState.tsx": `
type EmptyStateProps = {
  title: string;
  description?: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="card stack">
      <strong>{title}</strong>
      {description ? <span className="muted">{description}</span> : null}
    </div>
  );
}
`,

  "src/shared/components/ui/EmptyState/index.ts": `
export * from "./EmptyState";
`,

  "src/shared/components/layout/Sidebar.tsx": `
import { NavLink } from "react-router-dom";

type SidebarItem = {
  label: string;
  to: string;
};

type SidebarProps = {
  title: string;
  items: SidebarItem[];
};

export function Sidebar({ title, items }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="stack">
        <strong>{title}</strong>
        <nav className="nav-list">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => \`nav-item \${isActive ? "active" : ""}\`.trim()}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
}
`,

  "src/shared/components/layout/Topbar.tsx": `
import { useAuth } from "@/shared/hooks/useAuth";

export function Topbar() {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <strong>Kinetra</strong>
      <span className="muted">{user ? user.fullName : "Guest"}</span>
    </header>
  );
}
`,

  "src/shared/components/layout/PageHeader.tsx": `
import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
};

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="section-header">
      <div className="stack">
        <h2 style={{ margin: 0 }}>{title}</h2>
        {subtitle ? <span className="muted">{subtitle}</span> : null}
      </div>
      {actions}
    </div>
  );
}
`,

  "src/shared/components/layout/Section.tsx": `
import type { PropsWithChildren } from "react";

type SectionProps = PropsWithChildren<{
  title?: string;
}>;

export function Section({ title, children }: SectionProps) {
  return (
    <section className="card stack">
      {title ? <strong>{title}</strong> : null}
      {children}
    </section>
  );
}
`,

  "src/shared/components/feedback/ErrorMessage.tsx": `
type ErrorMessageProps = {
  message: string;
};

export function ErrorMessage({ message }: ErrorMessageProps) {
  return <p style={{ color: "var(--danger)", margin: 0 }}>{message}</p>;
}
`,

  "src/shared/components/feedback/LoadingScreen.tsx": `
export function LoadingScreen() {
  return (
    <div className="auth-layout">
      <div className="auth-card">Loading...</div>
    </div>
  );
}
`,

  "src/shared/components/feedback/AccessDenied.tsx": `
export function AccessDenied() {
  return (
    <div className="card">
      <h3>Access denied</h3>
      <p className="muted">You do not have permission to view this page.</p>
    </div>
  );
}
`,

  "src/shared/components/feedback/UnauthorizedPage.tsx": `
import { AccessDenied } from "@/shared/components/feedback/AccessDenied";

export function UnauthorizedPage() {
  return (
    <div className="page-container">
      <AccessDenied />
    </div>
  );
}
`,

  "src/shared/components/feedback/NotFoundPage.tsx": `
export function NotFoundPage() {
  return (
    <div className="page-container">
      <div className="card">
        <h3>Page not found</h3>
      </div>
    </div>
  );
}
`,

  "src/shared/components/charts/LineChart.tsx": `
export function LineChart() {
  return <div className="card">Line chart placeholder</div>;
}
`,

  "src/shared/components/charts/BarChart.tsx": `
export function BarChart() {
  return <div className="card">Bar chart placeholder</div>;
}
`,

  "src/shared/components/charts/RadarChart.tsx": `
export function RadarChart() {
  return <div className="card">Radar chart placeholder</div>;
}
`,

  "src/shared/hooks/useAuth.ts": `
import { useContext } from "react";
import { AuthContext } from "@/app/providers/AuthProvider";

export function useAuth() {
  return useContext(AuthContext);
}
`,

  "src/shared/hooks/useRole.ts": `
import { useAuth } from "@/shared/hooks/useAuth";

export function useRole() {
  const { user } = useAuth();

  return {
    role: user?.role ?? null,
    isDoctor: user?.role === "doctor",
    isPatient: user?.role === "patient"
  };
}
`,

  "src/shared/hooks/useDebounce.ts": `
import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
`,

  "src/shared/hooks/useAsync.ts": `
import { useCallback, useState } from "react";

export function useAsync<T>() {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (fn: () => Promise<T>) => {
    setLoading(true);
    setError(null);

    try {
      const result = await fn();
      setData(result);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, run };
}
`,

  "src/shared/hooks/usePagination.ts": `
import { useMemo, useState } from "react";

export function usePagination<T>(items: T[], pageSize = 10) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, page, pageSize]);

  return {
    page,
    setPage,
    pageSize,
    totalPages,
    items: paginated
  };
}
`,

  "src/shared/utils/cn.ts": `
export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}
`,

  "src/shared/utils/localStorage.ts": `
export function setLocalStorage<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getLocalStorage<T>(key: string): T | null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}
`,

  "src/shared/utils/download.ts": `
export function downloadFile(url: string, filename: string) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
}
`,

  "src/shared/utils/pdf.ts": `
export function buildReportFileName(patientName: string) {
  return \`\${patientName.replace(/\\s+/g, "-").toLowerCase()}-report.pdf\`;
}
`,

  "src/shared/schemas/auth.schema.ts": `
import { isValidEmail } from "@/core/utils/validation";

export function validateLoginInput(email: string, password: string) {
  if (!isValidEmail(email)) return "Please enter a valid email";
  if (password.trim().length < 6) return "Password must be at least 6 characters";
  return null;
}
`,

  "src/shared/schemas/patient.schema.ts": `
export function validatePatientName(value: string) {
  if (!value.trim()) return "Patient name is required";
  return null;
}
`,

  "src/shared/schemas/report.schema.ts": `
export function validateReportTitle(value: string) {
  if (!value.trim()) return "Report title is required";
  return null;
}
`,

  "src/shared/schemas/exercise.schema.ts": `
export function validateExerciseTitle(value: string) {
  if (!value.trim()) return "Exercise title is required";
  return null;
}
`,

  "src/shared/index.ts": `
export * from "@/shared/components/ui/Button";
export * from "@/shared/components/ui/Input";
export * from "@/shared/components/ui/Select";
export * from "@/shared/components/ui/TextArea";
export * from "@/shared/components/ui/Card";
export * from "@/shared/components/ui/Badge";
`,

  "src/features/auth/components/LoginForm.tsx": `
import { useState } from "react";
import { Input } from "@/shared/components/ui/Input";
import { Button } from "@/shared/components/ui/Button";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { validateLoginInput } from "@/shared/schemas/auth.schema";
import { useAuthActions } from "@/features/auth/hooks/useAuthActions";

export function LoginForm() {
  const { login, loading } = useAuthActions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const validation = validateLoginInput(email, password);

    if (validation) {
      setError(validation);
      return;
    }

    setError(null);

    try {
      await login({ email, password });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    }
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <h2 style={{ margin: 0 }}>Login</h2>
      <Input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Input
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error ? <ErrorMessage message={error} /> : null}
      <Button type="submit" disabled={loading}>
        {loading ? "Signing in..." : "Login"}
      </Button>
    </form>
  );
}
`,

  "src/features/auth/components/RegisterForm.tsx": `
import { useState } from "react";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { Select } from "@/shared/components/ui/Select";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { ROLES } from "@/core/constants/roles";
import { useAuthActions } from "@/features/auth/hooks/useAuthActions";

export function RegisterForm() {
  const { register, loading } = useAuthActions();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"doctor" | "patient">(ROLES.DOCTOR);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!fullName.trim()) {
      setError("Full name is required");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setError(null);

    try {
      await register({
        fullName,
        email,
        password,
        confirmPassword,
        role
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    }
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <h2 style={{ margin: 0 }}>Register</h2>
      <Input placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
      <Input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Input
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <Input
        placeholder="Confirm Password"
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />
      <Select value={role} onChange={(e) => setRole(e.target.value as "doctor" | "patient")}>
        <option value={ROLES.DOCTOR}>Doctor</option>
        <option value={ROLES.PATIENT}>Patient</option>
      </Select>
      {error ? <ErrorMessage message={error} /> : null}
      <Button type="submit" disabled={loading}>
        {loading ? "Creating account..." : "Register"}
      </Button>
    </form>
  );
}
`,

  "src/features/auth/components/ForgotPasswordForm.tsx": `
export function ForgotPasswordForm() {
  return (
    <div className="card">
      <strong>Forgot password</strong>
      <p className="muted">This flow will be added in the next phase.</p>
    </div>
  );
}
`,

  "src/features/auth/pages/AuthPage.tsx": `
import { useState } from "react";
import { Button } from "@/shared/components/ui/Button";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");

  return (
    <div className="stack">
      <div style={{ display: "flex", gap: 8 }}>
        <Button variant={mode === "login" ? "primary" : "secondary"} onClick={() => setMode("login")}>
          Login
        </Button>
        <Button
          variant={mode === "register" ? "primary" : "secondary"}
          onClick={() => setMode("register")}
        >
          Register
        </Button>
      </div>
      {mode === "login" ? <LoginForm /> : <RegisterForm />}
    </div>
  );
}
`,

  "src/features/auth/hooks/useAuthActions.ts": `
import { useNavigate } from "react-router-dom";
import { authService } from "@/core/services/auth/AuthService";
import { userService } from "@/core/services/users/UserService";
import { mapFirebaseError } from "@/core/errors/FirebaseErrorMapper";
import { nowIso } from "@/core/utils/date";
import { ROUTES } from "@/core/constants/routes";
import type { LoginPayload, RegisterPayload } from "@/core/types/auth.types";
import { useAuth } from "@/shared/hooks/useAuth";

export function useAuthActions() {
  const navigate = useNavigate();
  const { setAuthUser } = useAuth();
  const [loading] = [false];

  async function login(payload: LoginPayload) {
    try {
      const credential = await authService.login(payload.email, payload.password);
      const profile = await userService.getById(credential.user.uid);
      setAuthUser(profile);

      if (profile?.role === "doctor") {
        navigate(ROUTES.DOCTOR.DASHBOARD);
      } else {
        navigate(ROUTES.PATIENT.DASHBOARD);
      }
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }

  async function register(payload: RegisterPayload) {
    try {
      const credential = await authService.register(payload.email, payload.password);
      const profile = {
        id: credential.user.uid,
        email: payload.email,
        fullName: payload.fullName,
        role: payload.role,
        isActive: true,
        createdAt: nowIso(),
        updatedAt: nowIso()
      };

      await userService.createWithId(credential.user.uid, profile);
      setAuthUser(profile);

      if (payload.role === "doctor") {
        navigate(ROUTES.DOCTOR.DASHBOARD);
      } else {
        navigate(ROUTES.PATIENT.DASHBOARD);
      }
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }

  return {
    login,
    register,
    loading
  };
}
`,

  "src/features/auth/services/auth.feature.service.ts": `
export const authFeatureService = {
  name: "authFeatureService"
};
`,

  "src/features/auth/store/auth.store.ts": `
export const authStore = {
  initialized: true
};
`,

  "src/features/auth/index.ts": `
export * from "@/features/auth/pages/AuthPage";
`,

  "src/features/doctor/dashboard/pages/DoctorDashboardPage.tsx": `
import { Card } from "@/shared/components/ui/Card";
import { Badge } from "@/shared/components/ui/Badge";
import { PageHeader } from "@/shared/components/layout/PageHeader";

export function DoctorDashboardPage() {
  return (
    <div className="stack">
      <PageHeader
        title="Doctor Dashboard"
        subtitle="Overview for clinic workflow"
        actions={<Badge>Doctor</Badge>}
      />
      <div className="grid grid-3">
        <Card>Total Patients: 0</Card>
        <Card>Reports: 0</Card>
        <Card>Unread Messages: 0</Card>
      </div>
    </div>
  );
}
`,

  "src/features/doctor/dashboard/index.ts": `
export * from "@/features/doctor/dashboard/pages/DoctorDashboardPage";
`,

  "src/features/doctor/patients/pages/DoctorPatientsPage.tsx": `
export function DoctorPatientsPage() {
  return <div className="card">Doctor patients page placeholder</div>;
}
`,

  "src/features/doctor/patients/index.ts": `
export * from "@/features/doctor/patients/pages/DoctorPatientsPage";
`,

  "src/features/doctor/analysis/pages/DoctorAnalysisPage.tsx": `
export function DoctorAnalysisPage() {
  return <div className="card">Doctor analysis page placeholder</div>;
}
`,

  "src/features/doctor/analysis/index.ts": `
export * from "@/features/doctor/analysis/pages/DoctorAnalysisPage";
`,

  "src/features/doctor/reports/pages/DoctorReportsPage.tsx": `
export function DoctorReportsPage() {
  return <div className="card">Doctor reports page placeholder</div>;
}
`,

  "src/features/doctor/reports/index.ts": `
export * from "@/features/doctor/reports/pages/DoctorReportsPage";
`,

  "src/features/doctor/exercises/pages/DoctorExercisesPage.tsx": `
export function DoctorExercisesPage() {
  return <div className="card">Doctor exercises page placeholder</div>;
}
`,

  "src/features/doctor/exercises/index.ts": `
export * from "@/features/doctor/exercises/pages/DoctorExercisesPage";
`,

  "src/features/doctor/chat/pages/DoctorChatPage.tsx": `
export function DoctorChatPage() {
  return <div className="card">Doctor chat page placeholder</div>;
}
`,

  "src/features/doctor/chat/index.ts": `
export * from "@/features/doctor/chat/pages/DoctorChatPage";
`,

  "src/features/doctor/index.ts": `
export * from "@/features/doctor/dashboard";
export * from "@/features/doctor/patients";
export * from "@/features/doctor/analysis";
export * from "@/features/doctor/reports";
export * from "@/features/doctor/exercises";
export * from "@/features/doctor/chat";
`,

  "src/features/patient/dashboard/pages/PatientDashboardPage.tsx": `
import { Card } from "@/shared/components/ui/Card";
import { Badge } from "@/shared/components/ui/Badge";
import { PageHeader } from "@/shared/components/layout/PageHeader";

export function PatientDashboardPage() {
  return (
    <div className="stack">
      <PageHeader
        title="Patient Dashboard"
        subtitle="Your current summary"
        actions={<Badge>Patient</Badge>}
      />
      <div className="grid grid-3">
        <Card>Latest Report</Card>
        <Card>Assigned Exercises</Card>
        <Card>Progress Overview</Card>
      </div>
    </div>
  );
}
`,

  "src/features/patient/dashboard/index.ts": `
export * from "@/features/patient/dashboard/pages/PatientDashboardPage";
`,

  "src/features/patient/profile/pages/PatientProfilePage.tsx": `
export function PatientProfilePage() {
  return <div className="card">Patient profile page placeholder</div>;
}
`,

  "src/features/patient/profile/index.ts": `
export * from "@/features/patient/profile/pages/PatientProfilePage";
`,

  "src/features/patient/reports/pages/PatientReportsPage.tsx": `
export function PatientReportsPage() {
  return <div className="card">Patient reports page placeholder</div>;
}
`,

  "src/features/patient/reports/index.ts": `
export * from "@/features/patient/reports/pages/PatientReportsPage";
`,

  "src/features/patient/exercises/pages/PatientExercisesPage.tsx": `
export function PatientExercisesPage() {
  return <div className="card">Patient exercises page placeholder</div>;
}
`,

  "src/features/patient/exercises/index.ts": `
export * from "@/features/patient/exercises/pages/PatientExercisesPage";
`,

  "src/features/patient/progress/pages/PatientProgressPage.tsx": `
export function PatientProgressPage() {
  return <div className="card">Patient progress page placeholder</div>;
}
`,

  "src/features/patient/progress/index.ts": `
export * from "@/features/patient/progress/pages/PatientProgressPage";
`,

  "src/features/patient/chat/pages/PatientChatPage.tsx": `
export function PatientChatPage() {
  return <div className="card">Patient chat page placeholder</div>;
}
`,

  "src/features/patient/chat/index.ts": `
export * from "@/features/patient/chat/pages/PatientChatPage";
`,

  "src/features/patient/index.ts": `
export * from "@/features/patient/dashboard";
export * from "@/features/patient/profile";
export * from "@/features/patient/reports";
export * from "@/features/patient/exercises";
export * from "@/features/patient/progress";
export * from "@/features/patient/chat";
`,

  "src/features/reports/index.ts": `
export const reportsFeature = "reports";
`,

  "src/features/chat/index.ts": `
export const chatFeature = "chat";
`,

  "src/features/notifications/index.ts": `
export const notificationsFeature = "notifications";
`,

  "tests/e2e/auth.spec.ts": `
import { test, expect } from "@playwright/test";

test("auth page loads", async ({ page }) => {
  await page.goto("/auth");
  await expect(page.getByText("Login")).toBeVisible();
});
`,

  "tests/e2e/doctor-flow.spec.ts": `
import { test } from "@playwright/test";

test("doctor flow placeholder", async () => {});
`,

  "tests/e2e/patient-flow.spec.ts": `
import { test } from "@playwright/test";

test("patient flow placeholder", async () => {});
`,

  "tests/e2e/chat.spec.ts": `
import { test } from "@playwright/test";

test("chat flow placeholder", async () => {});
`,

  "tests/fixtures/.gitkeep": ``,
  "tests/utils/.gitkeep": ``,

    "tests/fixtures/.gitkeep": ``,
  "tests/utils/.gitkeep": ``
};

for (const [relativePath, content] of Object.entries(files)) {
  writeFile(relativePath, content);
}

console.log("\n✅ Kinetra full scaffold created successfully.");
console.log("Next:");
console.log("1) npm install");
console.log("2) npm run dev");