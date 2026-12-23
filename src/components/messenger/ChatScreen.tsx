"use client";

import { ArrowUp, Paperclip } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Avatar, LogoMark } from "@/components/shell/Avatar";
import { ME, teammate } from "@/data/people";
import { STARTERS } from "@/lib/assistant";
import { completeCard, go, markReadByCustomer, publicMessages, sendFromCustomer, talkToPerson, useStore } from "@/lib/store";
import { Thread, TypingBubble } from "@/components/messenger/Thread";
import { BackButton, CloseButton } from "./parts";

export function ChatScreen({ id }: { id: string | null }) {
  const conversation = useStore((s) => s.conversations.find((c) => c.id === id));
  const messages = conversation ? publicMessages(conversation) : [];
  const last = messages.at(-1);
  const chips = conversation?.typing ? [] : (messages.findLast((m) => m.from !== "event")?.chips ?? []);
  const typing = conversation?.typing;
  const handedOff = conversation?.handedOff;
  const unread = conversation?.unreadByCustomer;
  const photo = teammate(ME);

  const scroller = useRef<HTMLDivElement>(null);
  const cardStatus = messages.map((m) => m.card?.status).join();
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    // After the first paint, follow the conversation smoothly.
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    const frame = requestAnimationFrame(() => el.scrollTo({ top: el.scrollHeight, behavior }));
    // Cards grow as they open, so settle at the bottom once they have.
    const timer = setTimeout(() => el.scrollTo({ top: el.scrollHeight, behavior }), 320);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [messages.length, typing, cardStatus]);

  useEffect(() => {
    if (id && unread) markReadByCustomer(id);
  }, [id, unread]);

  return (
    <>
      <div className="flex h-16 shrink-0 items-center gap-1 border-b border-line px-2">
        <BackButton onClick={() => go({ name: "home" })} />
        {handedOff ? <Avatar src={photo.photo} name={photo.name} size={36} online /> : <LogoMark size={36} />}
        <div className="ml-2 min-w-0 flex-1">
          <h2 className="truncate text-base leading-5 font-semibold">Halden Support</h2>
          <p className="truncate text-xs text-muted">{handedOff ? "Maya replies in a few minutes" : "Typically replies instantly"}</p>
        </div>
        <CloseButton />
      </div>

      <div ref={scroller} role="log" aria-live="polite" className="pane min-h-0 flex-1 overflow-x-hidden px-4 py-4">
        {messages.length === 0 && (
          <div className="pb-2">
            <p className="text-center text-xs text-muted">Ask us anything about your order</p>
            <div className="mt-4 flex flex-col items-start gap-2">
              {STARTERS.map((q) => <Chip key={q} label={q} onClick={() => sendFromCustomer(id, q)} />)}
            </div>
          </div>
        )}
        <Thread messages={messages} side="customer" onCard={id ? (messageId, card) => completeCard(id, messageId, card) : undefined} />
        <AnimatePresence>{typing && <TypingBubble key="typing" showAvatar={last?.from !== "ai"} />}</AnimatePresence>
        {chips.length > 0 && (
          <div key={last?.id} className="mt-3 flex flex-wrap gap-2 pl-9">
            {chips.map((c) => <Chip key={c} label={c} onClick={() => sendFromCustomer(id, c)} />)}
          </div>
        )}
      </div>

      <Composer onSend={(text, image) => sendFromCustomer(id, text, image)} onPerson={handedOff ? undefined : () => talkToPerson(id)} />
    </>
  );
}

function Chip({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className="min-h-11 rounded-full md:min-h-9 border border-control bg-white px-3.5 py-1.5 text-left text-sm font-medium text-blue transition-colors hover:border-blue"
    >
      {label}
    </motion.button>
  );
}

function Composer({ onSend, onPerson }: { onSend: (text: string, image?: string) => void; onPerson?: () => void }) {
  const [text, setText] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const ready = text.trim().length > 0;

  // Only where a keyboard won't cover the conversation.
  useEffect(() => {
    if (window.matchMedia("(min-width: 768px) and (hover: hover)").matches) field.current?.focus({ preventScroll: true });
  }, []);

  function send() {
    if (!ready) return;
    onSend(text.trim());
    setText("");
  }

  return (
    <div className="shrink-0 px-3 pt-1 pb-[max(4px,env(safe-area-inset-bottom))] md:pb-2.5">
      <div className="field-within flex items-end gap-1 rounded-[10px] border border-line bg-white p-1 transition-[border-color,box-shadow]">
        <textarea
          ref={field}
          rows={1}
          maxLength={1000}
          aria-label="Write a message"
          placeholder="Write a message…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send();
            }
          }}
          className="field-sizing-content max-h-28 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-2.5 py-3 text-base leading-5 placeholder:text-muted md:min-h-9 md:py-2 md:text-sm md:leading-5"
        />
        <input
          ref={file}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const image = e.target.files?.[0];
            if (image) onSend("", URL.createObjectURL(image));
            e.target.value = "";
          }}
        />
        <button type="button" aria-label="Add a photo" onClick={() => file.current?.click()} className="flex size-9 shrink-0 items-center justify-center rounded-lg text-body transition-colors hover:bg-soft hover:text-ink">
          <Paperclip size={18} />
        </button>
        <button type="button" aria-label="Send message" disabled={!ready} onClick={send} className={`flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors ${ready ? "bg-blue text-white hover:bg-blue-deep" : "bg-fill text-muted"}`}>
          <ArrowUp size={18} />
        </button>
      </div>
      <div className="flex h-11 items-center justify-center md:h-7 md:items-end">
        {onPerson ? (
          <button type="button" onClick={onPerson} className="rounded text-[13px] text-muted hover:text-ink hover:underline">Talk to a person</button>
        ) : (
          <p className="text-[13px] text-muted">You&apos;re talking to a person</p>
        )}
      </div>
    </div>
  );
}
