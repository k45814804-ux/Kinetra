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
