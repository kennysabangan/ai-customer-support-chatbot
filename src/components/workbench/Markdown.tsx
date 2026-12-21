import { memo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { articleById } from "@/lib/knowledge-base";
import type { Source } from "@/lib/responder";

const plugins = [remarkGfm];

/** Citations become links the renderer can swap for buttons. Code is left alone. */
function prepare(text: string, streaming: boolean) {
  let out = text
    .split(/(```[\s\S]*?(?:```|$)|`[^`\n]*`)/)
    .map((part, i) => (i % 2 ? part : part.replace(/\[(\d+)\](?!\()/g, "[$1](#cite-$1)")))
    .join("");
  // Close bold text that is still being written so raw asterisks never flash.
  if (streaming && (out.match(/\*\*/g)?.length ?? 0) % 2) out = out.replace(/\*\*\s*$/, "").concat(/\*\*\s*$/.test(out) ? "" : "**");
  return out;
}

export const Markdown = memo(function Markdown({
  text,
  streaming = false,
  sources = [],
  activeSource,
  onCite,
}: {
  text: string;
  streaming?: boolean;
  sources?: Source[];
  activeSource?: Source | null;
  onCite?: (source: Source) => void;
}) {
  return (
    <div className="prose-chat">
      <ReactMarkdown
        remarkPlugins={plugins}
        components={{
          a({ href, children }) {
            const n = href?.match(/^#cite-(\d+)$/)?.[1];
            if (!n && href?.startsWith("mailto:")) return <span className="font-medium text-ink">{children}</span>;
            if (!n) {
              return (
                <a href={href} target="_blank" rel="noreferrer" className="text-pine underline underline-offset-2">
                  {children}
                </a>
              );
            }
            const source = sources[Number(n) - 1];
            if (!source || !onCite) return null;
            const active = activeSource?.articleId === source.articleId && activeSource.sectionId === source.sectionId;
            const title = articleById.get(source.articleId)?.title;
            return (
              <button
                type="button"
                onClick={() => onCite(source)}
                aria-label={`Open source ${n}: ${title}`}
                title={title}
                className={`relative mx-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[5px] border px-1 align-[1px] text-[11px] font-semibold leading-none tabular-nums transition-colors after:absolute after:-inset-2 after:content-[''] ${
                  active
                    ? "border-mark-line bg-mark text-mark-ink"
                    : "border-pine-line bg-pine-soft text-pine hover:border-mark-line hover:bg-mark hover:text-mark-ink"
                }`}
              >
                {n}
              </button>
            );
          },
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table>{children}</table>
            </div>
          ),
          pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
        }}
      >
        {prepare(text, streaming)}
      </ReactMarkdown>
    </div>
  );
});
