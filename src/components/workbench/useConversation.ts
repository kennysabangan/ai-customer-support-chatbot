"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { actions, type ActionId } from "@/lib/actions";
import type { Mode } from "@/lib/ai-config";
import { planReply, type ChatMessage, type ChatMeta } from "@/lib/responder";
import { scenarioById, type ScenarioId } from "@/lib/scenarios";
import { streamWords } from "@/lib/simulate";

export interface Message extends ChatMessage {
  id: string;
  meta?: ChatMeta;
  streaming?: boolean;
  actionState?: "open" | "running" | "done" | "declined";
}

let counter = 0;
const nextId = () => `m${++counter}`;

/** A finished first exchange, so the page has a real conversation before any request is made. */
function seed(scenarioId: ScenarioId): Message[] {
  const user = { role: "user" as const, content: scenarioById.get(scenarioId)!.opening };
  const { text, meta } = planReply([user], { scenarioId });
  return [
    { id: "seed-user", ...user },
    { id: "seed-reply", role: "assistant", content: text, meta, actionState: meta.action ? "open" : undefined },
  ];
}

const INITIAL_SCENARIO: ScenarioId = "billing";

const toHistory = (messages: Message[]): ChatMessage[] =>
  messages
    .filter((m) => m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.replace(/\s?\[\d+\]/g, "").trim().slice(0, 4000) }));

