"use client";

import { ChevronRight, CreditCard, Package, Search, Undo2, UserRound, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Footer } from "@/components/shell/Footer";
import { collectionOf, collections, searchArticles } from "@/data/articles";
import { openMessenger } from "@/lib/store";

const ICONS = { orders: Package, returns: Undo2, payments: CreditCard, account: UserRound };

export function HelpCenter() {
  const [query, setQuery] = useState("");
  const searching = query.trim().length > 0;
  const results = searchArticles(query);

  return (
    <div className="view">
      <main className="min-h-[calc(100dvh-var(--bar)-120px)]">
        <div className="border-b border-hair bg-soft px-5 py-10 md:py-14">
          <div className="mx-auto max-w-[640px] text-center">
            <h1 className="text-[26px] font-semibold tracking-[-0.02em] md:text-[32px]">How can we help?</h1>
            <div className="field-within relative mt-6 rounded-[10px] border border-line bg-white shadow-card">
              <Search size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                type="text"
                role="searchbox"
                aria-label="Search for articles"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setQuery("")}
                placeholder="Search for articles…"
                className="h-12 w-full rounded-[10px] bg-transparent px-11 text-base placeholder:text-muted"
              />
              {searching && (
                <button type="button" aria-label="Clear search" onClick={() => setQuery("")} className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-ink">
                  <X size={18} />
                </button>
              )}
            </div>
          </div>
        </div>

        {searching ? (
          <section className="mx-auto max-w-[720px] px-5 py-10">
            <h2 className="text-sm text-muted" aria-live="polite">
              {results.length ? `${results.length} ${results.length === 1 ? "article" : "articles"} for “${query.trim()}”` : `Nothing found for “${query.trim()}”`}
            </h2>
            {results.length ? (
              <ul className="mt-3 divide-y divide-hair border-y border-hair">
                {results.map((a) => (
                  <li key={a.slug}>
                    <Link href={`/help/${a.slug}`} className="group block py-4">
                      <p className="text-base font-medium group-hover:text-blue">{a.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-body">{a.answer}</p>
                      <p className="mt-1.5 text-[13px] text-muted">{collectionOf(a.slug).title}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4">
                <p className="text-[15px] text-body">Try another word, or ask us directly.</p>
                <button type="button" onClick={() => openMessenger({ name: "chat", id: null })} className="mt-4 h-10 rounded-lg bg-ink px-4 text-sm font-semibold text-white hover:opacity-85">
                  Start a chat
                </button>
              </div>
            )}
          </section>
        ) : (
          <section aria-label="Collections" className="mx-auto grid max-w-[960px] gap-5 px-5 py-10 md:grid-cols-2 md:py-12">
            {collections.map((c) => {
              const Icon = ICONS[c.id];
              return (
                <div key={c.id} id={c.id} className="rounded-xl border border-line bg-white p-5 shadow-card md:p-6">
                  <div className="flex items-start gap-4">
                    <Icon size={24} strokeWidth={1.75} className="mt-0.5 shrink-0 text-blue" aria-hidden />
                    <div>
                      <h2 className="text-base font-semibold">{c.title}</h2>
                      <p className="mt-0.5 text-sm text-muted">{c.description}</p>
                    </div>
                  </div>
                  <ul className="mt-4 divide-y divide-hair border-t border-hair">
                    {c.articles.map((a) => (
                      <li key={a.slug}>
                        <Link href={`/help/${a.slug}`} className="flex items-center justify-between gap-3 py-3 text-[15px] transition-colors hover:text-blue">
                          {a.title}
                          <ChevronRight size={16} className="shrink-0 text-muted" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
