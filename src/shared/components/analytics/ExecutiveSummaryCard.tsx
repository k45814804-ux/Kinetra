export function ExecutiveSummaryCard({
  title,
  value,
  subtitle,
  accent = "#2563eb"
}: {
  title: string;
  value: string | number;
  subtitle: string;
  accent?: string;
}) {
  return (
    <div
      style={{
        border: "1px solid var(--border)",
        borderRadius: 16,
        padding: 18,
        background: "#ffffff",
        boxShadow: "var(--shadow)"
      }}
    >
      <div className="stack" style={{ gap: 8 }}>
        <div
          style={{
            width: 42,
            height: 6,
            borderRadius: 999,
            background: accent
          }}
        />

        <span className="muted">{title}</span>
        <strong style={{ fontSize: 30 }}>{value}</strong>
        <span className="muted">{subtitle}</span>
      </div>
    </div>
  );
}