"use client";

import { useEffect, useState } from "react";
import { CalendarIcon, DownloadIcon, PhoneChatIcon, TicketIcon, UserIcon, GlobeIcon } from "../icons";
import { useChat, type InboxItem } from "./ChatProvider";

function timeAgo(item: InboxItem, now: number | null) {
  if (item.agoLabel) return item.agoLabel;
  if (!now) return "just now";
  const mins = Math.max(0, Math.round((now - new Date(item.createdAt).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const h = Math.round(mins / 60);
  return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
}

const typeMeta = {
  appointment: { label: "Appointment", icon: CalendarIcon, tone: "bg-brand-50 text-brand-800 ring-brand-200" },
  ticket: { label: "Ticket", icon: TicketIcon, tone: "bg-amber-50 text-amber-800 ring-amber-200" },
  lead: { label: "Lead", icon: UserIcon, tone: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
} as const;

function exportCsv(items: InboxItem[]) {
  const esc = (v: string | number | undefined) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [
    ["Type", "Name", "Email", "Need", "Channel", "Status", "Priority", "Appointment", "Ticket", "Summary", "Created"],
    ...items.map((l) => [
      l.type,
      l.name,
      l.email,
      l.need,
      l.channel,
      l.status,
      l.priority,
      l.slot?.label,
      l.ticket?.number,
      l.ticket?.summary,
      l.createdAt,
    ]),
  ];
  const blob = new Blob([rows.map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "halden-inbox.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}

type Filter = "all" | InboxItem["type"];

export function InboxPanel() {
  const { inbox, freshId, clearInbox } = useChat();
  const [filter, setFilter] = useState<Filter>("all");
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 30_000);
    const first = setTimeout(tick, 0);
    return () => {
      clearInterval(id);
      clearTimeout(first);
    };
  }, [inbox]);

  const real = inbox.filter((l) => l.status !== "Sample").length;
  const count = (t: Filter) => (t === "all" ? inbox.length : inbox.filter((l) => l.type === t).length);
  const shown = filter === "all" ? inbox : inbox.filter((l) => l.type === filter);
  const filters: [Filter, string][] = [
    ["all", "All"],
    ["appointment", "Appointments"],
    ["ticket", "Tickets"],
    ["lead", "Leads"],
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2 border-b border-slate-200/80 px-4 py-3">
        <div className="flex min-w-0 flex-1 flex-wrap gap-1">
          {filters.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full px-2.5 py-1 text-[12px] font-semibold transition ${
                filter === key ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {label} <span className={filter === key ? "text-white/70" : "text-slate-400"}>{count(key)}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => exportCsv(inbox)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[12px] font-medium text-slate-600 hover:bg-slate-100">
            <DownloadIcon width={13} height={13} /> CSV
          </button>
          {real > 0 && (
            <button type="button" onClick={clearInbox} className="rounded-lg px-2 py-1 text-[12px] font-medium text-slate-600 hover:bg-slate-100">
              Clear
            </button>
          )}
        </div>
      </div>

      <ul className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-4">
        {shown.length === 0 && <li className="pt-6 text-center text-[13px] text-slate-500">Nothing here yet. Try booking from the chat.</li>}
        {shown.map((l) => {
          const t = typeMeta[l.type];
          return (
            <li
              key={l.id}
              className={`rounded-2xl border p-3.5 transition-colors duration-700 ${
                l.id === freshId ? "border-emerald-300 bg-emerald-50/70" : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ring-1 ${t.tone}`}>
                  <t.icon width={12} height={12} /> {l.ticket ? `${t.label} ${l.ticket.number}` : t.label}
                </span>
                {l.priority === "High" && (
                  <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10.5px] font-semibold text-red-700 ring-1 ring-red-200">Urgent</span>
                )}
                {l.status === "Sample" && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-slate-600 ring-1 ring-slate-200">Sample</span>
                )}
                <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-slate-500">
                  {l.channel === "whatsapp" ? <PhoneChatIcon width={12} height={12} /> : <GlobeIcon width={12} height={12} />}
                  {l.channel === "whatsapp" ? "WhatsApp" : "Website"} · {timeAgo(l, now)}
                </span>
              </div>
              <p className="mt-2 text-[14px] font-semibold text-slate-900">{l.name}</p>
              <p className="break-all text-[12.5px] text-slate-500">{l.email}</p>
              <p className="mt-1.5 break-words text-[13px] leading-snug text-slate-700">{l.need}</p>
              {l.slot && (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-2 py-1 text-[12px] font-semibold text-brand-800">
                  <CalendarIcon width={13} height={13} /> {l.slot.label}
                </p>
              )}
              {l.ticket && (
                <div className="mt-2 rounded-xl bg-amber-50/60 p-2.5 ring-1 ring-amber-100">
                  <p className="text-[12px] leading-relaxed text-slate-700">{l.ticket.summary}</p>
                  <p className="mt-1.5 text-[11.5px] leading-snug text-slate-600">
                    <span className="font-semibold text-slate-800">Next step:</span> {l.ticket.nextStep}
                  </p>
                </div>
              )}
              <p className="mt-2 text-[11.5px] text-slate-500">{l.messages} chat messages attached</p>
            </li>
          );
        })}
      </ul>
      <p className="border-t border-slate-200/80 px-4 py-3 text-[11.5px] leading-snug text-slate-500">
        In production these go to your CRM, calendar, helpdesk or Slack with the full transcript.
      </p>
    </div>
  );
}
