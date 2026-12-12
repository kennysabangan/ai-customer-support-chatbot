export type Intent = "greeting" | "thanks" | "handoff" | "lead" | "question";

export interface ExtractedLead {
  name?: string;
  email?: string;
  phone?: string;
}

const HANDOFF =
  /\b(human|real person|a person|someone real|agent|representative|operator|speak (to|with)|talk (to|with)|call me|manager|dispatcher)\b/i;
const SAFETY = /\b(gas smell|smell(s|ing)? (of )?gas|rotten egg|carbon monoxide|co alarm|co detector)\b/i;
const LEAD =
  /\b(book|booking|schedule|appointment|come out|send (someone|a tech)|quote|estimate|tune[ -]?up|sign me up|get started|available|availability|price for|consultation)\b/i;
const GREETING = /^\s*(hi|hello|hey|good (morning|afternoon|evening)|yo|howdy)\b[\s!.?]*$/i;
const THANKS = /^\s*(thanks|thank you|thx|ty|great|perfect|awesome|ok(ay)?|cool)\b[\s!.?]*$/i;

export function detectIntent(text: string): Intent {
  if (SAFETY.test(text) || HANDOFF.test(text)) return "handoff";
  if (GREETING.test(text)) return "greeting";
  if (THANKS.test(text)) return "thanks";
  if (LEAD.test(text)) return "lead";
  return "question";
}

export function isSafetyIssue(text: string) {
  return SAFETY.test(text);
}

/** Pull contact details a visitor typed straight into the chat. */
export function extractLead(text: string): ExtractedLead {
  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0];
  const phone = text.match(/(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/)?.[0];
  const name = text
    .match(/(?:[Mm]y name is|[Mm]y name's|\bI am|\bI'm|\b[Tt]his is|[Nn]ame:)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/)?.[1];
  return { name, email, phone };
}
