import { business, faq } from "./knowledge-base";
import { detectIntent, extractLead, isSafetyIssue, type ExtractedLead, type Intent } from "./intent";
import { isConfident, retrieve, type RetrievalHit } from "./retrieval";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatMeta {
  intent: Intent;
  sources: { id: string; question: string; category: string }[];
  related: string[];
  lead: ExtractedLead | null;
  /** In-chat action card to show under the reply. */
  action: "book" | "handoff" | null;
  handoff: boolean;
  confident: boolean;
}

export interface Plan {
  meta: ChatMeta;
  hits: RetrievalHit[];
  /** Deterministic answer used in demo mode, for safety topics, and if the model call fails. */
  fallbackText: string;
  /** Safety answers are never left to the model. */
  forceFallback: boolean;
}

export function planReply(messages: ChatMessage[], booked = false): Plan {
  const userTurns = messages.filter((m) => m.role === "user");
  const last = userTurns.at(-1)?.content.trim() ?? "";
  const previous = userTurns.at(-2)?.content ?? "";

  const intent = detectIntent(last);
  const extracted = extractLead(last);
  const hasContact = Boolean(extracted.email || extracted.phone);

  let hits = retrieve(last);
  // Follow-ups like "how much is that?" lean on the previous question for context.
  if (!isConfident(hits[0]) && previous) {
    const combined = retrieve(`${previous} ${last}`);
    if (isConfident(combined[0])) hits = combined;
  }
  const top = isConfident(hits[0]) ? hits[0] : undefined;
  const safety = isSafetyIssue(last) || Boolean(top?.entry.handoff);

  const handoff = intent === "handoff" || safety;
  const wantsLead = intent === "lead" || Boolean(top?.entry.leadIntent && intent !== "greeting");
  const unresolved = !top && intent === "question";
  // Booking is offered once; handoff (or an unanswered question) always gets the ticket card.
  const action: ChatMeta["action"] = hasContact
    ? null
    : handoff || unresolved
      ? "handoff"
      : wantsLead && !booked
        ? "book"
        : null;

  const related = hits
    .slice(top ? 1 : 0)
    .map((h) => h.entry.question)
    .filter((q) => q.toLowerCase() !== last.toLowerCase())
    .slice(0, 3);
  if (related.length < 2) {
    for (const q of ["How much is a service call?", "What is the Comfort Club maintenance plan?", "Do you offer financing?"]) {
      if (related.length < 3 && !related.includes(q) && q !== top?.entry.question) related.push(q);
    }
  }

  let fallbackText: string;
  if (hasContact) {
    const name = extracted.name ? `, ${extracted.name}` : "";
    fallbackText = `Thanks${name}! I've sent your details to our dispatch team. You'll get a confirmation ${
      extracted.email ? `at ${extracted.email} ` : ""
    }within 15 minutes during business hours. Is there anything else I can help with in the meantime?`;
  } else if (safety && top) {
    fallbackText = top.entry.answer;
  } else if (safety) {
    fallbackText =
      faq.find((f) => f.id === (/carbon|co\b/i.test(last) ? "carbon-monoxide" : "gas-smell"))?.answer ?? "";
  } else if (intent === "handoff") {
    fallbackText = `Of course. I'll hand this conversation to a team member: add your name and email below and I'll open a support ticket with a summary of what we've discussed, so you won't have to repeat yourself. For anything urgent, call ${business.phone} (24/7).`;
  } else if (intent === "greeting") {
    fallbackText = `Hi there! I'm ${business.shortName}'s virtual assistant. I can answer questions about repairs, pricing, maintenance plans and new systems, or get a technician booked for you. What's going on with your heating or cooling?`;
  } else if (intent === "thanks") {
    fallbackText = "You're welcome! Is there anything else I can help you with?";
  } else if (top) {
    fallbackText = top.entry.answer;
    if (action === "book") fallbackText += "\n\nWant a technician to take a look? Pick a time below and I'll book it.";
  } else if (intent === "lead") {
    fallbackText = booked
      ? "You're already booked in, and our dispatcher has your details. Want me to pass anything else along to your technician?"
      : "Happy to get that booked. Pick a time that works below, and I'll reserve it for you.";
  } else {
    fallbackText = `I don't have a confident answer for that in ${business.shortName}'s knowledge base, and I'd rather not guess. I can open a ticket for a team member to follow up, or you can try one of the topics below.`;
  }

  return {
    hits,
    fallbackText,
    forceFallback: safety || hasContact,
    meta: {
      intent,
      sources: top
        ? hits
            // Only cite secondary articles that are nearly as relevant as the best one.
            .filter((h, i) => isConfident(h) && (i === 0 || h.score >= hits[0].score * 0.6))
            .slice(0, 3)
            .map((h) => ({ id: h.entry.id, question: h.entry.question, category: h.entry.category }))
        : [],
      related,
      lead: hasContact ? extracted : null,
      action,
      handoff,
      confident: Boolean(top),
    },
  };
}

export function buildSystemPrompt(plan: Plan): string {
  const context = plan.hits.length
    ? plan.hits.map((h, i) => `[${i + 1}] Q: ${h.entry.question}\nA: ${h.entry.answer}`).join("\n\n")
    : "(no relevant entries found)";
  return [
    `You are the friendly customer support assistant for ${business.name}, a residential heating and cooling company.`,
    `Business facts: phone ${business.phone}; hours ${business.hours}; service area ${business.serviceArea.join(", ")}.`,
    "",
    "Answer ONLY using the business facts and the knowledge base excerpts below. Rules:",
    "- Keep replies short: 2–4 sentences, plain language, no markdown headings.",
    "- Never invent prices, policies, discounts or availability that are not in the excerpts.",
    "- If the excerpts don't answer the question, say you're not sure and offer to connect them with the team.",
    "- For anything about gas smells or carbon monoxide, tell them to leave the home and call 911 or the gas utility first.",
    plan.meta.action === "book"
      ? "- A booking card with open calendar slots will appear under your reply. When it fits, invite them to pick a time there. Do not ask them to type their details or propose times yourself."
      : plan.meta.action === "handoff"
        ? "- A 'talk to a human' card will appear under your reply that opens a support ticket with a summary of this chat. Tell them a team member will follow up and they won't need to repeat themselves."
        : "- Don't ask for contact details unless they want to book.",
    "",
    "Knowledge base excerpts (most relevant first):",
    context,
  ].join("\n");
}
