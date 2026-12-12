"use client";

import { useEffect, useState } from "react";
import { DownloadIcon, InboxIcon } from "../icons";
import { useChat, type Lead } from "./ChatProvider";

function timeAgo(lead: Lead, now: number | null) {
  if (lead.agoLabel) return lead.agoLabel;
  if (!now) return "just now";
  const mins = Math.max(0, Math.round((now - new Date(lead.createdAt).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const h = Math.round(mins / 60);
  return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
}

const statusStyle: Record<Lead["status"], string> = {
  New: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Handoff: "bg-amber-50 text-amber-800 ring-amber-200",
  Sample: "bg-slate-100 text-slate-600 ring-slate-200",
};

function exportCsv(leads: Lead[]) {
  const esc = (v: string | number | undefined) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [
    ["Name", "Email", "Phone", "Need", "Status", "Priority", "Created", "Messages"],
    ...leads.map((l) => [l.name, l.email, l.phone, l.need, l.status, l.priority, l.createdAt, l.messages]),
  ];
  const blob = new Blob([rows.map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "halden-leads.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}

export function LeadsPanel() {
  const { leads, freshLeadId, clearLeads } = useChat();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 30_000);
    const first = setTimeout(tick, 0);
    return () => {
      clearInterval(id);
      clearTimeout(first);
    };
  }, [leads]);
  const real = leads.filter((l) => l.status !== "Sample").length;

  return (
    <div className="flex h-full min-h-0 flex-col rounded-3xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-slate-200/80 px-5 py-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <InboxIcon width={18} height={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold text-slate-900">Leads inbox</p>
          <p className="text-[12px] text-slate-500">
            {real === 0 ? "Captured from chat in real time" : `${real} captured this session`}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => exportCsv(leads)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-slate-600 hover:bg-slate-100"
          >
            <DownloadIcon width={14} height={14} /> CSV
          </button>
          {real > 0 && (
            <button
              type="button"
              onClick={clearLeads}
              className="rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-slate-600 hover:bg-slate-100"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <ul className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-4">
        {leads.map((l) => (
          <li
            key={l.id}
            className={`rounded-2xl border p-3.5 transition-colors duration-700 ${
              l.id === freshLeadId ? "border-emerald-300 bg-emerald-50/70" : "border-slate-200 bg-white"
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-[13px] font-semibold text-slate-700">
                {l.name
                  .split(/\s+/)
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="truncate text-[14px] font-semibold text-slate-900">{l.name}</p>
                  <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ring-1 ${statusStyle[l.status]}`}>
                    {l.status}
                  </span>
                  {l.priority === "High" && (
                    <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10.5px] font-semibold text-red-700 ring-1 ring-red-200">
                      Urgent
                    </span>
                  )}
                </div>
                <p className="truncate text-[12.5px] text-slate-500">{l.email}</p>
                <p className="mt-1.5 break-words text-[13px] leading-snug text-slate-700">{l.need}</p>
                <p className="mt-1.5 text-[11.5px] text-slate-400">
                  {timeAgo(l, now)} · {l.messages} chat messages attached
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <p className="border-t border-slate-200/80 px-5 py-3 text-[11.5px] leading-snug text-slate-500">
        In production, each lead is pushed to your CRM, inbox or Slack with the full transcript attached.
      </p>
    </div>
  );
}
