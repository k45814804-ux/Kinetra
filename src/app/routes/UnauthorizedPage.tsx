import { useNavigate } from "react-router-dom";
import { Button } from "@/shared/components/ui/Button";

export function UnauthorizedPage() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 24,
        background: "linear-gradient(180deg, #f8fbff 0%, #eef4fb 100%)"
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 1100,
          display: "grid",
          gridTemplateColumns: "1.2fr 0.8fr",
          gap: 24,
          alignItems: "center"
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #ffffff 0%, #eef4ff 100%)",
            border: "1px solid #dbe5f0",
            borderRadius: 28,
            padding: 32,
            boxShadow: "0 20px 60px rgba(15, 23, 42, 0.08)"
          }}
        >
          <div className="stack" style={{ gap: 18 }}>
            <span className="badge badge-primary" style={{ width: "fit-content" }}>
              Kinetra MedTech Platform
            </span>

            <h1
              style={{
                margin: 0,
                fontSize: 58,
                lineHeight: 1.02,
                letterSpacing: "-0.03em",
                color: "#0f172a"
              }}
            >
              Smart Prosthetics
              <br />
              & Gait Analysis Platform
            </h1>

            <p
              style={{
                margin: 0,
                fontSize: 18,
                lineHeight: 1.6,
                color: "#64748b",
                maxWidth: 760
              }}
            >
              A clinic-grade digital workspace for gait analysis, rehabilitation tracking,
              exercise prescription, clinical reports, and patient progress visibility.
            </p>

            <div className="grid-3">
              <div className="metric-tile">
                <div className="stack" style={{ gap: 6 }}>
                  <strong>Objective Analysis</strong>
                  <span className="muted">Structured gait metrics with clinical insights.</span>
                </div>
              </div>

              <div className="metric-tile">
                <div className="stack" style={{ gap: 6 }}>
                  <strong>Printable Reports</strong>
                  <span className="muted">Professional reports for clinics and follow-up.</span>
                </div>
              </div>

              <div className="metric-tile">
                <div className="stack" style={{ gap: 6 }}>
                  <strong>Rehab Tracking</strong>
                  <span className="muted">Exercises, progress, adherence, and notifications.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            background: "#ffffff",
            border: "1px solid #dbe5f0",
            borderRadius: 28,
            padding: 28,
            boxShadow: "0 20px 60px rgba(15, 23, 42, 0.08)"
          }}
        >
          <div className="stack" style={{ gap: 18 }}>
            <h2 style={{ margin: 0, fontSize: 36, color: "#0f172a" }}>Access denied</h2>
            <p style={{ margin: 0, color: "#64748b", fontSize: 18, lineHeight: 1.6 }}>
              You do not have permission to view this page.
            </p>

            <div className="stack" style={{ gap: 10 }}>
              <Button onClick={() => navigate("/auth")}>Go to Login</Button>
              <Button variant="secondary" onClick={() => navigate(-1)}>
                Go Back
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}