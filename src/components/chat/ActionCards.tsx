"use client";

import { useMemo, useState } from "react";
import { buildSlots } from "@/lib/slots";
import { CalendarIcon, CheckIcon, TicketIcon } from "../icons";
import { useChat, type InboxItem } from "./ChatProvider";
import { skinClasses, type Skin } from "./skin";

const cardShell =
  "w-full max-w-[340px] rounded-2xl border border-slate-200 bg-white p-3.5 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.25)]";

function fieldClass(skin: Skin) {
  return `w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[16px] text-slate-900 outline-none placeholder:text-slate-400 focus:ring-4 sm:text-[13.5px] ${skinClasses[skin].focus}`;
}

function ContactFields({
  skin,
  name,
  email,
  need,
  setName,
  setEmail,
  setNeed,
  needLabel,
}: {
  skin: Skin;
  name: string;
  email: string;
  need: string;
  setName: (v: string) => void;
  setEmail: (v: string) => void;
  setNeed: (v: string) => void;
  needLabel: string;
}) {
  const f = fieldClass(skin);
  return (
    <div className="space-y-2">
      <input className={f} placeholder="Your name" aria-label="Your name" autoComplete="name" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
      <input className={f} type="email" placeholder="Email" aria-label="Email" autoComplete="email" required maxLength={120} value={email} onChange={(e) => setEmail(e.target.value)} />
      <textarea className={`${f} resize-none`} rows={2} placeholder={needLabel} aria-label={needLabel} required maxLength={300} value={need} onChange={(e) => setNeed(e.target.value)} />
    </div>
  );
}

