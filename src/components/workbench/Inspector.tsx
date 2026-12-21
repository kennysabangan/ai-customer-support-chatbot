"use client";

import { ArrowLeft, ChevronRight, FileText, UserRound } from "lucide-react";
import { useEffect, useRef } from "react";
import { articleById } from "@/lib/knowledge-base";
import { AGENT_HOURLY_COST, estimate, formatDuration } from "@/lib/metrics";
import type { Source } from "@/lib/responder";
import { Markdown } from "./Markdown";
import type { Conversation } from "./useConversation";

function level(confidence: number) {
  if (confidence >= 75) return { label: "High", note: "Answered straight from matching articles." };
  if (confidence >= 48) return { label: "Medium", note: "A good match, with some terms not covered." };
  return { label: "Low", note: "Too weak to answer, so it offered a person." };
}

function Confidence({ value }: { value: number }) {
  const { label, note } = level(value);
  const low = value < 48;
  return (
    <section aria-label="Answer confidence" className="px-4 pb-4 pt-3.5">
      <div className="flex items-baseline justify-between">
        <h3 className="text-[13px] text-muted">Answer confidence</h3>
        <p className="text-[13px] font-medium text-body">{label}</p>
      </div>
      <p className="mt-0.5 text-[28px] font-semibold leading-tight tracking-[-0.02em] tabular-nums">{value}%</p>
      <div
        role="meter"
        aria-label="Confidence"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-sunken"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${low ? "bg-alert" : "bg-pine"}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <p className="mt-2 text-[12.5px] leading-snug text-muted">{note}</p>
    </section>
  );
}

