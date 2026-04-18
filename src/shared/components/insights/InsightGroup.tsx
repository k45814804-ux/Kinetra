import type { GaitInsightBundle } from "@/core/types/insight.types";
import { InsightCard } from "./InsightCard";

function attentionStyles(level: GaitInsightBundle["attentionLevel"]) {
  if (level === "severe") {
    return { bg: "#7f1d1d", text: "#ffffff", label: "High Clinical Attention" };
  }

  if (level === "moderate") {
    return { bg: "#9a3412", text: "#ffffff", label: "Moderate Clinical Attention" };
  }

  return { bg: "#1d4ed8", text: "#ffffff", label: "Routine Clinical Monitoring" };
}

export function InsightGroup({ bundle }: { bundle: GaitInsightBundle }) {
  const badge = attentionStyles(bundle.attentionLevel);

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div
        style={{
          borderRadius: 14,
          padding: 16,
          background: "#f8fafc",
          border: "1px solid var(--border)"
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
            <strong>AI Gait Insights</strong>

            <span
              style={{
                display: "inline-flex",
                padding: "6px 12px",
                borderRadius: 999,
                background: badge.bg,
                color: badge.text,
                fontSize: 12,
                fontWeight: 700
              }}
            >
              {badge.label}
            </span>
          </div>

          <span>{bundle.summary}</span>
        </div>
      </div>

      {bundle.insights.length === 0 ? (
        <div
          style={{
            border: "1px solid var(--border)",
            borderRadius: 14,
            padding: 16,
            background: "var(--surface)"
          }}
        >
          <span className="muted">No major gait alerts detected in the current session.</span>
        </div>
      ) : (
        <div className="stack">
          {bundle.insights.map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))}
        </div>
      )}

      <div
        style={{
          border: "1px solid var(--border)",
          borderRadius: 14,
          padding: 16,
          background: "var(--surface)"
        }}
      >
        <div className="stack" style={{ gap: 10 }}>
          <strong>Clinical Recommendations</strong>

          {bundle.recommendations.length === 0 ? (
            <span className="muted">Continue current program and routine reassessment.</span>
          ) : (
            bundle.recommendations.map((item, index) => (
              <div
                key={`${item}-${index}`}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: "1px solid var(--border)",
                  background: "#ffffff"
                }}
              >
                {item}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}