"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { faq, type FaqCategory } from "@/lib/knowledge-base";
import { tokenize } from "@/lib/retrieval";
import { ChevronIcon, SearchIcon } from "../icons";
import { useChat } from "./ChatProvider";

const ORDER: FaqCategory[] = ["Booking & pricing", "Repairs", "Maintenance", "Installs & upgrades", "Safety", "Company"];

/** The assistant's whole knowledge base, with the articles used in this chat highlighted. */
export function KnowledgeBasePanel() {
  const { kbFocus, usedSourceIds, lastSourceIds } = useChat();
  const [query, setQuery] = useState("");
  // A manual open/close wins until the chat focuses a different article.
  const [manual, setManual] = useState<{ id: string; focus: string | null } | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const expanded = manual && manual.focus === kbFocus ? manual.id : kbFocus;

  // When the chat asks to open an article, scroll the list (not the page) to it.
  useEffect(() => {
    if (!kbFocus || !list.current) return;
    const el = list.current.querySelector<HTMLElement>(`[data-article="${kbFocus}"]`);
    if (el) list.current.scrollTo({ top: el.offsetTop - list.current.offsetTop - 8, behavior: "smooth" });
  }, [kbFocus]);

  const groups = useMemo(() => {
    const terms = tokenize(query);
    const match = (text: string) => {
      if (!query.trim()) return true;
      const tokens = new Set(tokenize(text));
      return terms.every((t) => tokens.has(t)) || text.toLowerCase().includes(query.trim().toLowerCase());
    };
    return ORDER.map((cat) => ({
      cat,
      items: faq.filter((f) => f.category === cat && match(`${f.question} ${f.answer} ${f.keywords.join(" ")}`)),
    })).filter((g) => g.items.length);
  }, [query]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-slate-200/80 px-4 py-3">
        <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 focus-within:border-brand-400 focus-within:bg-white">
          <SearchIcon width={16} height={16} className="shrink-0 text-slate-400" />
          <span className="sr-only">Search the knowledge base</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${faq.length} articles`}
            className="h-10 min-w-0 flex-1 bg-transparent text-[16px] text-slate-900 outline-none placeholder:text-slate-400 sm:text-[13.5px]"
          />
        </label>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-brand-600" /> Used in last answer
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-brand-200" /> Used earlier in this chat
          </span>
        </p>
      </div>
      <div ref={list} className="relative min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        {groups.length === 0 && <p className="pt-6 text-center text-[13px] text-slate-500">No articles match &ldquo;{query}&rdquo;.</p>}
        {groups.map((g) => (
          <section key={g.cat} className="pt-4">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {g.cat} · {g.items.length}
            </p>
            <ul className="space-y-1.5">
              {g.items.map((f) => {
                const last = lastSourceIds.includes(f.id);
                const used = usedSourceIds.includes(f.id);
                const open = expanded === f.id;
                return (
                  <li
                    key={f.id}
                    data-article={f.id}
                    className={`rounded-xl border transition-colors ${
                      last ? "border-brand-300 bg-brand-50/70" : used ? "border-brand-100 bg-brand-50/30" : "border-slate-200 bg-white"
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setManual({ id: open ? "" : f.id, focus: kbFocus })}
                      className="flex w-full min-w-0 items-start gap-2 px-3 py-2.5 text-left"
                    >
                      <span
                        className={`mt-1.5 size-2 shrink-0 rounded-full ${last ? "bg-brand-600" : used ? "bg-brand-200" : "bg-slate-200"}`}
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1 text-[13.5px] font-medium leading-snug text-slate-800">{f.question}</span>
                      {last && (
                        <span className="shrink-0 rounded-full bg-brand-700 px-1.5 py-0.5 text-[10px] font-semibold text-white">Cited</span>
                      )}
                      <ChevronIcon width={14} height={14} className={`mt-0.5 shrink-0 text-slate-400 transition ${open ? "rotate-90" : ""}`} />
                    </button>
                    {open && (
                      <div className="px-3 pb-3 pl-7">
                        <p className="text-[12.5px] leading-relaxed text-slate-600">{f.answer}</p>
                        <p className="mt-2 break-words text-[11px] leading-snug text-slate-500">
                          <span className="font-semibold">Matches:</span> {f.keywords.slice(0, 6).join(", ")}
                        </p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
