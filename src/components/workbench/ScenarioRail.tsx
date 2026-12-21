import { ArrowUpRight, KeyRound, Plus, ReceiptText, Webhook } from "lucide-react";
import { scenarios, type ScenarioId } from "@/lib/scenarios";

const icons: Record<ScenarioId, typeof Plus> = {
  billing: ReceiptText,
  webhooks: Webhook,
  sso: KeyRound,
  upgrade: ArrowUpRight,
};

export function ScenarioRail({
  active,
  onSelect,
  onReset,
}: {
  active: ScenarioId | null;
  onSelect: (id: ScenarioId) => void;
  onReset: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="p-3 max-lg:px-4 max-lg:pt-4">
        <button
          type="button"
          onClick={onReset}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-line-strong bg-white text-[13.5px] font-semibold shadow-card transition-colors hover:bg-sunken max-lg:h-11"
        >
          <Plus size={16} aria-hidden />
          New conversation
        </button>
      </div>
      <div className="scroll-pane min-h-0 flex-1 px-3 pb-3 max-lg:px-4">
        <h2 className="px-2 pb-2 pt-2 text-[13px] font-medium text-muted">Try a customer issue</h2>
        <ul className="space-y-1">
          {scenarios.map((s) => {
            const Icon = icons[s.id];
            const selected = s.id === active;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onSelect(s.id)}
                  aria-current={selected ? "true" : undefined}
                  className={`flex w-full gap-3 rounded-lg border px-2.5 py-2.5 text-left transition-colors ${
                    selected ? "border-line-strong bg-white shadow-card" : "border-transparent hover:bg-sunken"
                  }`}
                >
                  <Icon
                    size={17}
                    strokeWidth={1.75}
                    className={`mt-0.5 shrink-0 ${selected ? "text-pine" : "text-muted"}`}
                    aria-hidden
                  />
                  <span className="min-w-0">
                    <span className="block text-[14px] font-semibold leading-snug">{s.title}</span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-body">{s.teaser}</span>
                    <span className="mt-1 block text-[12.5px] leading-snug text-muted">
                      {s.customer.company}, {s.customer.plan}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="border-t border-line px-5 py-3.5 text-[12.5px] leading-relaxed text-muted">
        Halden and its customers are fictional. Designed and built by{" "}
        <a
          href="https://github.com/kennysabangan"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-ink underline decoration-line-strong underline-offset-2 hover:decoration-ink"
        >
          Kenneth Sabangan
        </a>
        .
      </p>
    </div>
  );
}
