"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { starterQuestions } from "@/lib/knowledge-base";
import { CalendarIcon, CloseIcon, DoubleCheckIcon, SendIcon, TicketIcon } from "../icons";
import { BookingCard, HandoffCard, ResultCard } from "./ActionCards";
import { useChat, type Message } from "./ChatProvider";
import { Sources } from "./Sources";
import { skinClasses, type Skin } from "./skin";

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

function Typing() {
  return (
    <span className="flex items-center gap-1 py-1" aria-label="Assistant is typing">
      <span className="typing-dot" />
      <span className="typing-dot [animation-delay:150ms]" />
      <span className="typing-dot [animation-delay:300ms]" />
    </span>
  );
}

function Bubble({ m, isLatest, skin }: { m: Message; isLatest: boolean; skin: Skin }) {
  const { send, busy } = useChat();
  const wa = skin === "whatsapp";

  if (m.role === "user") {
    return (
      <div className="flex justify-end">
        <div
          className={
            wa
              ? "max-w-[85%] rounded-lg rounded-tr-none bg-wa-bubble px-2.5 pb-1 pt-1.5 text-[14px] leading-snug text-slate-900 shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]"
              : "max-w-[85%] rounded-2xl rounded-br-md bg-brand-700 px-3.5 py-2.5 text-[14px] leading-relaxed text-white"
          }
        >
          <p className="whitespace-pre-line break-words">{m.content}</p>
          {wa && (
            <p className="mt-0.5 flex items-center justify-end gap-1 text-[11px] text-slate-500">
              {m.time}
              <DoubleCheckIcon width={15} height={15} className="text-sky-500" />
            </p>
          )}
        </div>
      </div>
    );
  }

  const typing = m.streaming && !m.content;
  const showRelated = isLatest && !m.streaming && m.meta && m.meta.related.length > 0 && m.cardState !== "open";
  return (
    <div className="flex flex-col items-start gap-2">
      <div
        className={
          wa
            ? "max-w-[90%] rounded-lg rounded-tl-none bg-white px-2.5 pb-1 pt-1.5 text-[14px] leading-snug text-slate-900 shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]"
            : "max-w-[90%] rounded-2xl rounded-bl-md bg-slate-100 px-3.5 py-2.5 text-[14px] leading-relaxed text-slate-800"
        }
      >
        {typing ? (
          <Typing />
        ) : (
          <p className="whitespace-pre-line break-words">
            {m.content}
            {m.streaming && <span className="caret" aria-hidden />}
          </p>
        )}
        {wa && m.time && !m.streaming && <p className="mt-0.5 text-right text-[11px] text-slate-500">{m.time}</p>}
      </div>

      {!m.streaming && m.meta && <Sources sources={m.meta.sources} skin={skin} />}
      {m.cardState === "open" && m.card === "book" && <BookingCard messageId={m.id} skin={skin} />}
      {m.cardState === "open" && m.card === "handoff" && <HandoffCard messageId={m.id} skin={skin} />}
      {m.result && <ResultCard item={m.result} skin={skin} />}

      {showRelated &&
        (wa ? (
          <div className="flex w-full max-w-[90%] flex-col gap-1">
            {m.meta!.related.map((q) => (
              <button
                key={q}
                type="button"
                disabled={busy}
                onClick={() => send(q)}
                className="rounded-lg bg-white px-3 py-2 text-center text-[13px] font-medium text-wa-700 shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex max-w-full flex-wrap gap-1.5 pt-0.5">
            {m.meta!.related.map((q) => (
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
        ))}
    </div>
  );
}

export function ChatPanel({
  variant,
  skin = "web",
  onClose,
}: {
  variant: "inline" | "widget";
  skin?: Skin;
  onClose?: () => void;
}) {
  const { messages, send, busy, resetChat, openCard } = useChat();
  const [input, setInput] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const started = messages.length > 1;
  const wa = skin === "whatsapp";
  const c = skinClasses[skin];
  const inputId = `chat-input-${variant}-${skin}`;

  // Scroll the message list itself, never the page.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, skin]);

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
    <div className={`flex h-full min-h-0 flex-col ${wa ? "bg-wa-bg" : "bg-white"}`}>
      {wa ? (
        <header className="flex items-center gap-3 bg-wa-700 px-3 py-2.5 text-white">
          <Image src="/images/dispatcher.webp" alt="Halden support team member" width={38} height={38} className="size-[38px] shrink-0 rounded-full object-cover object-top" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold">Halden Heating &amp; Air</p>
            <p className="truncate text-[12px] text-white/80">Business account</p>
          </div>
          {started && (
            <button type="button" onClick={resetChat} className="rounded-md px-2 py-1 text-[12px] font-medium text-white/85 hover:bg-white/10">
              Reset
            </button>
          )}
        </header>
      ) : (
        <header className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3">
          <div className="relative shrink-0">
            <Image src="/images/dispatcher.webp" alt="Halden support team member" width={40} height={40} className="size-10 rounded-full object-cover object-top" />
            <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-emerald-500" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold text-slate-900">Halden Assistant</p>
            <p className="truncate text-[12px] text-slate-500">Replies instantly · Humans 24/7</p>
          </div>
          <ModeBadge className="hidden sm:inline-flex" />
          {started && (
            <button type="button" onClick={resetChat} className="rounded-lg px-2 py-1 text-[12px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800">
              Reset
            </button>
          )}
          {onClose && (
            <button type="button" onClick={onClose} aria-label="Close chat" className="grid size-9 place-items-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900">
              <CloseIcon />
            </button>
          )}
        </header>
      )}

      <div ref={scroller} className={`min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain py-4 ${wa ? "px-3" : "px-4"}`} aria-live="polite">
        {wa && (
          <p className="mx-auto w-fit max-w-full rounded-lg bg-[#fff5c4] px-3 py-1.5 text-center text-[11.5px] leading-snug text-slate-700">
            Messages are answered by Halden&apos;s assistant. A person can take over anytime.
          </p>
        )}
        {messages.map((m, i) => (
          <Bubble key={m.id} m={m} isLatest={i === messages.length - 1} skin={skin} />
        ))}
        {!started && (
          <div className="pt-1">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Suggested questions</p>
            <div className={wa ? "flex max-w-[90%] flex-col gap-1" : "flex flex-wrap gap-1.5"}>
              {starterQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  className={
                    wa
                      ? "rounded-lg bg-white px-3 py-2 text-center text-[13px] font-medium text-wa-700 shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]"
                      : "rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-left text-[13px] font-medium text-brand-800 transition hover:bg-brand-100"
                  }
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className={`${wa ? "bg-[#f0f2f5]" : "border-t border-slate-200/80"} px-3 pb-3 pt-2.5`}>
        <div className="mb-2 flex gap-1.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => openCard("book")}
            className={`inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1.5 text-[12.5px] font-semibold ring-1 transition disabled:opacity-50 ${c.soft}`}
          >
            <CalendarIcon width={14} height={14} className={wa ? "hidden shrink-0 sm:block" : "shrink-0"} /> Book appointment
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => openCard("handoff")}
            className="inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-white px-2 py-1.5 text-[12.5px] font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:ring-slate-300 disabled:opacity-50"
          >
            <TicketIcon width={14} height={14} className={wa ? "hidden shrink-0 sm:block" : "shrink-0"} /> Talk to a human
          </button>
        </div>
        <form onSubmit={submit} className="flex items-end gap-2">
          <label htmlFor={inputId} className="sr-only">
            Type your question
          </label>
          <div
            className={`flex min-w-0 flex-1 items-end ${
              wa
                ? "rounded-3xl bg-white px-4"
                : "rounded-2xl border border-slate-200 bg-slate-50 pl-3.5 pr-1.5 focus-within:border-brand-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-100"
            }`}
          >
            <textarea
              id={inputId}
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={600}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) submit(e);
              }}
              placeholder={wa ? "Message" : "Type your question…"}
              className="max-h-28 min-h-[44px] min-w-0 flex-1 resize-none bg-transparent py-2.5 text-[16px] text-slate-900 outline-none placeholder:text-slate-400 sm:text-[14px]"
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || busy}
            aria-label="Send message"
            className={`grid size-11 shrink-0 place-items-center text-white transition disabled:opacity-60 ${
              wa ? "rounded-full bg-wa-500 hover:bg-wa-700" : "rounded-xl bg-brand-700 hover:bg-brand-800 disabled:bg-slate-300 disabled:opacity-100"
            }`}
          >
            <SendIcon width={18} height={18} />
          </button>
        </form>
        {!wa && <p className="mt-2 px-1 text-center text-[11px] text-slate-500">Demo assistant for a fictional business. Don&apos;t share sensitive info.</p>}
      </div>
    </div>
  );
}
