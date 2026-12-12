import { z } from "zod";

/**
 * Lead intake endpoint. In this demo it validates and echoes the lead back so the
 * on-screen Leads panel can show it. In production this is where you would forward
 * the lead to a CRM (HubSpot, GoHighLevel), a dispatch tool, Slack or email.
 */
const LeadSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.email().max(120),
  need: z.string().trim().min(2).max(300),
  phone: z.string().trim().max(30).optional(),
  handoff: z.boolean().optional(),
  transcript: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) })).max(40).optional(),
});

export async function POST(req: Request) {
  const parsed = LeadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ ok: false, error: "Please add a name, a valid email and what you need." }, { status: 422 });
  }
  const lead = parsed.data;
  const urgent = /no heat|no cool|not (heating|cooling)|leak|gas|carbon|emergency|urgent|asap/i.test(lead.need);
  return Response.json({
    ok: true,
    lead: {
      id: crypto.randomUUID(),
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      need: lead.need,
      status: lead.handoff ? "Handoff" : "New",
      priority: urgent ? "High" : "Normal",
      createdAt: new Date().toISOString(),
      messages: lead.transcript?.length ?? 0,
    },
  });
}
