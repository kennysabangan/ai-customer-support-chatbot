"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { Footer } from "@/components/shell/Footer";
import { reports, type RangeId, type Report } from "@/data/reports";
import { ConversationsChart } from "./ConversationsChart";
import { CountUp } from "./CountUp";

const card = "rounded-xl border border-line bg-white shadow-card";

export function Reports() {
  const [range, setRange] = useState<RangeId>("30");
  const report = reports[range];
  return (
    <div className="view">
      <main className="mx-auto min-h-[calc(100dvh-var(--bar)-120px)] max-w-[1120px] px-4 pt-7 pb-14 md:px-6 md:pt-9">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.02em]">Reports</h1>
            <p className="mt-1.5 text-[15px] text-body">
              Your AI assistant saved the team about <strong className="font-semibold text-ink">{report.hoursSaved} hours</strong> in this period.
            </p>
          </div>
          <div role="group" aria-label="Date range" className="flex rounded-[10px] bg-soft p-1">
            {Object.values(reports).map((r) => (
              <button key={r.id} type="button" aria-pressed={r.id === range} onClick={() => setRange(r.id)} className={`relative h-8 flex-1 rounded-lg px-1.5 text-[13px] font-medium whitespace-nowrap sm:px-3 sm:text-sm transition-colors ${r.id === range ? "text-ink" : "text-body hover:text-ink"}`}>
                {r.id === range && <motion.span layoutId="range" transition={{ type: "spring", stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_3px_rgb(0_0_0/0.12)]" />}
                <span className="relative">{r.label}</span>
              </button>
            ))}
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          <Metric label="Conversations"><CountUp value={report.total} /></Metric>
          <Metric label="Resolved by AI"><CountUp value={Number(report.aiShare)} suffix="%" /></Metric>
          <Metric label="Median first reply">Instant</Metric>
          <Metric label="Customer rating"><CountUp value={report.rating} decimals={1} /><span className="ml-1 text-lg font-medium text-muted md:text-xl">/ 5</span></Metric>
        </dl>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className={`${card} min-w-0 p-4 md:p-5`}>
            <ConversationsChart key={range} report={report} />
          </section>
          <TopQuestions report={report} />
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Metric({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={`${card} flex flex-col p-4 md:p-5`}>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] md:text-[30px] md:leading-9">{children}</dd>
    </div>
  );
}

function TopQuestions({ report }: { report: Report }) {
  const max = report.questions[0].count;
  return (
    <section className={`${card} p-4 md:p-5`}>
      <h2 className="text-base font-semibold">Top questions</h2>
      <ul className="mt-4 space-y-4">
        {report.questions.map((q) => (
          <li key={q.label}>
            <div className="flex justify-between gap-3 text-sm">
              <span>{q.label}</span>
              <span className="text-muted tabular-nums">{q.count.toLocaleString("en-US")}</span>
            </div>
            <div className="mt-1.5 h-1.5">
              <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, ease: "easeOut" }} style={{ width: `${(q.count / max) * 100}%`, transformOrigin: "left" }} className="h-full rounded-r-[3px] bg-blue" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
