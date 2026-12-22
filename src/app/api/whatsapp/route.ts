import { bestArticle } from "@/data/articles";
import { writeReply } from "@/lib/ai-config";

/**
 * WhatsApp Cloud API webhook: answers from the same Help Center as the Messenger.
 *
 *   WHATSAPP_VERIFY_TOKEN     token you enter in the Meta developer console (webhook verification)
 *   WHATSAPP_TOKEN            permanent access token (to send replies)
 *   WHATSAPP_PHONE_NUMBER_ID  the business phone number id
 *
 * Without WHATSAPP_TOKEN the route runs as a dry run and returns the reply it would send,
 * so it can be tested with curl. Conversation memory would live in a
 * database keyed by the sender's number in production.
 */

export async function GET(req: Request) {
  const url = new URL(req.url);
  const expected = process.env.WHATSAPP_VERIFY_TOKEN;
  if (
    expected &&
    url.searchParams.get("hub.mode") === "subscribe" &&
    url.searchParams.get("hub.verify_token") === expected
  ) {
    return new Response(url.searchParams.get("hub.challenge") ?? "", { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

interface IncomingMessage {
  from?: string;
  type?: string;
  text?: { body?: string };
}

export async function POST(req: Request) {
  const payload = await req.json().catch(() => null);
  const message: IncomingMessage | undefined = payload?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  const text = message?.type === "text" ? message.text?.body?.slice(0, 1500) : undefined;
  if (!message?.from || !text) return Response.json({ ok: true, ignored: true });

  const reply =
    (await writeReply([{ role: "user", content: text }])) ??
    bestArticle(text)?.answer ??
    "I'm not sure about that one. Reply PERSON and someone on our team will help you here.";

  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) {
    return Response.json({ ok: true, dryRun: true, to: message.from, reply });
  }

  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to: message.from, type: "text", text: { body: reply } }),
  });
  if (!res.ok) console.error("[whatsapp] send failed:", res.status, await res.text());
  return Response.json({ ok: res.ok });
}
