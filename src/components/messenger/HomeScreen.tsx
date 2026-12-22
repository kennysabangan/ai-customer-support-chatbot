import { ChevronRight, Search, SendHorizontal } from "lucide-react";
import { LogoMark } from "@/components/shell/Avatar";
import { popular } from "@/data/articles";
import { STARTERS } from "@/lib/assistant";
import { go, sendFromCustomer } from "@/lib/store";
import { CloseButton, TeamFaces } from "./parts";

const card = "overflow-hidden rounded-xl border border-line bg-white shadow-card";
const row = "flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-soft focus-visible:-outline-offset-2";

export function HomeScreen() {
  return (
    <div className="pane h-full bg-soft px-4 pb-5">
      <div className="flex items-center justify-between pt-4">
        <LogoMark size={32} />
        <div className="flex items-center gap-2">
          <TeamFaces />
          <span className="-mr-2"><CloseButton /></span>
        </div>
      </div>
      <div className="px-1 pt-7 pb-5">
        <p className="text-2xl leading-tight font-semibold tracking-[-0.02em] text-muted">Hi there</p>
        <h2 className="text-2xl leading-tight font-semibold tracking-[-0.02em]">How can we help?</h2>
      </div>

      <div className="space-y-3">
        <button type="button" onClick={() => go({ name: "chat", id: null })} className={`${card} flex w-full items-center justify-between p-4 text-left transition-colors hover:border-control`}>
          <span>
            <span className="block text-sm font-semibold">Send us a message</span>
            <span className="mt-0.5 block text-sm text-muted">We&apos;ll reply instantly</span>
          </span>
          <SendHorizontal size={20} className="text-blue" fill="currentColor" aria-hidden />
        </button>

        <section className={card}>
          <h3 className="px-4 pt-3.5 pb-1 text-sm font-semibold">Try asking</h3>
          <ul className="pb-1.5">
            {STARTERS.map((q) => (
              <li key={q}>
                <button type="button" onClick={() => sendFromCustomer(null, q)} className={row}>
                  {q}
                  <ChevronRight size={16} className="shrink-0 text-blue" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className={card}>
          <div className="p-2 pb-1">
            <button type="button" onClick={() => go({ name: "help" })} className="flex w-full items-center justify-between rounded-lg bg-soft px-3 py-2.5 text-sm font-semibold">
              Search for help
              <Search size={17} className="text-blue" aria-hidden />
            </button>
          </div>
          <ul className="pb-1.5">
            {popular.map((a) => (
              <li key={a.slug}>
                <button type="button" onClick={() => go({ name: "article", slug: a.slug })} className={row}>
                  {a.title}
                  <ChevronRight size={16} className="shrink-0 text-blue" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
