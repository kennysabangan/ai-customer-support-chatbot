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
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.2, ease: "easeOut" },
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
                    <p className={`max-w-full px-3.5 py-2.5 text-sm leading-[1.45] [overflow-wrap:anywhere] whitespace-pre-wrap ${corner} ${mine ? "bg-ink text-white" : "bg-fill text-ink"}`}>
                      {m.text}
                    </p>
                  )}
                </>
              )}
              {lastInGroup && (
                <p className="mt-1 flex gap-2 px-1 text-xs text-muted">
                  {m.from !== "customer" && <span className="font-medium">{sender(m, side)}</span>}
                  <span>{m.time}</span>
                </p>
              )}
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}

function sender(m: Message, side: Props["side"]) {
  if (m.from === "agent") return firstName(teammate(m.author).name);
  return side === "team" ? "AI Assistant" : "Halden Assistant";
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
          <StickyNote size={16} aria-hidden />
          Note from {message.author ? firstName(teammate(message.author).name) : "AI Assistant"}
          <span className="ml-auto font-normal">{message.time}</span>
        </p>
        <p className="mt-1.5 text-sm leading-[1.45] [overflow-wrap:anywhere]">{message.text}</p>
      </div>
    </motion.li>
  );
}

export function TypingBubble({ showAvatar }: { showAvatar: boolean }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0 } }} transition={{ duration: 0.2 }} className={`flex gap-2 ${showAvatar ? "mt-4" : "mt-1.5"}`}>
      <span className="w-7 shrink-0">{showAvatar && <LogoMark size={28} className="rounded-full" />}</span>
      <p className="rounded-[18px] rounded-bl-[4px] bg-fill px-3.5 py-2.5 text-sm leading-[1.45] text-body">Typing…</p>
    </motion.div>
  );
}
