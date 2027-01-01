"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  Crown,
  FileCheck2,
  FileText,
  HelpCircle,
  Layers,
  Lightbulb,
  Loader2,
  LogIn,
  Menu,
  MessageSquare,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Target,
  X,
} from "lucide-react";
import DarkSiteFooter from "@/components/DarkSiteFooter";
import LanguageToggle from "@/components/LanguageToggle";
import { useLanguage } from "@/components/LanguageProvider";
import VoiceInputButton, { mergeSpokenIntoSummary } from "@/components/VoiceInputButton";
import {
  generateLocalInterviewDeck,
  INTERVIEW_PRESETS,
  normalizeAiInterviewDeck,
  type ExperienceLevel,
  type InterviewDeckResult,
  type InterviewPreset,
  type InterviewType,
  type QuestionCategory,
} from "@/lib/interview-prep";
import { useThemeMode } from "@/lib/theme";

const EXPERIENCE_LEVELS: ExperienceLevel[] = ["Entry", "Mid", "Senior"];
const INTERVIEW_TYPES: InterviewType[] = ["Behavioral", "Technical", "Mixed"];
const CATEGORY_FILTERS: ("All" | QuestionCategory)[] = [
  "All",
  "Behavioral",
  "Technical",
  "Role-Specific",
  "Culture & Motivation",
];

function subscribeUrlQuery(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
}

function getUrlPrefillSnapshot(): string {
  if (typeof window === "undefined") return "";
  return window.location.search || "";
}

function getServerPrefillSnapshot(): string {
  return "";
}

function categoryBadgeClass(category: QuestionCategory, dark: boolean): string {
  if (category === "Behavioral") {
    return dark
      ? "bg-[#1a91f0]/20 border-[#1a91f0]/40 text-[#7ac5ff]"
      : "bg-[#1a91f0]/10 border-[#1a91f0]/30 text-[#117dd3]";
  }
  if (category === "Technical") {
    return dark
      ? "bg-indigo-500/20 border-indigo-400/40 text-indigo-200"
      : "bg-indigo-50 border-indigo-200 text-indigo-700";
  }
  if (category === "Role-Specific") {
    return dark
      ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
      : "bg-emerald-50 border-emerald-200 text-emerald-700";
  }
  return dark
    ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
    : "bg-amber-50 border-amber-200 text-amber-800";
}

