"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

/** Counts up from zero the first time it's seen, then glides between values. */
export function CountUp({ value, decimals = 0, suffix = "" }: { value: number; decimals?: number; suffix?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const reduced = useReducedMotion();
  const format = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;

  useEffect(() => {
    const write = (n: number) => {
      shown.current = n;
      if (el.current) el.current.textContent = n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    };
    if (reduced || shown.current === value) return write(value);
    const run = animate(shown.current, value, { duration: shown.current ? 0.4 : 0.9, ease: "easeOut", onUpdate: write });
    return () => {
      run.stop();
      shown.current = value;
    };
  }, [value, decimals, suffix, reduced]);

  return <span ref={el} className="tabular-nums">{format(value)}</span>;
}
