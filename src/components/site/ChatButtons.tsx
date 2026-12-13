"use client";

import { ChatIcon, PhoneIcon } from "../icons";
import { useChat } from "../chat/ChatProvider";
import { business } from "@/lib/knowledge-base";

export function AskButton({
  message,
  children,
  className = "",
}: {
  message?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { openWithMessage, setWidgetOpen } = useChat();
  return (
    <button
      type="button"
      onClick={() => (message ? openWithMessage(message) : setWidgetOpen(true))}
      className={className}
    >
      {children}
    </button>
  );
}

/** Sticky bottom bar on phones: chat + call, always one tap away. */
export function MobileBar() {
  const { setWidgetOpen, widgetOpen } = useChat();
  if (widgetOpen) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden">
      <div className="flex gap-2.5">
        <a
          href={business.phoneHref}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 text-[15px] font-semibold text-slate-800"
        >
          <PhoneIcon width={18} height={18} /> Call
        </a>
        <button
          type="button"
          onClick={() => setWidgetOpen(true)}
          className="flex h-12 flex-[1.6] items-center justify-center gap-2 rounded-xl bg-brand-700 text-[15px] font-semibold text-white"
        >
          <ChatIcon width={18} height={18} /> Ask the AI assistant
        </button>
      </div>
    </div>
  );
}
