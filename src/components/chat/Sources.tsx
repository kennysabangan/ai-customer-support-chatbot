"use client";

import { useState } from "react";
import { faq } from "@/lib/knowledge-base";
import type { ChatMeta } from "@/lib/responder";
import { BookIcon, ChevronIcon } from "../icons";
import { useChat } from "./ChatProvider";
import { skinClasses, type Skin } from "./skin";

/** Shows which knowledge-base articles an answer came from, with the excerpt one tap away. */
export function Sources({ sources, skin }: { sources: ChatMeta["sources"]; skin: Skin }) {
  const { focusArticle } = useChat();
  const [open, setOpen] = useState<string | null>(null);
  const c = skinClasses[skin];
  if (!sources.length) return null;
  const article = open ? faq.find((f) => f.id === open) : undefined;

  return (
    <div className="w-full max-w-[90%] min-w-0">
      <p className="flex items-center gap-1.5 pl-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        <BookIcon width={12} height={12} /> {sources.length === 1 ? "Source" : `${sources.length} sources`} from the knowledge base
      </p>
      <div className="mt-1.5 flex flex-col gap-1">
        {sources.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-expanded={open === s.id}
            onClick={() => setOpen(open === s.id ? null : s.id)}
            className="flex w-full min-w-0 items-center gap-2 rounded-lg bg-white px-2.5 py-1.5 text-left ring-1 ring-slate-200 transition hover:ring-slate-300"
          >
            <span className={`grid size-5 shrink-0 place-items-center rounded-md text-[10.5px] font-bold ring-1 ${c.soft}`}>{i + 1}</span>
            <span className="min-w-0 flex-1 text-[12px] leading-snug text-slate-700">{s.question}</span>
            <ChevronIcon width={14} height={14} className={`shrink-0 text-slate-400 transition ${open === s.id ? "rotate-90" : ""}`} />
          </button>
        ))}
      </div>
      {article && (
        <div className="mt-1.5 rounded-lg border border-dashed border-slate-300 bg-white p-2.5">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">{article.category}</p>
          <p className="mt-1 text-[12px] leading-relaxed text-slate-600">{article.answer}</p>
          <button type="button" onClick={() => focusArticle(article.id)} className={`mt-1.5 text-[12px] font-semibold ${c.primaryText}`}>
            Open in knowledge base
          </button>
        </div>
      )}
    </div>
  );
}
