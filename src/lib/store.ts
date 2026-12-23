"use client";

import { useSyncExternalStore } from "react";
import { seedConversations } from "@/data/conversations";
import { firstName, ME, teammate, VISITOR } from "@/data/people";
import { handoffNote, planReply, TALK_TO_PERSON } from "./assistant";
import type { Card, Conversation, Message } from "./types";

/**
 * One in-memory store shared by the Messenger and the Inbox, so a conversation started on the
 * store website is the same one the team sees. In production this would be a database.
 */
export type Screen =
  | { name: "home" | "messages" | "help" }
  | { name: "chat"; id: string | null }
  | { name: "article"; slug: string };

interface State {
  conversations: Conversation[];
  messengerOpen: boolean;
  screen: Screen;
  /** The conversation selected in the Inbox. */
  selected: string;
}

const initial: State = {
  conversations: seedConversations,
  messengerOpen: false,
  screen: { name: "home" },
  selected: "marcus-open",
};

let state = initial;
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => select(state),
    () => select(initial),
  );
}

const find = (id: string) => state.conversations.find((c) => c.id === id);

/** Updates one conversation. `top` moves it to the top of every list. */
function patch(id: string, change: (c: Conversation) => Partial<Conversation>, top = false) {
  const current = find(id);
  if (!current) return;
  const next = { ...current, ...change(current) };
  set({
    conversations: top
      ? [next, ...state.conversations.filter((c) => c.id !== id)]
      : state.conversations.map((c) => (c.id === id ? next : c)),
  });
}

let counter = 0;
const uid = () => `m${++counter}`;
const now = () => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function add(id: string, message: Omit<Message, "id" | "time">, change: Partial<Conversation> = {}) {
  patch(id, (c) => ({ time: "Now", messages: [...c.messages, { id: uid(), time: now(), ...message }], ...change }), true);
}

/* ---------- Messenger ---------- */

export const openMessenger = (screen?: Screen) => set({ messengerOpen: true, ...(screen && { screen }) });
export const closeMessenger = () => set({ messengerOpen: false });
export const go = (screen: Screen) => set({ screen });

export function markReadByCustomer(id: string) {
  if (find(id)?.unreadByCustomer) patch(id, () => ({ unreadByCustomer: false }));
}

/** Sends a message from the shopper, starting a new conversation when there isn't one yet. */
export function sendFromCustomer(id: string | null, text: string, image?: string) {
  let target = id;
  if (!target) {
    target = `visitor-${uid()}`;
    const conversation: Conversation = {
      id: target, customerId: VISITOR.id, visitor: true, title: text || "Photo",
      started: `Today, ${now()}`, time: "Now", status: "open", assignee: null, handedOff: false, messages: [],
    };
    set({ conversations: [conversation, ...state.conversations], messengerOpen: true, screen: { name: "chat", id: target } });
  }
  const conversation = find(target)!;
  add(target, { from: "customer", text: text || undefined, image }, {
    status: "open", resolvedBy: undefined, unreadByTeam: conversation.handedOff,
  });
  if (!conversation.handedOff) queueReply(target, text, !!image);
}

/** Replies run one after another, so a quick second message is answered too. */
const queues = new Map<string, Promise<void>>();
function queueReply(id: string, text: string, hasImage: boolean) {
  const next = (queues.get(id) ?? Promise.resolve()).then(() => respond(id, text, hasImage));
  queues.set(id, next.catch(() => patch(id, () => ({ typing: false }))));
}

async function say(id: string, message: Omit<Message, "id" | "time" | "from">, delay = 1100) {
  patch(id, () => ({ typing: true }));
  await wait(delay);
  // Someone on the team may have stepped in while the assistant was typing.
  if (find(id)?.handedOff) return patch(id, () => ({ typing: false }));
  add(id, { from: "ai", ...message }, { typing: false });
}

async function respond(id: string, text: string, hasImage: boolean) {
  const conversation = find(id);
  if (!conversation || conversation.handedOff) return;
  if (hasImage && !text) {
    return say(id, {
      text: "Thanks for the photo. Did something arrive damaged, or would you like to send it back?",
      chips: ["It arrived damaged", "How do I return an item?", TALK_TO_PERSON],
    });
  }

  const reply = planReply(text, conversation.messages);
  if (reply.approveRefund) {
    const refund = conversation.messages.findLast((m) => m.card?.kind === "refund" && m.card.status === "open");
    if (refund) completeCard(id, refund.id, { kind: "refund", status: "done" });
    return;
  }

  let bubbles = reply.bubbles;
  let extra: Partial<Message> = { chips: reply.chips, offersPerson: reply.offersPerson };
  if (reply.open) {
    patch(id, () => ({ typing: true }));
    const written = await askModel(conversation.messages);
    if (written) {
      bubbles = [written];
      extra = { chips: ["Thanks!", TALK_TO_PERSON] };
    }
  }

  for (const [i, bubble] of bubbles.entries()) {
    const last = i === bubbles.length - 1;
    await say(id, { text: bubble, ...(last && !reply.card ? extra : {}) }, i ? 900 : 1100);
  }
  if (reply.card) await say(id, { card: reply.card, ...extra }, 500);
  if (reply.handoff) handOff(id);
  else if (reply.resolved) resolveByAi(id);
}

