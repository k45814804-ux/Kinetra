import type { ClinicalRecommendationBundle, ClinicalPriority } from "@/core/types/recommendation.types";

function priorityStyles(priority: ClinicalPriority) {
  if (priority === "urgent") {
    return {
      bg: "#7f1d1d",
      softBg: "#fef2f2",
      border: "#fecaca",
      text: "#ffffff",
      tagText: "#b91c1c"
    };
  }

  if (priority === "priority") {
    return {
      bg: "#9a3412",
      softBg: "#fff7ed",
      border: "#fed7aa",
      text: "#ffffff",
      tagText: "#c2410c"
    };
  }

  return {
    bg: "#1d4ed8",
    softBg: "#eff6ff",
    border: "#bfdbfe",
    text: "#ffffff",
    tagText: "#1d4ed8"
  };
}

export function RecommendationPanel({ bundle }: { bundle: ClinicalRecommendationBundle }) {
  const styles = priorityStyles(bundle.priority);

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div
        style={{
          borderRadius: 16,
          padding: 18,
          background: styles.bg,
          color: styles.text
        }}
      >
        <div className="stack" style={{ gap: 8 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              alignItems: "center",
              flexWrap: "wrap"
            }}
          >
            <strong style={{ fontSize: 18 }}>{bundle.headline}</strong>

            <span
              style={{
                display: "inline-flex",
                padding: "6px 12px",
                borderRadius: 999,
                background: "#ffffff",
                color: styles.tagText,
                fontSize: 12,
                fontWeight: 800,
                textTransform: "capitalize"
              }}
            >
              {bundle.priority}
            </span>
          </div>

          <span>{bundle.summary}</span>
          <strong>Recommended review window: {bundle.nextReviewWindow}</strong>
        </div>
      </div>

      <div
        style={{
          border: `1px solid ${styles.border}`,
          borderRadius: 16,
          background: styles.softBg,
          padding: 16
        }}
      >
        <div className="stack" style={{ gap: 12 }}>
          <strong>AI Clinical Recommendation Layer</strong>

          {bundle.actions.map((item) => (
            <div
              key={item.id}
              style={{
                border: `1px solid ${styles.border}`,
                borderRadius: 12,
                background: "#ffffff",
                padding: 14
              }}
            >
              <div className="stack" style={{ gap: 8 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                    alignItems: "center",
                    flexWrap: "wrap"
                  }}
                >
                  <strong>{item.title}</strong>

                  <span
                    style={{
                      display: "inline-flex",
                      padding: "4px 10px",
                      borderRadius: 999,
                      border: `1px solid ${styles.border}`,
                      color: styles.tagText,
                      background: styles.softBg,
                      fontSize: 12,
                      fontWeight: 700,
                      textTransform: "capitalize"
                    }}
                  >
                    {item.priority}
                  </span>
                </div>

                <span className="muted">{item.rationale}</span>

                <div className="stack" style={{ gap: 4 }}>
                  <span className="muted">Suggested clinical action</span>
                  <strong>{item.action}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}