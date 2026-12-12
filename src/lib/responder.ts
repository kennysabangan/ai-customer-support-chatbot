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
  showLeadForm: boolean;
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

export function planReply(messages: ChatMessage[], leadCaptured = false): Plan {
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
  // Once a lead is in, only show the form again for a human handoff.
  const showLeadForm =
    !hasContact && (handoff || (!leadCaptured && (wantsLead || (!top && intent === "question"))));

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
    fallbackText = `Of course, I'll get a team member on this. Leave your name and email below and a dispatcher will reach out within 15 minutes during business hours. For anything urgent, call ${business.phone} (24/7).`;
  } else if (intent === "greeting") {
    fallbackText = `Hi there! I'm ${business.shortName}'s virtual assistant. I can answer questions about repairs, pricing, maintenance plans and new systems, or get a technician booked for you. What's going on with your heating or cooling?`;
  } else if (intent === "thanks") {
    fallbackText = "You're welcome! Is there anything else I can help you with?";
  } else if (top) {
    fallbackText = top.entry.answer;
    if (wantsLead && !leadCaptured) fallbackText += "\n\nWant us to take a look? Leave your details below and our dispatcher will confirm a time.";
  } else if (intent === "lead") {
    fallbackText = leadCaptured
      ? "Your request is already with our dispatcher, and they'll confirm a time shortly. Want me to add anything to it?"
      : faq.find((f) => f.id === "booking")!.answer;
  } else {
    fallbackText = `I don't have a confident answer for that in ${business.shortName}'s knowledge base, and I'd rather not guess. Leave your details below and a team member will get back to you, or try one of the topics below.`;
  }

  return {
    hits,
    fallbackText,
    forceFallback: safety || hasContact,
    meta: {
      intent,
      sources: top
        ? hits
            .filter((h) => isConfident(h))
            .slice(0, 2)
            .map((h) => ({ id: h.entry.id, question: h.entry.question, category: h.entry.category }))
        : [],
      related,
      lead: hasContact ? extracted : null,
      showLeadForm,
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
    plan.meta.showLeadForm
      ? "- A short contact form (name, email, what they need) will appear under your reply. When it fits, invite them to fill it in so a dispatcher can confirm a time. Do not ask them to type their details."
      : "- Don't ask for contact details unless they want to book.",
    "",
    "Knowledge base excerpts (most relevant first):",
    context,
  ].join("\n");
}
