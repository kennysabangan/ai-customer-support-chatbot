"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { starterQuestions } from "@/lib/knowledge-base";
import { BookIcon, CheckIcon, CloseIcon, SendIcon } from "../icons";
import { useChat, type Message } from "./ChatProvider";
import { LeadForm } from "./LeadForm";

export function ModeBadge({ className = "" }: { className?: string }) {
  const { mode, modelLabel } = useChat();
  const ai = mode === "ai";
  return (
    <span
      title={ai ? `Model: ${modelLabel ?? "configured"}` : "No API key set: answers come from the built-in FAQ matcher"}
      className={`items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
        ai ? "bg-violet-50 text-violet-700 ring-1 ring-violet-200" : "bg-slate-100 text-slate-700 ring-1 ring-slate-200"
      } ${className || "inline-flex"}`}
    >
      <span className={`size-1.5 rounded-full ${ai ? "bg-violet-500" : "bg-slate-500"}`} />
      {ai ? "AI mode" : "Demo mode"}
    </span>
  );
}

function Bubble({ m, isLatest }: { m: Message; isLatest: boolean }) {
  const { send, busy } = useChat();
  if (m.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-line break-words rounded-2xl rounded-br-md bg-brand-700 px-3.5 py-2.5 text-[14px] leading-relaxed text-white">
          {m.content}
        </p>
      </div>
    );
  }
  const typing = m.streaming && !m.content;
  return (
    <div className="flex flex-col items-start gap-2">
      <div className="max-w-[90%] rounded-2xl rounded-bl-md bg-slate-100 px-3.5 py-2.5 text-[14px] leading-relaxed text-slate-800">
        {typing ? (
          <span className="flex items-center gap-1 py-1" aria-label="Assistant is typing">
            <span className="typing-dot" />
            <span className="typing-dot [animation-delay:150ms]" />
            <span className="typing-dot [animation-delay:300ms]" />
          </span>
        ) : (
          <p className="whitespace-pre-line break-words">
            {m.content}
            {m.streaming && <span className="caret" aria-hidden />}
          </p>
        )}
      </div>

      {!m.streaming && m.meta && m.meta.sources.length > 0 && (
        <p className="flex min-w-0 max-w-full items-center gap-1.5 pl-1 text-[11.5px] text-slate-500">
          <BookIcon width={13} height={13} className="shrink-0" />
          <span className="truncate">
            Source: {m.meta.sources[0].category} · {m.meta.sources[0].question}
          </span>
        </p>
      )}

      {m.form === "open" && isLatest && <LeadForm messageId={m.id} handoff={Boolean(m.meta?.handoff)} />}
      {m.form === "submitted" && (
        <p className="flex items-center gap-1.5 pl-1 text-[12px] font-medium text-emerald-700">
          <CheckIcon width={14} height={14} /> Details sent to the Leads inbox
        </p>
      )}

      {isLatest && !m.streaming && m.meta && m.meta.related.length > 0 && m.form !== "open" && (
        <div className="flex max-w-full flex-wrap gap-1.5 pt-0.5">
          {m.meta.related.map((q) => (
            <button
              key={q}
              type="button"
              disabled={busy}
              onClick={() => send(q)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-left text-[12.5px] text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ChatPanel({ variant, onClose }: { variant: "inline" | "widget"; onClose?: () => void }) {
  const { messages, send, busy, resetChat } = useChat();
  const [input, setInput] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const started = messages.length > 1;

  // Scroll the message list itself, never the page.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (variant === "widget" && window.matchMedia("(min-width: 768px)").matches) inputRef.current?.focus();
  }, [variant]);

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || busy) return;
    void send(input);
    setInput("");
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <header className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3">
        <div className="relative shrink-0">
          <Image
            src="/images/dispatcher.webp"
            alt="Halden support team member"
            width={40}
            height={40}
            className="size-10 rounded-full object-cover object-top"
          />
          <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-emerald-500" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold text-slate-900">Halden Assistant</p>
          <p className="truncate text-[12px] text-slate-500">Replies instantly · Humans 24/7</p>
        </div>
        <ModeBadge className="hidden sm:inline-flex" />
        {started && (
          <button
            type="button"
            onClick={resetChat}
            className="rounded-lg px-2 py-1 text-[12px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            Reset
          </button>
        )}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="grid size-9 place-items-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <CloseIcon />
          </button>
        )}
      </header>

      <div
        ref={scroller}
        className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4"
        aria-live="polite"
      >
        {messages.map((m, i) => (
          <Bubble key={m.id} m={m} isLatest={i === messages.length - 1 || (i === messages.length - 2 && m.form === "open")} />
        ))}
        {!started && (
          <div className="pt-1">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Suggested questions</p>
            <div className="flex flex-wrap gap-1.5">
              {starterQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-left text-[13px] font-medium text-brand-800 transition hover:bg-brand-100"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <form onSubmit={submit} className="border-t border-slate-200/80 p-3">
        <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 pl-3.5 focus-within:border-brand-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-100">
          <label htmlFor={`chat-input-${variant}`} className="sr-only">
            Type your question
          </label>
          <textarea
            id={`chat-input-${variant}`}
            ref={inputRef}
            rows={1}
            value={input}
            maxLength={600}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) submit(e);
            }}
            placeholder="Ask about repairs, pricing, booking…"
            className="max-h-28 min-h-[40px] flex-1 resize-none bg-transparent py-2 text-[16px] text-slate-900 outline-none placeholder:text-slate-400 sm:text-[14px]"
          />
          <button
            type="submit"
            disabled={!input.trim() || busy}
            aria-label="Send message"
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-700 text-white transition hover:bg-brand-800 disabled:bg-slate-300"
          >
            <SendIcon width={18} height={18} />
          </button>
        </div>
        <p className="mt-2 px-1 text-center text-[11px] text-slate-400">
          Demo assistant for a fictional business. Don&apos;t share sensitive info.
        </p>
      </form>
    </div>
  );
}
