"use client";

import { ArrowLeft, ArrowUp, Check, ChevronDown, Info, Mail, MapPin, UserRoundPlus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Thread, TypingBubble } from "@/components/messenger/Thread";
import { Avatar } from "@/components/shell/Avatar";
import { customer, firstName, ME, teammate, teammates } from "@/data/people";
import { assign, closeConversation, label, reopenConversation, replyFromTeam } from "@/lib/store";
import type { Conversation } from "@/lib/types";

const outline = "flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-sm font-medium transition-colors hover:border-control hover:bg-soft";

export function ConversationView({ conversation: c, reading, onBack }: { conversation: Conversation; reading: boolean; onBack: () => void }) {
  const person = customer(c.customerId);
  const [pinned, setPinned] = useState(true);
  const [over, setOver] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // On phones the thread is hidden until it's opened, so this runs again when `reading` changes.
    const el = scroller.current;
    el?.scrollTo({ top: el.scrollHeight });
  }, [c.messages.length, c.typing, reading]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }} className="relative flex min-w-0 flex-1 overflow-hidden">
      <section aria-label={`Conversation with ${person.name}`} className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-[60px] shrink-0 items-center gap-2 border-b border-line px-2 md:px-4">
          <button type="button" aria-label="Back to conversations" onClick={onBack} className="flex size-10 shrink-0 items-center justify-center rounded-lg hover:bg-soft md:hidden">
            <ArrowLeft size={18} />
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base leading-5 font-semibold">{person.name}</h2>
            <p className={`truncate text-xs ${c.resolvedBy === "ai" ? "text-success" : "text-muted"}`}>{c.status === "resolved" ? label(c).text : "Open"}</p>
          </div>
          <AssignMenu conversation={c} />
          {c.status === "open" ? (
            <button type="button" onClick={() => closeConversation(c.id)} className="flex h-9 items-center gap-1.5 rounded-lg bg-ink px-3 text-sm font-semibold text-white transition-opacity hover:opacity-85">
              <Check size={16} className="hidden sm:block" aria-hidden /> Close
            </button>
          ) : (
            <button type="button" onClick={() => reopenConversation(c.id)} className={outline}>Reopen</button>
          )}
          <button type="button" aria-label={pinned ? "Hide customer details" : "Show customer details"} aria-pressed={pinned} onClick={() => setPinned(!pinned)} className={`hidden size-9 shrink-0 items-center justify-center rounded-lg hover:bg-soft xl:flex ${pinned ? "text-blue" : "text-body"}`}>
            <Info size={18} />
          </button>
          <button type="button" aria-label="Show customer details" onClick={() => setOver(true)} className="flex size-9 shrink-0 items-center justify-center rounded-lg text-body hover:bg-soft xl:hidden">
            <Info size={18} />
          </button>
        </header>

        <div ref={scroller} className="pane min-h-0 flex-1 overflow-x-hidden px-4 py-5 md:px-5">
          <p className="mb-4 text-center text-xs text-muted">{c.started}</p>
          <Thread messages={c.messages} side="team" customerId={c.customerId} />
          {c.typing && <div className="flex justify-end"><TypingBubble showAvatar={false} /></div>}
        </div>

        <TeamComposer conversation={c} name={firstName(person.name)} />
      </section>

      {pinned && (
        <aside aria-label="Customer details" className="pane hidden w-[290px] shrink-0 border-l border-line xl:block">
          <Details conversation={c} />
        </aside>
      )}
      <AnimatePresence>
        {over && (
          <div className="absolute inset-0 z-10 xl:hidden">
            <motion.button type="button" aria-label="Close details" tabIndex={-1} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOver(false)} className="absolute inset-0 cursor-default bg-ink/20" />
            <motion.aside aria-label="Customer details" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.2, ease: "easeOut" }} className="pane absolute inset-y-0 right-0 w-full border-l border-line bg-white md:w-[300px]">
              <div className="flex h-[60px] items-center gap-1 border-b border-line px-2">
                <button type="button" autoFocus aria-label="Back to conversation" onClick={() => setOver(false)} className="flex size-10 items-center justify-center rounded-lg hover:bg-soft">
                  <ArrowLeft size={18} className="md:hidden" />
                  <X size={18} className="hidden md:block" />
                </button>
                <span className="text-base font-semibold">Details</span>
              </div>
              <Details conversation={c} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function AssignMenu({ conversation: c }: { conversation: Conversation }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button type="button" aria-expanded={open} aria-label={c.assignee ? `Assigned to ${teammate(c.assignee).name}. Change` : "Assign"} onClick={() => setOpen(!open)} className={outline}>
        {c.assignee ? <Avatar src={teammate(c.assignee).photo} name="" size={20} /> : <UserRoundPlus size={16} aria-hidden />}
        <span className="hidden sm:inline">Assign</span>
        <ChevronDown size={16} className="text-muted" aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} className="absolute top-11 right-0 z-20 w-56 rounded-xl border border-line bg-white p-1.5 shadow-menu">
            {teammates.map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => { assign(c.id, t.id); setOpen(false); }} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-soft">
                  <Avatar src={t.photo} name="" size={24} />
                  <span className="flex-1">{t.name}{t.id === ME && " (you)"}</span>
                  {c.assignee === t.id && <Check size={16} className="text-blue" aria-label="Assigned" />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

function TeamComposer({ conversation: c, name }: { conversation: Conversation; name: string }) {
  const [tab, setTab] = useState<"reply" | "note">("reply");
  const [text, setText] = useState("");
  const note = tab === "note";
  const ready = text.trim().length > 0;

  function send() {
    if (!ready) return;
    replyFromTeam(c.id, text.trim(), note);
    setText("");
  }

  return (
    <div className="shrink-0 px-3 pb-3 md:px-4 md:pb-4">
      <div className={`field-within rounded-xl border transition-colors ${note ? "border-note-line bg-note" : "border-line bg-white"}`}>
        <div className="flex gap-4 px-3.5 pt-2" role="group" aria-label="Message type">
          {(["reply", "note"] as const).map((t) => (
            <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)} className={`relative py-1.5 text-sm capitalize ${tab === t ? "font-semibold text-ink" : "font-medium text-muted hover:text-ink"}`}>
              {t}
              {tab === t && <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-ink" />}
            </button>
          ))}
        </div>
        <textarea
          rows={2}
          maxLength={2000}
          aria-label={note ? "Write a note" : `Reply to ${name}`}
          placeholder={note ? "Only your team will see this" : `Reply to ${name}…`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send();
            }
          }}
          className="field-sizing-content block max-h-40 min-h-[52px] w-full resize-none bg-transparent px-3.5 pt-2.5 text-base leading-5 placeholder:text-muted md:text-sm md:leading-5"
        />
        <div className="flex justify-end p-2">
          <button type="button" disabled={!ready} onClick={send} className={`flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold transition-colors ${ready ? "bg-blue text-white hover:bg-blue-deep" : note ? "bg-ink/5 text-muted" : "bg-fill text-muted"}`}>
            {note ? "Add note" : "Send"} <ArrowUp size={16} aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}

