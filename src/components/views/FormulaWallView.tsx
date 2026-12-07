"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Flame,
  ShieldCheck,
  Zap,
} from "lucide-react";
import {
  ATTEMPT_ORDER_STEPS,
  EXAM_180_MIN_PLAN,
  FIVE_THINGS_TO_KNOW,
  FORMULA_WALL,
  TIER_GUIDE,
  TOPPER_HABITS,
  TWENTY_FIVE_YEAR_STATS,
} from "@/data/gateExtendedData";
import { ComputedSubject } from "@/lib/gateCalculations";
import { TierBadge } from "@/components/ui/Badges";

interface FormulaWallViewProps {
  subjects: ComputedSubject[];
  masteredFormulas: string[];
  onToggleFormulaMastered: (formulaId: string) => void;
  onInspectSubject: (subjectId: string) => void;
}

export function FormulaWallView({
  subjects,
  masteredFormulas,
  onToggleFormulaMastered,
  onInspectSubject,
}: FormulaWallViewProps) {
  const [subjectFilter, setSubjectFilter] = useState("ALL");
  const [recallMode, setRecallMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const filtered = useMemo(() => {
    if (subjectFilter === "ALL") return FORMULA_WALL;
    return FORMULA_WALL.filter((f) => f.subjectId === subjectFilter);
  }, [subjectFilter]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Formula Wall (36 Must-Know Cold) & 25-Year Exam Strategy
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            3 formulas per subject from the 25-year GATE CS guide. If you can recall these in 5 seconds, you can answer the repeat numericals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="glass-card rounded-xl px-3.5 py-2 text-xs font-mono tabular-nums">
            Mastered:{" "}
            <strong className="text-emerald-600 dark:text-emerald-300">
              {masteredFormulas.length}
            </strong>{" "}
            / {FORMULA_WALL.length}
          </div>

          <button
            onClick={() => {
              setRecallMode(!recallMode);
              setRevealedIds([]);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              recallMode
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"
            }`}
          >
            {recallMode ? (
              <>
                <EyeOff className="w-3.5 h-3.5" /> 5-Sec Recall Quiz ON
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" /> Start 5-Sec Recall Quiz
              </>
            )}
          </button>
        </div>
      </div>

      {/* Subject Filter Strip */}
      <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar gap-1.5 pb-1">
        <button
          onClick={() => setSubjectFilter("ALL")}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
            subjectFilter === "ALL"
              ? "bg-indigo-600 text-white border-indigo-600"
              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800"
          }`}
        >
          <span className="sm:hidden">All 12 (36)</span>
          <span className="hidden sm:inline">All 12 Subjects (36)</span>
        </button>
        {subjects.map((s) => (
          <button
            key={s.id}
            onClick={() => setSubjectFilter(s.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              subjectFilter === s.id
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800"
            }`}
          >
            {s.shortName}
          </button>
        ))}
      </div>

      {/* 36 Formula Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((f) => {
          const mastered = masteredFormulas.includes(f.id);
          const isHidden = recallMode && !revealedIds.includes(f.id);

          return (
            <div
              key={f.id}
              className={`glass-card rounded-2xl p-4 border transition-all flex flex-col justify-between ${
                mastered
                  ? "border-emerald-500/40 bg-emerald-500/5"
                  : "border-slate-200/80 dark:border-slate-800/80"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => onInspectSubject(f.subjectId)}
                    className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300 hover:underline"
                  >
                    {f.shortSubject} · {f.id}
                  </button>
                  <button
                    onClick={() => onToggleFormulaMastered(f.id)}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                      mastered
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {mastered ? "Mastered" : "Mark Cold"}
                  </button>
                </div>

                <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                  {f.label}
                </h3>

                {isHidden ? (
                  <button
                    onClick={() => toggleReveal(f.id)}
                    className="mt-2.5 w-full rounded-xl bg-slate-100 dark:bg-slate-900 border border-dashed border-indigo-400/60 px-3 py-3 text-xs font-medium text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors"
                  >
                    Recite from memory in 5s, then click to reveal
                  </button>
                ) : (
                  <div className="mt-2.5 rounded-xl bg-slate-100 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono text-xs font-semibold text-cyan-800 dark:text-cyan-200">
                    {f.formula}
                  </div>
                )}
              </div>

              <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                <Zap className="w-3 h-3 inline text-amber-500 mr-1" />
                {f.tip}
              </p>
            </div>
          );
        })}
      </div>

      {/* Exam-Day 180-Minute Plan (Page 22) */}
      <div className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-500" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Exam-Day 180-Minute Plan (65 Questions · 100 Marks)
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            MCQ: −1/3 (1m) & −2/3 (2m) · NAT/MSQ: 0 negative penalty
          </span>
        </div>

        {/* Visual 180-min segmented bar */}
        <div className="w-full h-10 rounded-xl overflow-hidden flex border border-slate-200 dark:border-slate-800">
          {EXAM_180_MIN_PLAN.map((blk) => (
            <div
              key={blk.id}
              style={{
                width: `${(blk.minutes / 180) * 100}%`,
                backgroundColor: blk.color,
              }}
              className="flex items-center justify-center text-white text-[10px] sm:text-xs font-bold px-1 sm:px-2 truncate"
              title={`${blk.label}: ${blk.minutes} min (${blk.questions})`}
            >
              <span className="hidden sm:inline">
                {blk.label} ({blk.minutes}m)
              </span>
              <span className="sm:hidden">{blk.minutes}m</span>
            </div>
          ))}
        </div>

        {/* Attempt Order */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Attempt Order:
          </span>
          {ATTEMPT_ORDER_STEPS.map((step) => (
            <span
              key={step}
              className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/25 text-indigo-700 dark:text-indigo-200 font-medium"
            >
              {step}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {EXAM_180_MIN_PLAN.map((blk) => (
            <div
              key={blk.id}
              className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 text-xs"
            >
              <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                <span>{blk.label}</span>
                <span className="font-mono" style={{ color: blk.color }}>
                  {blk.minutes} min
                </span>
              </div>
              <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                {blk.questions}
              </div>
              <p className="mt-1.5 text-slate-600 dark:text-slate-300">{blk.tip}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-500/30 p-3 text-xs text-slate-700 dark:text-slate-300">
          <strong className="text-amber-800 dark:text-amber-300">Guessing Maths:</strong>{" "}
          A random 4-option MCQ guess has EV = 0. Eliminate even 1 option and EV turns positive (+0.11 marks on 1-mark Qs).{" "}
          <strong>Always attempt every NAT and MSQ</strong> — zero negative marking!
        </div>
      </div>

      {/* Topper Habits + 25-Year Tier Guide + 5 Things to Know */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              6 Topper Habits (25-Year Playbook)
            </h3>
          </div>
          <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
            {TOPPER_HABITS.map((habit, i) => (
              <li
                key={i}
                className="flex items-start gap-2 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 p-2.5"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{habit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                25-Year Tier Guide ({TWENTY_FIVE_YEAR_STATS.totalQuestionsAnalyzed} Qs ·{" "}
                {TWENTY_FIVE_YEAR_STATS.yearsSpan})
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TIER_GUIDE.map((tg) => (
              <div
                key={tg.tier}
                className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TierBadge tier={tg.tier} />
                    <span className="font-bold text-slate-900 dark:text-white">
                      {tg.title}
                    </span>
                  </div>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {tg.count} concepts
                  </span>
                </div>
                <div className="mt-1 font-semibold text-indigo-600 dark:text-indigo-300">
                  {tg.action}
                </div>
                <p className="mt-1 text-slate-600 dark:text-slate-300">
                  {tg.description}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              5 Key Takeaways from 25 Years of GATE CS
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FIVE_THINGS_TO_KNOW.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                    <span>{item.title}</span>
                    <span className="font-mono text-[11px] text-indigo-600 dark:text-indigo-300">
                      {item.metric}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
