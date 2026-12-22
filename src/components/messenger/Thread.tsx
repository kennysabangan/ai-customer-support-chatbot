import { StickyNote } from "lucide-react";
import { motion } from "motion/react";
import { Avatar, LogoMark } from "@/components/shell/Avatar";
import { customer, firstName, teammate } from "@/data/people";
import type { Card, Message } from "@/lib/types";
import { ActionCard } from "./ActionCard";

interface Props {
  messages: Message[];
  /** Whose screen this is. Their own messages sit on the right in dark ink. */
  side: "customer" | "team";
  customerId?: string;
  onCard?: (messageId: string, card: Card) => void;
}

const enter = {
  initial: { opacity: 0, y: 8, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { type: "spring", stiffness: 380, damping: 30 },
} as const;

export function Thread({ messages, side, customerId, onCard }: Props) {
  return (
    <ol className="space-y-1.5">
      {messages.map((m, i) => {
        if (m.from === "event") {
          return (
            <motion.li key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-6 py-2 text-center text-xs text-muted">
              {m.text}
            </motion.li>
          );
        }
        if (m.from === "note") return <Note key={m.id} message={m} />;

        const mine = side === "customer" ? m.from === "customer" : m.from !== "customer";
        const prev = messages[i - 1];
        const next = messages[i + 1];
        const same = (o?: Message) => o?.from === m.from && o?.author === m.author;
        const first = !same(prev);
        const lastInGroup = !same(next);
        const corner = mine ? "rounded-[18px] rounded-br-[4px]" : "rounded-[18px] rounded-bl-[4px]";

        return (
          <motion.li
            key={m.id}
            {...enter}
            style={{ transformOrigin: mine ? "bottom right" : "bottom left" }}
            className={`flex gap-2 ${mine ? "flex-row-reverse" : ""} ${first && i ? "!mt-4" : ""}`}
          >
            {(side === "team" || !mine) && <span className="w-7 shrink-0">{first && <Face message={m} customerId={customerId} />}</span>}
            <div className={`flex min-w-0 flex-col ${mine ? "items-end" : "items-start"} ${m.card ? "w-full max-w-[300px]" : "max-w-[82%]"}`}>
              {m.card ? (
                <ActionCard card={m.card} onChange={onCard && ((c) => onCard(m.id, c))} />
              ) : (
                <>
                  {m.image && (
                    // eslint-disable-next-line @next/next/no-img-element -- a local preview of the shopper's own photo
                    <img src={m.image} alt="Photo from the customer" className={`max-h-56 max-w-full object-cover ${corner}`} />
                  )}
                  {m.text && (
                    <p className={`max-w-full px-3.5 py-2.5 text-sm leading-[1.45] [overflow-wrap:anywhere] whitespace-pre-wrap ${corner} ${mine ? "bg-ink text-white" : "bg-soft text-ink"}`}>
                      {m.text}
                    </p>
                  )}
                </>
              )}
              {lastInGroup && (
                <p className="mt-1 px-1 text-[11px] text-muted">
                  {signature(m, side)}
                  {m.time}
                </p>
              )}
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}

function signature(m: Message, side: Props["side"]) {
  if (m.from === "agent") return `${firstName(teammate(m.author).name)} · `;
  if (m.from === "ai") return side === "team" ? "AI Assistant · " : "Halden Assistant · ";
  return "";
}

function Face({ message, customerId }: { message: Message; customerId?: string }) {
  if (message.from === "customer") {
    const c = customer(customerId ?? "");
    return <Avatar src={c.photo} name={c.name} size={28} />;
  }
  if (message.from === "agent") return <Avatar src={teammate(message.author).photo} name={teammate(message.author).name} size={28} />;
  return <LogoMark size={28} className="rounded-full" />;
}

function Note({ message }: { message: Message }) {
  return (
    <motion.li {...enter} className="!my-4 flex justify-end">
      <div className="w-full max-w-[440px] rounded-xl border border-note-line bg-note px-4 py-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-note-ink">
          <StickyNote size={13} aria-hidden /> Note
          <span className="font-normal">· {message.author ? firstName(teammate(message.author).name) : "AI Assistant"} · {message.time}</span>
        </p>
        <p className="mt-1.5 text-sm leading-[1.45] [overflow-wrap:anywhere]">{message.text}</p>
      </div>
    </motion.li>
  );
}

export function TypingBubble({ showAvatar }: { showAvatar: boolean }) {
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0 } }} className={`flex gap-2 ${showAvatar ? "mt-4" : "mt-1.5"}`}>
      <span className="w-7 shrink-0">{showAvatar && <LogoMark size={28} className="rounded-full" />}</span>
      <div className="flex h-10 items-center gap-1 rounded-[18px] rounded-bl-[4px] bg-soft px-4">
        <span className="sr-only">Typing</span>
        {[0, 1, 2].map((i) => (
          <motion.span key={i} animate={{ y: [0, -3, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }} className="size-1.5 rounded-full bg-muted" />
        ))}
      </div>
    </motion.div>
  );
}
