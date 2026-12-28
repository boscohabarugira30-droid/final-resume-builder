"use client";

import React, { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronRight, Sparkles } from "lucide-react";
import type { ResumeScoreResult, ResumeScoreSuggestion } from "@/lib/resume-score";

interface ResumeScoreBarProps {
  result: ResumeScoreResult;
  dark: boolean;
  onSelectSuggestion: (item: ResumeScoreSuggestion) => void;
}

export default function ResumeScoreBar({
  result,
  dark,
  onSelectSuggestion,
}: ResumeScoreBarProps) {
  const [expanded, setExpanded] = useState(false);

  const badgeCls =
    result.tier === "strong"
      ? "bg-emerald-600 text-white"
      : result.tier === "good"
      ? "bg-amber-500 text-slate-950"
      : "bg-rose-600 text-white";

  const barFillCls =
    result.tier === "strong"
      ? "bg-emerald-500"
      : result.tier === "good"
      ? "bg-amber-500"
      : "bg-rose-500";

  const boostPillCls =
    result.tier === "strong"
      ? dark
        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
        : "bg-emerald-50 text-emerald-800 border-emerald-200"
      : result.tier === "good"
      ? dark
        ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
        : "bg-amber-50 text-amber-900 border-amber-200"
      : dark
      ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
      : "bg-rose-50 text-rose-800 border-rose-200";

  const visibleSuggestions = expanded ? result.suggestions : result.suggestions.slice(0, 2);
  const hiddenCount = Math.max(0, result.suggestions.length - visibleSuggestions.length);

  return (
    <section
      aria-label="Live Resume Score"
      className={`rounded-2xl border p-3.5 space-y-2.5 transition-colors ${
        dark
          ? "bg-slate-800/80 border-slate-700 text-slate-100"
          : "bg-slate-50 border-slate-200 text-slate-900"
      }`}
    >
      {/* Top Score Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`px-2 py-0.5 rounded-lg text-xs font-black tabular-nums shrink-0 ${badgeCls}`}
          >
            {result.score}%
          </span>
          <div className="min-w-0">
            <p className="text-xs font-black leading-tight truncate">
              {result.label}
            </p>
            <p className={`text-[10px] font-semibold ${dark ? "text-slate-300" : "text-slate-600"}`}>
              Live Resume Score
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold shrink-0 transition-colors ${
            dark
              ? "border-slate-600 bg-slate-900/70 text-slate-200 hover:border-blue-400"
              : "border-slate-200 bg-white text-slate-700 hover:border-blue-500"
          }`}
        >
          {result.suggestions.length === 0 ? (
            <>
              <CheckCircle2 size={12} className="text-emerald-500" /> Details
            </>
          ) : (
            <>
              <Sparkles size={11} className="text-blue-500" />
              {expanded ? "Hide" : `${result.suggestions.length} ${result.suggestions.length === 1 ? "tip" : "tips"}`}
            </>
          )}
          <ChevronDown
            size={12}
            className={`transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {/* Progress Bar */}
      <div
        role="progressbar"
        aria-valuenow={result.score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Resume score ${result.score} out of 100`}
        className={`h-2 w-full rounded-full overflow-hidden ${
          dark ? "bg-slate-700" : "bg-slate-200"
        }`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${barFillCls}`}
          style={{ width: `${result.score}%` }}
        />
      </div>

      {/* Clickable Incremental Checklist */}
      {result.suggestions.length === 0 ? (
        <div
          className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-[11px] font-bold border ${
            dark
              ? "bg-emerald-950/50 border-emerald-800/70 text-emerald-300"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />
          <span>Every core section is complete and quantified. Ready to tailor &amp; export!</span>
        </div>
      ) : (
        <div className="space-y-1.5">
          {visibleSuggestions.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSuggestion(item)}
              className={`w-full text-left flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border text-[11px] transition-colors group ${
                dark
                  ? "bg-slate-900/80 border-slate-700 hover:border-blue-400 text-slate-100"
                  : "bg-white border-slate-200 hover:border-blue-500 text-slate-800"
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className={`px-1.5 py-0.5 rounded-md border text-[10px] font-black tabular-nums shrink-0 ${boostPillCls}`}
                >
                  +{item.boost}%
                </span>
                <span className="font-semibold truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {item.label}
                </span>
              </span>
              <ChevronRight
                size={13}
                className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                  dark ? "text-slate-400" : "text-slate-500"
                }`}
              />
            </button>
          ))}

          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className={`w-full text-center py-1 text-[11px] font-bold transition-colors ${
                dark
                  ? "text-blue-400 hover:text-blue-300"
                  : "text-blue-600 hover:text-blue-700"
              }`}
            >
              + Show {hiddenCount} more {hiddenCount === 1 ? "boost" : "boosts"}
            </button>
          )}
        </div>
      )}

      {/* Optional Category Breakdown when expanded */}
      {expanded && (
        <div
          className={`pt-2 border-t grid grid-cols-3 gap-1.5 ${
            dark ? "border-slate-700" : "border-slate-200"
          }`}
        >
          {result.breakdown.map((cat) => {
            const full = cat.earned >= cat.max;
            return (
              <div
                key={cat.id}
                className={`px-2 py-1.5 rounded-lg border text-[10px] flex items-center justify-between gap-1 ${
                  dark
                    ? "bg-slate-900/70 border-slate-700"
                    : "bg-white border-slate-200"
                }`}
              >
                <span className={`font-semibold truncate ${dark ? "text-slate-300" : "text-slate-600"}`}>
                  {cat.label}
                </span>
                <span
                  className={`font-black tabular-nums shrink-0 ${
                    full
                      ? dark
                        ? "text-emerald-400"
                        : "text-emerald-700"
                      : dark
                      ? "text-amber-300"
                      : "text-amber-700"
                  }`}
                >
                  {cat.earned}/{cat.max}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
