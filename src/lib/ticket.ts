import { generateText } from "ai";
import { getModel, providerOptions } from "./ai-config";
import { faq } from "./knowledge-base";
import { extractLead, isSafetyIssue } from "./intent";
import { isConfident, retrieve } from "./retrieval";

export interface TranscriptLine {
  role: "user" | "assistant";
  content: string;
}

export interface TicketSummary {
  summary: string;
  issue: string;
  topics: string[];
  priority: "High" | "Normal";
  nextStep: string;
  generatedBy: "ai" | "rules";
}

const URGENT = /no heat|no cool|not (heating|cooling)|leak|gas|carbon|co alarm|emergency|urgent|asap|smoke|burning|sparks?/i;
const SMALL_TALK = /^\s*(hi|hello|hey|thanks|thank you|ok(ay)?|yes|no|talk to (a )?(human|person)|human|agent)\b[\s!.?]*$/i;

/** Rule-based summary: always available, no API key needed. */
export function summarizeWithRules(transcript: TranscriptLine[], need: string): TicketSummary {
  const userLines = transcript
    .filter((l) => l.role === "user")
    .map((l) => l.content.trim())
    .filter((t) => t && !SMALL_TALK.test(t) && !extractLead(t).email);
  const issue = (userLines.find((t) => t.length > 12) ?? need ?? "General question").slice(0, 160).replace(/[.!?\s]+$/, "");
  const all = [need, ...userLines].join(" ");

  const topicIds = new Set<string>();
  for (const line of [need, ...userLines]) {
    const top = retrieve(line, 1)[0];
    if (isConfident(top)) topicIds.add(top.entry.id);
  }
  const topics = [...topicIds].map((id) => faq.find((f) => f.id === id)!.question);
  const safety = isSafetyIssue(all);
  const priority = safety || URGENT.test(all) ? "High" : "Normal";
  const unanswered = transcript.some((l) => l.role === "assistant" && /rather not guess|don't have a confident answer/i.test(l.content));

  const nextStep = safety
    ? "Call back now. Confirm everyone is out of the home and the utility has cleared it, then dispatch the on-call tech."
    : unanswered
      ? "Reply with an answer, then add it to the knowledge base so the assistant can handle it next time."
      : priority === "High"
        ? "Call back within 15 minutes and offer the first available slot today."
        : /price|cost|quote|estimate|replace|install/i.test(all)
        ? "Call to schedule a free in-home estimate."
        : "Call or email to confirm the details and offer the next open slot.";

  const turns = transcript.filter((l) => l.role === "user").length;
  const summary = `Customer reported \u201C${issue}.\u201D ${
    topics.length
      ? `The assistant answered from ${topics.slice(0, 3).map((t) => `\u201C${t}\u201D`).join(", ")}${/[?!.]$/.test(topics[Math.min(topics.length, 3) - 1]) ? "" : "."}`
      : "The assistant couldn't answer this from the knowledge base."
  } Asked for a person after ${turns} message${turns === 1 ? "" : "s"}.`;

  return { summary, issue, topics, priority, nextStep, generatedBy: "rules" };
}

/** Uses the model for a natural summary when a key is configured; otherwise rules. */
export async function summarizeTicket(transcript: TranscriptLine[], need: string): Promise<TicketSummary> {
  const base = summarizeWithRules(transcript, need);
  const selected = getModel();
  if (!selected || transcript.length === 0) return base;
  try {
    const { text } = await generateText({
      model: selected.model,
      instructions:
        "You write handoff notes for a home-services dispatcher. In 2 short sentences, summarize what the customer needs and what the assistant already told them. Plain text, no greeting, no markdown.",
      prompt: transcript.map((l) => `${l.role === "user" ? "Customer" : "Assistant"}: ${l.content}`).join("\n"),
      maxOutputTokens: 2000,
      providerOptions,
    });
    return text.trim() ? { ...base, summary: text.trim(), generatedBy: "ai" } : base;
  } catch {
    return base;
  }
}
