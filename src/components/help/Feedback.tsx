"use client";

import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { openMessenger } from "@/lib/store";

export function Feedback() {
  const [answer, setAnswer] = useState<"yes" | "no" | null>(null);
  return (
    <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-xl bg-soft p-5 sm:flex-row sm:items-center">
      <div className="min-h-9 content-center" aria-live="polite">
        {answer ? (
          <p className="text-[15px] font-medium">{answer === "yes" ? "Great, thanks for telling us." : "Sorry about that. Chat with us and we'll sort it out."}</p>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-[15px] font-medium">Did this answer your question?</p>
            <div className="flex gap-2">
              {(["yes", "no"] as const).map((a) => (
                <button key={a} type="button" onClick={() => setAnswer(a)} className="h-9 rounded-lg border border-line bg-white px-4 text-sm font-medium capitalize hover:border-control">
                  {a}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={() => openMessenger({ name: "chat", id: null })}
        className="flex h-9 shrink-0 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-white transition-opacity hover:opacity-85"
      >
        <MessageCircle size={16} aria-hidden /> Start a chat
      </button>
    </div>
  );
}
