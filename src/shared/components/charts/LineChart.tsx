import { Card } from "@/shared/components/ui/Card";

export type ChartPoint = {
  label: string;
  value: number;
};

function normalize(points: ChartPoint[]) {
  const values = points.map((item) => item.value);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;

  return points.map((point, index) => {
    const x = points.length === 1 ? 0 : (index / (points.length - 1)) * 100;
    const y = 100 - ((point.value - min) / range) * 100;
    return { ...point, x, y };
  });
}

export function buildMonthlyPoints(dates: string[]): ChartPoint[] {
  const now = new Date();
  const buckets: Record<string, number> = {};

  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    buckets[key] = 0;
  }

  dates.forEach((dateValue) => {
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return;

    const key = `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}`;
    if (key in buckets) {
      buckets[key] += 1;
    }
  });

  return Object.entries(buckets).map(([key, value]) => ({
    label: key.slice(5),
    value
  }));
}

export function LineChart({
  title,
  points,
  emptyText,
  accent = "#2563eb"
}: {
  title: string;
  points: ChartPoint[];
  emptyText?: string;
  accent?: string;
}) {
  if (!points.length || points.every((point) => point.value === 0)) {
    return (
      <Card className="card-premium">
        <div className="stack">
          <strong>{title}</strong>
          <span className="muted">{emptyText || "No chart data yet."}</span>
        </div>
      </Card>
    );
  }

  const normalized = normalize(points);
  const line = normalized.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <Card className="card-premium">
      <div className="stack" style={{ gap: 16 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
            alignItems: "center"
          }}
        >
          <strong>{title}</strong>
          <span className="badge badge-primary">Trend View</span>
        </div>

        <div
          style={{
            border: "1px solid var(--border)",
            borderRadius: 18,
            padding: 16,
            background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)"
          }}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: "100%", height: 240 }}>
            <defs>
              <linearGradient id={`gradient-${title.replace(/\s+/g, "-")}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
                <stop offset="100%" stopColor={accent} stopOpacity="0.02" />
              </linearGradient>
            </defs>

            <polyline
              fill="none"
              stroke={accent}
              strokeWidth="2.5"
              points={line}
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {normalized.map((point) => (
              <circle
                key={`${point.label}-${point.x}`}
                cx={point.x}
                cy={point.y}
                r="2.3"
                fill={accent}
              />
            ))}
          </svg>

          <div
            style={{
              marginTop: 14,
              display: "grid",
              gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))`,
              gap: 8
            }}
          >
            {points.map((point) => (
              <div key={`${title}-${point.label}`} style={{ textAlign: "center" }}>
                <div style={{ fontWeight: 700 }}>{point.value}</div>
                <div className="muted" style={{ fontSize: 12 }}>
                  {point.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}