function renderPromptWithBrackets(text: string, dark: boolean): React.ReactNode {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith("[") && part.endsWith("]")) {
      return (
        <span
          key={idx}
          className={`px-0.5 rounded-[3px] font-bold ${
            dark
              ? "bg-sky-400/20 text-sky-300"
              : "bg-[#1a91f0]/15 text-[#117dd3]"
          }`}
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function InterviewPrepPage() {
  const { dark, toggleDark } = useThemeMode();
  const { t } = useLanguage();
  const urlSearch = useSyncExternalStore(
    subscribeUrlQuery,
    getUrlPrefillSnapshot,
    getServerPrefillSnapshot
  );

  const urlPrefill = useMemo(() => {
    if (!urlSearch) return { role: "", company: "" };
    const params = new URLSearchParams(urlSearch);
    return {
      role: (params.get("role") || "").trim(),
      company: (params.get("company") || "").trim(),
    };
  }, [urlSearch]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleOverride, setRoleOverride] = useState<string | null>(null);
  const [level, setLevel] = useState<ExperienceLevel>("Mid");
  const [interviewType, setInterviewType] = useState<InterviewType>("Mixed");
  const [jobDescription, setJobDescription] = useState<string>(INTERVIEW_PRESETS[0].jobDescription);
  const [generating, setGenerating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const targetRole = roleOverride ?? (urlPrefill.role || INTERVIEW_PRESETS[0].role);

  const [generatedDeck, setGeneratedDeck] = useState<InterviewDeckResult | null>(null);
  const [activeCategory, setActiveCategory] = useState<"All" | QuestionCategory>("All");
  const [practicedMap, setPracticedMap] = useState<Record<string, boolean>>({});
  const [answersMap, setAnswersMap] = useState<Record<string, string>>({});
  const [openLookFor, setOpenLookFor] = useState<Record<string, boolean>>({});
  const [openStar, setOpenStar] = useState<Record<string, boolean>>({});

  const defaultDeck = useMemo(
    () =>
      generateLocalInterviewDeck({
        targetRole: urlPrefill.role || INTERVIEW_PRESETS[0].role,
        level: "Mid",
        interviewType: "Mixed",
        jobDescription: urlPrefill.role ? "" : INTERVIEW_PRESETS[0].jobDescription,
      }),
    [urlPrefill.role]
  );

  const deck = generatedDeck ?? defaultDeck;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const runGeneration = async (opts: {
    role: string;
    lvl: ExperienceLevel;
    type: InterviewType;
    jd: string;
    tryAi: boolean;
  }) => {
    const cleanRole = opts.role.trim() || "Target Role";
    const localFallback = generateLocalInterviewDeck({
      targetRole: cleanRole,
      level: opts.lvl,
      interviewType: opts.type,
      jobDescription: opts.jd,
    });

    setActiveCategory("All");
    setPracticedMap({});
    setOpenLookFor({});
    setOpenStar({});

    if (!opts.tryAi) {
      setGeneratedDeck(localFallback);
      showToast(`Loaded ${localFallback.questions.length} tailored questions for ${cleanRole}`);
      return;
    }

    setGenerating(true);
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 9000);
      const res = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          mode: "interview_prep",
          payload: {
            jobTitle: `${cleanRole} (${opts.lvl} level · ${opts.type} focus)`,
            jobDescription: opts.jd,
            resume: {
              role: cleanRole,
              experienceLevel: opts.lvl,
              interviewType: opts.type,
            },
          },
        }),
      });
      window.clearTimeout(timeoutId);

      if (res.ok) {
        const json = await res.json();
        const aiDeck = normalizeAiInterviewDeck(json?.data, localFallback);
        setGeneratedDeck(aiDeck);
        showToast(
          aiDeck.source === "ai"
            ? `Generated ${aiDeck.questions.length} AI-tailored questions for ${cleanRole}`
            : `Generated ${aiDeck.questions.length} tailored questions for ${cleanRole}`
        );
      } else {
        setGeneratedDeck(localFallback);
        showToast(`Generated ${localFallback.questions.length} tailored questions for ${cleanRole}`);
      }
    } catch {
      setGeneratedDeck(localFallback);
      showToast(`Generated ${localFallback.questions.length} tailored questions for ${cleanRole}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleApplyPreset = (preset: InterviewPreset) => {
    setRoleOverride(preset.role);
    setLevel(preset.level);
    setInterviewType(preset.type);
    setJobDescription(preset.jobDescription);
    void runGeneration({
      role: preset.role,
      lvl: preset.level,
      type: preset.type,
      jd: preset.jobDescription,
      tryAi: false,
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runGeneration({
      role: targetRole,
      lvl: level,
      type: interviewType,
      jd: jobDescription,
      tryAi: true,
    });
  };

  const totalCount = deck.questions.length;
  const practicedCount = deck.questions.filter((q) => practicedMap[q.id]).length;
  const progressPct = totalCount > 0 ? Math.round((practicedCount / totalCount) * 100) : 0;

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: deck.questions.length };
    for (const q of deck.questions) {
      counts[q.category] = (counts[q.category] || 0) + 1;
    }
    return counts;
  }, [deck.questions]);

  const visibleQuestions = useMemo(
    () =>
      activeCategory === "All"
        ? deck.questions
        : deck.questions.filter((q) => q.category === activeCategory),
    [deck.questions, activeCategory]
  );

  const togglePracticed = (id: string) => {
    setPracticedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const pageBg = dark ? "bg-slate-950 text-slate-100" : "bg-[#f8fafd] text-[#1e2532]";
  const headingColor = dark ? "text-white" : "text-[#1e2532]";
  const bodyColor = dark ? "text-slate-300" : "text-[#515c70]";
  const cardSurface = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/90";
  const inputCls = dark
    ? "bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-400 focus:border-[#1a91f0]"
    : "bg-[#eff2f9]/60 focus:bg-white border-slate-200 text-[#1e2532] placeholder:text-slate-400 focus:border-[#1a91f0]";

  return (
    <div className={`min-h-screen flex flex-col transition-colors ${pageBg}`}>
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-[110] bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl text-xs font-bold flex items-center gap-2 border border-slate-700">
          <Check size={14} className="text-emerald-400" /> {toast}
        </div>
      )}

      {/* Unified Sticky Top Navbar */}
      <nav
        className={`sticky top-0 z-50 border-b backdrop-blur-md transition-colors ${
          dark ? "bg-slate-950/95 border-slate-800" : "bg-white/95 border-slate-200/80"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className={`flex items-center gap-2 font-extrabold text-base sm:text-lg tracking-tight shrink-0 ${headingColor}`}
          >
            <span className="w-8 h-8 rounded-[6px] bg-[#1a91f0] text-white flex items-center justify-center shadow-xs">
              <FileText size={16} />
            </span>
            <span>
              Bosco<span className="text-[#1a91f0]">Resume</span>
            </span>
          </Link>

          <div
            className={`hidden lg:flex items-center gap-3.5 xl:gap-5 text-[12.5px] xl:text-[13px] font-semibold whitespace-nowrap ${
              dark ? "text-slate-200" : "text-[#1e2532]"
            }`}
          >
            <Link href="/#templates" className="hover:text-[#1a91f0] transition-colors">
              {t.nav.templates}
            </Link>
            <Link href="/resume-examples" className="hover:text-[#1a91f0] transition-colors">
              {t.nav.examples}
            </Link>
            <Link href="/resume-checker" className="hover:text-[#1a91f0] transition-colors">
              {t.nav.resumeChecker}
            </Link>
            <Link href="/interview-prep" className="text-[#1a91f0] font-bold">
              {t.nav.interviewPrep}
            </Link>
            <Link href="/resume-help" className="hover:text-[#1a91f0] transition-colors">
              {t.nav.resumeHelp}
            </Link>
            <Link href="/jobs" className="hover:text-[#1a91f0] transition-colors">
              {t.nav.jobs}
            </Link>
            <Link href="/pricing" className="hover:text-[#1a91f0] transition-colors">
              {t.nav.pricing}
            </Link>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              aria-hidden="true"
              className={`hidden lg:block h-5 w-px ${dark ? "bg-slate-700" : "bg-slate-200"}`}
            />
            <LanguageToggle dark={dark} />
            <button
              type="button"
              onClick={toggleDark}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
              className={`p-2 rounded-[6px] border transition-colors cursor-pointer ${
                dark
                  ? "border-slate-700 text-amber-400 hover:border-[#1a91f0]"
                  : "border-slate-200 text-slate-600 hover:border-[#1a91f0]"
              }`}
            >
              {dark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-[5px] text-[13px] font-bold text-[#1a91f0] hover:text-[#117dd3] whitespace-nowrap"
            >
              {t.nav.signIn}
            </Link>
            <Link
              href="/"
              className="px-3.5 py-2 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-[13px] font-bold shadow-xs transition-colors whitespace-nowrap"
            >
              {t.nav.createResume}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className={`lg:hidden p-2 rounded-[6px] border ${
                dark ? "border-slate-700 text-slate-200" : "border-slate-200 text-[#1e2532]"
              }`}
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            className={`lg:hidden border-t px-4 py-3 space-y-1 text-sm font-semibold ${
              dark
                ? "bg-slate-950 border-slate-800 text-slate-100"
                : "bg-white border-slate-200 text-[#1e2532]"
            }`}
          >
            <Link
              href="/interview-prep"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-[#1a91f0] bg-[#1a91f0]/10"
            >
              <MessageSquare size={15} /> AI Interview Prep
            </Link>
            <Link
              href="/resume-examples"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <Layers size={15} className="text-[#1a91f0]" /> Resume Examples
            </Link>
            <Link
              href="/resume-checker"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <FileCheck2 size={15} className="text-[#1a91f0]" /> Resume Checker
            </Link>
            <Link
              href="/jobs"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <Briefcase size={15} className="text-[#1a91f0]" /> Rwanda &amp; Global Jobs
            </Link>
            <Link
              href="/resume-help"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Resume Help
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <Crown size={15} className="text-amber-500" /> Pricing
            </Link>
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-[#1a91f0] hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <LogIn size={15} /> Sign In
            </Link>
          </div>
        )}
      </nav>

      {/* Hero Header */}
      <header
        className={`border-b transition-colors ${
          dark ? "bg-slate-900/90 border-slate-800" : "bg-[#eff2f9] border-[#dce5f4]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-3">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${
              dark
                ? "bg-[#1a91f0]/15 border-[#1a91f0]/35 text-[#7ac5ff]"
                : "bg-white border-[#cddaf0] text-[#117dd3]"
            }`}
          >
            <Sparkles size={13} /> Free AI Interview Coach · STAR Frameworks &amp; Voice Practice
          </div>
          <h1
            className={`text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-tight ${headingColor}`}
          >
            Practice real interview questions{" "}
            <span className="text-[#1a91f0]">with confidence</span>
          </h1>
          <p className={`text-sm sm:text-base max-w-2xl leading-relaxed ${bodyColor}`}>
            Generate role-specific Behavioral, Technical, and Culture questions, study what recruiters look for, structure honest STAR answers, and rehearse by typing or dictating in English or French.
          </p>
        </div>
      </header>

      {/* Main 2-Column Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10">
        <div className="grid lg:grid-cols-12 gap-7 items-start">
          {/* LEFT COLUMN: Setup Panel */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
            <form
              onSubmit={handleFormSubmit}
              className={`rounded-2xl border p-5 sm:p-6 shadow-xs space-y-5 ${cardSurface}`}
            >
              <div className="space-y-1">
                <h2 className={`text-base font-extrabold tracking-tight ${headingColor}`}>
                  Interview Setup
                </h2>
                <p className={`text-xs ${bodyColor}`}>
                  Pick a quick sample role or customize your own target job.
                </p>
              </div>

              {/* Quick Sample Preset Chips */}
              <div className="space-y-1.5">
                <p className={`text-[11px] font-black uppercase tracking-wider ${bodyColor}`}>
                  Quick Sample Presets
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {INTERVIEW_PRESETS.map((preset) => {
                    const active = targetRole.toLowerCase() === preset.role.toLowerCase();
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyPreset(preset)}
                        className={`px-2.5 py-1 rounded-full border text-[11px] font-bold transition-colors cursor-pointer ${
                          active
                            ? "bg-[#1a91f0] border-[#1a91f0] text-white"
                            : dark
                            ? "bg-slate-950 border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                            : "bg-[#eff2f9] border-[#d6e0f2] text-[#1e2532] hover:border-[#1a91f0]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Target Role Input */}
              <div>
                <label
                  htmlFor="interview-role-input"
                  className={`block text-xs font-bold mb-1.5 ${headingColor}`}
                >
                  Target Role / Job Title *
                </label>
                <input
                  id="interview-role-input"
                  required
                  value={targetRole}
                  onChange={(e) => setRoleOverride(e.target.value)}
                  placeholder="e.g. Data Analyst, Solar Engineer, M&E Officer"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1a91f0]/25 ${inputCls}`}
                />
                {urlPrefill.company && (
                  <p className="text-[11px] text-[#1a91f0] font-semibold mt-1">
                    Pre-filled from your Job Tracker ({urlPrefill.company})
                  </p>
                )}
              </div>

              {/* Experience Level Selector */}
              <div>
                <span className={`block text-xs font-bold mb-1.5 ${headingColor}`}>
                  Experience Level
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {EXPERIENCE_LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevel(lvl)}
                      className={`py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                        level === lvl
                          ? "bg-[#1a91f0] border-[#1a91f0] text-white shadow-2xs"
                          : dark
                          ? "bg-slate-950 border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                          : "bg-white border-slate-200 text-[#1e2532] hover:border-[#1a91f0]"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interview Type Selector */}
              <div>
                <span className={`block text-xs font-bold mb-1.5 ${headingColor}`}>
                  Interview Type
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {INTERVIEW_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setInterviewType(t)}
                      className={`py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                        interviewType === t
                          ? "bg-[#1a91f0] border-[#1a91f0] text-white shadow-2xs"
                          : dark
                          ? "bg-slate-950 border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                          : "bg-white border-slate-200 text-[#1e2532] hover:border-[#1a91f0]"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Job Description */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="interview-jd-input"
                    className={`block text-xs font-bold ${headingColor}`}
                  >
                    Job Description (optional)
                  </label>
                  {jobDescription && (
                    <button
                      type="button"
                      onClick={() => setJobDescription("")}
                      className="text-[11px] font-bold text-[#1a91f0] hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <textarea
                  id="interview-jd-input"
                  rows={4}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste key responsibilities or skills from the job posting to tailor questions further..."
                  className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-[#1a91f0]/25 ${inputCls}`}
                />
              </div>

              {/* Primary CTA */}
              <button
                type="submit"
                disabled={generating}
                data-testid="generate-questions-btn"
                className="w-full py-3 px-4 rounded-[6px] bg-[#1a91f0] hover:bg-[#117dd3] disabled:opacity-65 text-white text-sm font-bold shadow-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {generating ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Generating Questions...
                  </>
                ) : (
                  <>
                    <Sparkles size={15} />
                    Generate Interview Questions
                  </>
                )}
              </button>

              <p className={`text-[11px] leading-snug ${bodyColor}`}>
                Honest coaching only: every STAR template uses bracketed prompts so you fill in your real experiences.
              </p>
            </form>

            {/* Questions to Ask the Interviewer */}
            <div className={`rounded-2xl border p-5 space-y-3 ${cardSurface}`}>
              <h3 className={`text-sm font-extrabold flex items-center gap-2 ${headingColor}`}>
                <HelpCircle size={15} className="text-[#1a91f0] shrink-0" />
                Smart Questions to Ask Them
              </h3>
              <ul className="space-y-2">
                {deck.questionsToAsk.map((q) => (
                  <li
                    key={q}
                    className={`text-xs leading-relaxed flex items-start gap-2 ${bodyColor}`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1a91f0] mt-1.5 shrink-0" />
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* RIGHT COLUMN: Interactive Practice Deck */}
          <section className="lg:col-span-8 space-y-5" aria-label="Interview practice deck">
            {/* Progress Bar & Filter Card */}
            <div className={`rounded-2xl border p-5 space-y-4 shadow-xs ${cardSurface}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className={`text-lg sm:text-xl font-extrabold tracking-tight ${headingColor}`}>
                      Practice Deck: {targetRole || "Target Role"}
                    </h2>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                        deck.source === "ai"
                          ? dark
                            ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                            : "bg-emerald-50 border-emerald-200 text-emerald-700"
                          : dark
                          ? "bg-[#1a91f0]/15 border-[#1a91f0]/35 text-[#7ac5ff]"
                          : "bg-[#eff2f9] border-[#cddaf0] text-[#117dd3]"
                      }`}
                    >
                      {deck.source === "ai" ? "AI-Tailored" : "Role-Tailored Bank"}
                    </span>
                  </div>
                  <p className={`text-xs ${bodyColor}`}>
                    {level} level · {interviewType} interview · {totalCount} tailored questions
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    data-testid="practice-progress-label"
                    className={`px-3 py-1 rounded-full text-xs font-extrabold tabular-nums border ${
                      progressPct === 100
                        ? "bg-emerald-500 text-white border-emerald-500"
                        : dark
                        ? "bg-slate-800 border-slate-700 text-white"
                        : "bg-[#eff2f9] border-[#cddaf0] text-[#1e2532]"
                    }`}
                  >
                    {practicedCount} / {totalCount} Practiced · {progressPct}%
                  </span>
                  {practicedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setPracticedMap({})}
                      title="Reset practiced progress"
                      className={`p-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                        dark
                          ? "border-slate-700 text-slate-300 hover:border-[#1a91f0]"
                          : "border-slate-200 text-slate-600 hover:border-[#1a91f0]"
                      }`}
                    >
                      <RotateCcw size={13} />
                    </button>
                  )}
                </div>
              </div>

              {/* Animated Progress Bar */}
              <div
                className={`h-2.5 w-full rounded-full overflow-hidden ${
                  dark ? "bg-slate-800" : "bg-[#eff2f9]"
                }`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    progressPct === 100 ? "bg-emerald-500" : "bg-[#1a91f0]"
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Extracted Keywords Strip (when JD was pasted) */}
              {deck.extractedKeywords.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className={`font-bold ${bodyColor}`}>Key JD focus:</span>
                  {deck.extractedKeywords.slice(0, 6).map((kw) => (
                    <span
                      key={kw}
                      className={`px-2 py-0.5 rounded-md font-semibold ${
                        dark
                          ? "bg-slate-800 text-slate-200"
                          : "bg-[#eff2f9] text-[#1e2532]"
                      }`}
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              )}

              {/* Category Filter Pills */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {CATEGORY_FILTERS.map((cat) => {
                  const count = categoryCounts[cat] || 0;
                  if (cat !== "All" && count === 0) return null;
                  const active = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3 py-1 rounded-full border text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? "bg-[#1a91f0] border-[#1a91f0] text-white"
                          : dark
                          ? "bg-slate-950 border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                          : "bg-white border-slate-200 text-[#1e2532] hover:border-[#1a91f0]"
                      }`}
                    >
                      {cat} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Question Cards */}
            <div className="space-y-4">
              {visibleQuestions.map((q, idx) => {
                const isPracticed = Boolean(practicedMap[q.id]);
                const lookForOpen = Boolean(openLookFor[q.id]);
                const starOpen = Boolean(openStar[q.id]);
                const answer = answersMap[q.id] || "";
                const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;

                return (
                  <article
                    key={q.id}
                    data-testid={`interview-question-card-${idx}`}
                    className={`rounded-2xl border p-5 sm:p-6 space-y-4 shadow-xs transition-all ${
                      isPracticed
                        ? dark
                          ? "bg-slate-900 border-emerald-500/45 ring-1 ring-emerald-500/20"
                          : "bg-white border-emerald-300 ring-1 ring-emerald-200/70"
                        : cardSurface
                    }`}
                  >
                    {/* Card Top Row: Number + Category + Mark Practiced */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-black tabular-nums ${
                            dark
                              ? "bg-slate-800 text-slate-200"
                              : "bg-[#eff2f9] text-[#1e2532]"
                          }`}
                        >
                          Q{idx + 1}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${categoryBadgeClass(
                            q.category,
                            dark
                          )}`}
                        >
                          {q.category}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => togglePracticed(q.id)}
                        aria-pressed={isPracticed}
                        data-testid={`mark-practiced-btn-${idx}`}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] border text-xs font-bold transition-colors cursor-pointer ${
                          isPracticed
                            ? "bg-emerald-500 border-emerald-500 text-white shadow-2xs"
                            : dark
                            ? "bg-slate-950 border-slate-700 text-slate-200 hover:border-emerald-400 hover:text-emerald-300"
                            : "bg-white border-slate-300 text-[#1e2532] hover:border-emerald-500 hover:text-emerald-700"
                        }`}
                      >
                        {isPracticed ? <CheckCircle2 size={13} /> : <Check size={13} />}
                        <span>{isPracticed ? "Practiced" : "Mark Practiced"}</span>
                      </button>
                    </div>

                    {/* Question Heading */}
                    <h3 className={`text-base sm:text-lg font-extrabold leading-snug ${headingColor}`}>
                      {q.question}
                    </h3>

                    {/* Expandable Coaching Accordions */}
                    <div className="grid sm:grid-cols-2 gap-2.5 items-start">
                      {/* What interviewers look for */}
                      <div
                        className={`rounded-xl border overflow-hidden ${
                          dark
                            ? "bg-slate-950/70 border-slate-800"
                            : "bg-[#eff2f9]/65 border-[#dce5f4]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setOpenLookFor((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                          }
                          aria-expanded={lookForOpen}
                          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-xs font-bold cursor-pointer"
                        >
                          <span className={`inline-flex items-center gap-1.5 ${headingColor}`}>
                            <Lightbulb size={13} className="text-amber-500 shrink-0" />
                            What interviewers look for
                          </span>
                          <ChevronDown
                            size={14}
                            className={`text-[#1a91f0] shrink-0 transition-transform ${
                              lookForOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        {lookForOpen && (
                          <div
                            className={`px-3.5 pb-3 pt-1 text-xs leading-relaxed border-t ${
                              dark
                                ? "border-slate-800 text-slate-300"
                                : "border-[#dce5f4] text-[#515c70]"
                            }`}
                          >
                            {q.whatInterviewersLookFor}
                          </div>
                        )}
                      </div>

                      {/* STAR Answer Framework */}
                      <div
                        className={`rounded-xl border overflow-hidden ${
                          dark
                            ? "bg-slate-950/70 border-slate-800"
                            : "bg-[#eff2f9]/65 border-[#dce5f4]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setOpenStar((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                          }
                          aria-expanded={starOpen}
                          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-xs font-bold cursor-pointer"
                        >
                          <span className={`inline-flex items-center gap-1.5 ${headingColor}`}>
                            <Target size={13} className="text-[#1a91f0] shrink-0" />
                            STAR Answer Framework
                          </span>
                          <ChevronDown
                            size={14}
                            className={`text-[#1a91f0] shrink-0 transition-transform ${
                              starOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        {starOpen && (
                          <div
                            className={`px-3.5 pb-3 pt-2 space-y-2 border-t text-xs ${
                              dark ? "border-slate-800" : "border-[#dce5f4]"
                            }`}
                          >
                            {[
                              { letter: "S", label: "Situation", val: q.star.situation },
                              { letter: "T", label: "Task", val: q.star.task },
                              { letter: "A", label: "Action", val: q.star.action },
                              { letter: "R", label: "Result", val: q.star.result },
                            ].map((part) => (
                              <div key={part.letter} className="flex items-start gap-2 leading-snug">
                                <span className="w-5 h-5 rounded bg-[#1a91f0] text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                                  {part.letter}
                                </span>
                                <p className={dark ? "text-slate-200" : "text-[#1e2532]"}>
                                  <strong className="font-bold">{part.label}:</strong>{" "}
                                  {renderPromptWithBrackets(part.val, dark)}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Practice Answer Box + Voice Dictation */}
                    <div className="space-y-2 pt-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <label
                          htmlFor={`practice-answer-${q.id}`}
                          className={`text-xs font-bold pt-1 ${headingColor}`}
                        >
                          Your Practice Answer
                        </label>
                        <div className="flex flex-wrap items-center gap-2">
                          <VoiceInputButton
                            mode="paragraph"
                            dark={dark}
                            label="Dictate"
                            testId={`voice-answer-btn-${idx}`}
                            onFinalTranscript={(raw) =>
                              setAnswersMap((prev) => ({
                                ...prev,
                                [q.id]: mergeSpokenIntoSummary(prev[q.id] || "", raw),
                              }))
                            }
                            onNotify={showToast}
                          />
                        </div>
                      </div>
                      <textarea
                        id={`practice-answer-${q.id}`}
                        rows={3}
                        value={answer}
                        onChange={(e) =>
                          setAnswersMap((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="Draft your honest STAR answer here (or tap Dictate above to speak your response in English or French)..."
                        className={`w-full p-3 rounded-xl border text-xs sm:text-sm leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-[#1a91f0]/25 ${inputCls}`}
                      />
                      <div className="flex items-center justify-between text-[11px]">
                        <span className={bodyColor}>
                          {wordCount} {wordCount === 1 ? "word" : "words"} · Aim for 80–160 words (~60–90 sec spoken)
                        </span>
                        {answer.trim().length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setAnswersMap((prev) => ({ ...prev, [q.id]: "" }))
                            }
                            className="font-bold text-[#1a91f0] hover:underline cursor-pointer"
                          >
                            Clear draft
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      {/* Shared Dark 5-Column Footer */}
      <DarkSiteFooter />
    </div>
  );
}
