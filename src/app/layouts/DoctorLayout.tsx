import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/shared/hooks/useAuth";
import { Button } from "@/shared/components/ui/Button";

const navItems = [
  { label: "Dashboard", to: "/doctor/dashboard" },
  { label: "Patients", to: "/doctor/patients" },
  { label: "Chat", to: "/doctor/chat" },
  { label: "Notifications", to: "/doctor/notifications" }
];

function linkStyle(isActive: boolean): React.CSSProperties {
  return {
    display: "block",
    padding: "12px 14px",
    borderRadius: 12,
    textDecoration: "none",
    fontWeight: 600,
    color: isActive ? "#1d4ed8" : "#0f172a",
    background: isActive ? "#eff6ff" : "transparent",
    border: isActive ? "1px solid #bfdbfe" : "1px solid transparent"
  };
}

export function DoctorLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    navigate("/auth", { replace: true });
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: "280px 1fr",
        background: "linear-gradient(180deg, #f8fbff 0%, #eef4fb 100%)"
      }}
    >
      <aside
        style={{
          borderRight: "1px solid #dbe5f0",
          background: "#ffffff",
          padding: 20,
          display: "flex",
          flexDirection: "column",
          gap: 20
        }}
      >
        <div className="stack" style={{ gap: 8 }}>
          <span className="badge badge-primary" style={{ width: "fit-content" }}>
            Kinetra Doctor
          </span>
          <strong style={{ fontSize: 22 }}>Clinical Workspace</strong>
          <span className="muted">{user?.fullName || user?.email || "Doctor"}</span>
        </div>

        <nav style={{ display: "grid", gap: 10 }}>
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} style={({ isActive }) => linkStyle(isActive)}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div style={{ marginTop: "auto" }}>
          <Button variant="secondary" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </aside>

      <main style={{ padding: 24 }}>
        <Outlet />
      </main>
    </div>
  );
}