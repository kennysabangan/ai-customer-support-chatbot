import { streamText } from "ai";
import { z } from "zod";
import { getModel, providerOptions, type Mode } from "@/lib/ai-config";
import { buildSystemPrompt, planReply } from "@/lib/responder";
import { scenarioById } from "@/lib/scenarios";
import { streamWords } from "@/lib/simulate";

export const maxDuration = 30;

/** If the model hasn't produced a token by then, the reviewed answer is streamed instead. */
const FIRST_TOKEN_TIMEOUT_MS = 12_000;

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(4000) }))
    .min(1)
    .max(60),
  scenarioId: z.enum(["billing", "webhooks", "sso", "upgrade"]).nullish(),
  completed: z.array(z.enum(["credit", "replay", "sso-guide", "upgrade", "escalate"])).max(5).default([]),
});

function toStream(source: AsyncIterable<string>) {
  const encoder = new TextEncoder();
  const iterator = source[Symbol.asyncIterator]();
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await iterator.next();
      if (done) controller.close();
      else controller.enqueue(encoder.encode(value));
    },
    async cancel() {
      await iterator.return?.();
    },
  });
}

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== "user") {
    return Response.json({ error: "Expected messages ending with a user message." }, { status: 400 });
  }
  const { scenarioId, completed } = parsed.data;
  // Trim old turns, but always start on a user message.
  const recent = parsed.data.messages.slice(-12);
  const messages = recent.slice(recent.findIndex((m) => m.role === "user"));

  const plan = planReply(messages, { scenarioId, completed });
  const respond = (source: AsyncIterable<string>, mode: Mode) =>
    new Response(toStream(source), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Chat-Mode": mode,
        "X-Chat-Meta": encodeURIComponent(JSON.stringify(plan.meta)),
      },
    });

  const selected = getModel();
  if (!selected) return respond(streamWords(plan.text, req.signal), "simulated");

  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), FIRST_TOKEN_TIMEOUT_MS);
  try {
    let failed = false;
    const result = streamText({
      model: selected.model,
      instructions: buildSystemPrompt(plan, scenarioId ? scenarioById.get(scenarioId) : undefined),
      messages,
      maxOutputTokens: 4000,
      maxRetries: 1,
      providerOptions,
      abortSignal: AbortSignal.any([req.signal, timeout.signal]),
      onError: ({ error }) => {
        failed = true;
        console.error("[chat] model error:", error instanceof Error ? error.message : error);
      },
    });
    const iterator = result.textStream[Symbol.asyncIterator]();
    // Wait for the first token so a bad key, refusal or outage can still fall back cleanly.
    const first = await iterator.next();
    clearTimeout(timer);
    if (first.done || !first.value) throw new Error("Model returned no text");

    async function* live() {
      yield first.value as string;
      try {
        for (let next = await iterator.next(); !next.done; next = await iterator.next()) yield next.value;
      } catch {
        failed = true;
      }
      // Dropped halfway: finish with the reviewed answer rather than a cut-off sentence.
      if (failed && !req.signal.aborted) {
        yield "\n\nMy connection dropped there, so here is the full answer:\n\n";
        yield* streamWords(plan.text, req.signal);
      }
    }
    return respond(live(), "live");
  } catch (error) {
    clearTimeout(timer);
    console.error("[chat] using reviewed answer:", error instanceof Error ? error.message : error);
    return respond(streamWords(plan.text, req.signal), "simulated");
  }
}
