"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
} from "lucide-react";
import {
  analyzeJobTailoring,
  appendSkillsToList,
  getSampleJobDescription,
  type RequirementFitRow,
  type TailoringResumeInput,
} from "@/lib/keyword-match";

interface JobTailorPanelProps {
  resume: TailoringResumeInput;
  jobDesc: string;
  onJobDescChange: (nextJobDesc: string) => void;
  onUpdateSkills: (nextSkills: string) => void;
  liveResumeScore: number;
  dark: boolean;
}

export default function JobTailorPanel({
  resume,
  jobDesc,
  onJobDescChange,
  onUpdateSkills,
  liveResumeScore,
  dark,
}: JobTailorPanelProps) {
  // Tracks the initial baseline match % for the currently active job description
  const [baseline, setBaseline] = useState<{ jdKey: string; pct: number } | null>(null);
  const [addedCount, setAddedCount] = useState(0);

  const analysis = useMemo(
    () => analyzeJobTailoring(resume, jobDesc, 14),
    [resume, jobDesc]
  );

  const trimmedJd = jobDesc.trim();
  const currentPct = analysis.overallMatchPct ?? 0;

  // Use stored baseline if it belongs to the current JD, otherwise currentPct is the baseline
  const baselinePct =
    baseline && baseline.jdKey === trimmedJd ? baseline.pct : currentPct;
  const deltaPct = currentPct - baselinePct;
  const hasImproved = analysis.hasJobDesc && deltaPct > 0;

  const handleJdInput = (nextValue: string) => {
    onJobDescChange(nextValue);
    const nextKey = nextValue.trim();
    if (!nextKey) {
      setBaseline(null);
      setAddedCount(0);
      return;
    }
    const initial = analyzeJobTailoring(resume, nextValue, 14);
    setBaseline({ jdKey: nextKey, pct: initial.overallMatchPct ?? 0 });
    setAddedCount(0);
  };

  const handleLoadSampleJd = () => {
    const sample = getSampleJobDescription(resume.role);
    handleJdInput(sample);
  };

  const handleClearJd = () => {
    onJobDescChange("");
    setBaseline(null);
    setAddedCount(0);
  };

  const ensureBaselineLocked = () => {
    if (!trimmedJd) return;
    if (!baseline || baseline.jdKey !== trimmedJd) {
      setBaseline({ jdKey: trimmedJd, pct: currentPct });
    }
  };

  const handleAddSkill = (skill: string) => {
    ensureBaselineLocked();
    const nextSkills = appendSkillsToList(resume.skills || "", [skill]);
    if (nextSkills !== (resume.skills || "")) {
      onUpdateSkills(nextSkills);
      setAddedCount((c) => c + 1);
    }
  };

  const handleAddAllMissing = () => {
    if (analysis.keywordAnalysis.missing.length === 0) return;
    ensureBaselineLocked();
    const toAdd = analysis.keywordAnalysis.missing;
    const nextSkills = appendSkillsToList(resume.skills || "", toAdd);
    if (nextSkills !== (resume.skills || "")) {
      onUpdateSkills(nextSkills);
      setAddedCount((c) => c + toAdd.length);
    }
  };

  const cardCls = dark
    ? "bg-slate-800/80 border-slate-700 text-slate-100"
    : "bg-slate-50 border-slate-200 text-slate-900";
  const elevatedCardCls = dark
    ? "bg-slate-900/90 border-slate-700 text-slate-100"
    : "bg-white border-slate-200 text-slate-900";
  const inputCls = dark
    ? "bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-[#7a82f5]"
    : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-[#7a82f5]";
  const mutedCls = dark ? "text-slate-400" : "text-slate-500";

  const gradeBadgeCls = (grade: RequirementFitRow["grade"]) => {
    if (grade === "Strong") {
      return dark
        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
        : "bg-emerald-50 text-emerald-800 border-emerald-200";
    }
    if (grade === "Good") {
      return dark
        ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
        : "bg-amber-50 text-amber-900 border-amber-200";
    }
    return dark
      ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
      : "bg-rose-50 text-rose-800 border-rose-200";
  };

  const gradeBarCls = (grade: RequirementFitRow["grade"]) => {
    if (grade === "Strong") return "bg-emerald-500";
    if (grade === "Good") return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <div className="space-y-3.5">
      {/* Header + Sample JD trigger */}
      <div className={`p-3.5 rounded-2xl border space-y-2.5 ${cardCls}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="w-6 h-6 rounded-lg bg-[#7a82f5]/15 text-[#7a82f5] flex items-center justify-center shrink-0">
              <Target size={13} />
            </span>
            <h3 className="text-xs font-black tracking-tight truncate">
              Tailor to Job
            </h3>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleLoadSampleJd}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                dark
                  ? "bg-[#7a82f5]/15 border-[#7a82f5]/40 text-[#c4c8ff] hover:bg-[#7a82f5]/25"
                  : "bg-[#7a82f5]/10 border-[#7a82f5]/30 text-[#4f57d8] hover:bg-[#7a82f5]/20"
              }`}
            >
              <Sparkles size={10} />
              Try Sample Job Description
            </button>
            {trimmedJd && (
              <button
                type="button"
                onClick={handleClearJd}
                aria-label="Clear job description"
                title="Clear job description"
                className={`p-1 rounded-lg border transition-colors ${
                  dark
                    ? "border-slate-700 text-slate-400 hover:text-rose-300 hover:border-rose-500/40"
                    : "border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200"
                }`}
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        </div>

        <textarea
          rows={4}
          value={jobDesc}
          onChange={(e) => handleJdInput(e.target.value)}
          placeholder="Paste a target job description here to compare requirements, see missing skills, and tailor in one click..."
          className={`w-full p-2.5 rounded-xl border text-xs leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-[#7a82f5]/25 transition-colors ${inputCls}`}
        />

        {!analysis.hasJobDesc && (
          <p className={`text-[11px] leading-relaxed ${mutedCls}`}>
            Paste a job posting above or click{" "}
            <button
              type="button"
              onClick={handleLoadSampleJd}
              className="font-bold text-[#7a82f5] hover:underline"
            >
              Try Sample Job Description
            </button>{" "}
            to calculate your live Job Match % and unlock one-click skill suggestions.
          </p>
        )}
      </div>

      {/* Live Tailoring Results */}
      {analysis.hasJobDesc && (
        <>
          {/* Before / After Match Score Bar */}
          <div className={`p-3.5 rounded-2xl border space-y-2.5 ${elevatedCardCls}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5 min-w-0">
                <p className={`text-[10px] font-black uppercase tracking-wider ${mutedCls}`}>
                  Job Match Score
                </p>
                <div className="flex items-center flex-wrap gap-1.5">
                  {hasImproved ? (
                    <>
                      <span
                        className={`text-sm font-bold tabular-nums line-through ${
                          dark ? "text-slate-400" : "text-slate-400"
                        }`}
                      >
                        {baselinePct}%
                      </span>
                      <ArrowRight size={13} className="text-emerald-500 shrink-0" />
                      <span className="text-lg font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                        {currentPct}%
                      </span>
                      <span
                        className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-black border ${
                          dark
                            ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        <TrendingUp size={10} /> +{deltaPct}%
                      </span>
                    </>
                  ) : (
                    <>
                      <span
                        className={`text-lg font-black tabular-nums ${
                          currentPct >= 80
                            ? "text-emerald-600 dark:text-emerald-400"
                            : currentPct >= 50
                            ? "text-[#7a82f5]"
                            : "text-amber-600 dark:text-amber-400"
                        }`}
                      >
                        {currentPct}%
                      </span>
                      <span className={`text-[11px] font-semibold ${mutedCls}`}>
                        ({analysis.keywordAnalysis.matched.length}/{analysis.keywordAnalysis.total} terms)
                      </span>
                    </>
                  )}
                </div>
              </div>

              <span
                className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-black border tabular-nums ${
                  dark
                    ? "bg-slate-800 border-slate-700 text-slate-200"
                    : "bg-slate-100 border-slate-200 text-slate-700"
                }`}
                title="Live Resume Score updates automatically as you add skills"
              >
                Resume {liveResumeScore}%
              </span>
            </div>

            {/* Dual-layer Before / After progress bar */}
            <div
              className={`relative h-2.5 w-full rounded-full overflow-hidden ${
                dark ? "bg-slate-800" : "bg-slate-200"
              }`}
              role="progressbar"
              aria-valuenow={currentPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Job match percentage"
            >
              {hasImproved ? (
                <>
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${Math.min(100, currentPct)}%` }}
                  />
                  <div
                    className="absolute inset-y-0 left-0 rounded-l-full bg-[#7a82f5] transition-all duration-300"
                    style={{ width: `${Math.min(100, baselinePct)}%` }}
                  />
                </>
              ) : (
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    currentPct >= 80 ? "bg-emerald-500" : "bg-[#7a82f5]"
                  }`}
                  style={{ width: `${Math.min(100, currentPct)}%` }}
                />
              )}
            </div>

            <div className="flex items-center justify-between text-[10px] font-semibold">
              <span className={mutedCls}>
                {hasImproved
                  ? `Baseline ${baselinePct}% → Live ${currentPct}% (${addedCount} skill${addedCount === 1 ? "" : "s"} added)`
                  : "Click + Add below to see your before → after lift"}
              </span>
              {hasImproved && (
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  Live updated
                </span>
              )}
            </div>
          </div>

          {/* Instant Missing Skill Suggestions */}
          <div className={`p-3.5 rounded-2xl border space-y-2.5 ${cardCls}`}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-black tracking-tight">
                Missing Skills ({analysis.keywordAnalysis.missing.length})
              </p>
              {analysis.keywordAnalysis.missing.length > 0 && (
                <button
                  type="button"
                  onClick={handleAddAllMissing}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#7a82f5] hover:bg-[#666ee8] text-white text-[10px] font-black shadow-xs transition-colors shrink-0"
                >
                  <Plus size={11} strokeWidth={2.75} />
                  Add All Missing
                </button>
              )}
            </div>

            {analysis.keywordAnalysis.missing.length > 0 ? (
              <div className="space-y-1.5">
                {analysis.keywordAnalysis.missing.map((skill) => (
                  <div
                    key={skill}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border transition-colors ${
                      dark
                        ? "bg-slate-900/90 border-slate-700/90"
                        : "bg-white border-slate-200/90"
                    }`}
                  >
                    <span className="text-xs font-semibold truncate">{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleAddSkill(skill)}
                      aria-label={`Add ${skill} to Skills`}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black border transition-colors shrink-0 ${
                        dark
                          ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950"
                          : "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-600 hover:text-white hover:border-emerald-600"
                      }`}
                    >
                      <Plus size={10} strokeWidth={3} /> Add
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div
                className={`p-3 rounded-xl border flex items-center gap-2 text-xs font-bold ${
                  dark
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                    : "bg-emerald-50 border-emerald-200 text-emerald-800"
                }`}
              >
                <CheckCircle2 size={15} className="shrink-0 text-emerald-500" />
                <span>Every extracted job skill is already on your resume!</span>
              </div>
            )}

            {/* Matched Skills Pill Summary */}
            {analysis.keywordAnalysis.matched.length > 0 && (
              <div
                className={`pt-2 border-t space-y-1.5 ${
                  dark ? "border-slate-700" : "border-slate-200"
                }`}
              >
                <p className={`text-[10px] font-black uppercase tracking-wider ${mutedCls}`}>
                  Matched ({analysis.keywordAnalysis.matched.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.keywordAnalysis.matched.map((kw) => (
                    <span
                      key={kw}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        dark
                          ? "bg-[#7a82f5]/20 border-[#7a82f5]/40 text-[#c8ccff]"
                          : "bg-[#7a82f5]/10 border-[#7a82f5]/30 text-[#4b53d1]"
                      }`}
                    >
                      <Check size={10} strokeWidth={3} /> {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Honesty Reminder */}
            <div
              className={`flex items-start gap-2 p-2.5 rounded-xl border text-[11px] leading-snug ${
                dark
                  ? "bg-slate-900/70 border-slate-700 text-slate-300"
                  : "bg-indigo-50/70 border-indigo-200/80 text-slate-700"
              }`}
            >
              <ShieldCheck size={14} className="text-[#7a82f5] shrink-0 mt-0.5" />
              <span className="font-semibold">
                Only add skills you actually have — nothing is invented.
              </span>
            </div>
          </div>

          {/* Requirements Fit Breakdown (3 compact rows) */}
          <div className={`p-3.5 rounded-2xl border space-y-2.5 ${elevatedCardCls}`}>
            <p className={`text-[10px] font-black uppercase tracking-wider ${mutedCls}`}>
              Requirements Fit Breakdown
            </p>
            <div className="space-y-2.5">
              {analysis.fitBreakdown.map((row) => (
                <div key={row.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold truncate">{row.label}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className={`text-[10px] font-bold tabular-nums ${mutedCls}`}>
                        {row.score}%
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${gradeBadgeCls(
                          row.grade
                        )}`}
                      >
                        {row.grade}
                      </span>
                    </div>
                  </div>
                  <div
                    className={`h-1.5 w-full rounded-full overflow-hidden ${
                      dark ? "bg-slate-800" : "bg-slate-200"
                    }`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${gradeBarCls(
                        row.grade
                      )}`}
                      style={{ width: `${Math.max(4, Math.min(100, row.score))}%` }}
                    />
                  </div>
                  <p className={`text-[10px] leading-snug ${mutedCls}`}>{row.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
