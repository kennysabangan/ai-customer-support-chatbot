"use client";

import { Check, ChevronDown, CreditCard, MapPin, Package, Undo2, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import type { Address, Card } from "@/lib/types";

/** `onChange` is missing in the Inbox, where the team sees the card but can't act for the customer. */
interface Props<K extends Card["kind"] = Card["kind"]> {
  card: Extract<Card, { kind: K }>;
  onChange?: (card: Card) => void;
}

export function ActionCard({ card, onChange }: { card: Card; onChange?: (card: Card) => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="w-full rounded-xl border border-line bg-white p-4 text-ink">
      {card.kind === "refund" && <Refund card={card} onChange={onChange} />}
      {card.kind === "order" && <Order card={card} onChange={onChange} />}
      {card.kind === "address" && <AddressForm card={card} onChange={onChange} />}
      {card.kind === "return" && <Return card={card} onChange={onChange} />}
    </motion.div>
  );
}

function Title({ Icon, title, children }: { Icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <Icon size={20} strokeWidth={1.9} className="mt-px shrink-0 text-blue" aria-hidden />
      <div className="min-w-0">
        <p className="text-sm leading-5 font-semibold">{title}</p>
        <p className="mt-0.5 text-[13px] leading-[1.4] text-muted">{children}</p>
      </div>
    </div>
  );
}

const primary = "h-10 w-full rounded-lg bg-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-deep";

/** The button and its green confirmation share one spot, so approving feels like one motion. */
function Outcome({ done, message, children }: { done: boolean; message: string; children: React.ReactNode }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {done ? (
        <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 380, damping: 30 }} role="status" className="mt-3.5 flex gap-2.5 rounded-lg bg-success-tint p-3 text-[13px] leading-[1.4] font-medium text-success">
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.08 }} className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-success text-white">
            <Check size={12} strokeWidth={3.5} aria-hidden />
          </motion.span>
          <span>{message}</span>
        </motion.div>
      ) : (
        <motion.div key="todo" exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.12 }} className="mt-3.5">
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const Waiting = ({ children }: { children: React.ReactNode }) => <p className="rounded-lg bg-soft px-3 py-2 text-[13px] text-body">{children}</p>;

function Refund({ card, onChange }: Props<"refund">) {
  return (
    <>
      <Title Icon={CreditCard} title="Refund $49.00 to your card">Arrives in 3–5 business days</Title>
      <Outcome done={card.status === "done"} message="Refund approved. You'll see $49.00 back in 3–5 business days.">
        {card.status === "dismissed" ? (
          <Waiting>Not now. Nothing has been refunded.</Waiting>
        ) : onChange ? (
          <div className="flex flex-col gap-1">
            <button type="button" className={primary} onClick={() => onChange({ ...card, status: "done" })}>Approve refund</button>
            <button type="button" className="h-9 rounded-lg text-sm font-medium text-body transition-colors hover:bg-soft" onClick={() => onChange({ ...card, status: "dismissed" })}>Not now</button>
          </div>
        ) : (
          <Waiting>Waiting for the customer to approve</Waiting>
        )}
      </Outcome>
    </>
  );
}

const STEPS = [
  { label: "Order placed", when: "3 days ago", state: "past" },
  { label: "Packed", when: "2 days ago", state: "past" },
  { label: "Left our warehouse", when: "Yesterday", state: "past" },
  { label: "Out for delivery", when: "Today, 8:12 AM", state: "now" },
  { label: "Delivered", when: "Expected by 6 PM", state: "next" },
];

function Order({ card, onChange }: Props<"order">) {
  const [open, setOpen] = useState(card.status === "done" && !!onChange);
  const id = useId();
  return (
    <>
      <Title Icon={Package} title="Order #4821 · Out for delivery">Arriving today by 6 PM</Title>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        className={`mt-3.5 flex items-center justify-center gap-1.5 ${open || !onChange ? "h-9 w-full rounded-lg border border-line text-sm font-medium hover:border-control" : primary}`}
        onClick={() => {
          setOpen(!open);
          if (onChange && card.status === "open") onChange({ ...card, status: "done" });
        }}
      >
        {open ? "Hide tracking" : "Track package"}
        {open && <ChevronDown size={16} className="rotate-180" aria-hidden />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={id} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: "easeOut" }} className="overflow-hidden">
            <ol className="pt-4 pl-1">
              {STEPS.map((s, i) => (
                <li key={s.label} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < STEPS.length - 1 && <span className={`absolute top-3 left-[5px] h-full w-0.5 ${s.state === "past" ? "bg-blue" : "bg-line"}`} />}
                  <span className={`relative mt-1 size-3 shrink-0 rounded-full border-2 ${s.state === "next" ? "border-control bg-white" : "border-blue bg-blue"} ${s.state === "now" ? "ring-4 ring-blue-tint" : ""}`} />
                  <div className="text-[13px] leading-5">
                    <p className={s.state === "now" ? "font-semibold" : s.state === "next" ? "text-muted" : ""}>{s.label}</p>
                    <p className="text-xs text-muted">{s.when}</p>
                  </div>
                </li>
              ))}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