export function useConversation() {
  const [scenarioId, setScenarioId] = useState<ScenarioId | null>(INITIAL_SCENARIO);
  const [messages, setMessages] = useState<Message[]>(() => seed(INITIAL_SCENARIO));
  const [completed, setCompleted] = useState<ActionId[]>([]);
  const [ticketNumber, setTicketNumber] = useState<string | null>(null);
  const [status, setStatus] = useState<{ mode: Mode; model?: string }>({ mode: "simulated" });
  const run = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/status", { signal: controller.signal })
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => {});
    return () => controller.abort();
  }, []);
  useEffect(() => () => run.current?.abort(), []);

  const busy = messages.some((m) => m.streaming || m.actionState === "running");

  const patch = useCallback((id: string, change: Partial<Message>) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...change } : m)));
  }, []);

  /** Ends any reply in progress and returns a signal for the next one. */
  const begin = useCallback(() => {
    run.current?.abort();
    run.current = new AbortController();
    return run.current.signal;
  }, []);

  const reply = useCallback(
    async (history: Message[], text: string, scenario: ScenarioId | null, done: ActionId[]) => {
      const signal = begin();
      const user: Message = { id: nextId(), role: "user", content: text };
      const id = nextId();
      // Only the newest card can be approved, so nothing can be issued twice.
      const settled = history.map((m) => (m.actionState === "open" ? { ...m, actionState: undefined } : m));
      const thread = [...settled, user];
      setMessages([...thread, { id, role: "assistant", content: "", streaming: true }]);

      const payload = toHistory(thread);
      const finish = (content: string, meta: ChatMeta) =>
        patch(id, { content, meta, streaming: false, actionState: meta.action ? "open" : undefined });

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: payload.slice(-40), scenarioId: scenario, completed: done }),
          signal,
        });
        if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
        const meta = JSON.parse(decodeURIComponent(res.headers.get("X-Chat-Meta")!)) as ChatMeta;
        patch(id, { meta });
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let content = "";
        for (;;) {
          const { done: end, value } = await reader.read();
          if (end) break;
          content += value;
          if (signal.aborted) return;
          patch(id, { content });
        }
        if (!content.trim()) throw new Error("Empty reply");
        finish(content, meta);
      } catch {
        if (signal.aborted) return;
        // Offline or the server failed: the same planner runs in the browser.
        const plan = planReply(payload, { scenarioId: scenario, completed: done });
        let content = "";
        for await (const part of streamWords(plan.text, signal)) {
          content += part;
          patch(id, { content, meta: plan.meta });
        }
        if (!signal.aborted) finish(plan.text, plan.meta);
      }
    },
    [begin, patch],
  );

  const send = useCallback(
    (raw: string) => {
      const text = raw.trim().slice(0, 2000);
      if (!text || busy) return;
      void reply(messages, text, scenarioId, completed);
    },
    [busy, completed, messages, reply, scenarioId],
  );

  const startScenario = useCallback(
    (id: ScenarioId) => {
      setScenarioId(id);
      setCompleted([]);
      setTicketNumber(null);
      void reply([], scenarioById.get(id)!.opening, id, []);
    },
    [reply],
  );

  const reset = useCallback(() => {
    run.current?.abort();
    setScenarioId(null);
    setCompleted([]);
    setTicketNumber(null);
    setMessages([]);
  }, []);

  /** Stops the current reply and keeps what has been written so far. */
  const stop = useCallback(() => {
    run.current?.abort();
    setMessages((prev) =>
      prev.map((m) => (m.streaming ? { ...m, streaming: false, content: m.content || "Stopped." } : m)),
    );
  }, []);

  const say = useCallback(
    async (text: string, meta: Partial<ChatMeta>, signal: AbortSignal) => {
      const id = nextId();
      setMessages((prev) => [...prev, { id, role: "assistant", content: "", streaming: true }]);
      let content = "";
      for await (const part of streamWords(text, signal)) {
        content += part;
        patch(id, { content });
      }
      if (signal.aborted) return;
      patch(id, {
        content: text,
        streaming: false,
        meta: { query: "", sources: [], confidence: 0, resolved: true, action: null, quickReplies: [], ...meta },
      });
    },
    [patch],
  );

  const approve = useCallback(
    async (messageId: string, action: ActionId) => {
      if (busy) return;
      const signal = begin();
      patch(messageId, { actionState: "running" });
      await new Promise((r) => setTimeout(r, 1100));
      if (signal.aborted) return;
      patch(messageId, { actionState: "done" });
      setCompleted((prev) => [...prev, action]);
      await say(actions[action].followUp, { quickReplies: actions[action].quickReplies }, signal);
    },
    [begin, busy, patch, say],
  );

  const decline = useCallback((messageId: string) => patch(messageId, { actionState: "declined" }), [patch]);

  const ticketCreated = useCallback(
    (number: string, team: string) => {
      const signal = begin();
      setTicketNumber(number);
      setCompleted((prev) => [...prev.filter((a) => a !== "escalate"), "escalate"]);
      setMessages((prev) =>
        prev.map((m) =>
          m.streaming
            ? { ...m, streaming: false }
            : m.meta?.action === "escalate" && m.actionState !== "done"
              ? { ...m, actionState: "done" }
              : m,
        ),
      );
      void say(
        `I've opened ticket **${number}** with ${team}. They have the full summary, so you won't need to repeat anything. You'll get their reply here and by email.`,
        {},
        signal,
      );
    },
    [begin, say],
  );

  /** Sources behind the most recent answer that used the knowledge base. */
  const latest = useMemo(
    () => messages.findLast((m) => m.role === "assistant" && m.meta && m.meta.query),
    [messages],
  );
  const replies = messages.filter((m) => m.role === "assistant" && m.content).length;
  const citedArticles = useMemo(() => {
    const ids = new Set<string>();
    for (const m of messages) {
      for (const [, n] of m.content.matchAll(/\[(\d+)\]/g)) {
        const source = m.meta?.sources[Number(n) - 1];
        if (source) ids.add(source.articleId);
      }
    }
    return [...ids];
  }, [messages]);

  return {
    scenarioId,
    messages,
    completed,
    ticketNumber,
    status,
    busy,
    latest,
    replies,
    citedArticles,
    history: toHistory,
    send,
    startScenario,
    reset,
    stop,
    approve,
    decline,
    ticketCreated,
  };
}

export type Conversation = ReturnType<typeof useConversation>;
