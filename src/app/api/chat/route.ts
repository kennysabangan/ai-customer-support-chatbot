import { streamText } from "ai";
import { getModel, providerOptions } from "@/lib/ai-config";
import { buildSystemPrompt, planReply, type ChatMessage } from "@/lib/responder";

export const maxDuration = 30;

const encoder = new TextEncoder();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Streams a canned answer word-by-word so demo mode feels like a live model. */
function streamWords(text: string, signal: AbortSignal) {
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const parts = text.match(/\S+\s*/g) ?? [];
      await sleep(250);
      for (const part of parts) {
        if (signal.aborted) break;
        controller.enqueue(encoder.encode(part));
        await sleep(18 + Math.random() * 22);
      }
      controller.close();
    },
  });
}

function sanitize(input: unknown): ChatMessage[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter(
      (m): m is ChatMessage =>
        m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string",
    )
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }));
}

export async function POST(req: Request) {
  let body: { messages?: unknown; booked?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const messages = sanitize(body.messages);
  if (!messages.length || messages.at(-1)!.role !== "user") {
    return Response.json({ error: "Expected a user message" }, { status: 400 });
  }

  const plan = planReply(messages, body.booked === true);
  const headers = (mode: "ai" | "demo") => ({
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Chat-Mode": mode,
    "X-Chat-Meta": encodeURIComponent(JSON.stringify(plan.meta)),
  });

  const selected = getModel();
  if (!selected || plan.forceFallback) {
    return new Response(streamWords(plan.fallbackText, req.signal), { headers: headers(selected ? "ai" : "demo") });
  }

  try {
    const result = streamText({
      model: selected.model,
      instructions: buildSystemPrompt(plan),
      messages,
      maxOutputTokens: 4000,
      providerOptions,
      abortSignal: req.signal,
      onError: ({ error }) => console.error("[chat] model error:", error),
    });
    const iterator = result.textStream[Symbol.asyncIterator]();
    // Wait for the first token so a bad key or outage can still fall back to the FAQ answer.
    const first = await iterator.next();
    if (first.done || !first.value) throw new Error("Model returned no text");

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        controller.enqueue(encoder.encode(first.value));
        try {
          for (let next = await iterator.next(); !next.done; next = await iterator.next()) {
            controller.enqueue(encoder.encode(next.value));
          }
        } catch (error) {
          console.error("[chat] stream interrupted:", error);
        }
        controller.close();
      },
    });
    return new Response(stream, { headers: headers("ai") });
  } catch (error) {
    console.error("[chat] falling back to FAQ matcher:", error);
    return new Response(streamWords(plan.fallbackText, req.signal), { headers: headers("demo") });
  }
}
