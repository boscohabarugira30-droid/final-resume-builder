"use client";

import React, { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  Kanban,
  Layers,
  Sparkles,
  Target,
  Upload,
  X,
} from "lucide-react";

interface WalkthroughModalProps {
  open: boolean;
  dark: boolean;
  onClose: () => void;
  onOpenEditor: () => void;
}

const WALKTHROUGH_STEPS = [
  {
    step: 1,
    badge: "Step 1 of 4 · ~8 sec",
    title: "Pick an ATS layout or upload your current CV",
    desc: "Start with any of our 10 clean layouts (or 16 role-specific examples), or upload an existing PDF, DOCX, or TXT file to import your details in seconds.",
    bullets: [
      "Switch colors live right in the template gallery",
      "Pure Minimal ATS is 100% free to edit & export",
      "Import your existing resume without retyping",
    ],
  },
  {
    step: 2,
    badge: "Step 2 of 4 · ~8 sec",
    title: "Check your Live Resume Score & 16 ATS rules",
    desc: "See your real 0–100% score update as you write, with clickable +X% checklist boosts that jump straight to the exact section to strengthen.",
    bullets: [
      "16 checks across Structure, Content Clarity & Positioning",
      "Clickable fixes jump directly to Summary, Experience, or Skills",
      "Zero fake metrics — only practical, honest suggestions",
    ],
  },
  {
    step: 3,
    badge: "Step 3 of 4 · ~7 sec",
    title: "Tailor to any job description in one click",
    desc: "Paste a job posting in the editor's right panel to compare requirements, see your before → after match score, and add verified skills in one click.",
    bullets: [
      "Preserves multi-word tools like Power BI, Google Sheets & Next.js",
      "Live before → after match bar (e.g. 43% → 100%)",
      "Instantly updates both Job Match % and Live Resume Score",
    ],
  },
  {
    step: 4,
    badge: "Step 4 of 4 · ~7 sec",
    title: "Track applications & apply globally",
    desc: "Export clean PDF, DOCX, or TXT files, browse live Rwanda & global remote openings, and organize every role on your Saved → Applied → Interview → Offer board.",
    bullets: [
      "Save openings straight from Browse Jobs without duplicates",
      "Add external roles from LinkedIn, Job in Rwanda, or ReliefWeb",
      "Keep quick interview notes saved automatically in your browser",
    ],
  },
] as const;

