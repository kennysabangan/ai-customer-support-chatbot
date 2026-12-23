import { SendHorizontal } from "lucide-react";
import { Avatar, LogoMark } from "@/components/shell/Avatar";
import { teammate } from "@/data/people";
import { go, preview, useStore } from "@/lib/store";
import { TitleBar } from "./parts";

export function MessagesScreen() {
  const all = useStore((s) => s.conversations);
  const mine = all.filter((c) => c.visitor);
  return (
    <>
      <TitleBar title="Messages" />
      <ul className="pane min-h-0 flex-1 divide-y divide-line">
        {mine.map((c) => {
          const agent = c.messages.findLast((m) => m.from === "agent")?.author;
          return (
            <li key={c.id}>
              <button type="button" onClick={() => go({ name: "chat", id: c.id })} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-soft focus-visible:-outline-offset-2">
                {agent ? <Avatar src={teammate(agent).photo} name={teammate(agent).name} size={36} /> : <LogoMark size={36} />}
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-sm ${c.unreadByCustomer ? "font-semibold" : ""}`}>{preview(c)}</span>
                  <span className="mt-0.5 flex gap-2 text-[13px] text-muted">
                    <span>{agent ? teammate(agent).name : "Halden Support"}</span>
                    <span>{c.time}</span>
                  </span>
                </span>
                {c.unreadByCustomer && <span className="size-2.5 shrink-0 rounded-full bg-blue"><span className="sr-only">New message</span></span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="flex shrink-0 justify-center p-4">
        <button type="button" onClick={() => go({ name: "chat", id: null })} className="flex h-10 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-white transition-opacity hover:opacity-85">
          Send us a message <SendHorizontal size={16} aria-hidden />
        </button>
      </div>
    </>
  );
}
