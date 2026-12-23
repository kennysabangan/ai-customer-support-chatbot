"use client";

import { ChevronRight, Search } from "lucide-react";
import { useState } from "react";
import { ArticleBody } from "@/components/help/ArticleBody";
import { collections, findArticle, searchArticles, type Article } from "@/data/articles";
import { go } from "@/lib/store";
import { TitleBar } from "./parts";

function Rows({ articles }: { articles: Article[] }) {
  return (
    <ul>
      {articles.map((a) => (
        <li key={a.slug}>
          <button type="button" onClick={() => go({ name: "article", slug: a.slug })} className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-soft focus-visible:-outline-offset-2">
            {a.title}
            <ChevronRight size={16} className="shrink-0 text-blue" aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
}

export function HelpScreen() {
  const [query, setQuery] = useState("");
  const results = searchArticles(query);
  return (
    <>
      <TitleBar title="Help" />
      <div className="shrink-0 p-3">
        <div className="relative">
          <input type="text" role="searchbox" aria-label="Search for help" placeholder="Search for help" value={query} onChange={(e) => setQuery(e.target.value)} className="field !pr-10" />
          <Search size={18} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-blue" aria-hidden />
        </div>
      </div>
      <div className="pane min-h-0 flex-1 pb-4">
        {query.trim() ? (
          results.length ? <Rows articles={results} /> : (
            <div className="px-4 py-3">
              <p className="text-sm text-body">Nothing found for “{query.trim()}”. Try another word, or ask us directly.</p>
              <button type="button" onClick={() => go({ name: "chat", id: null })} className="mt-4 h-10 rounded-lg bg-ink px-4 text-sm font-semibold text-white transition-opacity hover:opacity-85">
                Send us a message
              </button>
            </div>
          )
        ) : (
          collections.map((c) => (
            <section key={c.id} className="border-t border-line py-2 first:border-0 first:pt-0">
              <h3 className="px-4 pt-2 pb-1 text-sm font-semibold">{c.title}</h3>
              <Rows articles={c.articles} />
            </section>
          ))
        )}
      </div>
    </>
  );
}

export function ArticleScreen({ slug }: { slug: string }) {
  const article = findArticle(slug);
  if (!article) return null;
  return (
    <>
      <TitleBar title="Help" onBack={() => go({ name: "help" })} />
      <article className="pane min-h-0 flex-1 px-5 py-5">
        <h2 className="text-xl leading-tight font-semibold tracking-[-0.02em]">{article.title}</h2>
        <p className="mt-1.5 text-[13px] text-muted">Updated last week</p>
        <ArticleBody blocks={article.body} className="mt-4 text-sm" />
        <div className="mt-6 border-t border-line pt-4">
          <button type="button" onClick={() => go({ name: "chat", id: null })} className="text-sm font-medium text-blue hover:underline">
            Still need help? Send us a message
          </button>
        </div>
      </article>
    </>
  );
}