export default function WalkthroughModal({
  open,
  dark,
  onClose,
  onOpenEditor,
}: WalkthroughModalProps) {
  const [idx, setIdx] = useState(0);

  const handleClose = useCallback(() => {
    setIdx(0);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      } else if (e.key === "ArrowRight") {
        setIdx((prev) => Math.min(WALKTHROUGH_STEPS.length - 1, prev + 1));
      } else if (e.key === "ArrowLeft") {
        setIdx((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, handleClose]);

  if (!open || typeof document === "undefined") return null;

  const current = WALKTHROUGH_STEPS[idx];
  const headingColor = dark ? "text-white" : "text-[#1e2532]";
  const bodyColor = dark ? "text-slate-300" : "text-[#515c70]";
  const surfaceCls = dark
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 text-[#1e2532]";

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="walkthrough-modal-title"
      data-testid="walkthrough-modal"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl ${surfaceCls}`}
      >
        {/* Top Modal Header */}
        <div
          className={`px-6 py-4 border-b flex items-center justify-between gap-3 ${
            dark ? "border-slate-800 bg-slate-950/60" : "border-slate-200 bg-[#eff2f9]/70"
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#1a91f0] text-white flex items-center justify-center">
              <Sparkles size={14} />
            </span>
            <div>
              <p id="walkthrough-modal-title" className={`text-sm font-extrabold ${headingColor}`}>
                30-Second Product Walkthrough
              </p>
              <p className={`text-[11px] font-medium ${bodyColor}`}>{current.badge}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close walkthrough"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Step Indicator Pills */}
        <div className="px-6 pt-4">
          <div className="grid grid-cols-4 gap-2">
            {WALKTHROUGH_STEPS.map((s, sIdx) => {
              const active = sIdx === idx;
              const completed = sIdx < idx;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setIdx(sIdx)}
                  className="text-left space-y-1.5 group"
                >
                  <div
                    className={`h-1.5 rounded-full transition-colors ${
                      active
                        ? "bg-[#1a91f0]"
                        : completed
                        ? "bg-emerald-500"
                        : dark
                        ? "bg-slate-800 group-hover:bg-slate-700"
                        : "bg-slate-200 group-hover:bg-slate-300"
                    }`}
                  />
                  <span
                    className={`block text-[10px] font-bold truncate ${
                      active
                        ? "text-[#1a91f0]"
                        : dark
                        ? "text-slate-400"
                        : "text-slate-500"
                    }`}
                  >
                    {s.step}. {s.step === 1 ? "Pick / Upload" : s.step === 2 ? "Live Score" : s.step === 3 ? "Tailor Job" : "Track & Apply"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Interactive Step Stage */}
        <div className="p-6 grid md:grid-cols-12 gap-6 items-center">
          {/* Left Copy */}
          <div className="md:col-span-6 space-y-4">
            <h3 className={`text-xl sm:text-2xl font-extrabold tracking-tight leading-snug ${headingColor}`}>
              {current.title}
            </h3>
            <p className={`text-xs sm:text-sm leading-relaxed ${bodyColor}`}>
              {current.desc}
            </p>
            <ul className="space-y-2">
              {current.bullets.map((b) => (
                <li key={b} className={`flex items-start gap-2 text-xs font-semibold ${headingColor}`}>
                  <CheckCircle2 size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Live Visual Preview for Current Step */}
          <div className="md:col-span-6">
            <div
              className={`rounded-2xl border p-5 min-h-[220px] flex flex-col justify-center ${
                dark
                  ? "bg-slate-950/70 border-slate-800"
                  : "bg-[#dbeeff]/70 border-[#c7e3fc]"
              }`}
            >
              {idx === 0 && (
                <div className={`rounded-xl border p-4 space-y-3 shadow-md ${surfaceCls}`}>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                      <Layers size={14} className="text-[#1a91f0]" /> 10 ATS Layouts + Upload
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-black">
                      Free Start
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div
                      className={`p-3 rounded-lg border text-center space-y-1 ${
                        dark ? "bg-slate-800/80 border-slate-700" : "bg-[#eff2f9] border-slate-200"
                      }`}
                    >
                      <Layers size={16} className="text-[#1a91f0] mx-auto" />
                      <p className="text-[11px] font-bold">16 Role Examples</p>
                    </div>
                    <div
                      className={`p-3 rounded-lg border border-dashed border-[#1a91f0] text-center space-y-1 ${
                        dark ? "bg-[#1a91f0]/10" : "bg-white"
                      }`}
                    >
                      <Upload size={16} className="text-[#1a91f0] mx-auto" />
                      <p className="text-[11px] font-bold">PDF / DOCX / TXT</p>
                    </div>
                  </div>
                </div>
              )}

              {idx === 1 && (
                <div className={`rounded-xl border p-4 space-y-3 shadow-md ${surfaceCls}`}>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                      <FileCheck2 size={14} className="text-[#1a91f0]" /> Live Resume Score
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-xs font-black tabular-nums">
                      92% · Strong
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full w-[92%] rounded-full bg-emerald-500" />
                  </div>
                  <div className="space-y-1.5 text-[11px] font-semibold">
                    <div className="flex items-center justify-between">
                      <span>✓ 25+ word summary</span>
                      <span className="text-emerald-500 font-black">+10%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>✓ Quantified experience bullets</span>
                      <span className="text-emerald-500 font-black">+10%</span>
                    </div>
                  </div>
                </div>
              )}

              {idx === 2 && (
                <div className={`rounded-xl border p-4 space-y-3 shadow-md ${surfaceCls}`}>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                      <Target size={14} className="text-[#1a91f0]" /> Job Match Lift
                    </span>
                    <span className="text-xs font-black text-emerald-500 tabular-nums">
                      43% → 100%
                    </span>
                  </div>
                  <div className="relative h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full w-full rounded-full bg-emerald-500" />
                    <div className="absolute inset-y-0 left-0 w-[43%] rounded-l-full bg-[#1a91f0]" />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["Power BI", "Tableau", "Python", "ETL"].map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-bold"
                      >
                        <Check size={10} strokeWidth={3} /> {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {idx === 3 && (
                <div className={`rounded-xl border p-4 space-y-2.5 shadow-md ${surfaceCls}`}>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                      <Kanban size={14} className="text-[#1a91f0]" /> My Job Tracker
                    </span>
                    <span className="text-[10px] font-bold text-[#1a91f0]">4 Stages</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 text-center">
                    {[
                      { label: "Saved", count: 2, cls: "bg-slate-500/15 text-slate-600 dark:text-slate-300" },
                      { label: "Applied", count: 3, cls: "bg-[#1a91f0]/15 text-[#1a91f0]" },
                      { label: "Interview", count: 1, cls: "bg-amber-500/15 text-amber-600 dark:text-amber-300" },
                      { label: "Offer", count: 1, cls: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300" },
                    ].map((col) => (
                      <div key={col.label} className={`rounded-lg py-2 px-1 ${col.cls}`}>
                        <p className="text-sm font-black tabular-nums">{col.count}</p>
                        <p className="text-[9px] font-bold">{col.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Controls + Direct CTAs */}
        <div
          className={`px-6 py-4 border-t flex flex-wrap items-center justify-between gap-3 ${
            dark ? "border-slate-800 bg-slate-950/60" : "border-slate-200 bg-[#eff2f9]/60"
          }`}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIdx((prev) => Math.max(0, prev - 1))}
              disabled={idx === 0}
              className={`inline-flex items-center gap-1 px-3 py-2 rounded-[5px] border text-xs font-bold disabled:opacity-40 transition-colors ${
                dark
                  ? "border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                  : "bg-white border-slate-300 text-[#1e2532] hover:border-[#1a91f0]"
              }`}
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <button
              type="button"
              onClick={() => setIdx((prev) => Math.min(WALKTHROUGH_STEPS.length - 1, prev + 1))}
              disabled={idx === WALKTHROUGH_STEPS.length - 1}
              className={`inline-flex items-center gap-1 px-3 py-2 rounded-[5px] border text-xs font-bold disabled:opacity-40 transition-colors ${
                dark
                  ? "border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                  : "bg-white border-slate-300 text-[#1e2532] hover:border-[#1a91f0]"
              }`}
            >
              Next <ChevronRight size={14} />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/resume-checker"
              onClick={handleClose}
              className={`px-4 py-2 rounded-[5px] border text-xs font-bold transition-colors ${
                dark
                  ? "border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                  : "bg-white border-slate-300 text-[#1e2532] hover:border-[#1a91f0]"
              }`}
            >
              Score my resume
            </Link>
            <button
              type="button"
              onClick={() => {
                handleClose();
                onOpenEditor();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              Create my resume <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
