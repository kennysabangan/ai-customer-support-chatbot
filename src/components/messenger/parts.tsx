import { ArrowLeft, X } from "lucide-react";
import { teammates } from "@/data/people";
import { Avatar } from "@/components/shell/Avatar";
import { closeMessenger } from "@/lib/store";

export function TeamFaces({ size = 36 }: { size?: number }) {
  return (
    <div className="flex">
      {teammates.slice(0, 3).map((t, i) => (
        <Avatar key={t.id} src={t.photo} name={t.name} size={size} className={`rounded-full ring-2 ring-white ${i ? "-ml-2.5" : ""}`} />
      ))}
    </div>
  );
}

const iconButton = "flex size-10 shrink-0 items-center justify-center rounded-lg text-body transition-colors hover:bg-soft hover:text-ink";

export const CloseButton = () => (
  <button type="button" aria-label="Close chat window" onClick={closeMessenger} className={iconButton}>
    <X size={20} />
  </button>
);

export const BackButton = ({ onClick }: { onClick: () => void }) => (
  <button type="button" aria-label="Back" onClick={onClick} className={iconButton}>
    <ArrowLeft size={20} />
  </button>
);

export function TitleBar({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-2">
      {onBack ? <BackButton onClick={onBack} /> : <span className="size-10" />}
      <h2 className="truncate text-base font-semibold">{title}</h2>
      <CloseButton />
    </div>
  );
}
