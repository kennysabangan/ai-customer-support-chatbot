import { createOpenAI } from "@ai-sdk/openai";
import { gateway } from "ai";

/**
 * Picks a model from optional env vars. With no key set the app runs in demo mode,
 * where answers come straight from the built-in FAQ matcher.
 *
 *   AI_GATEWAY_API_KEY  -> Vercel AI Gateway (CHAT_MODEL, default "openai/gpt-5.4-mini")
 *   OPENAI_API_KEY      -> OpenAI directly   (CHAT_MODEL, default "gpt-5.4-mini")
 */
export function getModel() {
  const configured = process.env.CHAT_MODEL?.trim();
  if (process.env.AI_GATEWAY_API_KEY) {
    const id = configured || "openai/gpt-5.4-mini";
    return { model: gateway(id), label: id, provider: "Vercel AI Gateway" };
  }
  if (process.env.OPENAI_API_KEY) {
    const id = configured?.replace(/^openai\//, "") || "gpt-5.4-mini";
    const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });
    return { model: openai(id), label: id, provider: "OpenAI" };
  }
  return null;
}

export function getMode() {
  const m = getModel();
  return m ? { mode: "ai" as const, model: m.label, provider: m.provider } : { mode: "demo" as const };
}
