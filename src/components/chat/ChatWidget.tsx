"use client";

import { useEffect } from "react";
import { ChatIcon, CloseIcon } from "../icons";
import { ChatPanel } from "./ChatPanel";
import { useChat } from "./ChatProvider";

/** Floating launcher + popover. Full-screen sheet on phones. */
export function ChatWidget() {
  const { widgetOpen, setWidgetOpen } = useChat();

  useEffect(() => {
    if (!widgetOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setWidgetOpen(false);
    window.addEventListener("keydown", onKey);
    const small = window.matchMedia("(max-width: 767px)").matches;
    if (small) document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [widgetOpen, setWidgetOpen]);

  return (
    <>
      {widgetOpen && (
        <div
          role="dialog"
          aria-label="Chat with Halden Assistant"
          className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white md:inset-auto md:bottom-24 md:right-6 md:h-[min(640px,calc(100vh-8rem))] md:w-[400px] md:rounded-3xl md:shadow-[0_24px_80px_-20px_rgba(15,23,42,0.45)] md:ring-1 md:ring-slate-900/10 animate-pop"
        >
          <ChatPanel variant="widget" onClose={() => setWidgetOpen(false)} />
        </div>
      )}
      <button
        type="button"
        onClick={() => setWidgetOpen(!widgetOpen)}
        aria-label={widgetOpen ? "Close chat" : "Open chat"}
        className={`fixed bottom-6 right-6 z-40 hidden items-center gap-2 rounded-full bg-brand-700 py-3.5 pl-4 pr-5 text-[15px] font-semibold text-white shadow-[0_12px_32px_-8px_rgba(14,90,138,0.6)] transition hover:bg-brand-800 md:flex`}
      >
        {widgetOpen ? <CloseIcon /> : <ChatIcon />}
        {widgetOpen ? "Close" : "Ask a question"}
      </button>
    </>
  );
}
