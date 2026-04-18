import type { ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "@/app/providers/AuthProvider";
import { NotificationToastCenter } from "@/shared/components/feedback/NotificationToastCenter";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <BrowserRouter>
      <AuthProvider>
        {children}
        <NotificationToastCenter />
      </AuthProvider>
    </BrowserRouter>
  );
}