const FIELDS: { key: keyof Address; label: string; complete: string; className: string; valid: (v: string) => boolean; hint: string }[] = [
  { key: "street", label: "Street address", complete: "street-address", className: "col-span-6", valid: (v) => v.trim().length > 4, hint: "Add your street address" },
  { key: "city", label: "City", complete: "address-level2", className: "col-span-6", valid: (v) => v.trim().length > 1, hint: "Add your city" },
  { key: "state", label: "State", complete: "address-level1", className: "col-span-3", valid: (v) => v.trim().length > 1, hint: "Add your state" },
  { key: "zip", label: "ZIP code", complete: "postal-code", className: "col-span-3", valid: (v) => /^\d{5}(-\d{4})?$/.test(v.trim()), hint: "Use 5 numbers" },
];

function AddressForm({ card, onChange }: Props<"address">) {
  const [address, setAddress] = useState(card.address);
  const [tried, setTried] = useState(false);
  const id = useId();
  const saved = card.address;
  return (
    <>
      <Title Icon={MapPin} title="Update delivery address">Order #4836 · Being packed</Title>
      <Outcome done={card.status === "done"} message={`Address saved. We'll deliver to ${saved.street}, ${saved.city}, ${saved.state} ${saved.zip}.`}>
        {onChange ? (
          <form
            noValidate
            className="grid grid-cols-6 gap-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              setTried(true);
              const wrong = FIELDS.find((f) => !f.valid(address[f.key]));
              if (wrong) document.getElementById(`${id}-${wrong.key}`)?.focus();
              else onChange({ ...card, status: "done", address });
            }}
          >
            {FIELDS.map((f) => {
              const bad = tried && !f.valid(address[f.key]);
              return (
                <label key={f.key} className={`${f.className} block text-xs font-medium text-body`}>
                  {f.label}
                  <input
                    id={`${id}-${f.key}`}
                    className="field mt-1 font-normal text-ink"
                    value={address[f.key]}
                    maxLength={80}
                    autoComplete={f.complete}
                    inputMode={f.key === "zip" ? "numeric" : undefined}
                    aria-invalid={bad}
                    onChange={(e) => setAddress({ ...address, [f.key]: e.target.value })}
                  />
                  {bad && <span className="mt-1 block font-normal text-error">{f.hint}</span>}
                </label>
              );
            })}
            <button type="submit" className={`${primary} col-span-6 mt-1`}>Save address</button>
          </form>
        ) : (
          <Waiting>Waiting for the customer&apos;s new address</Waiting>
        )}
      </Outcome>
    </>
  );
}

const REASONS = ["It didn't suit my home", "The size isn't right", "It arrived damaged", "I ordered it by mistake", "Something else"];

function Return({ card, onChange }: Props<"return">) {
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);
  const bad = tried && !reason;
  return (
    <>
      <Title Icon={Undo2} title="Start a return">Stoneware cup set · Order #4790</Title>
      <Outcome done={card.status === "done"} message="Return label created. We've emailed it to you, ready to print.">
        {onChange ? (
          <div className="space-y-3">
            <label className="block text-xs font-medium text-body">
              Why are you returning it?
              <span className="relative mt-1 block">
                <select value={reason} aria-invalid={bad} onChange={(e) => setReason(e.target.value)} className={`field appearance-none !pr-9 font-normal ${reason ? "text-ink" : "text-muted"}`}>
                  <option value="" disabled>Choose a reason</option>
                  {REASONS.map((r) => <option key={r}>{r}</option>)}
                </select>
                <ChevronDown size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" aria-hidden />
              </span>
              {bad && <span className="mt-1 block font-normal text-error">Choose a reason first</span>}
            </label>
            <button type="button" className={primary} onClick={() => (reason ? onChange({ ...card, status: "done", reason }) : setTried(true))}>Create return label</button>
          </div>
        ) : (
          <Waiting>Waiting for the customer to choose a reason</Waiting>
        )}
      </Outcome>
    </>
  );
}
