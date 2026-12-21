import { ArrowUpRight, Check, CircleDollarSign, KeyRound, LoaderCircle, RotateCw, UserRound } from "lucide-react";
import { actions, type ActionId } from "@/lib/actions";
import type { Message } from "./useConversation";

const icons: Record<ActionId, typeof Check> = {
  credit: CircleDollarSign,
  replay: RotateCw,
  "sso-guide": KeyRound,
  upgrade: ArrowUpRight,
  escalate: UserRound,
};

export function ActionCard({
  id,
  state,
  disabled,
  ticketNumber,
  onApprove,
  onDecline,
}: {
  id: ActionId;
  state: NonNullable<Message["actionState"]>;
  disabled: boolean;
  ticketNumber: string | null;
  onApprove: () => void;
  onDecline: () => void;
}) {
  const action = actions[id];
  const Icon = icons[id];

  if (state === "declined") {
    return <p className="mt-3 text-[13px] text-muted">Skipped: {action.title}</p>;
  }
  if (state === "done") {
    return (
      <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-pine-line bg-pine-soft px-3 py-2.5 text-[13.5px] font-medium text-pine-deep">
        <Check size={16} strokeWidth={2.5} className="shrink-0" aria-hidden />
        <span className="min-w-0">
          {id === "escalate" && ticketNumber ? `Ticket ${ticketNumber} created` : action.done}
        </span>
      </div>
    );
  }

  const running = state === "running";
  return (
    <section
      aria-label={action.title}
      className="enter mt-3 overflow-hidden rounded-xl border border-line-strong bg-white shadow-card"
    >
      <div className="flex gap-3 px-3.5 pt-3">
        <Icon size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-pine" aria-hidden />
        <div className="min-w-0">
          <h3 className="text-[14px] font-semibold leading-snug">{action.title}</h3>
          <p className="mt-0.5 text-[13px] leading-snug text-muted">{action.description}</p>
        </div>
      </div>
      <dl className="mt-3 flex flex-wrap gap-x-7 gap-y-2 px-3.5 pl-[44px] text-[13px]">
        {action.rows.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-muted">{label}</dt>
            <dd className="font-medium [overflow-wrap:anywhere]">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 flex items-center gap-1.5 border-t border-line bg-canvas px-3 py-2">
        <button
          type="button"
          onClick={onApprove}
          disabled={disabled || running}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-pine px-3.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-pine-deep disabled:opacity-70 max-lg:h-10"
        >
          {running && <LoaderCircle size={15} className="animate-spin" aria-hidden />}
          {running ? action.running : action.cta}
        </button>
        {!running && (
          <button
            type="button"
            onClick={onDecline}
            disabled={disabled}
            className="h-9 rounded-lg px-3 text-[13.5px] font-medium text-muted transition-colors hover:bg-sunken hover:text-ink disabled:opacity-60 max-lg:h-10"
          >
            Not now
          </button>
        )}
      </div>
    </section>
  );
}
