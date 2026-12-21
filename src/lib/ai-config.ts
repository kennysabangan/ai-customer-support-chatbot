import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { gateway } from "ai";

const DEFAULT_CLAUDE = "claude-haiku-5-5";
const DEFAULT_OPENAI = "gpt-5.4-mini";

/**
 * Picks a model from optional env vars. With no key set the app streams reviewed
 * answers from the knowledge base instead ("simulated" mode).
 *
 *   AI_GATEWAY_API_KEY  -> Vercel AI Gateway (default "anthropic/claude-haiku-5-5")
 *   ANTHROPIC_API_KEY   -> Anthropic         (default "claude-haiku-5-5")
 *   OPENAI_API_KEY      -> OpenAI            (default "gpt-5.4-mini")
 *
 * CHAT_MODEL overrides the default. It is ignored if it names another provider's model.
 */
export function getModel() {
  const configured = process.env.CHAT_MODEL?.trim();
  const isClaude = configured ? /claude/i.test(configured) : false;

  if (process.env.AI_GATEWAY_API_KEY) {
    const id = configured
      ? configured.includes("/")
        ? configured
        : `${isClaude ? "anthropic" : "openai"}/${configured}`
      : `anthropic/${DEFAULT_CLAUDE}`;
    return { model: gateway(id), label: id.split("/").at(-1)! };
  }
  if (process.env.ANTHROPIC_API_KEY) {
    const id = isClaude ? configured!.replace(/^anthropic\//, "") : DEFAULT_CLAUDE;
    return { model: createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY })(id), label: id };
  }
  if (process.env.OPENAI_API_KEY) {
    const id = configured && !isClaude ? configured.replace(/^openai\//, "") : DEFAULT_OPENAI;
    return { model: createOpenAI({ apiKey: process.env.OPENAI_API_KEY })(id), label: id };
  }
  return null;
}

/**
 * Short support replies don't need deep reasoning, so Claude runs at low effort.
 * Thinking tokens count toward maxOutputTokens, so callers leave room for them.
 */
export const providerOptions = { anthropic: { effort: "low" as const } };

export type Mode = "live" | "simulated";

export function getMode(): { mode: Mode; model?: string } {
  const m = getModel();
  return m ? { mode: "live", model: m.label } : { mode: "simulated" };
}
