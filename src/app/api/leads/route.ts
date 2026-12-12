import { z } from "zod";
import { summarizeTicket } from "@/lib/ticket";

/**
 * Inbox intake for everything the assistant captures: plain leads, booked appointments
 * and human-handoff tickets. The demo echoes the record back for the on-screen inbox.
 * In production, forward it to a CRM (HubSpot, GoHighLevel), a calendar, a helpdesk
 * (Zendesk, Freshdesk), Slack or email.
 */
const Schema = z.object({
  type: z.enum(["lead", "appointment", "ticket"]).default("lead"),
  name: z.string().trim().min(1).max(80),
  email: z.email().max(120),
  need: z.string().trim().min(2).max(300),
  phone: z.string().trim().max(30).optional(),
  channel: z.enum(["web", "whatsapp"]).default("web"),
  slot: z
    .object({ start: z.iso.datetime({ offset: true }), label: z.string().max(80) })
    .optional(),
  transcript: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) }))
    .max(40)
    .optional(),
});

const URGENT = /no heat|no cool|not (heating|cooling)|leak|gas|carbon|emergency|urgent|asap/i;

export async function POST(req: Request) {
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ ok: false, error: "Please add a name, a valid email and what you need." }, { status: 422 });
  }
  const input = parsed.data;
  if (input.type === "appointment" && !input.slot) {
    return Response.json({ ok: false, error: "Please pick a time slot." }, { status: 422 });
  }

  const transcript = input.transcript ?? [];
  const ticket =
    input.type === "ticket"
      ? { number: `HLD-${1040 + Math.floor(Math.random() * 900)}`, ...(await summarizeTicket(transcript, input.need)) }
      : undefined;

  return Response.json({
    ok: true,
    lead: {
      id: crypto.randomUUID(),
      type: input.type,
      name: input.name,
      email: input.email,
      phone: input.phone,
      need: input.need,
      channel: input.channel,
      status: input.type === "ticket" ? "Open" : input.type === "appointment" ? "Booked" : "New",
      priority: ticket?.priority ?? (URGENT.test(input.need) ? "High" : "Normal"),
      createdAt: new Date().toISOString(),
      messages: transcript.length,
      slot: input.slot,
      ticket,
    },
  });
}
