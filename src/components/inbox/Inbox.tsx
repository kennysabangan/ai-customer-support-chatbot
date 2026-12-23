"use client";

import { AtSign, ChevronDown, CircleCheck, CircleUserRound, Inbox as InboxIcon, Layers, PanelLeft, Search, UserRoundX, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Avatar } from "@/components/shell/Avatar";
import { customer, ME, teammate, teammates } from "@/data/people";
import { label, preview, selectConversation, useStore } from "@/lib/store";
import type { Conversation } from "@/lib/types";
import { ConversationView } from "./ConversationView";

type Status = "open" | "resolved";
interface View {
  id: string;
  label: string;
  Icon?: LucideIcon;
  has: (c: Conversation) => boolean;
  /** Only makes sense for finished conversations. */
  resolvedOnly?: boolean;
}

const VIEWS: View[] = [
  { id: "mine", label: "Your inbox", Icon: CircleUserRound, has: (c) => c.assignee === ME },
  { id: "mentions", label: "Mentions", Icon: AtSign, has: (c) => !!c.mentionsMe },
  { id: "unassigned", label: "Unassigned", Icon: UserRoundX, has: (c) => c.handedOff && !c.assignee },
  { id: "all", label: "All", Icon: Layers, has: () => true },
  { id: "ai", label: "AI resolved", Icon: CircleCheck, has: (c) => c.resolvedBy === "ai", resolvedOnly: true },
];
const TEAM_VIEWS: View[] = teammates.map((t) => ({ id: t.id, label: t.name, has: (c) => c.assignee === t.id }));
const ALL_VIEWS = [...VIEWS, ...TEAM_VIEWS];

export function Inbox() {
  const conversations = useStore((s) => s.conversations);
  const selected = useStore((s) => s.selected);
  const [viewId, setViewId] = useState("all");
  const [status, setStatus] = useState<Status>("open");
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  /** On phones the list and the thread are separate screens. */
  const [reading, setReading] = useState(false);

  const view = ALL_VIEWS.find((v) => v.id === viewId)!;
  const q = query.trim().toLowerCase();
  const matches = conversations.filter(
    (c) => view.has(c) && (!q || `${customer(c.customerId).name} ${c.title} ${c.messages.map((m) => m.text ?? "").join(" ")}`.toLowerCase().includes(q)),
  );
  const rows = matches.filter((c) => c.status === status);
  const current = conversations.find((c) => c.id === selected);

  function choose(id: string) {
    setViewId(id);
    setStatus(ALL_VIEWS.find((v) => v.id === id)?.resolvedOnly ? "resolved" : "open");
  }
  const count = (v: View) => conversations.filter((c) => v.has(c) && c.status === (v.resolvedOnly ? "resolved" : "open")).length;

  return (
    <main className="view flex h-[calc(100dvh-var(--bar))] overflow-hidden bg-white">
      <h1 className="sr-only">Team Inbox</h1>

      <nav aria-label="Inbox views" className={`pane hidden shrink-0 overflow-x-hidden border-r border-line px-2 py-3 transition-[width] duration-200 md:block ${collapsed ? "w-14" : "w-14 lg:w-[208px]"}`}>
        <div className="mb-2 flex h-9 items-center justify-between pl-2">
          <span className={`flex items-center gap-2 text-base font-semibold ${collapsed ? "hidden" : "hidden lg:flex"}`}>Inbox</span>
          <button type="button" aria-label={collapsed ? "Show menu" : "Hide menu"} aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)} className="hidden size-9 items-center justify-center rounded-lg text-body hover:bg-soft hover:text-ink lg:flex">
            <PanelLeft size={18} />
          </button>
          <InboxIcon size={18} className="text-ink lg:hidden" aria-hidden />
        </div>
        <ul className="space-y-0.5">
          {VIEWS.map((v) => (
            <NavRow key={v.id} active={v.id === viewId} collapsed={collapsed} label={v.label} count={count(v)} onClick={() => choose(v.id)}>
              {v.Icon && <v.Icon size={18} aria-hidden />}
            </NavRow>
          ))}
        </ul>
        <p className={`mt-5 mb-1.5 px-2.5 text-xs font-semibold text-muted ${collapsed ? "hidden" : "hidden lg:block"}`}>Teammates</p>
        <hr className={`mx-2 my-3 border-line ${collapsed ? "" : "lg:hidden"}`} />
        <ul className="space-y-0.5">
          {TEAM_VIEWS.map((v) => (
            <NavRow key={v.id} active={v.id === viewId} collapsed={collapsed} label={v.id === ME ? `${v.label} (you)` : v.label} onClick={() => choose(v.id)}>
              <Avatar src={teammate(v.id).photo} name="" size={24} online={teammate(v.id).online} className="-mx-[3px]" />
            </NavRow>
          ))}
        </ul>
      </nav>

      <section aria-label="Conversations" className={`${reading ? "hidden md:flex" : "flex"} w-full shrink-0 flex-col border-line md:w-[290px] md:border-r lg:w-[320px]`}>
        <div className="shrink-0 space-y-3 border-b border-line p-3">
          <h2 className="hidden px-1 text-base font-semibold md:block">{view.label}</h2>
          <div className="relative md:hidden">
          <select aria-label="Choose a view" value={viewId} onChange={(e) => choose(e.target.value)} className="field appearance-none !pr-9 font-semibold">
            {VIEWS.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
            <optgroup label="Teammates">
              {TEAM_VIEWS.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
            </optgroup>
          </select>
          <ChevronDown size={18} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" aria-hidden />
          </div>
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden />
            <input type="text" role="searchbox" aria-label="Search conversations" placeholder="Search conversations" value={query} onChange={(e) => setQuery(e.target.value)} className="field !pl-9" />
          </div>
          <div className="flex gap-1" role="group" aria-label="Filter by status">
            {(["open", "resolved"] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={status === s}
                disabled={view.resolvedOnly && s === "open"}
                onClick={() => setStatus(s)}
                className={`h-8 rounded-lg px-3 text-sm font-medium capitalize transition-colors disabled:opacity-40 ${status === s ? "bg-fill text-ink" : "text-muted hover:text-ink"}`}
              >
                {s} <span className="ml-0.5 font-normal tabular-nums">{matches.filter((c) => c.status === s).length}</span>
              </button>
            ))}
          </div>
        </div>
        <ul className="pane min-h-0 flex-1">
          {rows.map((c) => (
            <Row key={c.id} conversation={c} active={c.id === selected} onClick={() => { selectConversation(c.id); setReading(true); }} />
          ))}
          {!rows.length && (
            <li className="px-6 py-14 text-center text-sm text-body">
              {q ? (
                <>
                  <p>No {status} conversations match “{query.trim()}”.</p>
                  <button type="button" onClick={() => setQuery("")} className="mt-3 h-9 rounded-lg border border-line px-3 font-medium text-ink transition-colors hover:border-control hover:bg-soft">Clear search</button>
                </>
              ) : status === "open" ? "You're all caught up." : "Nothing here yet."}
            </li>
          )}
        </ul>
      </section>

      <div className={`${reading ? "flex" : "hidden md:flex"} min-w-0 flex-1`}>
        {current && <ConversationView key={current.id} conversation={current} reading={reading} onBack={() => setReading(false)} />}
      </div>
    </main>
  );
}

