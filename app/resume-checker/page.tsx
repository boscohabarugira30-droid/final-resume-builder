"use client";

import React, { useState, useRef, useMemo, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  Upload,
  Sparkles,
  Check,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Loader,
  Briefcase,
  Crown,
  BookOpen,
  Sun,
  Moon,
  LogIn,
  Menu,
  X,
  FileCheck2,
  Target,
  SlidersHorizontal,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import {
  analyzeUploadedResume,
  SAMPLE_CHECKER_RESUME_TEXT,
  SAMPLE_JOB_DESCRIPTION,
  type RecruiterGrade,
} from "@/lib/resume-score";

const MAX_CLIENT_BYTES = 5 * 1024 * 1024;
const THEME_KEY = "bosco_theme";
const THEME_EVT = "bosco-theme-change";

function readThemeSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(THEME_KEY) === "dark";
  } catch {
    return false;
  }
}

function subscribeThemeStore(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY) cb();
  };
  window.addEventListener(THEME_EVT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(THEME_EVT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

const RATER_STEPS = [
  {
    id: 0,
    num: "1",
    title: "Upload your resume",
    desc: "Drop in a PDF, DOCX, or TXT resume up to 5MB. Our parser extracts your text safely without storing private files or requiring a credit card.",
  },
  {
    id: 1,
    num: "2",
    title: "Get instant feedback",
    desc: "See your real 0–100% ATS score, a 3-part recruiter breakdown, and exact +X% action items ranked by impact.",
  },
  {
    id: 2,
    num: "3",
    title: "Add the job description",
    desc: "Paste the target job posting to compare real keywords side-by-side and spot skills you already have that aren't phrased on your resume yet.",
  },
  {
    id: 3,
    num: "4",
    title: "Update your resume",
    desc: "Send your parsed draft straight into the Bosco Resume Builder to fix weak spots, choose an ATS-clean layout, and export PDF, DOCX, or TXT.",
  },
];

const FAQ_ITEMS = [
  {
    q: "What is an ATS resume checker and why does it matter?",
    a: "Most employers use Applicant Tracking Systems (ATS) to parse resumes into searchable fields before a recruiter reads them. Our checker runs 16 practical checks across structure, readability, quantified impact, and keyword overlap so your real experience isn't filtered out by formatting issues.",
  },
  {
    q: "Which file formats can I upload?",
    a: "You can upload text-based PDF, DOCX, or TXT files up to 5MB. If your PDF was exported as a flattened scan or image, re-export it as a selectable-text PDF or DOCX (or try our sample resume to preview the report).",
  },
  {
    q: "Does Bosco Resume invent fake jobs, skills, or metrics?",
    a: "Never. Every suggestion highlights genuine structural gaps or missing keywords from the job description so you only add truthful achievements and skills you actually have.",
  },
  {
    q: "What is considered a good ATS resume score?",
    a: "A score of 80% or above indicates a strong, interview-ready resume with clean structure, complete contact info, quantified bullets, and solid skill depth. Scores between 50% and 79% have clear quick wins, while scores below 50% usually miss core sections or readable formatting.",
  },
  {
    q: "How are the 16 essential checks organized?",
    a: "They cover three recruiter dimensions: Structure & Organization (readable text, 1–2 page length, standard headings, bullet points, timeline dates, contact info), Content & Clarity (summary depth, quantified impact, action verbs, active voice, clean spelling), and Role Positioning (target headline, 5+ skills, education, extras, and online profile links).",
  },
  {
    q: "Is the AI ATS Resume Checker really free?",
    a: "Yes. Uploading your resume, viewing all 16 checks, running unlimited job-description keyword comparisons, and opening your draft in the editor with our Free Pure Minimal ATS template are 100% free.",
  },
  {
    q: "Can I fix my resume immediately after getting my score?",
    a: "Yes—click 'Fix This in Builder →' inside your results panel to open your extracted details directly inside the Bosco Resume Editor and improve your score in real time.",
  },
];

function gradeStyle(grade: RecruiterGrade) {
  if (grade === "Excellent") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700/70";
  }
  if (grade === "Good") {
    return "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700/70";
  }
  return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-700/70";
}

export default function ResumeCheckerPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadCardRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLElement>(null);

  const dark = useSyncExternalStore(subscribeThemeStore, readThemeSnapshot, () => false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Upload & analysis state
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rawText, setRawText] = useState<string | null>(null);
  const [fileMeta, setFileMeta] = useState<{
    fileName: string;
    fileType: string;
    pageCount: number;
  } | null>(null);
  const [jobDesc, setJobDesc] = useState("");
  const [showAll16, setShowAll16] = useState(false);

  // Interactive page sections state
  const [activeStep, setActiveStep] = useState(1);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const toggleDark = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {}
    window.dispatchEvent(new Event(THEME_EVT));
  };

  const analysis = useMemo(() => {
    if (!rawText) return null;
    return analyzeUploadedResume(rawText, {
      jobDescription: jobDesc,
      pageCount: fileMeta?.pageCount,
    });
  }, [rawText, jobDesc, fileMeta?.pageCount]);

  const scrollToResults = () => {
    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const scrollToUpload = () => {
    uploadCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => {
      fileInputRef.current?.focus();
    }, 350);
  };

  const handleFile = async (file: File) => {
    setError(null);

    if (file.size > MAX_CLIENT_BYTES) {
      setError("File exceeds the 5MB limit. Please upload a smaller PDF, DOCX, or TXT file.");
      return;
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!["pdf", "docx", "doc", "txt"].includes(ext)) {
      setError("Unsupported file format. Please upload a PDF, DOCX, or TXT resume (max 5MB).");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/resume-checker/parse", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Could not parse your resume file. Please try another PDF, DOCX, or TXT.");
        return;
      }

      setRawText(json.text);
      setFileMeta({
        fileName: json.fileName || file.name,
        fileType: (json.fileType || ext).toUpperCase(),
        pageCount: json.pageCount || 1,
      });
      scrollToResults();
    } catch {
      setError("Network error while analyzing your file. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleLoadSample = () => {
    setError(null);
    setRawText(SAMPLE_CHECKER_RESUME_TEXT);
    setFileMeta({
      fileName: "Samuel_Mugisha_Sample_Resume.pdf",
      fileType: "SAMPLE",
      pageCount: 1,
    });
    scrollToResults();
  };

  const handleFixInBuilder = () => {
    if (analysis) {
      try {
        window.localStorage.setItem(
          "bosco_checker_import_v1",
          JSON.stringify({
            structured: analysis.structured,
            fileName: fileMeta?.fileName || "Uploaded Resume",
            importedAt: Date.now(),
          })
        );
      } catch {}
    }
    router.push("/?import=checker");
  };

  const scoreTone = analysis
    ? analysis.scoreResult.score >= 80
      ? {
          badge: "bg-emerald-500 text-white",
          bar: "bg-emerald-500",
          ring: "border-emerald-200 dark:border-emerald-800/70",
          text: "text-emerald-600 dark:text-emerald-400",
        }
      : analysis.scoreResult.score >= 50
      ? {
          badge: "bg-amber-500 text-slate-950",
          bar: "bg-amber-500",
          ring: "border-amber-200 dark:border-amber-800/70",
          text: "text-amber-600 dark:text-amber-400",
        }
      : {
          badge: "bg-rose-500 text-white",
          bar: "bg-rose-500",
          ring: "border-rose-200 dark:border-rose-800/70",
          text: "text-rose-600 dark:text-rose-400",
        }
    : null;

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-[#1e2532] dark:text-slate-100 transition-colors">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-50 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 font-black text-base sm:text-lg tracking-tight text-[#1e2532] dark:text-white shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[#7a82f5] text-white flex items-center justify-center shadow-xs">
              <FileText size={16} />
            </div>
            <span>
              Bosco<span className="text-[#7a82f5]">Resume</span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-5 text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">
            <Link href="/#templates" className="hover:text-[#7a82f5] transition-colors">
              Templates
            </Link>
            <Link href="/resume-examples" className="hover:text-[#7a82f5] transition-colors">
              Resume Examples
            </Link>
            <Link
              href="/resume-checker"
              className="text-[#7a82f5] font-bold inline-flex items-center gap-1"
            >
              <FileCheck2 size={13} /> Resume Checker
            </Link>
            <Link
              href="/pricing"
              className="hover:text-[#7a82f5] transition-colors inline-flex items-center gap-1"
            >
              <Crown size={13} className="text-amber-500" /> Pricing
            </Link>
            <Link href="/resume-help" className="hover:text-[#7a82f5] transition-colors">
              Resume Help
            </Link>
            <Link
              href="/jobs"
              className="hover:text-[#7a82f5] transition-colors inline-flex items-center gap-1"
            >
              <Briefcase size={13} className="text-[#7a82f5]" /> Rwanda &amp; Global Jobs
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleDark}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-amber-400 hover:border-[#7a82f5] transition-colors"
            >
              {dark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-[#1e2532] dark:text-slate-100 hover:border-[#7a82f5] transition-colors"
            >
              <LogIn size={13} /> Sign In
            </Link>
            <Link
              href="/"
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-[#7a82f5] hover:bg-[#666ee8] text-white text-xs font-bold shadow-xs transition-colors"
            >
              Build My Resume
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 space-y-1 text-sm font-bold">
            <Link
              href="/resume-checker"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-[#7a82f5] bg-[#f1f2fe] dark:bg-[#7a82f5]/15"
            >
              <FileCheck2 size={15} /> Resume Checker
            </Link>
            <Link
              href="/#templates"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Templates
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <Crown size={15} className="text-amber-500" /> Pricing
            </Link>
            <Link
              href="/jobs"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <Briefcase size={15} className="text-[#7a82f5]" /> Rwanda &amp; Global Jobs
            </Link>
            <Link
              href="/resume-help"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <BookOpen size={15} className="text-[#7a82f5]" /> Resume Help
            </Link>
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <LogIn size={15} /> Sign In
            </Link>
          </div>
        )}
      </nav>

      {/* 1. HERO SECTION (2-column split on soft lavender backdrop) */}
      <header className="relative overflow-hidden bg-gradient-to-b from-[#eef0ff] via-[#f4f5ff] to-white dark:from-[#171b31] dark:via-slate-950 dark:to-slate-950 border-b border-slate-200/70 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 dark:bg-slate-900 border border-[#7a82f5]/30 text-[#5b63d9] dark:text-[#a8aefb] text-xs font-bold shadow-2xs">
              <Sparkles size={13} className="text-[#7a82f5]" /> Bosco Resume · 16-Point Instant ATS Audit
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-black tracking-tight leading-[1.06] text-[#1e2532] dark:text-white">
                Free AI <span className="text-[#7a82f5]">ATS</span> Resume Checker
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                Upload your resume to run <strong>16 essential ATS &amp; recruiter checks for free</strong>—get an instant score, keyword gap review, and clear step-by-step improvements in seconds.
              </p>
            </div>

            {/* Dashed-Border Drag-and-Drop Upload Card */}
            <div
              ref={uploadCardRef}
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                const f = e.dataTransfer.files?.[0];
                if (f) handleFile(f);
              }}
              className={`rounded-2xl bg-white dark:bg-slate-900 border-2 border-dashed p-6 sm:p-7 text-center transition-all shadow-lg shadow-[#7a82f5]/10 ${
                dragActive
                  ? "border-[#5d66e8] bg-[#f4f5ff] dark:bg-[#7a82f5]/10 scale-[1.01]"
                  : "border-[#7a82f5]/75 hover:border-[#7a82f5]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.doc,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                className="sr-only"
                aria-label="Upload your resume file"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                  e.target.value = "";
                }}
              />

              <div className="space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#f1f2fe] dark:bg-[#7a82f5]/20 text-[#7a82f5] mx-auto flex items-center justify-center">
                  {uploading ? <Loader size={20} className="animate-spin" /> : <Upload size={20} />}
                </div>
                <div>
                  <p className="text-sm sm:text-base font-extrabold text-[#1e2532] dark:text-white">
                    Drop your resume here or choose a file
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    PDF, DOCX &amp; TXT (max 5MB) · Private &amp; instant check
                  </p>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#7a82f5] hover:bg-[#666ee8] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-[#7a82f5]/25 transition-colors"
                  >
                    {uploading ? (
                      <>
                        <Loader size={15} className="animate-spin" /> Analyzing resume...
                      </>
                    ) : (
                      <>Upload my resume ↑</>
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="mt-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 p-3 text-left text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-start gap-2">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <button
                type="button"
                onClick={handleLoadSample}
                className="font-bold text-[#5f67dd] dark:text-[#a6acfb] hover:underline inline-flex items-center gap-1.5"
              >
                <Sparkles size={13} /> Try with a sample resume
              </button>
              <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-medium">
                <ShieldCheck size={14} className="text-emerald-500" /> Processed in memory—not shared publicly
              </span>
            </div>
          </div>

          {/* Right Column: Fanned Stack of 3 Clean Resume Preview Sheets */}
          <div className="lg:col-span-6 relative flex items-center justify-center py-6 sm:py-10">
            {/* Soft Lavender Circular Backdrop */}
            <div className="w-[290px] h-[290px] sm:w-[390px] sm:h-[390px] rounded-full bg-[#e3e5ff] dark:bg-[#7a82f5]/15 absolute pointer-events-none" />

            {/* Subtle Sparkle Accents */}
            <Sparkles
              size={22}
              className="absolute top-6 right-8 sm:right-14 text-[#7a82f5] opacity-80 pointer-events-none"
            />
            <Sparkles
              size={16}
              className="absolute bottom-8 left-6 sm:left-12 text-[#7a82f5] opacity-70 pointer-events-none"
            />

            <div className="relative w-[300px] sm:w-[370px] h-[320px] sm:h-[360px] flex items-center justify-center">
              {/* Back-Left Sheet */}
              <div className="absolute left-0 sm:left-2 top-8 w-[170px] sm:w-[205px] h-[235px] sm:h-[275px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 shadow-lg -rotate-10 p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#eef0ff] dark:bg-slate-800" />
                  <div className="space-y-1 flex-1">
                    <div className="h-2 w-20 rounded bg-slate-800 dark:bg-slate-200" />
                    <div className="h-1.5 w-14 rounded bg-[#7a82f5]/70" />
                  </div>
                </div>
                <div className="h-px bg-slate-100 dark:bg-slate-800" />
                <div className="space-y-1.5">
                  <div className="h-1.5 w-16 rounded bg-slate-300 dark:bg-slate-700" />
                  <div className="h-1.5 w-full rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-1.5 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-1.5 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
                <div className="space-y-1.5 pt-2">
                  <div className="h-1.5 w-14 rounded bg-slate-300 dark:bg-slate-700" />
                  <div className="flex flex-wrap gap-1">
                    <span className="h-3 w-10 rounded bg-[#eef0ff] dark:bg-slate-800" />
                    <span className="h-3 w-12 rounded bg-[#eef0ff] dark:bg-slate-800" />
                    <span className="h-3 w-9 rounded bg-[#eef0ff] dark:bg-slate-800" />
                  </div>
                </div>
              </div>

              {/* Back-Right Sheet */}
              <div className="absolute right-0 sm:right-2 top-8 w-[170px] sm:w-[205px] h-[235px] sm:h-[275px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 shadow-lg rotate-10 p-4 space-y-2.5">
                <div className="h-6 rounded-md bg-[#1e2532] dark:bg-slate-800 px-2 flex items-center">
                  <div className="h-1.5 w-16 rounded bg-white/80" />
                </div>
                <div className="space-y-1.5 pt-1">
                  <div className="h-1.5 w-14 rounded bg-[#7a82f5]" />
                  <div className="h-1.5 w-full rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-1.5 w-11/12 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
                <div className="space-y-1.5 pt-2">
                  <div className="h-1.5 w-16 rounded bg-slate-400 dark:bg-slate-600" />
                  <div className="h-1.5 w-full rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-1.5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              </div>

              {/* Front Center Sheet */}
              <div className="relative z-10 w-[205px] sm:w-[240px] h-[275px] sm:h-[315px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-5 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div>
                      <p className="text-xs font-black text-[#1e2532] dark:text-white">Claire Niyonkuru</p>
                      <p className="text-[10px] font-bold text-[#7a82f5]">Product &amp; Data Analyst</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">Kigali · claire@example.com</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-[9px] font-black">
                      92%
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[8.5px] font-black uppercase tracking-wider text-slate-400">
                      Experience
                    </p>
                    <div className="space-y-1 text-[9px] text-slate-600 dark:text-slate-300 leading-snug">
                      <p className="font-bold text-[#1e2532] dark:text-slate-100">Lead Analyst · FinGrid</p>
                      <p>• Automated 14 weekly KPI reports, saving 8 hrs/wk.</p>
                      <p>• Improved SQL pipeline accuracy by 32%.</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[8.5px] font-black uppercase tracking-wider text-slate-400">
                      Core Skills
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {["SQL", "KPI Dashboards", "Python", "Excel", "ETL"].map((sk) => (
                        <span
                          key={sk}
                          className="text-[8.5px] font-bold px-1.5 py-0.5 rounded bg-[#f1f2fe] dark:bg-[#7a82f5]/20 text-[#5b63d9] dark:text-[#b4b9fc]"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[9px] font-bold">
                  <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 size={11} /> 15/16 ATS checks passed
                  </span>
                  <span className="text-[#7a82f5]">A4 Ready</span>
                </div>
              </div>

              {/* Floating #7a82f5 Rounded-Square Checkmark Badge */}
              <div
                aria-hidden="true"
                className="absolute z-20 -right-1 sm:right-2 bottom-10 w-14 h-14 rounded-2xl bg-[#7a82f5] text-white shadow-xl shadow-[#7a82f5]/40 flex items-center justify-center ring-4 ring-white dark:ring-slate-950"
              >
                <Check size={28} strokeWidth={3} />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 2. INTERACTIVE INSTANT RESULTS PANEL */}
      {analysis && scoreTone && (
        <section
          ref={resultsRef}
          aria-label="Instant ATS Resume Analysis Results"
          className="py-12 px-4 sm:px-8 bg-[#f7f8fc] dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800"
        >
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Top Results Summary Card */}
            <div
              className={`rounded-3xl bg-white dark:bg-slate-900 border ${scoreTone.ring} shadow-xl p-6 sm:p-8 space-y-6`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#f1f2fe] dark:bg-[#7a82f5]/20 text-[#5a62d8] dark:text-[#b2b7fc] font-bold">
                      {fileMeta?.fileType || "RESUME"}
                    </span>
                    <span className="font-bold text-[#1e2532] dark:text-white truncate max-w-xs sm:max-w-md">
                      {fileMeta?.fileName}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      · {analysis.stats.wordCount} words · {analysis.stats.pageCount}{" "}
                      {analysis.stats.pageCount === 1 ? "page" : "pages"} ·{" "}
                      <strong>
                        {analysis.stats.passedChecks}/{analysis.stats.totalChecks} checks passed
                      </strong>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className={`text-4xl sm:text-5xl font-black tabular-nums ${scoreTone.text}`}>
                      {analysis.scoreResult.score}%
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black ${scoreTone.badge}`}
                    >
                      {analysis.scoreResult.label}
                    </span>
                  </div>

                  {/* Animated Score Progress Bar */}
                  <div
                    role="progressbar"
                    aria-valuenow={analysis.scoreResult.score}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-3 w-full max-w-xl rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${scoreTone.bar}`}
                      style={{ width: `${analysis.scoreResult.score}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#7a82f5] text-xs font-bold text-[#1e2532] dark:text-slate-100 inline-flex items-center gap-1.5 transition-colors"
                  >
                    <RefreshCw size={13} /> Upload Another
                  </button>
                  <button
                    type="button"
                    onClick={handleFixInBuilder}
                    className="px-5 py-3 rounded-xl bg-[#7a82f5] hover:bg-[#666ee8] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#7a82f5]/25 inline-flex items-center gap-2 transition-colors"
                  >
                    Fix This in Builder <ArrowRight size={15} />
                  </button>
                </div>
              </div>

              {/* 3-Score Recruiter Breakdown */}
              <div className="grid md:grid-cols-3 gap-4 pt-2">
                {analysis.recruiterBreakdown.map((dim) => (
                  <div
                    key={dim.id}
                    className="rounded-2xl bg-[#f7f8fc] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-black text-[#1e2532] dark:text-white">
                        {dim.title}
                      </h3>
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${gradeStyle(
                          dim.grade
                        )}`}
                      >
                        {dim.grade}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          dim.grade === "Excellent"
                            ? "bg-emerald-500"
                            : dim.grade === "Good"
                            ? "bg-amber-500"
                            : "bg-rose-500"
                        }`}
                        style={{ width: `${dim.score}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {dim.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Results Split: Actionable Checklist + Optional Job Description Matcher */}
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              {/* Ranked Actionable Fixes + 16 Checks */}
              <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-[#1e2532] dark:text-white">
                      Ranked Action Steps to Boost Your Score
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Honest, structure-and-impact fixes—we never invent fake jobs or metrics.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAll16((prev) => !prev)}
                    className="text-xs font-bold text-[#666ee8] dark:text-[#a6acfb] hover:underline shrink-0"
                  >
                    {showAll16 ? "Hide 16 checks" : `View all 16 checks (${analysis.stats.passedChecks}/16)`}
                  </button>
                </div>

                {analysis.scoreResult.suggestions.length === 0 ? (
                  <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 flex items-center gap-3 text-xs font-bold text-emerald-800 dark:text-emerald-200">
                    <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>
                      Every core section is populated and quantified! Paste a specific job description on the right to tailor keywords further.
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {analysis.scoreResult.suggestions.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#f7f8fc] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs font-black tabular-nums shrink-0">
                            +{item.boost}%
                          </span>
                          <span className="text-xs sm:text-sm font-semibold text-[#1e2532] dark:text-slate-100">
                            {item.label}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleFixInBuilder}
                          className="text-xs font-bold text-[#666ee8] dark:text-[#a6acfb] hover:underline shrink-0 inline-flex items-center gap-1"
                        >
                          Fix <ArrowRight size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {showAll16 && (
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                    <p className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      16 Essential ATS Checks
                    </p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {analysis.checks16.map((chk) => (
                        <div
                          key={chk.id}
                          className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                            chk.passed
                              ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-900/60"
                              : "bg-rose-50/50 dark:bg-rose-950/20 border-rose-200/70 dark:border-rose-900/60"
                          }`}
                        >
                          {chk.passed ? (
                            <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle size={14} className="text-rose-500 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-[#1e2532] dark:text-slate-100">{chk.title}</p>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">{chk.detail}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Optional Job Description Keyword Matcher */}
              <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Target size={16} className="text-[#7a82f5]" />
                    <h2 className="text-base font-black text-[#1e2532] dark:text-white">
                      Paste a Job Description
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setJobDesc(SAMPLE_JOB_DESCRIPTION)}
                    className="text-[11px] font-bold text-[#666ee8] dark:text-[#a6acfb] hover:underline"
                  >
                    Load sample JD
                  </button>
                </div>

                <textarea
                  rows={4}
                  value={jobDesc}
                  onChange={(e) => setJobDesc(e.target.value)}
                  placeholder="Optional: Paste the job requirements here to calculate matched vs. missing keywords..."
                  className="w-full p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-[#f7f8fc] dark:bg-slate-800 text-xs sm:text-sm text-[#1e2532] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7a82f5]/40 resize-y"
                />

                {!analysis.keywordAnalysis.hasJobDesc ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Paste any job description above to see instant keyword pills (`✓` matched vs. missing terms) tailored to that role.
                  </p>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[#f1f2fe] dark:bg-[#7a82f5]/15 border border-[#7a82f5]/30">
                      <span className="text-xs font-bold text-[#1e2532] dark:text-slate-100">
                        Keyword Match ({analysis.keywordAnalysis.matched.length}/{analysis.keywordAnalysis.total})
                      </span>
                      <span className="text-sm font-black text-[#5d66e8] dark:text-[#b2b7fc] tabular-nums">
                        {analysis.keywordAnalysis.matchPct}%
                      </span>
                    </div>

                    {analysis.keywordAnalysis.matched.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Matched Keywords
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.keywordAnalysis.matched.map((kw) => (
                            <span
                              key={kw}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#7a82f5]/15 text-[#4e56d6] dark:text-[#c0c5ff] border border-[#7a82f5]/30 text-xs font-bold"
                            >
                              <Check size={11} strokeWidth={3} /> {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {analysis.keywordAnalysis.missing.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Missing Keywords (Add if truthful)
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.keywordAnalysis.missing.map((kw) => (
                            <span
                              key={kw}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70 text-xs font-semibold"
                            >
                              + {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleFixInBuilder}
                  className="w-full py-3 rounded-xl bg-[#1e2532] dark:bg-[#7a82f5] hover:bg-slate-800 dark:hover:bg-[#666ee8] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  Fix This in Builder <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. "A RESUME CHECKER FOR EVERY JOB" (3-column feature card grid on white) */}
      <section className="py-16 sm:py-20 px-4 sm:px-8 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#1e2532] dark:text-white">
              A resume checker for every job
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Whether you are applying for your first internship in Kigali or a global remote role, see how ATS parsers and hiring managers read your resume.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Card 1: See your real score */}
            <div className="rounded-3xl bg-[#f7f8fc] dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col justify-between gap-6">
              <div className="h-44 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-4 relative flex items-center justify-center overflow-hidden">
                <div className="w-36 h-36 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3 space-y-2 shadow-xs">
                  <div className="h-2 w-16 rounded bg-[#1e2532] dark:bg-slate-200" />
                  <div className="h-1.5 w-12 rounded bg-[#7a82f5]" />
                  <div className="space-y-1 pt-2">
                    <div className="h-1.5 w-full rounded bg-slate-200 dark:bg-slate-700" />
                    <div className="h-1.5 w-5/6 rounded bg-slate-200 dark:bg-slate-700" />
                    <div className="h-1.5 w-4/5 rounded bg-slate-200 dark:bg-slate-700" />
                  </div>
                </div>
                <div className="absolute bottom-4 px-3.5 py-2 rounded-full bg-[#1e2532] dark:bg-[#7a82f5] text-white text-xs font-bold shadow-lg flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Calculating score...
                </div>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-black text-[#1e2532] dark:text-white">
                  See your real score
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Get a transparent 0–100% score built from real ATS readability, section completeness, and quantified bullet signals.
                </p>
              </div>
            </div>

            {/* Card 2: Get simple action steps */}
            <div className="rounded-3xl bg-[#f7f8fc] dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col justify-between gap-6">
              <div className="h-44 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col justify-center gap-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-black text-[#1e2532] dark:text-white">Resume Score</span>
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 font-black">
                    64%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full w-[64%] rounded-full bg-amber-500" />
                </div>
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-[11px]">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-black">
                      +10%
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                      Add metrics to experience bullets
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-[11px]">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-black">
                      +10%
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                      Expand summary to 25+ words
                    </span>
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-black text-[#1e2532] dark:text-white">
                  Get simple action steps
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Every missing element shows its exact point boost so you know what to update first for the biggest lift.
                </p>
              </div>
            </div>

            {/* Card 3: Job-match in seconds */}
            <div className="rounded-3xl bg-[#f7f8fc] dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col justify-between gap-6">
              <div className="h-44 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col justify-center gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase text-slate-400">Target Posting</p>
                    <p className="text-xs font-extrabold text-[#1e2532] dark:text-white truncate">
                      Data Analyst · Kigali / Remote
                    </p>
                  </div>
                  <span className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <Check size={14} strokeWidth={3} />
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {["SQL", "KPI Dashboards", "Excel", "Data Cleaning"].map((k) => (
                    <span
                      key={k}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#7a82f5]/15 text-[#5a62d8] dark:text-[#b2b7fc] text-[10px] font-bold"
                    >
                      <Check size={10} strokeWidth={3} /> {k}
                    </span>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-black text-[#1e2532] dark:text-white">
                  Job-match in seconds
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Paste any job description to instantly see which required terms appear on your resume and which genuine skills to highlight.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. "THE FREE ATS RESUME RATER" (2-column interactive 4-step accordion) */}
      <section className="py-16 sm:py-20 px-4 sm:px-8 bg-[#f7f8fc] dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-black uppercase tracking-widest text-[#7a82f5]">
              How It Works
            </p>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#1e2532] dark:text-white">
              The free ATS resume rater
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Four straightforward steps from file upload to an interview-ready resume.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* Left: 4 Clickable Rounded Step Cards */}
            <div className="lg:col-span-6 space-y-3">
              {RATER_STEPS.map((step) => {
                const isActive = activeStep === step.id;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveStep(step.id)}
                    className={`w-full text-left rounded-2xl p-5 transition-all border ${
                      isActive
                        ? "bg-white dark:bg-slate-900 border-[#7a82f5]/50 shadow-lg shadow-[#7a82f5]/10"
                        : "bg-[#eceff7]/80 dark:bg-slate-800/50 border-transparent hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`text-sm sm:text-base font-black ${
                          isActive
                            ? "text-[#1e2532] dark:text-white"
                            : "text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {step.num}. {step.title}
                      </span>
                      {isActive ? (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#7a82f5] shrink-0" />
                      ) : (
                        <ArrowUpRight size={16} className="text-slate-400 shrink-0" />
                      )}
                    </div>
                    {isActive && (
                      <div className="mt-2.5 space-y-3">
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {step.desc}
                        </p>
                        <div className="h-1 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#7a82f5] transition-all duration-300"
                            style={{ width: `${((step.id + 1) / RATER_STEPS.length) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right: Live Preview Card Switching Visually Per Step */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl bg-gradient-to-br from-[#eef0ff] to-[#e4e7ff] dark:from-slate-900 dark:to-[#1a1f38] border border-[#7a82f5]/25 p-6 sm:p-8 min-h-[340px] flex items-center justify-center">
                {activeStep === 0 && (
                  <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border-2 border-dashed border-[#7a82f5] p-6 text-center space-y-3 shadow-xl">
                    <div className="w-12 h-12 rounded-2xl bg-[#f1f2fe] dark:bg-[#7a82f5]/20 text-[#7a82f5] mx-auto flex items-center justify-center">
                      <Upload size={22} />
                    </div>
                    <p className="text-sm font-black text-[#1e2532] dark:text-white">
                      Samuel_Mugisha_CV.pdf
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Extracting selectable text &amp; checking 16 ATS signals...
                    </p>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full w-4/5 rounded-full bg-[#7a82f5]" />
                    </div>
                  </div>
                )}

                {activeStep === 1 && (
                  <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-4 shadow-xl">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 text-xs font-black">
                        81% Resume Score
                      </span>
                      <span className="text-[11px] font-bold text-slate-400">13/16 checks</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full w-[81%] rounded-full bg-emerald-500" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#f7f8fc] dark:bg-slate-800 text-xs">
                        <span className="font-semibold text-[#1e2532] dark:text-slate-100">Add job title</span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-black">
                          +2%
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#f7f8fc] dark:bg-slate-800 text-xs">
                        <span className="font-semibold text-[#1e2532] dark:text-slate-100">
                          Quantify bullet outcomes
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-black">
                          +10%
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#f7f8fc] dark:bg-slate-800 text-xs">
                        <span className="font-semibold text-[#1e2532] dark:text-slate-100">
                          Add 2 more skills
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-black">
                          +6%
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeStep === 2 && (
                  <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-4 shadow-xl">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#1e2532] dark:text-white">
                        Job Keyword Match
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#7a82f5]/15 text-[#5a62d8] dark:text-[#b2b7fc] text-xs font-black">
                        10/12 Matched
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: "SQL", ok: true },
                        { label: "KPI Dashboards", ok: true },
                        { label: "Excel", ok: true },
                        { label: "Google Sheets", ok: true },
                        { label: "Data Cleaning", ok: true },
                        { label: "Power BI", ok: false },
                        { label: "Stakeholder Reporting", ok: false },
                      ].map((kw) => (
                        <span
                          key={kw.label}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                            kw.ok
                              ? "bg-[#7a82f5]/15 text-[#4e56d6] dark:text-[#c0c5ff]"
                              : "bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                          }`}
                        >
                          {kw.ok ? <Check size={11} strokeWidth={3} /> : "+"} {kw.label}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {activeStep === 3 && (
                  <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-4 shadow-xl">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#1e2532] dark:text-white">
                        <SlidersHorizontal size={14} className="text-[#7a82f5]" /> Bosco Builder Ready
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-xs font-black">
                        96%
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Your parsed fields open directly in our editor so you can apply fixes, pick an ATS-clean template, and download PDF, DOCX, or TXT.
                    </p>
                    <button
                      type="button"
                      onClick={scrollToUpload}
                      className="w-full py-2.5 rounded-xl bg-[#7a82f5] hover:bg-[#666ee8] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      Try with Your Resume <ArrowRight size={13} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. "WHAT IS AN ATS RESUME SCORE?" (3 horizontal score tier cards) */}
      <section className="py-16 sm:py-20 px-4 sm:px-8 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#1e2532] dark:text-white">
              What is an ATS resume score?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Your score combines structural readiness, quantified content strength, and role alignment on a clear 0–100% scale.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Green: 80%–100% */}
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700/70 text-xs font-black">
                80%–100%
              </span>
              <div className="h-1.5 w-full rounded-full bg-emerald-500" />
              <div className="space-y-1.5">
                <h3 className="text-base font-black text-[#1e2532] dark:text-white">
                  Strong &amp; Interview-ready
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Clean ATS structure, complete contact header, strong skills coverage, and clear results. Ready to tailor for specific job postings.
                </p>
              </div>
            </div>

            {/* Amber: 41%–79% */}
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-700/70 text-xs font-black">
                41%–79%
              </span>
              <div className="h-1.5 w-full rounded-full bg-amber-500" />
              <div className="space-y-1.5">
                <h3 className="text-base font-black text-[#1e2532] dark:text-white">
                  Room for quick wins
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Your foundation is there, but expanding your summary, adding numbers to bullets, or filling skill gaps can quickly boost interviews.
                </p>
              </div>
            </div>

            {/* Red: 40% or below */}
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-700/70 text-xs font-black">
                40% or below
              </span>
              <div className="h-1.5 w-full rounded-full bg-rose-500" />
              <div className="space-y-1.5">
                <h3 className="text-base font-black text-[#1e2532] dark:text-white">
                  Needs restructuring
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Core ATS sections, bullet points, or contact info are missing or hard to parse. Open in Bosco Builder to rebuild on a clean ATS layout.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. ALTERNATING FEATURE SHOWCASE */}
      <section className="py-16 sm:py-20 px-4 sm:px-8 bg-[#f7f8fc] dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto space-y-16">
          {/* Card A: Job-match your resume (Visual Left, Copy Right) */}
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-lg space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-widest text-[#7a82f5]">
                    BOOST YOUR SCORE
                  </span>
                  <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                    68% → 95%
                  </span>
                </div>
                <div className="space-y-2.5">
                  {[
                    { boost: "+15%", text: "Add a focused summary of 25+ words" },
                    { boost: "+10%", text: "Add honest numbers/results to experience bullets" },
                    { boost: "+2%", text: "Align target title with the open role" },
                  ].map((row) => (
                    <div
                      key={row.text}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#f7f8fc] dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs font-black shrink-0">
                          {row.boost}
                        </span>
                        <span className="text-xs font-bold text-[#1e2532] dark:text-slate-100 truncate">
                          {row.text}
                        </span>
                      </div>
                      <ArrowRight size={14} className="text-slate-400 shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-black uppercase tracking-widest text-[#7a82f5]">
                Targeted Improvements
              </p>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#1e2532] dark:text-white">
                Job-match your resume
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Stop guessing why applications go quiet. See the exact sections holding back your score and fix high-impact items first—while keeping every word truthful to your real career history.
              </p>
              <button
                type="button"
                onClick={scrollToUpload}
                className="px-5 py-3 rounded-xl bg-[#7a82f5] hover:bg-[#666ee8] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-sm transition-colors"
              >
                Scan My Resume Free <ArrowRight size={15} />
              </button>
            </div>
          </div>

          {/* Card B: Check those keywords (Copy Left, Visual Right) */}
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4 order-2 lg:order-1">
              <p className="text-xs font-black uppercase tracking-widest text-[#7a82f5]">
                Keyword Precision
              </p>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#1e2532] dark:text-white">
                Check those keywords
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Paste the job description alongside your uploaded resume to instantly verify which core tools, skills, and domain terms are already matched—and which genuine qualifications you forgot to include.
              </p>
              <button
                type="button"
                onClick={handleLoadSample}
                className="px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#7a82f5] text-[#1e2532] dark:text-slate-100 text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors"
              >
                Preview with Sample Resume <ArrowRight size={15} />
              </button>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-lg space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black text-[#1e2532] dark:text-white">
                    Check keywords
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700/70 text-xs font-black">
                    12/12
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Data Analysis",
                    "SQL",
                    "Excel",
                    "KPI Dashboards",
                    "Google Sheets",
                    "Workflow Automation",
                    "Data Validation",
                    "Reporting",
                    "Stakeholder Comms",
                    "Python",
                    "CRM Analytics",
                    "Project Tracking",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f1f2fe] dark:bg-[#7a82f5]/20 text-[#4e56d6] dark:text-[#c0c5ff] border border-[#7a82f5]/30 text-xs font-bold"
                    >
                      <Check size={12} strokeWidth={3} /> {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section className="py-16 sm:py-20 px-4 sm:px-8 bg-white dark:bg-slate-950">
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#1e2532] dark:text-white">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Everything you need to know about ATS resume checks and scoring.
            </p>
          </div>

          {FAQ_ITEMS.map((item, i) => (
            <div
              key={item.q}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 text-sm font-bold text-[#1e2532] dark:text-white"
              >
                <span>{item.q}</span>
                <ChevronDown
                  size={16}
                  className={`shrink-0 text-slate-400 transition-transform ${
                    openFaq === i ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openFaq === i && (
                <div className="px-5 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CLOSING CTA BANNER */}
      <section className="py-14 px-4 sm:px-8 bg-[#f1f2fe] dark:bg-[#171b31] border-t border-slate-200/80 dark:border-slate-800">
        <div className="max-w-4xl mx-auto rounded-3xl bg-[#1e2532] dark:bg-slate-900 border border-slate-800 text-white p-8 sm:p-12 text-center space-y-5 shadow-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#b4b9fc] text-xs font-bold">
            <Sparkles size={13} /> Free · Instant · 16 ATS Checks
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
            Ready to see how your resume scores?
          </h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
            Upload your PDF, DOCX, or TXT resume now and get clear, honest action steps to reach 80%+ before you apply.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={scrollToUpload}
              className="px-6 py-3.5 rounded-xl bg-[#7a82f5] hover:bg-[#666ee8] text-white text-sm font-bold shadow-lg shadow-[#7a82f5]/30 inline-flex items-center gap-2 transition-colors"
            >
              Check my resume score now <ArrowRight size={15} />
            </button>
            <Link
              href="/"
              className="px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-bold transition-colors"
            >
              Open Resume Builder
            </Link>
          </div>
        </div>
      </section>

      {/* Compact Footer */}
      <footer className="py-8 px-4 sm:px-8 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span className="font-black text-[#1e2532] dark:text-white">Bosco Resume</span>
            <Link href="/" className="hover:text-[#7a82f5] font-semibold">
              Resume Builder
            </Link>
            <Link href="/resume-checker" className="text-[#7a82f5] font-bold">
              Resume Checker
            </Link>
            <Link href="/pricing" className="hover:text-[#7a82f5] font-semibold">
              Pricing
            </Link>
            <Link href="/resume-help" className="hover:text-[#7a82f5] font-semibold">
              Resume Help
            </Link>
            <Link href="/jobs" className="hover:text-[#7a82f5] font-semibold">
              Live Jobs
            </Link>
          </div>
          <span>Bosco Resume · ATS-Friendly Career Platform</span>
        </div>
      </footer>
    </div>
  );
}
