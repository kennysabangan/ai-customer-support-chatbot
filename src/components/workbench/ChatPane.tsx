"use client";

import { ArrowUp, Square, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Source } from "@/lib/responder";
import { scenarioById, starterQuestions } from "@/lib/scenarios";
import { ActionCard } from "./ActionCard";
import { Markdown } from "./Markdown";
import type { Conversation, Message } from "./useConversation";

function Typing() {
  return (
    <span className="flex h-6 items-center gap-1" role="status" aria-label="Assistant is typing">
      <span className="typing-dot" />
      <span className="typing-dot [animation-delay:150ms]" />
      <span className="typing-dot [animation-delay:300ms]" />
    </span>
  );
}

function Chip({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border border-line-strong bg-white px-3 py-1.5 text-left text-[13px] font-medium leading-snug text-body transition-colors hover:border-pine-line hover:bg-pine-soft hover:text-pine-deep max-lg:py-2"
    >
      {children}
    </button>
  );
}

export function ChatPane({
  chat,
  activeSource,
  onCite,
  onEscalate,
  escalateShownElsewhere,
}: {
  chat: Conversation;
  activeSource: Source | null;
  onCite: (source: Source) => void;
  onEscalate: () => void;
  /** On desktop the sources panel already has this button. */
  escalateShownElsewhere: boolean;
}) {
  const { messages, busy } = chat;
  const scenario = chat.scenarioId ? scenarioById.get(chat.scenarioId) : undefined;
  const [draft, setDraft] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const pinned = useRef(true);
  const firstId = messages[0]?.id;

  // Follow new text unless the reader has scrolled up. A new conversation always starts pinned.
  useEffect(() => {
    pinned.current = true;
  }, [firstId]);
  useEffect(() => {
    const el = scroller.current;
    if (el && pinned.current) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const submit = (text: string) => {
    if (busy || !text.trim()) return;
    pinned.current = true;
    chat.send(text);
    setDraft("");
    if (input.current) input.current.style.height = "auto";
  };

  const last = messages.at(-1);
  const chips = !busy && last?.role === "assistant" ? (last.meta?.quickReplies ?? []) : [];

  const renderMessage = (m: Message) => {
    if (m.role === "user") {
      return (
        <li key={m.id} className="enter flex justify-end">
          <p className="max-w-[86%] whitespace-pre-line rounded-2xl rounded-br-md border border-pine-line bg-pine-soft px-3.5 py-2.5 text-[14.5px] leading-relaxed [overflow-wrap:anywhere]">
            {m.content}
          </p>
        </li>
      );
    }
    const action = !m.streaming && m.actionState ? m.meta?.action : null;
    return (
      <li key={m.id} className="max-w-[600px] text-[14.5px] leading-relaxed text-body">
        <p className="mb-1 text-[13px] font-semibold text-ink">Halden Assistant</p>
        {m.content ? (
          <Markdown
            text={m.content}
            streaming={m.streaming}
            sources={m.meta?.sources}
            activeSource={activeSource}
            onCite={onCite}
          />
        ) : (
          <Typing />
        )}
        {action && (
          <ActionCard
            id={action}
            state={m.actionState!}
            disabled={busy}
            ticketNumber={chat.ticketNumber}
            onApprove={() => (action === "escalate" ? onEscalate() : void chat.approve(m.id, action))}
            onDecline={() => chat.decline(m.id)}
          />
        )}
      </li>
    );
  };

  return (
    <div className="flex h-full min-w-0 flex-col bg-white">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5 lg:px-6">
        <div className="min-w-0">
          <h1 className="truncate text-[15px] font-semibold leading-snug">
            {scenario ? scenario.title : "New conversation"}
          </h1>
          <p className="truncate text-[13px] leading-snug text-muted">
            {scenario ? (
              <>
                {scenario.customer.name}, <span className="max-xl:hidden">{scenario.customer.role} at </span>
                {scenario.customer.company}
              </>
            ) : (
              "Ask anything about Halden"
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onEscalate}
          disabled={!messages.length || Boolean(chat.ticketNumber)}
          className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-line-strong bg-white px-3 text-[13px] font-semibold transition-colors hover:bg-sunken disabled:opacity-55 max-lg:h-10 ${
            escalateShownElsewhere ? "lg:hidden" : ""
          }`}
        >
          <UserRound size={15} aria-hidden />
          {chat.ticketNumber ? chat.ticketNumber : "Escalate"}
        </button>
      </header>

      <div
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
        }}
        className="scroll-pane min-h-0 flex-1"
      >
        {messages.length ? (
          <ol
            role="log"
            aria-label="Conversation"
            aria-busy={busy}
            className="mx-auto max-w-[680px] space-y-5 px-4 py-5 lg:px-6"
          >
            {messages.map(renderMessage)}
          </ol>
        ) : (
          <div className="mx-auto flex h-full max-w-[520px] flex-col justify-center px-5 py-8">
            <h2 className="text-balance text-[22px] font-semibold leading-tight tracking-[-0.015em]">
              What can we help you with?
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-body">
              Ask about billing, plans, webhooks or SSO. Answers come from 18 help articles, and each one shows its
              sources.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {starterQuestions.map((q) => (
                <Chip key={q} onClick={() => submit(q)}>
                  {q}
                </Chip>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mx-auto w-full max-w-[680px] px-4 pb-4 pt-2 lg:px-6">
        {chips.length > 0 && (
          <div className="enter mb-3 flex flex-wrap gap-2 max-sm:[&>:nth-child(n+3)]:hidden" role="group" aria-label="Suggested replies">
            {chips.map((q) => (
              <Chip key={q} onClick={() => submit(q)}>
                {q}
              </Chip>
            ))}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(draft);
          }}
          className="flex items-end gap-2 rounded-xl border border-line-strong bg-white p-1.5 pl-3.5 shadow-card focus-within:border-pine focus-within:ring-3 focus-within:ring-pine-soft"
        >
          <textarea
            ref={input}
            value={draft}
            rows={1}
            maxLength={2000}
            aria-label="Message"
            placeholder={scenario ? `Reply as ${scenario.customer.name.split(" ")[0]}…` : "Type your question…"}
            onChange={(e) => {
              setDraft(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = `${Math.min(e.target.scrollHeight, 132)}px`;
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit(draft);
              }
            }}
            className="min-h-9 min-w-0 flex-1 resize-none bg-white py-2 text-[14.5px] leading-snug outline-none placeholder:text-muted max-lg:text-[16px]"
          />
          {last?.streaming ? (
            <button
              type="button"
              onClick={chat.stop}
              aria-label="Stop reply"
              className="grid size-9 shrink-0 place-items-center rounded-lg border border-line-strong bg-white hover:bg-sunken"
            >
              <Square size={13} fill="currentColor" aria-hidden />
            </button>
          ) : (
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              aria-label="Send message"
              className="grid size-9 shrink-0 place-items-center rounded-lg bg-pine text-white transition-colors hover:bg-pine-deep disabled:bg-sunken disabled:text-muted"
            >
              <ArrowUp size={18} aria-hidden />
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