function NavRow({ active, collapsed, label, count, onClick, children }: { active: boolean; collapsed: boolean; label: string; count?: number; onClick: () => void; children: React.ReactNode }) {
  const wide = collapsed ? "hidden" : "hidden lg:block";
  return (
    <li>
      <button type="button" title={label} aria-label={label} aria-current={active ? "true" : undefined} onClick={onClick} className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-[11px] text-left text-sm transition-colors ${active ? "bg-fill font-semibold text-ink" : "font-medium text-body hover:bg-soft"}`}>
        <span className="shrink-0">{children}</span>
        <span className={`min-w-0 flex-1 truncate ${wide}`}>{label}</span>
        {!!count && <span className={`text-xs font-normal ${active ? "text-body" : "text-muted"} ${wide}`}>{count}</span>}
      </button>
    </li>
  );
}

const TONES = { ai: "text-success", waiting: "text-blue", quiet: "text-muted" };

function Row({ conversation: c, active, onClick }: { conversation: Conversation; active: boolean; onClick: () => void }) {
  const person = customer(c.customerId);
  const tag = label(c);
  return (
    <motion.li layout="position" transition={{ duration: 0.2 }} className="border-b border-line">
      <button type="button" aria-current={active ? "true" : undefined} onClick={onClick} className={`flex w-full gap-3 px-4 py-3.5 text-left transition-colors focus-visible:-outline-offset-2 ${active ? "bg-fill" : "hover:bg-soft"}`}>
        <Avatar src={person.photo} name="" size={36} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className={`truncate text-sm ${c.unreadByTeam ? "font-semibold" : "font-medium"}`}>{person.name}</span>
            <span className={`shrink-0 text-xs ${active ? "text-body" : "text-muted"}`}>{c.time}</span>
          </span>
          <span className="mt-0.5 flex items-center gap-2">
            <span className={`min-w-0 flex-1 truncate text-[13px] ${c.unreadByTeam ? "text-ink" : active ? "text-body" : "text-muted"}`}>{preview(c)}</span>
            {c.unreadByTeam && <span className="size-2 shrink-0 rounded-full bg-blue"><span className="sr-only">Unread</span></span>}
          </span>
          <span className={`mt-1.5 block text-xs font-medium ${active && tag.tone === "quiet" ? "text-body" : TONES[tag.tone]}`}>{tag.text}</span>
        </span>
      </button>
    </motion.li>
  );
}
