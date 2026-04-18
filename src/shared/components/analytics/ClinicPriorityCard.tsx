import type { PatientRiskCase } from "@/core/utils/clinicIntelligence";

function riskStyles(level: PatientRiskCase["riskLevel"]) {
  if (level === "critical") {
    return {
      bg: "#7f1d1d",
      pillBg: "#fee2e2",
      pillText: "#991b1b",
      border: "#fecaca",
      text: "#ffffff",
      label: "Critical"
    };
  }

  if (level === "high") {
    return {
      bg: "#9a3412",
      pillBg: "#ffedd5",
      pillText: "#c2410c",
      border: "#fdba74",
      text: "#ffffff",
      label: "High"
    };
  }

  if (level === "moderate") {
    return {
      bg: "#1d4ed8",
      pillBg: "#dbeafe",
      pillText: "#1d4ed8",
      border: "#93c5fd",
      text: "#ffffff",
      label: "Moderate"
    };
  }

  return {
    bg: "#065f46",
    pillBg: "#dcfce7",
    pillText: "#166534",
    border: "#86efac",
    text: "#ffffff",
    label: "Low"
  };
}

export function ClinicPriorityCard({
  item,
  onOpen
}: {
  item: PatientRiskCase;
  onOpen?: () => void;
}) {
  const styles = riskStyles(item.riskLevel);

  return (
    <div
      style={{
        border: `1px solid ${styles.border}`,
        borderRadius: 16,
        overflow: "hidden",
        background: "#ffffff"
      }}
    >
      <div
        style={{
          background: styles.bg,
          color: styles.text,
          padding: 16
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            alignItems: "center",
            flexWrap: "wrap"
          }}
        >
          <div className="stack" style={{ gap: 4 }}>
            <strong style={{ fontSize: 18 }}>{item.patientName}</strong>
            <span style={{ opacity: 0.9 }}>{item.diagnosis ?? "No diagnosis listed"}</span>
          </div>

          <span
            style={{
              display: "inline-flex",
              padding: "6px 12px",
              borderRadius: 999,
              background: styles.pillBg,
              color: styles.pillText,
              fontSize: 12,
              fontWeight: 800
            }}
          >
            {styles.label} Priority
          </span>
        </div>
      </div>

      <div style={{ padding: 16 }}>
        <div className="stack" style={{ gap: 14 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
              gap: 10
            }}
          >
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Risk Score</span>
              <strong>{item.riskScore}</strong>
            </div>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Balance</span>
              <strong>{item.balance ?? "-"}</strong>
            </div>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Gait Speed</span>
              <strong>{item.gaitSpeed ?? "-"}</strong>
            </div>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Cadence</span>
              <strong>{item.cadence ?? "-"}</strong>
            </div>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Adherence</span>
              <strong>{item.adherenceRate}%</strong>
            </div>
          </div>

          <div className="stack" style={{ gap: 8 }}>
            <strong>Attention Flags</strong>

            {item.alerts.length === 0 ? (
              <span className="muted">No active alerts.</span>
            ) : (
              item.alerts.map((alert, index) => (
                <div
                  key={`${alert}-${index}`}
                  style={{
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                    padding: 10,
                    background: "#f8fafc"
                  }}
                >
                  {alert}
                </div>
              ))
            )}
          </div>

          <div className="stack" style={{ gap: 8 }}>
            <strong>Smart Recommendations</strong>

            {item.recommendations.length === 0 ? (
              <span className="muted">No recommendations available.</span>
            ) : (
              item.recommendations.map((recommendation, index) => (
                <div
                  key={`${recommendation}-${index}`}
                  style={{
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                    padding: 10,
                    background: "#ffffff"
                  }}
                >
                  {recommendation}
                </div>
              ))
            )}
          </div>

          {onOpen ? (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={onOpen}
                style={{
                  border: "1px solid var(--border)",
                  borderRadius: 10,
                  padding: "10px 14px",
                  background: "#2563eb",
                  color: "#ffffff",
                  fontWeight: 700,
                  cursor: "pointer"
                }}
              >
                Open Patient
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}