export function BookingCard({ messageId, skin }: { messageId: string; skin: Skin }) {
  const { submitBooking, dismissCard, suggestedNeed } = useChat();
  // Only rendered after a visitor interacts, so reading the clock here is safe.
  const days = useMemo(() => buildSlots(new Date()), []);
  const [dayKey, setDayKey] = useState(days[0]?.key);
  const [slot, setSlot] = useState<{ start: string; label: string } | null>(null);
  const [step, setStep] = useState<"pick" | "details">("pick");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [need, setNeed] = useState(suggestedNeed || "Furnace or AC tune-up");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const c = skinClasses[skin];
  const day = days.find((d) => d.key === dayKey) ?? days[0];

  if (step === "pick") {
    return (
      <div className={cardShell}>
        <p className="flex items-center gap-2 text-[13.5px] font-semibold text-slate-900">
          <CalendarIcon width={16} height={16} className={c.primaryText} /> Book a technician
        </p>
        <p className="mb-3 text-[12px] text-slate-500">2-hour arrival windows · $79 diagnostic, credited to the repair</p>
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Day">
          {days.map((d) => (
            <button
              key={d.key}
              type="button"
              role="tab"
              aria-selected={d.key === day?.key}
              onClick={() => setDayKey(d.key)}
              className={`min-w-0 truncate rounded-lg px-1 py-1.5 text-[12px] font-semibold transition ${
                d.key === day?.key ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          {day?.slots.map((s) => {
            const selected = slot?.start === s.start;
            return (
              <button
                key={s.start}
                type="button"
                disabled={s.taken}
                onClick={() => setSlot({ start: s.start, label: s.label })}
                className={`rounded-lg px-2 py-2 text-[12.5px] font-semibold ring-1 transition disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 disabled:line-through disabled:ring-slate-200 ${
                  selected ? c.selected : "bg-white text-slate-700 ring-slate-200 hover:ring-slate-300"
                }`}
              >
                {s.time}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            disabled={!slot}
            onClick={() => setStep("details")}
            className={`flex-1 rounded-lg px-3 py-2.5 text-[13.5px] font-semibold transition disabled:bg-slate-200 disabled:text-slate-500 ${c.primary}`}
          >
            {slot ? "Continue" : "Pick a time"}
          </button>
          <button type="button" onClick={() => dismissCard(messageId)} className="rounded-lg px-3 py-2.5 text-[13px] font-medium text-slate-500 hover:bg-slate-100">
            Not now
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      className={cardShell}
      onSubmit={async (e) => {
        e.preventDefault();
        if (!slot) return;
        setSending(true);
        setError(await submitBooking(messageId, { name, email, need, slot }));
        setSending(false);
      }}
    >
      <p className="text-[13.5px] font-semibold text-slate-900">Confirm your visit</p>
      <button type="button" onClick={() => setStep("pick")} className={`mb-3 mt-1 flex items-center gap-1.5 text-left text-[12.5px] font-semibold ${c.primaryText}`}>
        <CalendarIcon width={14} height={14} className="shrink-0" /> {slot?.label} · change
      </button>
      <ContactFields skin={skin} name={name} email={email} need={need} setName={setName} setEmail={setEmail} setNeed={setNeed} needLabel="What should the tech look at?" />
      {error && <p className="mt-2 text-[12px] text-red-600">{error}</p>}
      <button type="submit" disabled={sending} className={`mt-3 w-full rounded-lg px-3 py-2.5 text-[13.5px] font-semibold transition disabled:opacity-60 ${c.primary}`}>
        {sending ? "Booking…" : "Confirm booking"}
      </button>
    </form>
  );
}

export function HandoffCard({ messageId, skin }: { messageId: string; skin: Skin }) {
  const { submitHandoff, dismissCard, suggestedNeed } = useChat();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [need, setNeed] = useState(suggestedNeed);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const c = skinClasses[skin];
  return (
    <form
      className={cardShell}
      onSubmit={async (e) => {
        e.preventDefault();
        setSending(true);
        setError(await submitHandoff(messageId, { name, email, need }));
        setSending(false);
      }}
    >
      <p className="flex items-center gap-2 text-[13.5px] font-semibold text-slate-900">
        <TicketIcon width={16} height={16} className={c.primaryText} /> Talk to a human
      </p>
      <p className="mb-3 text-[12px] text-slate-500">We&apos;ll attach a summary of this chat to your ticket.</p>
      <ContactFields skin={skin} name={name} email={email} need={need} setName={setName} setEmail={setEmail} setNeed={setNeed} needLabel="What should the team know?" />
      {error && <p className="mt-2 text-[12px] text-red-600">{error}</p>}
      <div className="mt-3 flex items-center gap-2">
        <button type="submit" disabled={sending} className={`flex-1 rounded-lg px-3 py-2.5 text-[13.5px] font-semibold transition disabled:opacity-60 ${c.primary}`}>
          {sending ? "Creating ticket…" : "Create ticket"}
        </button>
        <button type="button" onClick={() => dismissCard(messageId)} className="rounded-lg px-3 py-2.5 text-[13px] font-medium text-slate-500 hover:bg-slate-100">
          Not now
        </button>
      </div>
    </form>
  );
}

export function ResultCard({ item, skin }: { item: InboxItem; skin: Skin }) {
  const c = skinClasses[skin];
  if (item.type === "appointment" && item.slot) {
    return (
      <div className={`${cardShell} flex items-start gap-3`}>
        <span className={`grid size-9 shrink-0 place-items-center rounded-xl ring-1 ${c.soft}`}>
          <CalendarIcon width={17} height={17} />
        </span>
        <div className="min-w-0">
          <p className="text-[13.5px] font-semibold text-slate-900">Appointment booked</p>
          <p className="text-[12.5px] text-slate-600">{item.slot.label}</p>
          <p className="mt-1 flex items-center gap-1 text-[12px] font-medium text-emerald-700">
            <CheckIcon width={13} height={13} /> Added to the dispatch calendar
          </p>
        </div>
      </div>
    );
  }
  if (item.type === "ticket" && item.ticket) {
    return (
      <div className={cardShell}>
        <div className="flex flex-wrap items-center gap-2">
          <TicketIcon width={16} height={16} className={c.primaryText} />
          <p className="text-[13.5px] font-semibold text-slate-900">Ticket {item.ticket.number}</p>
          <span
            className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ring-1 ${
              item.priority === "High" ? "bg-red-50 text-red-700 ring-red-200" : "bg-slate-100 text-slate-600 ring-slate-200"
            }`}
          >
            {item.priority} priority
          </span>
        </div>
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Summary for the team</p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-slate-700">{item.ticket.summary}</p>
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Suggested next step</p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-slate-700">{item.ticket.nextStep}</p>
      </div>
    );
  }
  return null;
}
