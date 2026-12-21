import { scenarioById, type ScenarioId } from "./scenarios";

/** Assumptions behind the savings estimate. They are shown in the UI next to the numbers. */
export const AGENT_HOURLY_COST = 45;
const AI_COST_PER_REPLY = 0.02;
const DEFAULT_HUMAN_MINUTES = 12;
/** Reading, replying and approving takes a customer roughly this long per turn. */
const SECONDS_PER_REPLY = 40;
/** With a handoff the specialist still does the work, but skips triage. */
const TRIAGE_SHARE = 0.35;

export function estimate(scenarioId: ScenarioId | null, replies: number, escalated: boolean) {
  const humanMinutes = (scenarioId && scenarioById.get(scenarioId)?.humanMinutes) || DEFAULT_HUMAN_MINUTES;
  const aiSeconds = Math.max(1, replies) * SECONDS_PER_REPLY;
  const minutesSaved = humanMinutes * (escalated ? TRIAGE_SHARE : 1);
  const saved = Math.max(0, (minutesSaved / 60) * AGENT_HOURLY_COST - replies * AI_COST_PER_REPLY);
  return { humanMinutes, aiSeconds, saved: replies ? saved : 0 };
}

export function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m ? `${m}m ${String(s).padStart(2, "0")}s` : `${s}s`;
}
