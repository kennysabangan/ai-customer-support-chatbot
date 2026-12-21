"use client";

import { BookOpen, LayoutList, MessageSquare, PanelRight } from "lucide-react";
import { useCallback, useState } from "react";
import type { Source } from "@/lib/responder";
import type { ScenarioId } from "@/lib/scenarios";
import { ChatPane } from "./ChatPane";
import { EscalationDialog } from "./EscalationDialog";
import { Inspector } from "./Inspector";
import { ScenarioRail } from "./ScenarioRail";
import { useConversation } from "./useConversation";

type Tab = "scenarios" | "chat" | "sources";

const tabs: { id: Tab; label: string; icon: typeof BookOpen }[] = [
  { id: "scenarios", label: "Issues", icon: LayoutList },
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "sources", label: "Sources", icon: BookOpen },
];

function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

export function Workbench() {
  const chat = useConversation();
  const [tab, setTab] = useState<Tab>("chat");
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [activeSource, setActiveSource] = useState<Source | null>(null);
  const [escalating, setEscalating] = useState(false);

  const cite = useCallback((source: Source) => {
    setActiveSource(source);
    setInspectorOpen(true);
    setTab("sources");
  }, []);

  const selectScenario = (id: ScenarioId) => {
    setActiveSource(null);
    setTab("chat");
    chat.startScenario(id);
  };

  const reset = () => {
    setActiveSource(null);
    setTab("chat");
    chat.reset();
  };

  const live = chat.status.mode === "live";
  const sourceCount = chat.latest?.meta?.sources.length ?? 0;
  const pane = (id: Tab) => (tab === id ? "" : "max-lg:hidden");

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line bg-canvas px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG */}
          <img src="/icon.svg" alt="" width={26} height={26} className="shrink-0" />
          <p className="truncate text-[15px] font-semibold tracking-[-0.01em]">
            Halden <span className="font-normal text-muted max-[379px]:hidden">Support</span>
          </p>
          <span
            title={
              live
                ? `Replies are written by ${chat.status.model}`
                : "No model key is set, so replies are reviewed answers streamed from the knowledge base"
            }
            className="ml-1 inline-flex min-w-0 items-center gap-1.5 rounded-md border border-line bg-white px-2 py-0.5 text-[12.5px] font-medium text-body"
          >
            <span className={`size-1.5 shrink-0 rounded-full ${live ? "bg-pine" : "bg-mark-line"}`} aria-hidden />
            <span className="truncate">{live ? `Live: ${chat.status.model}` : "Simulated"}</span>
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <a
            href="https://github.com/kennysabangan/ai-customer-support-chatbot"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-lg px-2.5 text-[13.5px] font-medium text-body hover:bg-sunken hover:text-ink max-lg:h-10"
          >
            <GitHubMark />
            <span className="max-sm:sr-only">Built by Kenneth Sabangan</span>
          </a>
          <button
            type="button"
            onClick={() => setInspectorOpen((v) => !v)}
            aria-pressed={inspectorOpen}
            aria-label={inspectorOpen ? "Hide sources panel" : "Show sources panel"}
            className="grid size-9 place-items-center rounded-lg text-body hover:bg-sunken hover:text-ink max-lg:hidden"
          >
            <PanelRight size={17} aria-hidden />
          </button>
        </div>
      </header>

      <nav aria-label="Panels" className="grid shrink-0 grid-cols-3 border-b border-line bg-canvas lg:hidden">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            aria-current={tab === id ? "page" : undefined}
            className={`flex h-11 items-center justify-center gap-2 border-b-2 text-[13.5px] font-semibold ${
              tab === id ? "border-pine text-ink" : "border-transparent text-muted"
            }`}
          >
            <Icon size={16} aria-hidden />
            {label}
            {id === "sources" && sourceCount > 0 && (
              <span className="rounded bg-sunken px-1.5 text-[12px] tabular-nums text-body">{sourceCount}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="flex min-h-0 flex-1">
        <aside
          aria-label="Customer issues"
          className={`w-full shrink-0 bg-canvas lg:w-[264px] lg:border-r lg:border-line ${pane("scenarios")}`}
        >
          <ScenarioRail active={chat.scenarioId} onSelect={selectScenario} onReset={reset} />
        </aside>
        <main className={`min-w-0 flex-1 ${pane("chat")}`}>
          <ChatPane
            chat={chat}
            activeSource={activeSource}
            onCite={cite}
            onEscalate={() => setEscalating(true)}
            escalateShownElsewhere={inspectorOpen && !activeSource}
          />
        </main>
        <aside
          aria-label="Sources and confidence"
          className={`w-full shrink-0 bg-canvas lg:w-[320px] lg:border-l lg:border-line xl:w-[348px] ${pane("sources")} ${
            inspectorOpen ? "" : "lg:hidden"
          }`}
        >
          <Inspector
            chat={chat}
            activeSource={activeSource}
            onOpen={setActiveSource}
            onEscalate={() => setEscalating(true)}
          />
        </aside>
      </div>

      {escalating && (
        <EscalationDialog
          input={{
            scenarioId: chat.scenarioId,
            transcript: chat.history(chat.messages).slice(-60),
            completed: chat.completed,
            articleIds: chat.citedArticles.slice(0, 20),
          }}
          onClose={() => setEscalating(false)}
          onCreated={(number, team) => {
            setEscalating(false);
            setTab("chat");
            chat.ticketCreated(number, team);
          }}
        />
      )}
    </div>
  );
}
