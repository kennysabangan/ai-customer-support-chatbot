"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ChatMeta } from "@/lib/responder";

export type Mode = "ai" | "demo";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  meta?: ChatMeta;
  streaming?: boolean;
  form?: "open" | "submitted" | "dismissed";
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  need: string;
  status: "New" | "Handoff" | "Sample";
  priority: "High" | "Normal";
  createdAt: string;
  /** Fixed label for sample leads (avoids time-dependent values during prerender). */
  agoLabel?: string;
  messages: number;
}

export interface LeadInput {
  name: string;
  email: string;
  need: string;
}

interface ChatContextValue {
  messages: Message[];
  busy: boolean;
  mode: Mode;
  modelLabel?: string;
  leads: Lead[];
  freshLeadId: string | null;
  widgetOpen: boolean;
  setWidgetOpen: (open: boolean) => void;
  send: (text: string) => Promise<void>;
  openWithMessage: (text: string) => void;
  submitLead: (messageId: string, input: LeadInput) => Promise<string | null>;
  dismissForm: (messageId: string) => void;
  clearLeads: () => void;
  resetChat: () => void;
  suggestedNeed: string;
}

const ChatContext = createContext<ChatContextValue | null>(null);

const LEADS_KEY = "halden-demo-leads-v1";
const uid = () => Math.random().toString(36).slice(2, 10);

const sampleLeads: Lead[] = [
  {
    id: "sample-1",
    name: "Dana Whitfield",
    email: "dana.w@example.com",
    need: "Furnace short-cycling, wants a diagnostic Thursday morning",
    status: "Sample",
    priority: "Normal",
    createdAt: "",
    agoLabel: "47m ago",
    messages: 6,
  },
  {
    id: "sample-2",
    name: "Marcus Lee",
    email: "marcus.lee@example.com",
    need: "Quote for a heat pump replacement + rebate info",
    status: "Sample",
    priority: "Normal",
    createdAt: "",
    agoLabel: "3h ago",
    messages: 9,
  },
];

const welcome: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm Halden's virtual assistant. Ask me about repairs, pricing, maintenance plans or new systems, and I can get a technician booked for you.",
};

function looksLikeContactOnly(text: string) {
  return /@|\d{3}[\s.-]?\d{4}|my name is/i.test(text) && text.split(/\s+/).length < 14;
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<Mode>("demo");
  const [modelLabel, setModelLabel] = useState<string>();
  const [leads, setLeads] = useState<Lead[]>(sampleLeads);
  const [freshLeadId, setFreshLeadId] = useState<string | null>(null);
  const [widgetOpen, setWidgetOpen] = useState(false);
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);
  const hydrated = useRef(false);
  const leadCapturedRef = useRef(false);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then((s: { mode: Mode; model?: string }) => {
        setMode(s.mode);
        setModelLabel(s.model);
      })
      .catch(() => {});
    // Restore leads from earlier visits after hydration (the page itself is static).
    queueMicrotask(() => {
      try {
        const stored = localStorage.getItem(LEADS_KEY);
        if (stored) setLeads([...(JSON.parse(stored) as Lead[]), ...sampleLeads]);
      } catch {}
      hydrated.current = true;
    });
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem(LEADS_KEY, JSON.stringify(leads.filter((l) => l.status !== "Sample")));
    } catch {}
  }, [leads]);

  const suggestedNeed = useMemo(() => {
    const userTurns = messages.filter((m) => m.role === "user" && !looksLikeContactOnly(m.content));
    return userTurns.at(-1)?.content.slice(0, 160) ?? "";
  }, [messages]);

  const createLead = useCallback(async (payload: LeadInput & { phone?: string; handoff?: boolean }) => {
    const transcript = messagesRef.current
      .filter((m) => m.id !== "welcome")
      .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, transcript }),
    });
    const data = await res.json();
    if (!data.ok) return data.error as string;
    leadCapturedRef.current = true;
    setLeads((prev) => [data.lead as Lead, ...prev]);
    setFreshLeadId(data.lead.id);
    setTimeout(() => setFreshLeadId(null), 2400);
    return null;
  }, []);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || busy) return;
      setBusy(true);
      const userMsg: Message = { id: uid(), role: "user", content: text };
      const botId = uid();
      // Close any open lead form once the conversation moves on.
      const history = messagesRef.current.map((m) => (m.form === "open" ? { ...m, form: "dismissed" as const } : m));
      setMessages([...history, userMsg, { id: botId, role: "assistant", content: "", streaming: true }]);

      const payload = [...history, userMsg]
        .filter((m) => m.id !== "welcome" && m.content)
        .map(({ role, content }) => ({ role, content }));

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: payload, leadCaptured: leadCapturedRef.current }),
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
            m.id === botId ? { ...m, content: acc, streaming: false, meta, form: meta.showLeadForm ? "open" : undefined } : m,
          ),
        );

        if (meta.lead?.email) {
          const need =
            messagesRef.current.filter((m) => m.role === "user" && !looksLikeContactOnly(m.content)).at(-1)?.content ??
            "General inquiry from chat";
          await createLead({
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
                  content: "Sorry, I lost my connection for a moment. Please try again, or call (555) 014-2290.",
                }
              : m,
          ),
        );
      } finally {
        setBusy(false);
      }
    },
    [busy, createLead],
  );

  const submitLead = useCallback(
    async (messageId: string, input: LeadInput) => {
      const msg = messagesRef.current.find((m) => m.id === messageId);
      const error = await createLead({ ...input, handoff: msg?.meta?.handoff });
      if (error) return error;
      const first = input.name.trim().split(/\s+/)[0];
      setMessages((prev) => [
        ...prev.map((m) => (m.id === messageId ? { ...m, form: "submitted" as const } : m)),
        {
          id: uid(),
          role: "assistant",
          content: msg?.meta?.handoff
            ? `Thanks, ${first}. I've flagged this for a team member, and a dispatcher will reach out at ${input.email} shortly. If it's urgent, call (555) 014-2290 any time.`
            : `You're all set, ${first}! Our dispatcher will confirm a time at ${input.email} within 15 minutes during business hours. Anything else I can help with?`,
        },
      ]);
      return null;
    },
    [createLead],
  );

  const dismissForm = useCallback((messageId: string) => {
    setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, form: "dismissed" as const } : m)));
  }, []);

  const openWithMessage = useCallback(
    (text: string) => {
      setWidgetOpen(true);
      void send(text);
    },
    [send],
  );

  const value: ChatContextValue = {
    messages,
    busy,
    mode,
    modelLabel,
    leads,
    freshLeadId,
    widgetOpen,
    setWidgetOpen,
    send,
    openWithMessage,
    submitLead,
    dismissForm,
    clearLeads: () => setLeads(sampleLeads),
    resetChat: () => {
      leadCapturedRef.current = false;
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
