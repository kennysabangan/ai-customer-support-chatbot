import type { Block } from "@/data/articles";

export function ArticleBody({ blocks, className = "" }: { blocks: Block[]; className?: string }) {
  return (
    <div className={`space-y-4 leading-relaxed text-body ${className}`}>
      {blocks.map((b, i) => {
        if (typeof b === "string") return <p key={i}>{b}</p>;
        if ("heading" in b) return <h2 key={i} className="pt-3 text-[1.1em] font-semibold text-ink">{b.heading}</h2>;
        if ("list" in b) {
          return (
            <ul key={i} className="list-disc space-y-2 pl-5 marker:text-muted">
              {b.list.map((item) => <li key={item}>{item}</li>)}
            </ul>
          );
        }
        return (
          <ol key={i} className="list-decimal space-y-2 pl-5 marker:font-medium marker:text-ink">
            {b.steps.map((item) => <li key={item} className="pl-1">{item}</li>)}
          </ol>
        );
      })}
    </div>
  );
}
