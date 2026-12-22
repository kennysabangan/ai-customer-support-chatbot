export type RangeId = "7" | "30" | "90";

export interface Report {
  id: RangeId;
  label: string;
  total: number;
  byAi: number;
  aiShare: string;
  rating: number;
  hoursSaved: number;
  /** Oldest day first, ending yesterday. */
  days: { ai: number; team: number }[];
  questions: { label: string; count: number }[];
}

/** Splits a total across days with a weekday rhythm, keeping whole numbers that add up exactly. */
function spread(total: number, days: number, phase: number) {
  const weights = Array.from({ length: days }, (_, i) => {
    const fromEnd = days - 1 - i;
    const weekly = [1.08, 1.12, 1.02, 0.96, 0.72, 0.68, 1][fromEnd % 7];
    return weekly * (1 + 0.1 * Math.sin(i * 1.7 + phase) + 0.06 * Math.sin(i * 0.31 + phase)) * (0.92 + (0.16 * i) / days);
  });
  const sum = weights.reduce((a, b) => a + b, 0);
  let carried = 0;
  let used = 0;
  return weights.map((w) => {
    carried += (w / sum) * total;
    const n = Math.round(carried) - used;
    used += n;
    return n;
  });
}

const TOPICS: [string, number][] = [
  ["Where is my order?", 0.27],
  ["How do I return an item?", 0.19],
  ["Can I change my address?", 0.13],
  ["When will my refund arrive?", 0.11],
  ["I was charged twice", 0.07],
  ["Which cards do you take?", 0.05],
];

function report(id: RangeId, label: string, total: number, byAi: number, rating: number): Report {
  const ai = spread(byAi, Number(id), 0);
  const team = spread(total - byAi, Number(id), 2);
  return {
    id, label, total, byAi, rating,
    aiShare: String(Math.round((byAi / total) * 100)),
    // Five minutes of a teammate's time for each conversation the assistant finished.
    hoursSaved: Math.round((byAi * 5) / 60),
    days: ai.map((n, i) => ({ ai: n, team: team[i] })),
    questions: TOPICS.map(([l, share]) => ({ label: l, count: Math.round(total * share) })),
  };
}

export const reports: Record<RangeId, Report> = {
  "7": report("7", "Last 7 days", 451, 329, 4.9),
  "30": report("30", "Last 30 days", 1842, 1308, 4.8),
  "90": report("90", "Last 90 days", 5316, 3668, 4.7),
};
