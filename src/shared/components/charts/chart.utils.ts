import type { ChartPoint } from "./chart.types";

function buildMonthlyCountMap(dates: string[]) {
  const map = new Map<string, number>();

  dates.forEach((date) => {
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return;

    const key = `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}`;
    map.set(key, (map.get(key) ?? 0) + 1);
  });

  return map;
}

export function buildMonthlyPoints(dates: string[]): ChartPoint[] {
  const now = new Date();
  const map = buildMonthlyCountMap(dates);
  const points: ChartPoint[] = [];

  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleString("en-US", { month: "short" });

    points.push({
      label,
      value: map.get(key) ?? 0
    });
  }

  return points;
}

export function getChartSummary(points: ChartPoint[]) {
  if (points.length === 0) {
    return {
      total: 0,
      average: 0,
      highest: 0,
      latest: 0,
      trend: "stable" as "up" | "down" | "stable"
    };
  }

  const values = points.map((item) => item.value);
  const total = values.reduce((sum, value) => sum + value, 0);
  const average = Math.round((total / values.length) * 10) / 10;
  const highest = Math.max(...values);
  const latest = values[values.length - 1] ?? 0;
  const previous = values[values.length - 2] ?? latest;

  let trend: "up" | "down" | "stable" = "stable";

  if (latest > previous) {
    trend = "up";
  } else if (latest < previous) {
    trend = "down";
  }

  return {
    total,
    average,
    highest,
    latest,
    trend
  };
}