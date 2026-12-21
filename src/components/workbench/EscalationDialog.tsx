"use client";

import { Check, Copy, LoaderCircle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buildTicket, ticketToMarkdown, type Ticket, type TicketInput } from "@/lib/ticket";

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="text-[13px] font-semibold">{title}</h3>
      <div className="mt-1 text-[14px] leading-relaxed text-body">{children}</div>
    </section>
  );
}

const List = ({ items }: { items: string[] }) => (
  <ul className="list-disc space-y-1 pl-4 marker:text-line-strong">
    {items.map((item) => (
      <li key={item} className="[overflow-wrap:anywhere]">
        {item}
      </li>
    ))}
  </ul>
);

/** Mounted only while open, so each handoff starts from the current conversation. */
export function EscalationDialog({
  input,
  onClose,
  onCreated,
}: {
  input: TicketInput;
  onClose: () => void;
  onCreated: (number: string, team: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef(input);
  const [ticket, setTicket] = useState<Ticket>(() => buildTicket(input));
  const [note, setNote] = useState("");
  const [state, setState] = useState<"review" | "sending">("review");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    // The rules-based ticket shows at once. With a model key, a written summary replaces it.
    const controller = new AbortController();
    fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request.current),
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((t: Ticket | null) => t?.writtenBy === "model" && setTicket(t))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const create = async () => {
    setState("sending");
    let number = `HLD-${4000 + Math.floor(Math.random() * 5000)}`;
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...request.current, note, create: true }),
      });
      if (res.ok) number = ((await res.json()) as { number: string }).number;
    } catch {
      // Demo: keep going offline with a local ticket number.
    }
    onCreated(number, ticket.team);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ticketToMarkdown(ticket, note));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard access can be blocked; the text is still on screen.
    }
  };

  const urgent = ticket.priority !== "Normal";

  return (
    <dialog
      ref={dialog}
      aria-labelledby="ticket-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto max-h-[min(720px,92dvh)] w-[min(600px,calc(100vw-24px))] rounded-2xl border border-line bg-white p-0 text-ink shadow-dialog max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none"
    >
      <div className="flex max-h-[min(718px,92dvh)] flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 id="ticket-title" className="text-[17px] font-semibold leading-snug tracking-[-0.01em]">
              Hand off to a person
            </h2>
            <p className="mt-0.5 text-[13.5px] leading-snug text-muted">
              Check the ticket before it goes to {ticket.team}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 -mt-1 grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-sunken hover:text-ink"
          >
            <X size={18} aria-hidden />
          </button>
        </header>

        <div className="scroll-pane min-h-0 flex-1 space-y-5 px-5 py-5" tabIndex={0} aria-label="Ticket preview">
          <div>
            <p className="text-balance text-[16px] font-semibold leading-snug">{ticket.subject}</p>
            <dl className="mt-3 grid grid-cols-[84px_1fr] gap-y-1.5 text-[13.5px]">
              <dt className="text-muted">Priority</dt>
              <dd className={`font-medium ${urgent ? "text-alert" : ""}`}>{ticket.priority}</dd>
              <dt className="text-muted">Team</dt>
              <dd className="font-medium">{ticket.team}</dd>
              <dt className="text-muted">Customer</dt>
              <dd className="font-medium">{ticket.customer}</dd>
            </dl>
          </div>
          <Block title="Summary">
            <p className="[overflow-wrap:anywhere]">{ticket.summary}</p>
          </Block>
          {ticket.facts.length > 0 && (
            <Block title="Account facts">
              <List items={ticket.facts} />
            </Block>
          )}
          {ticket.tried.length > 0 && (
            <Block title="Already done by the assistant">
              <List items={ticket.tried} />
            </Block>
          )}
          <Block title="Suggested next step">
            <p>{ticket.nextStep}</p>
          </Block>
          <div>
            <label htmlFor="ticket-note" className="text-[13px] font-semibold">
              Add a note <span className="font-normal text-muted">(optional)</span>
            </label>
            <textarea
              id="ticket-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              maxLength={1000}
              placeholder="Anything the specialist should know"
              className="mt-1.5 block w-full resize-none rounded-lg border border-line-strong bg-white px-3 py-2 text-[14px] leading-relaxed outline-none placeholder:text-muted focus:border-pine focus:ring-3 focus:ring-pine-soft max-lg:text-[16px]"
            />
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-canvas px-5 py-3">
          <button
            type="button"
            onClick={copy}
            className="inline-flex h-10 items-center gap-2 rounded-lg px-2.5 text-[13.5px] font-medium text-body hover:bg-sunken hover:text-ink"
          >
            {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
            {copied ? "Copied" : "Copy summary"}
          </button>
          <button
            type="button"
            onClick={create}
            disabled={state === "sending"}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-pine px-4 text-[14px] font-semibold text-white transition-colors hover:bg-pine-deep disabled:opacity-70"
          >
            {state === "sending" && <LoaderCircle size={15} className="animate-spin" aria-hidden />}
            {state === "sending" ? "Creating ticket…" : "Create ticket"}
          </button>
        </footer>
      </div>
    </dialog>
  );
}
