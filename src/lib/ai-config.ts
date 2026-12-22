import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { gateway, generateText, type ModelMessage } from "ai";
import { ASSISTANT_INSTRUCTIONS } from "./assistant";

const DEFAULT_CLAUDE = "claude-haiku-5-5";
const DEFAULT_OPENAI = "gpt-5.4-mini";

/**
 * Picks a model from optional env vars. With no key set, the assistant replies with the
 * short answers written in the Help Center.
 *
 *   AI_GATEWAY_API_KEY  -> Vercel AI Gateway
 *   ANTHROPIC_API_KEY   -> Anthropic
 *   OPENAI_API_KEY      -> OpenAI
 *
 * CHAT_MODEL overrides the default. It is ignored if it names another provider's model.
 */
function getModel() {
  const configured = process.env.CHAT_MODEL?.trim();
  const isClaude = configured ? /claude/i.test(configured) : false;

  if (process.env.AI_GATEWAY_API_KEY) {
    if (!configured) return gateway(`anthropic/${DEFAULT_CLAUDE}`);
    return gateway(configured.includes("/") ? configured : `${isClaude ? "anthropic" : "openai"}/${configured}`);
  }
  if (process.env.ANTHROPIC_API_KEY) {
    return createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY })(
      isClaude ? configured!.replace(/^anthropic\//, "") : DEFAULT_CLAUDE,
    );
  }
  if (process.env.OPENAI_API_KEY) {
    return createOpenAI({ apiKey: process.env.OPENAI_API_KEY })(
      configured && !isClaude ? configured.replace(/^openai\//, "") : DEFAULT_OPENAI,
    );
  }
  return null;
}

/** A reply written from the Help Center, or null when there is no model, no answer or an error. */
export async function writeReply(messages: ModelMessage[], signal?: AbortSignal): Promise<string | null> {
  const model = getModel();
  if (!model) return null;
  try {
    const timeout = AbortSignal.timeout(8_000);
    const { text } = await generateText({
      model,
      instructions: ASSISTANT_INSTRUCTIONS,
      messages,
      // Thinking counts toward this limit, so leave room beyond a short reply.
      maxOutputTokens: 2000,
      maxRetries: 0,
      providerOptions: { anthropic: { effort: "low" as const } },
      abortSignal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    const reply = text.trim();
    return !reply || reply.includes("UNSURE") ? null : reply;
  } catch (error) {
    console.error("[assistant] using the written answer:", error instanceof Error ? error.message : error);
    return null;
  }
}
