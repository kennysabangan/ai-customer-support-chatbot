"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Report } from "@/data/reports";

const HEIGHT = 260;
const PAD = { top: 12, right: 8, bottom: 28, left: 32 };
const SERIES = [
  { key: "ai", label: "Resolved by AI", color: "#0057ff" },
  { key: "team", label: "Handed to your team", color: "#111827" },
] as const;

const never = () => () => {};
/** Today's date, only known in the browser. */
const useToday = () => useSyncExternalStore(never, () => new Date().toDateString(), () => null);

export function ConversationsChart({ report }: { report: Report }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const today = useToday();
  const { days } = report;

  useEffect(() => {
    const el = box.current!;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const peak = Math.max(...days.flatMap((d) => [d.ai, d.team]));
  const step = [5, 10, 20, 25, 50].find((s) => peak / s <= 4) ?? 50;
  const top = Math.ceil(peak / step) * step;
  const x = (i: number) => PAD.left + (i / (days.length - 1)) * (width - PAD.left - PAD.right);
  const y = (n: number) => PAD.top + (1 - n / top) * (HEIGHT - PAD.top - PAD.bottom);
  const line = (key: "ai" | "team") => days.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(d[key]).toFixed(1)}`).join("");
  const date = (i: number, long = false) => {
    if (!today) return "";
    const d = new Date(today);
    d.setDate(d.getDate() - (days.length - i));
    return d.toLocaleDateString("en-US", long ? { weekday: "short", month: "short", day: "numeric" } : { month: "short", day: "numeric" });
  };

  const labels = Math.min(days.length, width < 420 ? 3 : 5);
  const ticks = Array.from({ length: labels }, (_, i) => Math.round((i * (days.length - 1)) / (labels - 1)));
  const at = (clientX: number) => {
    const left = clientX - box.current!.getBoundingClientRect().left - PAD.left;
    const i = Math.round((left / (width - PAD.left - PAD.right)) * (days.length - 1));
    setHover(Math.max(0, Math.min(days.length - 1, i)));
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 className="text-base font-semibold">Conversations per day</h2>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-body">
          {SERIES.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span className="h-0.5 w-3.5 rounded-full" style={{ background: s.color }} /> {s.label}
            </li>
          ))}
        </ul>
      </div>
      <div
        ref={box}
        tabIndex={0}
        role="group"
        aria-label="Conversations per day chart. Use the arrow keys to read each day."
        className="relative mt-4 touch-pan-y rounded-md"
        style={{ height: HEIGHT }}
        onPointerMove={(e) => at(e.clientX)}
        onPointerDown={(e) => at(e.clientX)}
        onPointerLeave={() => setHover(null)}
        onBlur={() => setHover(null)}
        onKeyDown={(e) => {
          const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
          if (!move) return;
          e.preventDefault();
          setHover(Math.max(0, Math.min(days.length - 1, (hover ?? days.length) + move)));
        }}
      >
        {width > 0 && (
          <svg width={width} height={HEIGHT} aria-hidden className="absolute inset-0">
            {Array.from({ length: top / step + 1 }, (_, i) => i * step).map((n) => (
              <g key={n}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y(n)} y2={y(n)} stroke="#ececea" />
                <text x={PAD.left - 10} y={y(n) + 4} textAnchor="end" className="fill-muted text-[11px] tabular-nums">{n}</text>
              </g>
            ))}
            {ticks.map((i, n) => (
              <text key={i} x={x(i)} y={HEIGHT - 6} textAnchor={n === 0 ? "start" : n === labels - 1 ? "end" : "middle"} className="fill-muted text-[11px]">{date(i)}</text>
            ))}
            {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={HEIGHT - PAD.bottom} stroke="#d1d5db" />}
            {SERIES.map((s) => (
              <motion.path key={s.key} d={line(s.key)} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: "easeInOut" }} />
            ))}
            {hover !== null && SERIES.map((s) => <circle key={s.key} cx={x(hover)} cy={y(days[hover][s.key])} r={4.5} fill={s.color} stroke="#fff" strokeWidth={2} />)}
          </svg>
        )}
        {hover !== null && (
          <div role="status" className="pointer-events-none absolute top-0 w-[190px] rounded-lg border border-line bg-white p-3 text-[13px] shadow-menu" style={{ left: x(hover) > width / 2 ? x(hover) - 202 : x(hover) + 12 }}>
            <p className="font-semibold">{date(hover, true)}</p>
            {SERIES.map((s) => (
              <p key={s.key} className="mt-1 flex items-center gap-1.5 text-body">
                <span className="h-0.5 w-3 shrink-0 rounded-full" style={{ background: s.color }} />
                <span className="flex-1">{s.key === "ai" ? "By AI" : "To your team"}</span>
                <span className="font-medium text-ink tabular-nums">{days[hover][s.key]}</span>
              </p>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
