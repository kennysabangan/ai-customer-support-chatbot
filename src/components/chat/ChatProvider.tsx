"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ChatMeta } from "@/lib/responder";

export type Mode = "ai" | "demo";
export type Channel = "web" | "whatsapp";

export interface TicketInfo {
  number: string;
  summary: string;
  issue: string;
  topics: string[];
  nextStep: string;
  generatedBy: "ai" | "rules";
}

export interface InboxItem {
  id: string;
  type: "lead" | "appointment" | "ticket";
  name: string;
  email: string;
  phone?: string;
  need: string;
  channel: Channel;
  status: "New" | "Booked" | "Open" | "Sample";
  priority: "High" | "Normal";
  createdAt: string;
  /** Fixed label for sample items (avoids time-dependent values during prerender). */
  agoLabel?: string;
  messages: number;
  slot?: { start: string; label: string };
  ticket?: TicketInfo;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  time?: string;
  meta?: ChatMeta;
  streaming?: boolean;
  card?: "book" | "handoff";
  cardState?: "open" | "done" | "dismissed";
  /** Confirmation cards rendered after an action completes. */
  result?: InboxItem;
}

export interface ContactInput {
  name: string;
  email: string;
  need: string;
}

interface ChatContextValue {
  messages: Message[];
  busy: boolean;
  mode: Mode;
  modelLabel?: string;
  inbox: InboxItem[];
  freshId: string | null;
  widgetOpen: boolean;
  setWidgetOpen: (open: boolean) => void;
  channel: Channel;
  setChannel: (c: Channel) => void;
  rightTab: "inbox" | "kb";
  setRightTab: (t: "inbox" | "kb") => void;
  kbFocus: string | null;
  focusArticle: (id: string) => void;
  usedSourceIds: string[];
  lastSourceIds: string[];
  send: (text: string) => Promise<void>;
  openWithMessage: (text: string) => void;
  openCard: (card: "book" | "handoff") => void;
  submitBooking: (messageId: string, input: ContactInput & { slot: { start: string; label: string } }) => Promise<string | null>;
  submitHandoff: (messageId: string, input: ContactInput) => Promise<string | null>;
  dismissCard: (messageId: string) => void;
  clearInbox: () => void;
  resetChat: () => void;
  suggestedNeed: string;
}

const ChatContext = createContext<ChatContextValue | null>(null);

const INBOX_KEY = "halden-demo-inbox-v2";
const uid = () => Math.random().toString(36).slice(2, 10);
const clock = () => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export const sampleInbox: InboxItem[] = [
  {
    id: "sample-appt",
    type: "appointment",
    name: "Dana Whitfield",
    email: "dana.w@example.com",
    need: "Furnace short-cycling every few minutes",
    channel: "web",
    status: "Sample",
    priority: "Normal",
    createdAt: "",
    agoLabel: "47m ago",
    messages: 6,
    slot: { start: "", label: "Thu · 8–10 AM" },
  },
  {
    id: "sample-ticket",
    type: "ticket",
    name: "Marcus Lee",
    email: "marcus.lee@example.com",
    need: "Rebate eligibility for a 2009 heat pump",
    channel: "whatsapp",
    status: "Sample",
    priority: "Normal",
    createdAt: "",
    agoLabel: "3h ago",
    messages: 9,
    ticket: {
      number: "HLD-1038",
      summary:
        "Customer asked whether replacing a 2009 heat pump qualifies for the utility rebate. The assistant shared the rebate article but couldn't confirm his specific model.",
      issue: "Rebate eligibility for a 2009 heat pump",
      topics: ["Do you install heat pumps, and are there rebates?"],
      nextStep: "Call to schedule a free in-home estimate.",
      generatedBy: "rules",
    },
  },
];

const welcome: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm Halden's virtual assistant. Ask me about repairs, pricing or maintenance plans. I can also book a technician or get you to a person.",
};

