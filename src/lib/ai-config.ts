import { createAnthropic } from "@ai-sdk/anthropic";
import { gateway } from "ai";

/**
 * Picks a Claude model from optional env vars. With no key set the app runs in demo mode,
 * where answers come straight from the built-in FAQ matcher.
 *
 *   AI_GATEWAY_API_KEY  -> Vercel AI Gateway (CHAT_MODEL, default "anthropic/claude-haiku-5-5")
 *   ANTHROPIC_API_KEY   -> Anthropic directly (CHAT_MODEL, default "claude-haiku-5-5")
 */
const DEFAULT_MODEL = "claude-haiku-5-5";

export function getModel() {
  const configured = process.env.CHAT_MODEL?.trim();
  if (process.env.AI_GATEWAY_API_KEY) {
    const id = configured || `anthropic/${DEFAULT_MODEL}`;
    return { model: gateway(id), label: id, provider: "Vercel AI Gateway" };
  }
  if (process.env.ANTHROPIC_API_KEY) {
    const id = configured?.replace(/^anthropic\//, "") || DEFAULT_MODEL;
    const anthropic = createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    return { model: anthropic(id), label: id, provider: "Anthropic" };
  }
  return null;
}

/**
 * Short support replies don't need deep reasoning, so run Claude at low effort.
 * Thinking tokens count toward maxOutputTokens, so callers leave room for them.
 */
export const providerOptions = { anthropic: { effort: "low" as const } };

export function getMode() {
  const m = getModel();
  return m ? { mode: "ai" as const, model: m.label, provider: m.provider } : { mode: "demo" as const };
}
