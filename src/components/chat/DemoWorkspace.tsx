"use client";

import { useEffect, useRef } from "react";
import { faq } from "@/lib/knowledge-base";
import { BookIcon, GlobeIcon, InboxIcon, PhoneChatIcon } from "../icons";
import { ChatPanel, ModeBadge } from "./ChatPanel";
import { useChat, type Channel } from "./ChatProvider";
import { InboxPanel } from "./InboxPanel";
import { KnowledgeBasePanel } from "./KnowledgeBasePanel";

/** Channel preview (website widget or WhatsApp) beside the inbox and the knowledge base. */
export function DemoWorkspace() {
  const { channel, setChannel, rightTab, setRightTab, inbox, kbFocus } = useChat();
  const right = useRef<HTMLDivElement>(null);

  // On narrow screens the panel sits below the chat: bring it into view when a source is opened.
  useEffect(() => {
    if (!kbFocus || !right.current) return;
    const r = right.current.getBoundingClientRect();
    if (r.top > window.innerHeight || r.bottom < 0) right.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [kbFocus]);

  const channels: [Channel, string, typeof GlobeIcon][] = [
    ["web", "Website widget", GlobeIcon],
    ["whatsapp", "WhatsApp", PhoneChatIcon],
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Channel preview" className="inline-flex rounded-full bg-white p-1 ring-1 ring-slate-200">
          {channels.map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={channel === key}
              onClick={() => setChannel(key)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition sm:px-4 ${
                channel === key ? (key === "web" ? "bg-brand-700 text-white" : "bg-wa-700 text-white") : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Icon width={16} height={16} /> {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ModeBadge />
          <span className="text-[12.5px] text-slate-500">Same bot, same knowledge base, both channels</span>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="min-w-0">
          {channel === "web" ? (
            <div className="h-[620px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_30px_80px_-40px_rgba(14,90,138,0.45)] lg:h-[680px]">
              <ChatPanel variant="inline" skin="web" />
            </div>
          ) : (
            <div className="flex h-[640px] items-center justify-center rounded-3xl border border-slate-200 bg-gradient-to-b from-wa-50 to-white p-3 sm:p-5 lg:h-[680px]">
              <div className="h-full w-full max-w-[360px] overflow-hidden rounded-[38px] border-[7px] border-slate-800 bg-white shadow-[0_30px_70px_-30px_rgba(15,23,42,0.55)]">
                <ChatPanel variant="inline" skin="whatsapp" />
              </div>
            </div>
          )}
          <p className="mt-3 text-[12px] leading-snug text-slate-500">
            {channel === "web"
              ? "Website widget preview. The same conversation continues if you switch to WhatsApp."
              : "WhatsApp-style preview of the same bot. In production it runs through the WhatsApp Business Cloud API webhook (/api/whatsapp)."}
          </p>
        </div>

        <div ref={right} className="flex h-[620px] min-w-0 scroll-mt-24 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white lg:h-[680px]">
          <div role="tablist" aria-label="Back office" className="grid grid-cols-2 border-b border-slate-200/80 p-1.5">
            {(
              [
                ["inbox", "Inbox", InboxIcon, inbox.length],
                ["kb", "Knowledge base", BookIcon, faq.length],
              ] as const
            ).map(([key, label, Icon, n]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={rightTab === key}
                onClick={() => setRightTab(key)}
                className={`flex min-w-0 items-center justify-center gap-1.5 rounded-2xl px-2 py-2.5 text-[13.5px] font-semibold transition ${
                  rightTab === key ? "bg-slate-100 text-slate-900" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon width={16} height={16} className="hidden shrink-0 sm:block" />
                <span className="truncate">{label}</span>
                <span className="rounded-full bg-white px-1.5 text-[11px] text-slate-500 ring-1 ring-slate-200">{n}</span>
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1">{rightTab === "inbox" ? <InboxPanel /> : <KnowledgeBasePanel />}</div>
        </div>
      </div>
    </div>
  );
}