function looksLikeContactOnly(text: string) {
  return /@|\d{3}[\s.-]?\d{4}|my name is/i.test(text) && text.split(/\s+/).length < 14;
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<Mode>("demo");
  const [modelLabel, setModelLabel] = useState<string>();
  const [inbox, setInbox] = useState<InboxItem[]>(sampleInbox);
  const [freshId, setFreshId] = useState<string | null>(null);
  const [widgetOpen, setWidgetOpen] = useState(false);
  const [channel, setChannel] = useState<Channel>("web");
  const [rightTab, setRightTab] = useState<"inbox" | "kb">("inbox");
  const [kbFocus, setKbFocus] = useState<string | null>(null);
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);
  const hydrated = useRef(false);
  const bookedRef = useRef(false);
  const channelRef = useRef<Channel>("web");
  useEffect(() => {
    channelRef.current = widgetOpen ? "web" : channel;
  }, [channel, widgetOpen]);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then((s: { mode: Mode; model?: string }) => {
        setMode(s.mode);
        setModelLabel(s.model);
      })
      .catch(() => {});
    // Restore items from earlier visits after hydration (the page itself is static).
    queueMicrotask(() => {
      try {
        const stored = localStorage.getItem(INBOX_KEY);
        if (stored) setInbox([...(JSON.parse(stored) as InboxItem[]), ...sampleInbox]);
      } catch {}
      hydrated.current = true;
    });
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem(INBOX_KEY, JSON.stringify(inbox.filter((l) => l.status !== "Sample").slice(0, 30)));
    } catch {}
  }, [inbox]);

  const { usedSourceIds, lastSourceIds } = useMemo(() => {
    const withSources = messages.filter((m) => m.meta?.sources.length);
    const used = [...new Set(withSources.flatMap((m) => m.meta!.sources.map((s) => s.id)))];
    return { usedSourceIds: used, lastSourceIds: withSources.at(-1)?.meta?.sources.map((s) => s.id) ?? [] };
  }, [messages]);

  const suggestedNeed = useMemo(() => {
    const userTurns = messages.filter(
      (m) => m.role === "user" && !looksLikeContactOnly(m.content) && !/^(talk to|book|i'd like to book)/i.test(m.content),
    );
    return userTurns.at(-1)?.content.slice(0, 160) ?? "";
  }, [messages]);

  const createItem = useCallback(
    async (payload: ContactInput & { type: InboxItem["type"]; phone?: string; slot?: { start: string; label: string } }) => {
      const transcript = messagesRef.current
        .filter((m) => m.id !== "welcome" && m.content)
        .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
      try {
        const res = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, channel: channelRef.current, transcript }),
        });
        const data = await res.json();
        if (!data.ok) return { error: data.error as string };
        const item = data.lead as InboxItem;
        setInbox((prev) => [item, ...prev]);
        setFreshId(item.id);
        setTimeout(() => setFreshId(null), 2400);
        return { item };
      } catch {
        return { error: "Couldn't reach the server. Please try again." };
      }
    },
    [],
  );

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || busy) return;
      setBusy(true);
      const userMsg: Message = { id: uid(), role: "user", content: text, time: clock() };
      const botId = uid();
      // Close any open card once the conversation moves on.
      const history = messagesRef.current.map((m) =>
        m.cardState === "open" ? { ...m, cardState: "dismissed" as const } : m,
      );
      setMessages([...history, userMsg, { id: botId, role: "assistant", content: "", streaming: true }]);

      const payload = [...history, userMsg]
        .filter((m) => m.id !== "welcome" && m.content)
        .map(({ role, content }) => ({ role, content }));

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: payload, booked: bookedRef.current }),
        });
        if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
        const meta = JSON.parse(decodeURIComponent(res.headers.get("X-Chat-Meta") ?? "%7B%7D")) as ChatMeta;
        const resMode = res.headers.get("X-Chat-Mode") as Mode | null;
        if (resMode) setMode(resMode);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let acc = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          setMessages((prev) => prev.map((m) => (m.id === botId ? { ...m, content: acc } : m)));
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botId
              ? {
                  ...m,
                  content: acc,
                  time: clock(),
                  streaming: false,
                  meta,
                  card: meta.action ?? undefined,
                  cardState: meta.action ? "open" : undefined,
                }
              : m,
          ),
        );

        if (meta.lead?.email) {
          const need =
            messagesRef.current.filter((m) => m.role === "user" && !looksLikeContactOnly(m.content)).at(-1)?.content ??
            "General inquiry from chat";
          await createItem({
            type: "lead",
            name: meta.lead.name ?? "Website visitor",
            email: meta.lead.email,
            phone: meta.lead.phone,
            need: need.slice(0, 300),
          });
        }
      } catch {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botId
              ? {
                  ...m,
                  streaming: false,
                  time: clock(),
                  content: "Sorry, I lost my connection for a moment. Please try again, or call (555) 014-2290.",
                }
              : m,
          ),
        );
      } finally {
        setBusy(false);
      }
    },
    [busy, createItem],
  );

  const markDone = (messageId: string) =>
    setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, cardState: "done" as const } : m)));

  const submitBooking: ChatContextValue["submitBooking"] = useCallback(
    async (messageId, input) => {
      const r = await createItem({ ...input, type: "appointment" });
      if (r.error) return r.error;
      bookedRef.current = true;
      const first = input.name.trim().split(/\s+/)[0];
      markDone(messageId);
      setMessages((prev) => [
        ...prev,
        {
          id: uid(),
          role: "assistant",
          time: clock(),
          content: `You're booked, ${first}! A technician will arrive ${input.slot.label.replace(" · ", " between ")}. You'll get a confirmation at ${input.email} and a text with your tech's photo before they arrive.`,
          result: r.item,
        },
      ]);
      return null;
    },
    [createItem],
  );

  const submitHandoff: ChatContextValue["submitHandoff"] = useCallback(
    async (messageId, input) => {
      const r = await createItem({ ...input, type: "ticket" });
      if (r.error) return r.error;
      const first = input.name.trim().split(/\s+/)[0];
      markDone(messageId);
      setMessages((prev) => [
        ...prev,
        {
          id: uid(),
          role: "assistant",
          time: clock(),
          content: `Thanks, ${first}. I've opened ticket ${r.item!.ticket?.number} with a summary of our chat, so the team won't ask you to repeat anything. A dispatcher will reply at ${input.email}${r.item!.priority === "High" ? " right away, and for anything urgent you can call (555) 014-2290" : " within 15 minutes during business hours"}.`,
          result: r.item,
        },
      ]);
      return null;
    },
    [createItem],
  );

  const dismissCard = useCallback((messageId: string) => {
    setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, cardState: "dismissed" as const } : m)));
  }, []);

  /** Quick actions: open a booking or handoff card without a round trip to the model. */
  const openCard = useCallback(
    (card: "book" | "handoff") => {
      if (busy) return;
      const history = messagesRef.current.map((m) =>
        m.cardState === "open" ? { ...m, cardState: "dismissed" as const } : m,
      );
      setMessages([
        ...history,
        {
          id: uid(),
          role: "user",
          time: clock(),
          content: card === "book" ? "Book an appointment" : "Talk to a human",
        },
        {
          id: uid(),
          role: "assistant",
          time: clock(),
          content:
            card === "book"
              ? "Sure! Here are the next open arrival windows. Pick one and I'll reserve it."
              : "No problem. Add your name and email and I'll open a ticket with a summary of our chat for the team.",
          card,
          cardState: "open",
        },
      ]);
    },
    [busy],
  );

  const openWithMessage = useCallback(
    (text: string) => {
      setWidgetOpen(true);
      void send(text);
    },
    [send],
  );

  const focusArticle = useCallback((id: string) => {
    setRightTab("kb");
    setKbFocus(id);
  }, []);

  const value: ChatContextValue = {
    messages,
    busy,
    mode,
    modelLabel,
    inbox,
    freshId,
    widgetOpen,
    setWidgetOpen,
    channel,
    setChannel,
    rightTab,
    setRightTab,
    kbFocus,
    focusArticle,
    usedSourceIds,
    lastSourceIds,
    send,
    openWithMessage,
    openCard,
    submitBooking,
    submitHandoff,
    dismissCard,
    clearInbox: () => setInbox(sampleInbox),
    resetChat: () => {
      bookedRef.current = false;
      setMessages([welcome]);
    },
    suggestedNeed,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used inside <ChatProvider>");
  return ctx;
}
