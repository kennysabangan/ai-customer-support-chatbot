import { z } from "zod";
import { writeReply } from "@/lib/ai-config";

export const maxDuration = 15;

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(12),
});

/** Words an answer to an open question. `reply` is null when the written answer should be used. */
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== "user") {
    return Response.json({ error: "Expected messages ending with a customer message." }, { status: 400 });
  }
  const { messages } = parsed.data;
  const reply = await writeReply(messages.slice(messages.findIndex((m) => m.role === "user")), req.signal);
  return Response.json({ reply }, { headers: { "Cache-Control": "no-store" } });
}