function Details({ conversation: c }: { conversation: Conversation }) {
  const person = customer(c.customerId);
  const handler = c.assignee ? firstName(teammate(c.assignee).name) : null;
  const facts = [
    ["Started", c.started],
    ["Channel", "Chat"],
    ["Handled by", handler ? `AI Assistant, then ${handler}` : c.handedOff ? "AI Assistant, then team" : "AI Assistant"],
  ];
  return (
    <div className="divide-y divide-line">
      <div className="p-5">
        <Avatar src={person.photo} name={person.name} size={64} />
        <h3 className="mt-3 text-base font-semibold">{person.name}</h3>
        <p className="text-sm text-muted">{person.since}</p>
        <ul className="mt-4 space-y-2 text-sm">
          <li className="flex items-start gap-2.5"><Mail size={16} className="mt-0.5 shrink-0 text-muted" aria-label="Email" /><span className="min-w-0 [overflow-wrap:anywhere]">{person.email}</span></li>
          <li className="flex items-start gap-2.5"><MapPin size={16} className="mt-0.5 shrink-0 text-muted" aria-label="Location" />{person.location}</li>
        </ul>
      </div>
      <div className="p-5">
        <h3 className="text-sm font-semibold">Recent orders</h3>
        <ul className="mt-3 space-y-3.5">
          {person.orders.map((o) => (
            <li key={o.number} className="text-sm">
              <div className="flex justify-between gap-3">
                <span className="min-w-0">{o.item}</span>
                <span className="shrink-0 tabular-nums">{o.total}</span>
              </div>
              <div className="mt-0.5 flex justify-between gap-3 text-[13px] text-muted">
                <span>#{o.number}</span>
                <span>{o.status}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="p-5">
        <h3 className="text-sm font-semibold">Conversation details</h3>
        <dl className="mt-3 space-y-2.5 text-sm">
          {facts.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="shrink-0 text-muted">{k}</dt>
              <dd className="text-right">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