async function askModel(messages: Message[]): Promise<string | null> {
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: messages
          .filter((m) => m.text && (m.from === "customer" || m.from === "ai"))
          .slice(-10)
          .map((m) => ({ role: m.from === "customer" ? "user" : "assistant", content: m.text!.slice(0, 2000) })),
      }),
      signal: AbortSignal.timeout(9_000),
    });
    return res.ok ? ((await res.json()).reply ?? null) : null;
  } catch {
    return null;
  }
}

function resolveByAi(id: string) {
  const c = find(id);
  if (!c || c.handedOff) return;
  const shown = c.messages.some((m) => m.from === "event" && m.text === "Resolved instantly");
  if (!shown) add(id, { from: "event", text: "Resolved instantly" });
  patch(id, () => ({ status: "resolved", resolvedBy: "ai" }));
}

/** Passes the conversation to the team, with a note so the customer doesn't have to repeat anything. */
function handOff(id: string) {
  const c = find(id);
  if (!c || c.handedOff) return;
  add(id, { from: "note", text: handoffNote(firstName(VISITOR.name), c.messages) });
  add(id, { from: "event", text: `${firstName(teammate(ME).name)} has your conversation and will reply here` }, {
    handedOff: true, assignee: ME, status: "open", resolvedBy: undefined, unreadByTeam: true,
  });
  set({ selected: id });
}

/** "Talk to a person" from any screen. */
export function talkToPerson(id: string | null) {
  sendFromCustomer(id, TALK_TO_PERSON);
}

const FOLLOW_UP: Record<Card["kind"], string> = {
  refund: "All done, Emma. Is there anything else I can help with?",
  address: "All set. We'll send order #4836 to your new address and email you when it's on its way.",
  return: "Your label is on its way to emma.carter@example.com. Drop the package at any post office within 14 days.",
  order: "",
};

/** The shopper tapped the button on a card. Each card can only be completed once. */
export function completeCard(id: string, messageId: string, card: Card) {
  const message = find(id)?.messages.find((m) => m.id === messageId);
  if (!message?.card || message.card.status !== "open") return;
  patch(id, (c) => ({
    status: c.handedOff ? c.status : "open",
    messages: c.messages.map((m) => (m.id === messageId ? { ...m, card, chips: card.kind === "order" ? m.chips : undefined } : m)),
  }));
  if (find(id)?.handedOff) return;
  const text = card.status === "done" ? FOLLOW_UP[card.kind] : "No problem, I've left everything as it is. Let me know if you change your mind.";
  const next = (queues.get(id) ?? Promise.resolve()).then(async () => {
    await wait(card.status === "done" ? 900 : 200);
    if (card.kind === "order") return resolveByAi(id);
    await say(id, { text, chips: ["Thanks!", TALK_TO_PERSON] });
    if (card.status === "done") resolveByAi(id);
  });
  queues.set(id, next);
}

/* ---------- Inbox ---------- */

export function selectConversation(id: string) {
  set({ selected: id });
  if (find(id)?.unreadByTeam) patch(id, () => ({ unreadByTeam: false }));
}

export function replyFromTeam(id: string, text: string, asNote: boolean) {
  const c = find(id);
  if (!c) return;
  if (asNote) {
    add(id, { from: "note", author: ME, text }, { time: c.time });
    return;
  }
  // Stepping in takes the conversation over from the assistant.
  add(id, { from: "agent", author: ME, text }, {
    handedOff: true, typing: false, assignee: c.assignee ?? ME, status: "open", resolvedBy: undefined,
    unreadByTeam: false, unreadByCustomer: c.visitor,
  });
}

export const assign = (id: string, assignee: string | null) => patch(id, () => ({ assignee, handedOff: true }));
export const closeConversation = (id: string) => patch(id, () => ({ status: "resolved", resolvedBy: "team" }));
export const reopenConversation = (id: string) => patch(id, () => ({ status: "open", resolvedBy: undefined }));

/* ---------- Derived ---------- */

/** Notes are for the team only and must never reach the customer. */
export const publicMessages = (c: Conversation) => c.messages.filter((m) => m.from !== "note");

const lastSpoken = (c: Conversation) => c.messages.findLast((m) => m.from !== "note" && m.from !== "event");

export function preview(c: Conversation) {
  const m = lastSpoken(c);
  if (!m) return c.title;
  if (m.image && !m.text) return "Sent a photo";
  if (m.card) return { refund: "Refund $49.00 to your card", order: "Order #4821 is out for delivery", address: "Update delivery address", return: "Start a return" }[m.card.kind];
  return m.text ?? c.title;
}

export type Tone = "ai" | "waiting" | "quiet";
export function label(c: Conversation): { text: string; tone: Tone } {
  if (c.status === "resolved") {
    return c.resolvedBy === "ai"
      ? { text: "Resolved by AI", tone: "ai" }
      : { text: `Resolved by ${c.assignee && c.assignee !== ME ? firstName(teammate(c.assignee).name) : "you"}`, tone: "quiet" };
  }
  if (!c.handedOff) return { text: "Chatting with AI", tone: "quiet" };
  if (lastSpoken(c)?.from === "agent") return { text: "Waiting for customer", tone: "quiet" };
  if (c.assignee && c.assignee !== ME) return { text: `Waiting for ${firstName(teammate(c.assignee).name)}`, tone: "quiet" };
  return { text: c.assignee ? "Waiting for you" : "Not assigned yet", tone: "waiting" };
}

export const waitingCount = (s: State) => s.conversations.filter((c) => c.unreadByTeam && c.status === "open").length;
export const unreadForCustomer = (s: State) => s.conversations.filter((c) => c.visitor && c.unreadByCustomer).length;
