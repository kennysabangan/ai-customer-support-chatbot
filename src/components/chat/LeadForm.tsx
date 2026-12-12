"use client";

import { useState } from "react";
import { useChat } from "./ChatProvider";

export function LeadForm({ messageId, handoff }: { messageId: string; handoff: boolean }) {
  const { submitLead, dismissForm, suggestedNeed } = useChat();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [need, setNeed] = useState(suggestedNeed);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError(await submitLead(messageId, { name, email, need }));
    setSending(false);
  };

  const field =
    "w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[16px] text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100 sm:text-[13.5px]";

  return (
    <form
      onSubmit={onSubmit}
      className="w-full max-w-[340px] rounded-2xl border border-slate-200 bg-white p-3.5 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.25)]"
    >
      <p className="text-[13.5px] font-semibold text-slate-900">
        {handoff ? "Talk to a person" : "Get a technician booked"}
      </p>
      <p className="mb-3 text-[12px] text-slate-500">
        {handoff ? "A dispatcher will reach out shortly." : "We'll confirm a time within 15 minutes."}
      </p>
      <div className="space-y-2">
        <input
          className={field}
          placeholder="Your name"
          aria-label="Your name"
          autoComplete="name"
          required
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className={field}
          type="email"
          placeholder="Email"
          aria-label="Email"
          autoComplete="email"
          required
          maxLength={120}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <textarea
          className={`${field} resize-none`}
          rows={2}
          placeholder="What do you need help with?"
          aria-label="What do you need help with?"
          required
          maxLength={300}
          value={need}
          onChange={(e) => setNeed(e.target.value)}
        />
      </div>
      {error && <p className="mt-2 text-[12px] text-red-600">{error}</p>}
      <div className="mt-3 flex items-center gap-2">
        <button
          type="submit"
          disabled={sending}
          className="flex-1 rounded-lg bg-brand-700 px-3 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-brand-800 disabled:opacity-60"
        >
          {sending ? "Sending…" : handoff ? "Request a call back" : "Send my details"}
        </button>
        <button
          type="button"
          onClick={() => dismissForm(messageId)}
          className="rounded-lg px-3 py-2.5 text-[13px] font-medium text-slate-500 hover:bg-slate-100"
        >
          Not now
        </button>
      </div>
    </form>
  );
}
