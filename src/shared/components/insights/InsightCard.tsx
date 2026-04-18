import type { GaitInsight } from "@/core/types/insight.types";

function severityStyles(severity: GaitInsight["severity"]) {
  if (severity === "severe") {
    return {
      bg: "#fef2f2",
      border: "#fecaca",
      text: "#b91c1c"
    };
  }

  if (severity === "moderate") {
    return {
      bg: "#fff7ed",
      border: "#fed7aa",
      text: "#c2410c"
    };
  }

  return {
    bg: "#eff6ff",
    border: "#bfdbfe",
    text: "#1d4ed8"
  };
}

export function InsightCard({ insight }: { insight: GaitInsight }) {
  const styles = severityStyles(insight.severity);

  return (
    <div
      style={{
        border: `1px solid ${styles.border}`,
        borderRadius: 14,
        background: styles.bg,
        padding: 16
      }}
    >
      <div className="stack" style={{ gap: 10 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            alignItems: "center",
            flexWrap: "wrap"
          }}
        >
          <strong>{insight.title}</strong>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span
              style={{
                display: "inline-flex",
                padding: "4px 10px",
                borderRadius: 999,
                background: "#ffffff",
                border: `1px solid ${styles.border}`,
                color: styles.text,
                fontSize: 12,
                fontWeight: 700,
                textTransform: "capitalize"
              }}
            >
              {insight.severity}
            </span>

            <span
              style={{
                display: "inline-flex",
                padding: "4px 10px",
                borderRadius: 999,
                background: "#ffffff",
                border: `1px solid ${styles.border}`,
                color: "#374151",
                fontSize: 12,
                fontWeight: 600
              }}
            >
              Confidence {Math.round(insight.confidence * 100)}%
            </span>
          </div>
        </div>

        <span>{insight.summary}</span>

        {insight.metric ? (
          <div className="stack" style={{ gap: 4 }}>
            <span className="muted">Flagged Metric</span>
            <strong>
              {insight.metric}
              {insight.value !== undefined ? `: ${insight.value}` : ""}
            </strong>
          </div>
        ) : null}

        <div className="stack" style={{ gap: 4 }}>
          <span className="muted">Recommendation</span>
          <strong>{insight.recommendation}</strong>
        </div>

        {insight.reference ? (
          <span className="muted">{insight.reference}</span>
        ) : null}
      </div>
    </div>
  );
}