import { actions, type ActionId } from "./actions";
import { articleById } from "./knowledge-base";
import type { ChatMessage } from "./responder";
import { scenarioById, type ScenarioId } from "./scenarios";

export interface TicketInput {
  scenarioId: ScenarioId | null;
  transcript: ChatMessage[];
  completed: ActionId[];
  /** Knowledge base articles cited in the chat. */
  articleIds: string[];
}

export interface Ticket {
  subject: string;
  priority: "Normal" | "High" | "Urgent";
  team: string;
  customer: string;
  summary: string;
  facts: string[];
  tried: string[];
  nextStep: string;
  writtenBy: "rules" | "model";
}

const URGENT = /\b(urgent|asap|outage|down|breach|legal|lawyer|immediately|production)\b/i;
const ANGRY = /\b(unacceptable|ridiculous|angry|furious|terrible|cancel my|chargeback)\b/i;
const SMALL_TALK = /^.{0,24}$/;

const plain = (s: string) =>
  s.replace(/\s?\[\d+\]/g, "").replace(/[*`]/g, "").replace(/\s+/g, " ").trim();

const clip = (s: string, max: number) => (s.length <= max ? s : `${s.slice(0, max - 1).replace(/\s+\S*$/, "")}…`);

/** Rule-based handoff ticket: always available, no API key needed. */
export function buildTicket({ scenarioId, transcript, completed, articleIds }: TicketInput): Ticket {
  const scenario = scenarioId ? scenarioById.get(scenarioId) : undefined;
  const userLines = transcript.filter((l) => l.role === "user").map((l) => plain(l.content));
  const issue = userLines.find((t) => !SMALL_TALK.test(t)) ?? userLines[0] ?? "No question asked yet";
  const later = userLines.filter((t) => t !== issue && /\?$/.test(t)).slice(-2);
  const all = userLines.join(" ");
  const titles = articleIds.map((id) => articleById.get(id)?.title).filter((t): t is string => Boolean(t));
  const done = completed.filter((id) => id !== "escalate").map((id) => actions[id].done);

  const who = scenario ? `${scenario.customer.name} (${scenario.customer.company})` : "A visitor";
  const summary = [
    `${who} wrote: “${clip(issue, 170)}”`,
    later.length ? `They also asked ${later.map((q) => `“${clip(q, 80)}”`).join(" and ")}` : "",
    done.length
      ? `The assistant completed: ${done.join("; ")}.`
      : userLines.length
        ? "Nothing has been changed on the account yet."
        : "",
  ]
    .filter(Boolean)
    .join(" ");

  const base = scenario?.priority ?? "Normal";
  return {
    subject: scenario ? `${scenario.title}: ${scenario.teaser}` : clip(issue, 80),
    priority: URGENT.test(all) || ANGRY.test(all) ? (base === "High" ? "Urgent" : "High") : base,
    team: scenario?.team ?? "General support",
    customer: scenario
      ? `${scenario.customer.name}, ${scenario.customer.company} (${scenario.customer.plan})`
      : "Not signed in",
    summary,
    facts: scenario?.facts ?? [],
    tried: [...titles.slice(0, 3).map((t) => `Shared “${t}”`), ...done],
    nextStep: done.length
      ? "Confirm the completed action solved the problem, then reply to the remaining question."
      : (scenario?.nextStep ?? "Reply with an answer, then add it to the knowledge base."),
    writtenBy: "rules",
  };
}

export function ticketToMarkdown(t: Ticket, note = "") {
  return [
    `# ${t.subject}`,
    `Priority: ${t.priority} · Team: ${t.team} · Customer: ${t.customer}`,
    `## Summary\n${t.summary}`,
    t.facts.length ? `## Account facts\n${t.facts.map((f) => `- ${f}`).join("\n")}` : "",
    t.tried.length ? `## Already done\n${t.tried.map((f) => `- ${f}`).join("\n")}` : "",
    `## Suggested next step\n${t.nextStep}`,
    note.trim() ? `## Note\n${note.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}