function ArticleView({ source, onBack }: { source: Source; onBack: () => void }) {
  const article = articleById.get(source.articleId)!;
  const marked = useRef<HTMLElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Scroll only this pane, never the page.
    if (pane.current && marked.current) {
      pane.current.scrollTop = Math.max(0, marked.current.offsetTop - pane.current.offsetTop - 96);
    }
  }, [source]);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-2 py-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-[13px] font-semibold text-body hover:bg-sunken hover:text-ink"
        >
          <ArrowLeft size={15} aria-hidden />
          All sources
        </button>
      </div>
      <div ref={pane} className="scroll-pane min-h-0 flex-1 px-4 py-4">
        <p className="text-[12.5px] text-muted">
          {article.category}, updated {article.updated}
        </p>
        <h2 className="mt-1 text-balance text-[17px] font-semibold leading-snug tracking-[-0.01em]">{article.title}</h2>
        <div className="mt-3 space-y-1">
          {article.sections.map((section) => {
            const hit = section.id === source.sectionId;
            return (
              <section
                key={section.id}
                ref={hit ? marked : undefined}
                className={`-mx-2 rounded-lg border px-2.5 py-2.5 ${
                  hit ? "marked border-mark-line bg-mark" : "border-transparent"
                }`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[13.5px] font-semibold">{section.heading}</h3>
                  {hit && (
                    <span className="shrink-0 text-[12px] font-medium text-mark-ink">{source.relevance}% match</span>
                  )}
                </div>
                <div className={`mt-1 text-[13.5px] leading-relaxed ${hit ? "text-ink" : "text-body"}`}>
                  <Markdown text={section.body} />
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function Inspector({
  chat,
  activeSource,
  onOpen,
  onEscalate,
}: {
  chat: Conversation;
  activeSource: Source | null;
  onOpen: (source: Source | null) => void;
  onEscalate: () => void;
}) {
  const meta = chat.latest?.meta;
  const content = chat.latest?.content ?? "";
  const cited = new Set([...content.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])));
  const { humanMinutes, aiSeconds, saved } = estimate(chat.scenarioId, chat.replies, Boolean(chat.ticketNumber) || meta?.resolved === false);

  if (activeSource) return <ArticleView source={activeSource} onBack={() => onOpen(null)} />;

  return (
    <div className="flex h-full flex-col">
      <div className="scroll-pane min-h-0 flex-1">
        {meta ? (
          <>
            <Confidence value={meta.confidence} />
            <dl className="grid grid-cols-2 border-y border-line">
              <div className="px-4 py-3">
                <dt className="text-[13px] text-muted">Est. resolution</dt>
                <dd className="mt-0.5 text-[17px] font-semibold tabular-nums">{formatDuration(aiSeconds)}</dd>
                <dd className="text-[12.5px] leading-snug text-muted">{humanMinutes} min with a person</dd>
              </div>
              <div className="border-l border-line px-4 py-3">
                <dt className="text-[13px] text-muted">Est. cost saved</dt>
                <dd className="mt-0.5 text-[17px] font-semibold tabular-nums">${saved.toFixed(2)}</dd>
                <dd className="text-[12.5px] leading-snug text-muted">at ${AGENT_HOURLY_COST} an agent hour</dd>
              </div>
            </dl>
            <section aria-label="Sources" className="px-4 pb-4 pt-4">
              <h3 className="text-[14px] font-semibold">Sources for the last answer</h3>
              <p className="mt-1 text-[12.5px] leading-snug text-muted">
                Searched for <span className="text-body">“{meta.query}”</span>
              </p>
              <ol className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
                {meta.sources.map((s, i) => {
                  const article = articleById.get(s.articleId)!;
                  const section = article.sections.find((x) => x.id === s.sectionId)!;
                  const used = cited.has(i + 1);
                  return (
                    <li key={`${s.articleId}-${s.sectionId}`}>
                      <button
                        type="button"
                        onClick={() => onOpen(s)}
                        className="group flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition-colors hover:bg-canvas"
                      >
                        <span
                          className={`mt-px grid h-[18px] min-w-[18px] shrink-0 place-items-center rounded-[5px] border text-[11px] font-semibold leading-none tabular-nums ${
                            used ? "border-pine-line bg-pine-soft text-pine" : "border-line bg-canvas text-muted"
                          }`}
                        >
                          {i + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={`block text-[13.5px] font-medium leading-snug ${used ? "" : "text-body"}`}>
                            {article.title}
                          </span>
                          <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">{section.heading}</span>
                          <span className="mt-1.5 flex items-center gap-2 text-[12px] text-muted">
                            <span className="h-1 w-14 overflow-hidden rounded-full bg-sunken" aria-hidden>
                              <span
                                className={`block h-full rounded-full ${used ? "bg-pine" : "bg-line-strong"}`}
                                style={{ width: `${s.relevance}%` }}
                              />
                            </span>
                            <span className="tabular-nums">{s.relevance}% relevant</span>
                            {!used && <span>· not cited</span>}
                          </span>
                        </span>
                        <ChevronRight
                          size={15}
                          className="mt-0.5 shrink-0 text-line-strong transition-colors group-hover:text-ink"
                          aria-hidden
                        />
                      </button>
                    </li>
                  );
                })}
                {!meta.sources.length && (
                  <li className="px-3 py-3 text-[13px] text-muted">No article matched this question.</li>
                )}
              </ol>
            </section>
          </>
        ) : (
          <div className="px-5 py-6">
            <FileText size={20} strokeWidth={1.75} className="text-muted" aria-hidden />
            <h2 className="mt-3 text-[15px] font-semibold">Sources appear here</h2>
            <p className="mt-1 text-[13.5px] leading-relaxed text-muted">
              Send a message to see which articles were found, how well they matched and how confident the answer is.
            </p>
          </div>
        )}
      </div>
      <div className="border-t border-line p-3">
        <button
          type="button"
          onClick={onEscalate}
          disabled={!chat.messages.length || Boolean(chat.ticketNumber)}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-line-strong bg-white text-[13.5px] font-semibold shadow-card transition-colors hover:bg-sunken disabled:opacity-60 max-lg:h-11"
        >
          <UserRound size={15} aria-hidden />
          {chat.ticketNumber ? `Ticket ${chat.ticketNumber} created` : "Escalate to human agent"}
        </button>
      </div>
    </div>
  );
}
