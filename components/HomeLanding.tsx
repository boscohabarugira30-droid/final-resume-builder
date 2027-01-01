"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  ExternalLink,
  FileCheck2,
  FileDown,
  FileText,
  Globe,
  Kanban,
  Layers,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import WalkthroughModal from "@/components/WalkthroughModal";
import DarkSiteFooter from "@/components/DarkSiteFooter";

export type HomeTemplateCategory =
  | "modern"
  | "minimalist"
  | "executive"
  | "creative"
  | "technical";

export interface HomeTemplatePreset {
  id: string;
  name: string;
  category: HomeTemplateCategory;
  accent: string;
  atsFriendly: boolean;
  desc: string;
  isFree: boolean;
}

export interface HomeRoleOption {
  key: string;
  label: string;
  personName: string;
  roleTitle: string;
  location: string;
}

interface LiveJobPreview {
  id: string;
  title: string;
  company: string;
  location: string;
  region: "rwanda" | "remote";
  jobType: string;
  category: string;
  url: string;
  snippet: string;
}

export interface HomeLandingProps {
  brandPrefix: string;
  brandHighlight: string;
  brandName: string;
  contactEmail: string;
  linkedinUrl: string;
  dark: boolean;
  onToggleDark: () => void;
  sessionSignedIn: boolean;
  isAdmin: boolean;
  displayName: string;
  planName: string;
  cloudResumesCount: number;
  maxCloudResumes: number;
  aiRemaining: number;
  dailyAiCredits: number;
  onSignOut: () => void;
  restorePrompt: boolean;
  onRestoreAutosave: () => void;
  onDismissRestore: () => void;
  templates: HomeTemplatePreset[];
  roleOptions: HomeRoleOption[];
  renderTemplatePreview: (
    presetId: string,
    roleKey: string,
    accentColor: string,
    idSuffix: string
  ) => React.ReactNode;
  onOpenEditor: (opts?: {
    templateId?: string;
    accentColor?: string;
    roleKey?: string;
  }) => void;
  onOpenCoverLetter: () => void;
  onNotify: (msg: string) => void;
}

const SWATCH_COLORS: readonly string[] = [
  "#1a91f0",
  "#0f172a",
  "#0f766e",
  "#282b8f",
  "#7c2d12",
  "#065f46",
];

const FALLBACK_JOBS: LiveJobPreview[] = [
  {
    id: "fallback-1",
    title: "Data & M&E Analyst",
    company: "Regional Development Partners",
    location: "Kigali, Rwanda",
    region: "rwanda",
    jobType: "Full-time",
    category: "Data & Analytics",
    url: "/jobs",
    snippet:
      "Maintain KPI dashboards, clean multi-departmental datasets, and deliver clear quarterly impact reports.",
  },
  {
    id: "fallback-2",
    title: "Operations & Programs Coordinator",
    company: "East Africa Clean Energy Hub",
    location: "Kigali, Rwanda (Hybrid)",
    region: "rwanda",
    jobType: "Full-time",
    category: "Operations",
    url: "/jobs",
    snippet:
      "Coordinate stakeholder workflows, partner directories, and regional event logistics across project teams.",
  },
  {
    id: "fallback-3",
    title: "Frontend / Full-Stack Developer",
    company: "Global Remote Tech Team",
    location: "Worldwide Remote",
    region: "remote",
    jobType: "Remote · Full-time",
    category: "Software Engineering",
    url: "/jobs",
    snippet:
      "Build responsive TypeScript and React interfaces, integrate REST APIs, and collaborate across time zones.",
  },
];

const HOME_FAQS: { q: string; a: string }[] = [
  {
    q: "Is Bosco Resume free to use?",
    a: "Yes. You can build and edit your resume across all 10 templates, run the 16-point AI ATS Resume Checker, tailor skills to a job description, and export the Pure Minimal ATS layout in PDF, DOCX, or TXT for free. Upgrade to Bosco Plus with MTN MoMo or Card anytime to unlock all 10 layouts and higher daily AI credits.",
  },
  {
    q: "How does the free 16-point ATS Resume Checker work?",
    a: "Upload your existing PDF, DOCX, or TXT resume (up to 5 MB) on /resume-checker. We parse it safely without altering your layout, run 16 essential ATS checks across structure, clarity, and positioning, calculate your 0–100% score, and let you import everything into the editor in one click.",
  },
  {
    q: "Will the AI job tailoring invent fake experience or skills?",
    a: "Never. Bosco Resume extracts real keywords and multi-word tools (like Power BI, Google Sheets, Project Management, or Next.js) from your pasted job description and highlights missing terms with one-click + Add buttons — always reminding you to add only skills you genuinely have.",
  },
  {
    q: "Can I customize section titles, order, and colors?",
    a: "Yes. Switch accent colors live right in the template gallery or inside the editor, reorder sections (such as placing Skills above Experience), rename any section heading, and add custom sections across all 10 layouts.",
  },
  {
    q: "What payment methods are supported for Bosco Plus?",
    a: "You can upgrade with MTN Mobile Money (MoMo) in Rwanda (5,000 RWF) or with an international debit/credit card ($4 USD), while keeping free access to the core builder and checker.",
  },
  {
    q: "Can I browse Rwanda and global remote jobs directly here?",
    a: "Yes. Our Live Jobs board pulls real openings in Rwanda (including Kigali & NGO/tech postings) alongside vetted global remote roles so you can tailor your resume and apply from one workspace.",
  },
];

const ROLE_SHOWCASE_TEMPLATES = ["minimal-ats", "left-sidebar", "split-banner"] as const;

export default function HomeLanding({
  brandPrefix,
  brandHighlight,
  brandName,
  contactEmail,
  linkedinUrl,
  dark,
  onToggleDark,
  sessionSignedIn,
  isAdmin,
  displayName,
  planName,
  cloudResumesCount,
  maxCloudResumes,
  aiRemaining,
  dailyAiCredits,
  onSignOut,
  restorePrompt,
  onRestoreAutosave,
  onDismissRestore,
  templates,
  roleOptions,
  renderTemplatePreview,
  onOpenEditor,
  onOpenCoverLetter,
  onNotify,
}: HomeLandingProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<"all" | HomeTemplateCategory>("all");
  const [activeCardIdx, setActiveCardIdx] = useState(1);
  const [cardColors, setCardColors] = useState<Record<string, string>>({});
  const [activeRoleKey, setActiveRoleKey] = useState<string>(roleOptions[0]?.key || "analyst");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [liveJobs, setLiveJobs] = useState<LiveJobPreview[]>(FALLBACK_JOBS);
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactEmailInput, setContactEmailInput] = useState("");
  const [contactMsg, setContactMsg] = useState("");

  const carouselRef = useRef<HTMLDivElement>(null);

  // Fetch real live openings from /api/jobs without blocking initial render
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    fetch("/api/jobs", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json || !Array.isArray(json.jobs) || json.jobs.length === 0) return;
        const normalized: LiveJobPreview[] = json.jobs.slice(0, 6).map((j: Record<string, unknown>, idx: number) => ({
          id: typeof j.id === "string" ? j.id : `live-${idx}`,
          title: typeof j.title === "string" ? j.title : "Open Role",
          company: typeof j.company === "string" ? j.company : "Hiring Organization",
          location: typeof j.location === "string" ? j.location : "Rwanda / Remote",
          region: j.region === "rwanda" ? "rwanda" : "remote",
          jobType: typeof j.jobType === "string" ? j.jobType : "Full-time",
          category: typeof j.category === "string" ? j.category : "Opening",
          url: typeof j.url === "string" && j.url.startsWith("http") ? j.url : "/jobs",
          snippet:
            typeof j.snippet === "string" && j.snippet.trim()
              ? j.snippet
              : "View full details and tailor your resume before applying.",
        }));
        if (normalized.length > 0) setLiveJobs(normalized);
      })
      .catch(() => {});
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<"all" | HomeTemplateCategory, number> = {
      all: templates.length,
      modern: 0,
      minimalist: 0,
      executive: 0,
      creative: 0,
      technical: 0,
    };
    for (const t of templates) {
      counts[t.category] = (counts[t.category] || 0) + 1;
    }
    return counts;
  }, [templates]);

  const categoryTabs: { id: "all" | HomeTemplateCategory; label: string }[] = [
    { id: "all", label: `All (${categoryCounts.all})` },
    { id: "modern", label: `Modern (${categoryCounts.modern})` },
    { id: "minimalist", label: `Minimalist (${categoryCounts.minimalist})` },
    { id: "executive", label: `Executive (${categoryCounts.executive})` },
    { id: "creative", label: `Creative (${categoryCounts.creative})` },
    { id: "technical", label: `Technical (${categoryCounts.technical})` },
  ];

  const visibleTemplates = useMemo(
    () =>
      selectedCategory === "all"
        ? templates
        : templates.filter((t) => t.category === selectedCategory),
    [templates, selectedCategory]
  );

  const safeActiveIdx = Math.min(activeCardIdx, Math.max(0, visibleTemplates.length - 1));

  const scrollCarousel = (dir: "left" | "right") => {
    if (visibleTemplates.length === 0) return;
    const nextIdx =
      dir === "left"
        ? Math.max(0, safeActiveIdx - 1)
        : Math.min(visibleTemplates.length - 1, safeActiveIdx + 1);
    setActiveCardIdx(nextIdx);

    if (carouselRef.current) {
      const cardWidth = 316;
      carouselRef.current.scrollBy({
        left: dir === "left" ? -cardWidth : cardWidth,
        behavior: "smooth",
      });
    }
  };

  const handleSwitchCategory = (cat: "all" | HomeTemplateCategory) => {
    setSelectedCategory(cat);
    const nextCount = cat === "all" ? templates.length : categoryCounts[cat];
    setActiveCardIdx(nextCount >= 3 ? 1 : 0);
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  };

  const handleSwatchClick = (e: React.MouseEvent, templateId: string, color: string) => {
    e.stopPropagation();
    setCardColors((prev) => ({ ...prev, [templateId]: color }));
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactMsg.trim()) return;
    const subject = encodeURIComponent(`[${brandName}] Inquiry — ${contactName}`);
    const body = encodeURIComponent(
      `Name: ${contactName}\nEmail: ${contactEmailInput || "Not provided"}\n\nMessage:\n${contactMsg}`
    );
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
    setContactName("");
    setContactEmailInput("");
    setContactMsg("");
    setContactOpen(false);
    onNotify("Opened your email client to send message");
  };

  const activeRole = roleOptions.find((r) => r.key === activeRoleKey) || roleOptions[0];
  const showcaseTemplates = useMemo(() => {
    const found = ROLE_SHOWCASE_TEMPLATES.map((id) => templates.find((t) => t.id === id)).filter(
      (t): t is HomeTemplatePreset => Boolean(t)
    );
    return found.length > 0 ? found : templates.slice(0, 3);
  }, [templates]);

  // Surface tokens (explicitly tied to dark prop + Tailwind dark: for rock-solid contrast)
  const pageBg = dark ? "bg-slate-950 text-slate-100" : "bg-white text-[#1e2532]";
  const headingColor = dark ? "text-white" : "text-[#1e2532]";
  const bodyColor = dark ? "text-slate-300" : "text-[#515c70]";
  const bandAltBg = dark ? "bg-slate-900/80 border-slate-800" : "bg-[#eff2f9] border-[#e2e8f4]";
  const cardSurface = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/90";

  return (
    <div className={`min-h-screen transition-colors ${pageBg}`}>
      {/* Restore Draft Notification */}
      {restorePrompt && (
        <div className="bg-[#1a91f0] text-white px-4 py-2.5 text-xs font-semibold flex flex-wrap items-center justify-center gap-3">
          <Clock size={14} />
          <span>Saved resume draft found in this browser.</span>
          <button
            type="button"
            onClick={onRestoreAutosave}
            className="underline font-bold hover:text-blue-100"
          >
            Resume Editing
          </button>
          <button
            type="button"
            onClick={onDismissRestore}
            aria-label="Dismiss saved draft banner"
            className="opacity-80 hover:opacity-100"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* 1. STICKY WHITE TOP NAVBAR */}
      <nav
        className={`sticky top-0 z-50 border-b backdrop-blur-md transition-colors ${
          dark
            ? "bg-slate-950/95 border-slate-800"
            : "bg-white/95 border-slate-200/80"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: BoscoResume Logo */}
          <Link
            href="/"
            className={`flex items-center gap-2 font-extrabold text-base sm:text-lg tracking-tight shrink-0 ${headingColor}`}
          >
            <span className="w-8 h-8 rounded-[6px] bg-[#1a91f0] text-white flex items-center justify-center shadow-xs">
              <FileText size={16} />
            </span>
            <span>
              {brandPrefix}
              <span className="text-[#1a91f0]">{brandHighlight}</span>
            </span>
          </Link>

          {/* Center: Clean Single-Row Links */}
          <div
            className={`hidden lg:flex items-center gap-3 xl:gap-4 text-[12.5px] xl:text-[13px] font-semibold whitespace-nowrap ${
              dark ? "text-slate-200" : "text-[#1e2532]"
            }`}
          >
            <a href="#templates" className="hover:text-[#1a91f0] transition-colors">
              Templates
            </a>
            <Link href="/resume-examples" className="hover:text-[#1a91f0] transition-colors">
              Examples
            </Link>
            <Link href="/resume-checker" className="hover:text-[#1a91f0] transition-colors">
              Resume Checker
            </Link>
            <Link href="/interview-prep" className="hover:text-[#1a91f0] transition-colors">
              Interview Prep
            </Link>
            <Link href="/resume-help" className="hover:text-[#1a91f0] transition-colors">
              Resume Help
            </Link>
            <Link href="/jobs" className="hover:text-[#1a91f0] transition-colors">
              Jobs
            </Link>
            <Link href="/pricing" className="hover:text-[#1a91f0] transition-colors">
              Pricing
            </Link>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                setContactOpen(true);
              }}
              className="hover:text-[#1a91f0] transition-colors"
            >
              Contact
            </a>
          </div>

          {/* Right: Vertical Divider, Theme Toggle, Blue Sign In, Solid #1a91f0 CTA */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <span
              aria-hidden="true"
              className={`hidden lg:block h-5 w-px ${dark ? "bg-slate-700" : "bg-slate-200"}`}
            />
            <button
              type="button"
              onClick={onToggleDark}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
              className={`p-2 rounded-[6px] border transition-colors ${
                dark
                  ? "border-slate-700 text-amber-400 hover:border-[#1a91f0]"
                  : "border-slate-200 text-slate-600 hover:border-[#1a91f0]"
              }`}
            >
              {dark ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <Link
              href="/login"
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-[5px] text-[13px] font-bold transition-colors whitespace-nowrap ${
                sessionSignedIn
                  ? dark
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "text-[#1a91f0] hover:text-[#117dd3]"
              }`}
            >
              {sessionSignedIn ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="max-w-[95px] truncate">{displayName}</span>
                </>
              ) : (
                "Sign In"
              )}
            </Link>

            <button
              type="button"
              onClick={() => onOpenEditor()}
              className="px-4 py-2 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-[13px] font-bold shadow-xs transition-colors whitespace-nowrap"
            >
              Create my resume
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className={`lg:hidden p-2 rounded-[6px] border ${
                dark
                  ? "border-slate-700 text-slate-200"
                  : "border-slate-200 text-[#1e2532]"
              }`}
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div
            className={`lg:hidden border-t px-4 py-3 space-y-1 text-sm font-semibold ${
              dark ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-[#1e2532]"
            }`}
          >
            <a
              href="#templates"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Templates
            </a>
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
              href="/interview-prep"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <Sparkles size={15} className="text-[#1a91f0]" /> AI Interview Prep
            </Link>
            <Link
              href="/resume-help"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Resume Help
            </Link>
            <Link
              href="/jobs"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <Briefcase size={15} className="text-[#1a91f0]" /> Rwanda &amp; Global Jobs
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <Crown size={15} className="text-amber-500" /> Pricing
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCoverLetter();
              }}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Cover Letter Studio
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setContactOpen(true);
              }}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Contact
            </button>
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-[#1a91f0] hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <LogIn size={15} /> {sessionSignedIn ? `${displayName} (${planName})` : "Sign In"}
            </Link>
            {sessionSignedIn && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignOut();
                }}
                className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                <LogOut size={15} /> Sign Out
              </button>
            )}
          </div>
        )}
      </nav>

      {/* Signed-In Workspace Bar (only visible when authenticated) */}
      {sessionSignedIn && (
        <div
          className={`border-b ${
            dark ? "bg-slate-900 border-slate-800" : "bg-[#eff2f9]/80 border-slate-200"
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`inline-flex items-center gap-1.5 font-bold ${headingColor}`}>
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Welcome back, {displayName}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1a91f0] text-white text-[10px] font-bold uppercase">
                <Crown size={10} /> {planName}
              </span>
              <span className={`font-medium ${bodyColor}`}>
                · {cloudResumesCount}/{maxCloudResumes} Cloud Resumes · {aiRemaining}/{dailyAiCredits} AI Credits Today
              </span>
            </div>
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Link
                  href="/admin"
                  className="px-2.5 py-1 rounded-[5px] bg-slate-900 text-white font-bold"
                >
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={() => onOpenEditor()}
                className="px-3 py-1 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white font-bold"
              >
                Open Editor
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className={`px-2 py-1 rounded font-semibold ${bodyColor} hover:text-rose-500`}
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. HERO CARD (2-Column Split inside Rounded #eff2f9 Container) */}
      <section className="px-4 sm:px-8 pt-6 sm:pt-8 pb-5">
        <div
          className={`max-w-7xl mx-auto rounded-3xl border overflow-hidden ${bandAltBg}`}
        >
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center p-6 sm:p-10 lg:p-14">
            {/* Left Column */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <h1
                className={`text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-[-0.025em] leading-[1.09] ${headingColor}`}
              >
                This AI resume builder gets you{" "}
                <span className="text-[#1a91f0]">noticed faster</span>
              </h1>

              <p className={`text-base sm:text-lg leading-relaxed max-w-xl ${bodyColor}`}>
                Build a clean, recruiter-ready resume in minutes, check it against 16 ATS rules for free, and tailor your skills to every job description without inventing experience.
              </p>

              {/* Side-by-side CTAs on ONE row */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenEditor()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-sm sm:text-[15px] font-bold shadow-sm transition-colors whitespace-nowrap"
                >
                  Create my resume <ArrowRight size={16} />
                </button>
                <Link
                  href="/resume-checker"
                  className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[5px] text-sm sm:text-[15px] font-bold transition-colors whitespace-nowrap ${
                    dark
                      ? "bg-[#1a91f0]/20 hover:bg-[#1a91f0]/30 text-[#7ac5ff] border border-[#1a91f0]/35"
                      : "bg-[#1a91f0]/12 hover:bg-[#1a91f0]/20 text-[#117dd3]"
                  }`}
                >
                  <Upload size={15} /> Upload my resume
                </Link>
              </div>

              {/* Compact green-checkmark fact line + 30-sec walkthrough trigger */}
              <div className="space-y-3 pt-1">
                <div
                  className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-[13px] font-semibold ${bodyColor}`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                    10 ATS-friendly layouts
                  </span>
                  <span aria-hidden="true" className="opacity-40">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                    Free 16-point checker
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setWalkthroughOpen(true)}
                  aria-haspopup="dialog"
                  aria-expanded={walkthroughOpen}
                  data-testid="walkthrough-trigger"
                  className={`group inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                    dark
                      ? "bg-slate-900/90 border-slate-700 text-slate-200 hover:border-[#1a91f0] hover:text-white"
                      : "bg-white border-slate-200/90 text-[#1e2532] hover:border-[#1a91f0] hover:text-[#1a91f0] shadow-2xs"
                  }`}
                >
                  <span className="w-6 h-6 rounded-full bg-[#1a91f0] group-hover:bg-[#117dd3] text-white flex items-center justify-center transition-transform group-hover:scale-105 shrink-0">
                    <Play size={11} className="fill-white ml-0.5" />
                  </span>
                  <span>Watch 30-sec walkthrough</span>
                  <span className={`text-[10px] font-semibold ${bodyColor}`}>· 4 steps</span>
                </button>
              </div>
            </div>

            {/* Right Column: Soft Sky-Blue Panel with Animated AI Coach / Resume Preview */}
            <div className="lg:col-span-6">
              <div
                className={`relative rounded-2xl p-5 sm:p-7 border overflow-hidden ${
                  dark
                    ? "bg-slate-800/80 border-slate-700"
                    : "bg-[#dbeeff] border-[#c7e3fc]"
                }`}
              >
                <div className="grid sm:grid-cols-12 gap-4 items-center">
                  {/* Clean Resume Preview Sheet */}
                  <div className="sm:col-span-7 rounded-xl bg-white text-[#1e2532] p-4 sm:p-5 shadow-lg border border-slate-200/80 space-y-3">
                    <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <p className="text-sm font-extrabold tracking-tight text-[#1e2532]">
                          Samuel Mugisha
                        </p>
                        <p className="text-[11px] font-bold text-[#1a91f0]">
                          Data Analyst · Kigali, Rwanda
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold whitespace-nowrap shrink-0">
                        ATS Ready
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">
                        Professional Summary
                      </p>
                      <p className="text-[10.5px] leading-relaxed text-slate-600">
                        Data Analyst focused on KPI reporting, SQL validation, and automated Google Sheets &amp; Power BI workflows.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">
                        Key Skills
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {["SQL", "Excel", "Google Sheets", "Power BI", "KPI Reporting"].map(
                          (skill) => (
                            <span
                              key={skill}
                              className="px-2 py-0.5 rounded bg-[#eff2f9] text-[#1e2532] text-[9.5px] font-bold"
                            >
                              {skill}
                            </span>
                          )
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">
                        Experience Highlight
                      </p>
                      <p className="text-[10px] text-slate-600 leading-snug">
                        • Built weekly executive KPI dashboards reducing manual reconciliation time by 40%.
                      </p>
                    </div>
                  </div>

                  {/* Floating AI Coach & Live Score Card */}
                  <div className="sm:col-span-5 space-y-3 animate-hero-float">
                    <div
                      className={`rounded-xl p-4 shadow-lg border space-y-2.5 ${
                        dark
                          ? "bg-slate-900 border-slate-700 text-white"
                          : "bg-white border-slate-200 text-[#1e2532]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold">
                          <Sparkles size={13} className="text-[#1a91f0]" /> AI Coach
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black tabular-nums">
                          92%
                        </span>
                      </div>

                      <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div className="h-full w-[92%] rounded-full bg-emerald-500" />
                      </div>

                      <div className="space-y-1.5 pt-0.5">
                        <div
                          className={`flex items-center justify-between text-[10.5px] font-semibold px-2 py-1.5 rounded-lg ${
                            dark ? "bg-slate-800 text-slate-200" : "bg-[#eff2f9] text-[#1e2532]"
                          }`}
                        >
                          <span>Power BI</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-black">
                            ✓ Matched
                          </span>
                        </div>
                        <div
                          className={`flex items-center justify-between text-[10.5px] font-semibold px-2 py-1.5 rounded-lg ${
                            dark ? "bg-slate-800 text-slate-200" : "bg-[#eff2f9] text-[#1e2532]"
                          }`}
                        >
                          <span>KPI Reporting</span>
                          <span className="text-[#1a91f0] font-black">+10%</span>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`rounded-xl px-3.5 py-2.5 shadow-md border flex items-center justify-between gap-2 text-[11px] font-bold ${
                        dark
                          ? "bg-slate-900 border-slate-700 text-slate-200"
                          : "bg-white border-slate-200 text-[#1e2532]"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Target size={13} className="text-emerald-500" /> Job Match
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-black tabular-nums">
                        43% → 100%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. REAL HIGHLIGHTS STRIP */}
      <section className="px-4 sm:px-8 pb-12">
        <div
          className={`max-w-7xl mx-auto rounded-2xl border px-5 py-4 ${bandAltBg}`}
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-center">
            {[
              { icon: <Layers size={16} className="text-[#1a91f0]" />, label: "10 ATS Layouts" },
              { icon: <FileCheck2 size={16} className="text-emerald-500" />, label: "16-Point Free Checker" },
              { icon: <Globe size={16} className="text-[#1a91f0]" />, label: "Live Rwanda & Global Jobs" },
              { icon: <ShieldCheck size={16} className="text-amber-500" />, label: "MoMo & Card Payments" },
            ].map((item) => (
              <div
                key={item.label}
                className={`flex items-center justify-center sm:justify-start lg:justify-center gap-2.5 text-xs sm:text-sm font-bold ${headingColor}`}
              >
                <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    dark ? "bg-slate-800" : "bg-white shadow-2xs"
                  }`}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. "THREE STEPS TO HIRED" (3-Column Grid on White) */}
      <section className="py-14 sm:py-20 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <h2
              className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${headingColor}`}
            >
              Three steps to <span className="text-[#1a91f0]">hired</span>
            </h2>
            <p className={`text-sm sm:text-base ${bodyColor}`}>
              Go from blank page or rough draft to an ATS-tested, role-tailored resume in minutes.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: "1",
                icon: <Layers size={20} className="text-[#1a91f0]" />,
                title: "1. Pick a layout or upload your CV",
                desc: "Start with any of our 10 clean layouts or upload your existing PDF, DOCX, or TXT file to import your details automatically.",
              },
              {
                step: "2",
                icon: <Wand2 size={20} className="text-[#1a91f0]" />,
                title: "2. Tailor to the job description",
                desc: "Paste any target job posting to see your before → after match score, add verified missing skills in one click, and track your Live Resume Score.",
              },
              {
                step: "3",
                icon: <FileDown size={20} className="text-[#1a91f0]" />,
                title: "3. Download & apply globally",
                desc: "Export crisp A4 or US Letter PDFs, Word-compatible DOCX, or plain-text TXT and apply directly to Rwanda and international remote openings.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className={`rounded-2xl border p-6 sm:p-7 space-y-4 transition-shadow hover:shadow-md ${
                  dark
                    ? "bg-slate-900 border-slate-800"
                    : "bg-[#eff2f9]/70 border-[#e2e8f4]"
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                    dark ? "bg-[#1a91f0]/15" : "bg-white shadow-xs"
                  }`}
                >
                  {item.icon}
                </div>
                <h3 className={`text-lg font-extrabold tracking-tight ${headingColor}`}>
                  {item.title}
                </h3>
                <p className={`text-sm leading-relaxed ${bodyColor}`}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE TEMPLATE CAROUSEL ("Pick a resume template recruiters trust") */}
      <section
        id="templates"
        className={`py-16 sm:py-22 px-4 sm:px-8 border-y ${bandAltBg}`}
      >
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <h2
                className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${headingColor}`}
              >
                Pick a resume template{" "}
                <span className="text-[#1a91f0]">recruiters trust</span>
              </h2>
              <p className={`text-sm sm:text-base ${bodyColor}`}>
                Preview every layout in real time, test color themes right here, and start editing freely. Pure Minimal ATS is 100% free; 9 additional templates unlock with Bosco Plus.
              </p>
            </div>

            {/* Circular #1a91f0 < > Carousel Arrows */}
            <div className="flex items-center gap-2.5 self-start lg:self-end">
              <button
                type="button"
                onClick={() => scrollCarousel("left")}
                disabled={safeActiveIdx === 0}
                aria-label="Previous template"
                className="w-10 h-10 rounded-full bg-[#1a91f0] hover:bg-[#117dd3] disabled:opacity-40 text-white flex items-center justify-center shadow-sm transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel("right")}
                disabled={safeActiveIdx >= visibleTemplates.length - 1}
                aria-label="Next template"
                className="w-10 h-10 rounded-full bg-[#1a91f0] hover:bg-[#117dd3] disabled:opacity-40 text-white flex items-center justify-center shadow-sm transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          {/* Category Filter Pills with Counts */}
          <div className="flex flex-wrap gap-2">
            {categoryTabs.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSwitchCategory(cat.id)}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-bold transition-colors border ${
                    isSelected
                      ? "bg-[#1a91f0] text-white border-[#1a91f0] shadow-xs"
                      : dark
                      ? "bg-slate-900 border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                      : "bg-white border-slate-200 text-[#1e2532] hover:border-[#1a91f0]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Horizontal Carousel: 3 Full Cards + Peeking Side Cards */}
          <div
            ref={carouselRef}
            className="flex gap-6 overflow-x-auto pt-3 pb-6 px-1 snap-x snap-mandatory scroll-smooth"
            style={{ scrollbarWidth: "none" }}
          >
            {visibleTemplates.map((preset, idx) => {
              const isActive = idx === safeActiveIdx;
              const currentColor = cardColors[preset.id] || preset.accent;

              return (
                <div
                  key={preset.id}
                  onClick={() => setActiveCardIdx(idx)}
                  className={`group flex-none w-[280px] sm:w-[310px] lg:w-[330px] snap-center rounded-2xl border p-3.5 transition-all cursor-pointer flex flex-col justify-between ${cardSurface} ${
                    isActive
                      ? "lg:-translate-y-1.5 shadow-xl ring-2 ring-[#1a91f0]/35 border-[#1a91f0]"
                      : "shadow-xs hover:shadow-md hover:border-[#1a91f0]/60"
                  }`}
                >
                  {/* Thumbnail Preview (unobstructed — no permanent center button!) */}
                  <div
                    className={`aspect-[210/297] rounded-xl overflow-hidden relative flex items-start justify-center border ${
                      dark ? "bg-slate-800 border-slate-700" : "bg-[#f6f8fc] border-slate-200/80"
                    }`}
                  >
                    <div className="origin-top scale-[0.33] sm:scale-[0.36] lg:scale-[0.39] pointer-events-none shadow-sm">
                      {renderTemplatePreview(preset.id, activeRoleKey, currentColor, `car-${idx}`)}
                    </div>

                    {/* Top-right subtle Free / Plus pill */}
                    <span
                      className={`absolute top-2.5 right-2.5 text-[10px] font-black px-2 py-0.5 rounded-full border shadow-2xs ${
                        preset.isFree
                          ? "bg-emerald-500 text-white border-emerald-600"
                          : "bg-slate-900/85 text-amber-300 border-amber-400/50 inline-flex items-center gap-0.5"
                      }`}
                    >
                      {preset.isFree ? (
                        "Free"
                      ) : (
                        <>
                          <Crown size={9} /> Plus
                        </>
                      )}
                    </span>
                  </div>

                  {/* Card Footer: Title, Swatches, Badges & Clean CTA */}
                  <div className="pt-3.5 px-1 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className={`text-sm font-extrabold truncate ${headingColor}`}>
                          {preset.name}
                        </p>
                        <p className={`text-[11px] capitalize font-medium ${bodyColor}`}>
                          {preset.category} · {preset.atsFriendly ? "ATS-friendly" : "Visual"}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                            dark
                              ? "bg-slate-800 border-slate-700 text-slate-300"
                              : "bg-[#eff2f9] border-slate-200 text-[#515c70]"
                          }`}
                        >
                          PDF
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                            dark
                              ? "bg-slate-800 border-slate-700 text-slate-300"
                              : "bg-[#eff2f9] border-slate-200 text-[#515c70]"
                          }`}
                        >
                          DOCX
                        </span>
                      </div>
                    </div>

                    {/* Row of 6 clickable circular color swatch dots */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5" role="group" aria-label={`Choose accent color for ${preset.name}`}>
                        {SWATCH_COLORS.map((swatch) => {
                          const selected = currentColor.toLowerCase() === swatch.toLowerCase();
                          return (
                            <button
                              key={swatch}
                              type="button"
                              onClick={(e) => handleSwatchClick(e, preset.id, swatch)}
                              aria-label={`Set ${preset.name} accent color to ${swatch}`}
                              className={`w-5 h-5 rounded-full shrink-0 transition-transform ${
                                selected
                                  ? "ring-2 ring-offset-2 ring-[#1a91f0] dark:ring-offset-slate-900 scale-110"
                                  : "ring-1 ring-slate-300 dark:ring-white/30 hover:scale-110 opacity-90 hover:opacity-100"
                              }`}
                              style={{ backgroundColor: swatch }}
                            />
                          );
                        })}
                      </div>
                    </div>

                    {/* Clean Action Button in Footer (prominent solid #1a91f0 on active card, subtle outline/hover on inactive) */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenEditor({
                          templateId: preset.id,
                          accentColor: currentColor,
                          roleKey: activeRoleKey,
                        });
                      }}
                      className={`w-full py-2.5 rounded-[5px] text-xs font-bold transition-colors ${
                        isActive
                          ? "bg-[#1a91f0] hover:bg-[#117dd3] text-white shadow-xs"
                          : dark
                          ? "bg-slate-800 hover:bg-[#1a91f0] text-slate-200 hover:text-white border border-slate-700 hover:border-[#1a91f0]"
                          : "bg-[#eff2f9] hover:bg-[#1a91f0] text-[#1e2532] hover:text-white"
                      }`}
                    >
                      Use this template
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. AI RESUME REVIEW SPLIT SECTION */}
      <section className="py-16 sm:py-22 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left White Elevated Card */}
          <div className="lg:col-span-6 space-y-5">
            <h2
              className={`text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight ${headingColor}`}
            >
              Get an AI resume review with{" "}
              <span className="text-[#1a91f0]">practical suggestions</span>
            </h2>
            <p className={`text-sm sm:text-base leading-relaxed ${bodyColor}`}>
              Already have a CV? Upload it in seconds to run 16 recruiter-focused checks and discover exact point boosts before you apply.
            </p>

            <div
              className={`rounded-2xl border p-6 sm:p-7 shadow-lg space-y-5 ${cardSurface}`}
            >
              <Link
                href="/resume-checker"
                className={`block rounded-xl border-2 border-dashed border-[#1a91f0]/70 p-6 text-center transition-colors ${
                  dark
                    ? "bg-slate-950/60 hover:bg-[#1a91f0]/10"
                    : "bg-[#eff2f9]/60 hover:bg-[#dbeeff]/50"
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-[#1a91f0]/15 text-[#1a91f0] flex items-center justify-center mx-auto mb-3">
                  <Upload size={20} />
                </div>
                <p className={`text-sm font-extrabold ${headingColor}`}>
                  Drop your resume here or choose a file
                </p>
                <p className={`text-xs mt-1 ${bodyColor}`}>
                  PDF, DOCX, or TXT up to 5MB
                </p>
              </Link>

              <div className="space-y-2.5">
                <div className={`flex items-start gap-2.5 text-xs sm:text-sm font-semibold ${headingColor}`}>
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                  <span>16 essential checks covering ATS structure, clarity, and impact</span>
                </div>
                <div className={`flex items-start gap-2.5 text-xs sm:text-sm font-semibold ${headingColor}`}>
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                  <span>One-click import straight into the editor with zero invented metrics</span>
                </div>
              </div>

              <Link
                href="/resume-checker"
                className="w-full py-3.5 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                Score my resume <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* Right Pale Sky-Blue Panel: Animated Scanning / Score Preview Card */}
          <div className="lg:col-span-6">
            <div
              className={`rounded-3xl border p-6 sm:p-8 space-y-5 ${
                dark
                  ? "bg-slate-900 border-slate-800"
                  : "bg-[#dbeeff] border-[#c7e3fc]"
              }`}
            >
              <div
                className={`rounded-2xl border p-5 sm:p-6 shadow-xl space-y-5 ${cardSurface}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className={`text-[11px] font-bold uppercase tracking-wider ${bodyColor}`}>
                      ATS Resume Score Lift
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xl font-extrabold text-amber-500 line-through tabular-nums">
                        67%
                      </span>
                      <ArrowRight size={16} className="text-emerald-500" />
                      <span className="text-3xl font-black text-emerald-500 tabular-nums">
                        92%
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30 text-xs font-black">
                    Interview-ready
                  </span>
                </div>

                {/* Animated Progress Bar */}
                <div className="relative h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full w-[92%] rounded-full bg-emerald-500" />
                  <div className="absolute inset-y-0 left-0 w-[67%] rounded-l-full bg-[#1a91f0]" />
                </div>

                {/* Practical Actionable Boost Rows */}
                <div className="space-y-2.5">
                  {[
                    { boost: "+10%", text: "Expand summary to 25+ focused words", done: true },
                    { boost: "+10%", text: "Add real metrics to work experience bullets", done: true },
                    { boost: "+5%", text: "Cover missing JD tools (Power BI, Tableau)", done: true },
                  ].map((row) => (
                    <div
                      key={row.text}
                      className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-xs font-semibold ${
                        dark
                          ? "bg-slate-800/80 border-slate-700 text-slate-200"
                          : "bg-[#eff2f9]/70 border-slate-200/80 text-[#1e2532]"
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Check size={14} className="text-emerald-500 shrink-0" strokeWidth={3} />
                        <span className="truncate">{row.text}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-black shrink-0">
                        {row.boost}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. DARK INDIGO SHOWCASE BAND (#282b8f) */}
      <section className="px-4 sm:px-8 py-6">
        <div className="max-w-7xl mx-auto rounded-3xl bg-[#282b8f] text-white p-6 sm:p-10 lg:p-14 space-y-8 shadow-xl overflow-hidden">
          {/* Top Horizontal Role Filter Pills */}
          <div className="flex flex-wrap items-center gap-2.5">
            {roleOptions.map((role) => {
              const active = role.key === activeRoleKey;
              return (
                <button
                  key={role.key}
                  type="button"
                  onClick={() => setActiveRoleKey(role.key)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-[13px] font-bold transition-colors ${
                    active
                      ? "bg-white text-[#282b8f] shadow-sm"
                      : "bg-white/15 text-white hover:bg-white/25"
                  }`}
                >
                  {role.label}
                </button>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* Left Column */}
            <div className="lg:col-span-4 space-y-5">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
                Explore real role-ready layouts
              </h2>
              <p className="text-sm sm:text-base text-indigo-100/90 leading-relaxed">
                Preview how <strong className="text-white">{activeRole?.label}</strong> content flows across clean ATS-friendly templates — then open any layout directly in the full builder.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenEditor({ roleKey: activeRoleKey })}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-sm font-bold shadow-md transition-colors"
                >
                  Open full builder <ArrowRight size={15} />
                </button>
                <Link
                  href="/resume-examples"
                  className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-[5px] bg-white/12 hover:bg-white/20 text-white text-sm font-bold transition-colors"
                >
                  Browse all examples <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            {/* Right Column: Horizontally Scrollable White Resume Preview Cards */}
            <div className="lg:col-span-8">
              <div
                className="flex gap-5 overflow-x-auto pb-3 snap-x snap-mandatory"
                style={{ scrollbarWidth: "none" }}
              >
                {showcaseTemplates.map((preset) => (
                  <div
                    key={`${activeRoleKey}-${preset.id}`}
                    onClick={() =>
                      onOpenEditor({
                        templateId: preset.id,
                        accentColor: preset.accent,
                        roleKey: activeRoleKey,
                      })
                    }
                    className="group cursor-pointer flex-none w-[235px] sm:w-[255px] snap-start rounded-2xl bg-white text-[#1e2532] p-3 shadow-lg hover:shadow-2xl transition-all"
                  >
                    <div className="aspect-[210/297] rounded-xl overflow-hidden bg-[#f6f8fc] border border-slate-200 flex items-start justify-center">
                      <div className="origin-top scale-[0.27] sm:scale-[0.295] pointer-events-none">
                        {renderTemplatePreview(
                          preset.id,
                          activeRoleKey,
                          preset.accent,
                          `showcase-${activeRoleKey}`
                        )}
                      </div>
                    </div>
                    <div className="pt-2.5 px-1 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#1e2532] truncate group-hover:text-[#1a91f0] transition-colors">
                          {preset.name}
                        </p>
                        <p className="text-[10.5px] text-slate-500 truncate">
                          {activeRole?.personName}
                        </p>
                      </div>
                      <ArrowRight
                        size={14}
                        className="text-[#1a91f0] shrink-0 transition-transform group-hover:translate-x-0.5"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. BEFORE / AFTER JOB TAILORING COMPARISON */}
      <section className="py-16 sm:py-22 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <h2
              className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${headingColor}`}
            >
              Tailor your resume to{" "}
              <span className="text-[#1a91f0]">each job with AI</span>
            </h2>
            <p className={`text-sm sm:text-base ${bodyColor}`}>
              Paste any job description inside the editor to uncover missing skills, track your live before → after match score, and add verified skills in one click.
            </p>
          </div>

          <div className="grid md:grid-cols-[1fr_auto_1fr] gap-5 items-center">
            {/* BEFORE Card */}
            <div className={`rounded-2xl border p-6 sm:p-7 shadow-sm space-y-5 ${cardSurface}`}>
              <div className="flex items-center justify-between gap-3">
                <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-black uppercase tracking-wider">
                  Before
                </span>
                <div className="text-right">
                  <p className={`text-[10px] font-bold uppercase ${bodyColor}`}>Job Match</p>
                  <p className="text-2xl font-black text-rose-500 tabular-nums">43%</p>
                </div>
              </div>

              <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div className="h-full w-[43%] rounded-full bg-rose-500" />
              </div>

              <ul className={`space-y-2.5 text-xs sm:text-sm ${bodyColor}`}>
                <li className="flex items-start gap-2">
                  <X size={15} className="text-rose-500 shrink-0 mt-0.5" />
                  <span>Missing key JD tools: Power BI, Tableau, Python, ETL</span>
                </li>
                <li className="flex items-start gap-2">
                  <X size={15} className="text-rose-500 shrink-0 mt-0.5" />
                  <span>Only 6 of 14 extracted job-posting keywords covered</span>
                </li>
                <li className="flex items-start gap-2">
                  <X size={15} className="text-rose-500 shrink-0 mt-0.5" />
                  <span>Generic summary not aligned to target KPI reporting role</span>
                </li>
              </ul>
            </div>

            {/* Center Arrow */}
            <div className="flex justify-center">
              <div className="w-11 h-11 rounded-full bg-[#1a91f0] text-white flex items-center justify-center shadow-md rotate-90 md:rotate-0">
                <ChevronRight size={22} />
              </div>
            </div>

            {/* AFTER Card */}
            <div
              className={`rounded-2xl border p-6 sm:p-7 shadow-md space-y-5 ${
                dark
                  ? "bg-slate-900 border-emerald-500/40"
                  : "bg-white border-emerald-300"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs font-black uppercase tracking-wider">
                  After
                </span>
                <div className="text-right">
                  <p className={`text-[10px] font-bold uppercase ${bodyColor}`}>Job Match</p>
                  <p className="text-2xl font-black text-emerald-500 tabular-nums">100%</p>
                </div>
              </div>

              <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div className="h-full w-full rounded-full bg-emerald-500" />
              </div>

              <ul className={`space-y-2.5 text-xs sm:text-sm font-medium ${headingColor}`}>
                <li className="flex items-start gap-2">
                  <CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />
                  <span>Verified skills added cleanly: Power BI, Tableau, Python, ETL</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />
                  <span>14/14 target requirements aligned with zero invented experience</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />
                  <span>Live Resume Score and Job Match % updated automatically</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => onOpenEditor()}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-sm sm:text-[15px] font-bold shadow-sm transition-colors"
            >
              Tailor my resume <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* 9. LIVE JOBS CAROUSEL ("Rwanda & Global Jobs — live openings") */}
      <section className="px-4 sm:px-8 py-6">
        <div
          className={`max-w-7xl mx-auto rounded-3xl border p-6 sm:p-10 space-y-7 ${bandAltBg}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2
                className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${headingColor}`}
              >
                Rwanda &amp; Global Jobs —{" "}
                <span className="text-[#1a91f0]">live openings</span>
              </h2>
              <p className={`text-sm ${bodyColor}`}>
                Fresh local Kigali postings and global remote roles ready for your tailored resume.
              </p>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1a91f0] hover:text-[#117dd3] shrink-0"
            >
              Browse all live jobs <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {liveJobs.slice(0, 3).map((job) => {
              const isExternal = job.url.startsWith("http");
              return (
                <div
                  key={job.id}
                  className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md transition-shadow ${cardSurface}`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                          job.region === "rwanda"
                            ? dark
                              ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                              : "bg-emerald-50 border-emerald-200 text-emerald-700"
                            : dark
                            ? "bg-[#1a91f0]/15 border-[#1a91f0]/35 text-[#7ac5ff]"
                            : "bg-[#1a91f0]/10 border-[#1a91f0]/25 text-[#117dd3]"
                        }`}
                      >
                        {job.region === "rwanda" ? "Rwanda" : "Global Remote"}
                      </span>
                      <span className={`text-[11px] font-semibold ${bodyColor}`}>
                        {job.jobType}
                      </span>
                    </div>

                    <div>
                      <h3 className={`text-base font-extrabold line-clamp-2 ${headingColor}`}>
                        {job.title}
                      </h3>
                      <p className={`text-xs font-semibold mt-0.5 flex items-center gap-1.5 ${bodyColor}`}>
                        <Briefcase size={12} className="text-[#1a91f0] shrink-0" />
                        <span className="truncate">{job.company}</span>
                      </p>
                      <p className={`text-xs mt-0.5 flex items-center gap-1.5 ${bodyColor}`}>
                        <MapPin size={12} className="shrink-0 opacity-70" />
                        <span className="truncate">{job.location}</span>
                      </p>
                    </div>

                    <p className={`text-xs leading-relaxed line-clamp-2 ${bodyColor}`}>
                      {job.snippet}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    {isExternal ? (
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#1a91f0] hover:underline"
                      >
                        View opening <ExternalLink size={12} />
                      </a>
                    ) : (
                      <Link
                        href="/jobs"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#1a91f0] hover:underline"
                      >
                        View on Job Board <ArrowRight size={12} />
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenEditor()}
                      className={`text-[11px] font-bold hover:text-[#1a91f0] ${bodyColor}`}
                    >
                      Tailor CV
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9B. JOB TRACKER SHOWCASE BAND (Saved -> Applied -> Interview -> Offer) */}
      <section className="py-14 sm:py-20 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy & CTA */}
          <div className="lg:col-span-5 space-y-5">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                dark
                  ? "bg-[#1a91f0]/15 border-[#1a91f0]/35 text-[#7ac5ff]"
                  : "bg-[#eff2f9] border-[#dce5f4] text-[#117dd3]"
              }`}
            >
              <Kanban size={13} /> Personal Job Tracker
            </span>

            <h2
              className={`text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight ${headingColor}`}
            >
              Track every application{" "}
              <span className="text-[#1a91f0]">in one board</span>
            </h2>

            <p className={`text-sm sm:text-base leading-relaxed ${bodyColor}`}>
              Save live Rwanda &amp; global openings or add roles from LinkedIn, Job in Rwanda, and ReliefWeb. Keep notes, follow-ups, and stages organized from Saved to Offer — stored right in your browser with no login required.
            </p>

            <div className="flex flex-wrap gap-2">
              {[
                { label: "Saved", dot: "bg-slate-400" },
                { label: "Applied", dot: "bg-[#1a91f0]" },
                { label: "Interview", dot: "bg-amber-500" },
                { label: "Offer", dot: "bg-emerald-500" },
              ].map((stage) => (
                <span
                  key={stage.label}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${
                    dark
                      ? "bg-slate-900 border-slate-700 text-slate-200"
                      : "bg-[#eff2f9] border-slate-200/80 text-[#1e2532]"
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${stage.dot}`} />
                  {stage.label}
                </span>
              ))}
            </div>

            <div className="pt-1">
              <Link
                href="/jobs?tab=tracker"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-sm font-bold shadow-xs transition-colors"
              >
                Open My Tracker <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* Right Non-Intrusive 4-Column Kanban Visual Preview */}
          <div className="lg:col-span-7">
            <div
              className={`rounded-3xl border p-4 sm:p-6 space-y-4 ${bandAltBg}`}
            >
              <div className="flex items-center justify-between gap-2 px-1">
                <span className={`text-xs font-extrabold flex items-center gap-1.5 ${headingColor}`}>
                  <Kanban size={14} className="text-[#1a91f0]" /> Application Pipeline Preview
                </span>
                <span className={`text-[11px] font-semibold ${bodyColor}`}>
                  Saved in browser · 4 stages
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  {
                    col: "Saved",
                    top: "border-t-slate-400",
                    dot: "bg-slate-400",
                    role: "Data Analyst",
                    company: "CleanGrid Africa",
                    tag: "Kigali",
                  },
                  {
                    col: "Applied",
                    top: "border-t-[#1a91f0]",
                    dot: "bg-[#1a91f0]",
                    role: "M&E Officer",
                    company: "ReliefWeb Partner",
                    tag: "Rwanda",
                  },
                  {
                    col: "Interview",
                    top: "border-t-amber-500",
                    dot: "bg-amber-500",
                    role: "Full-Stack Dev",
                    company: "Remote SaaS",
                    tag: "Thu · 2 PM",
                  },
                  {
                    col: "Offer",
                    top: "border-t-emerald-500",
                    dot: "bg-emerald-500",
                    role: "Ops Coordinator",
                    company: "Kigali Hub",
                    tag: "Ready",
                  },
                ].map((stage) => (
                  <div
                    key={stage.col}
                    className={`rounded-xl border border-t-4 p-3 space-y-2.5 shadow-2xs ${cardSurface} ${stage.top}`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className={`inline-flex items-center gap-1 text-[11px] font-extrabold ${headingColor}`}>
                        <span className={`w-2 h-2 rounded-full ${stage.dot}`} />
                        {stage.col}
                      </span>
                      <span className={`text-[10px] font-bold ${bodyColor}`}>1</span>
                    </div>
                    <div
                      className={`rounded-lg p-2.5 border space-y-1 ${
                        dark
                          ? "bg-slate-950/70 border-slate-800"
                          : "bg-[#f8fafd] border-slate-200/80"
                      }`}
                    >
                      <p className={`text-xs font-extrabold leading-snug ${headingColor}`}>
                        {stage.role}
                      </p>
                      <p className={`text-[10px] font-medium truncate ${bodyColor}`}>
                        {stage.company}
                      </p>
                      <span
                        className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[9.5px] font-bold ${
                          dark
                            ? "bg-slate-800 text-slate-300"
                            : "bg-[#eff2f9] text-[#515c70]"
                        }`}
                      >
                        {stage.tag}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9C. "NEED SOME EXPERT ADVICE?" ASYMMETRIC BENTO GRID */}
      <section className="px-4 sm:px-8 py-6">
        <div
          className={`max-w-7xl mx-auto rounded-3xl border p-6 sm:p-10 space-y-8 ${bandAltBg}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <h2
                className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${headingColor}`}
              >
                Need some{" "}
                <span className="text-[#1a91f0]">expert advice?</span>
              </h2>
              <p className={`text-sm sm:text-base ${bodyColor}`}>
                Practical, no-fluff guides on writing sharper CAR bullets, ATS layout spacing, portfolios, and landing interviews faster.
              </p>
            </div>
            <Link
              href="/resume-help"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1a91f0] hover:text-[#117dd3] shrink-0"
            >
              View all career guides <ArrowRight size={15} />
            </Link>
          </div>

          {/* 4-Card Asymmetric Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Bento Card 1 (Wide 7 cols): CAR Bullet Method */}
            <Link
              href="/resume-help"
              className={`group md:col-span-7 rounded-2xl border p-6 flex flex-col justify-between gap-5 shadow-xs hover:shadow-lg hover:border-[#1a91f0] transition-all ${cardSurface}`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      dark
                        ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                        : "bg-emerald-50 border-emerald-200 text-emerald-700"
                    }`}
                  >
                    Build Your Resume
                  </span>
                  <span className={`text-[11px] font-semibold inline-flex items-center gap-1 ${bodyColor}`}>
                    <Clock size={11} /> 5 min read
                  </span>
                </div>
                <h3
                  className={`text-lg sm:text-xl font-extrabold leading-snug group-hover:text-[#1a91f0] transition-colors ${headingColor}`}
                >
                  The CAR Method for Resume Bullets: Challenge, Action, Result
                </h3>
                <p className={`text-xs sm:text-sm leading-relaxed ${bodyColor}`}>
                  Turn passive job-description duties into sharp, high-impact bullet points without inventing fake numbers.
                </p>
                <div
                  className={`rounded-xl border p-3 text-xs space-y-1 ${
                    dark
                      ? "bg-slate-950/70 border-slate-800 text-slate-300"
                      : "bg-[#eff2f9]/70 border-slate-200/80 text-[#1e2532]"
                  }`}
                >
                  <p className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    CAR Formula Example
                  </p>
                  <p className="font-medium leading-snug">
                    &ldquo;Audited a 4,000-row directory, built validation rules in Google Sheets, and removed duplicates to improve campaign delivery.&rdquo;
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1a91f0]">
                Read guide <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>

            {/* Bento Card 2 (Compact 5 cols): Resume vs Portfolio */}
            <Link
              href="/resume-help"
              className={`group md:col-span-5 rounded-2xl border p-6 flex flex-col justify-between gap-5 shadow-xs hover:shadow-lg hover:border-[#1a91f0] transition-all ${cardSurface}`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      dark
                        ? "bg-[#1a91f0]/15 border-[#1a91f0]/35 text-[#7ac5ff]"
                        : "bg-[#1a91f0]/10 border-[#1a91f0]/25 text-[#117dd3]"
                    }`}
                  >
                    Resume vs Portfolio
                  </span>
                  <span className={`text-[11px] font-semibold inline-flex items-center gap-1 ${bodyColor}`}>
                    <Clock size={11} /> 6 min read
                  </span>
                </div>
                <h3
                  className={`text-lg font-extrabold leading-snug group-hover:text-[#1a91f0] transition-colors ${headingColor}`}
                >
                  Resume vs. Portfolio: The Exact Difference and How to Link Both
                </h3>
                <p className={`text-xs sm:text-sm leading-relaxed ${bodyColor}`}>
                  Know when employers want a crisp 1-page resume, when they expect a live portfolio, and how to connect both cleanly with links and QR codes.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1a91f0]">
                Read guide <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>

            {/* Bento Card 3 (Compact 5 cols): Spacing & Layout */}
            <Link
              href="/resume-help"
              className={`group md:col-span-5 rounded-2xl border p-6 flex flex-col justify-between gap-5 shadow-xs hover:shadow-lg hover:border-[#1a91f0] transition-all ${cardSurface}`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      dark
                        ? "bg-indigo-500/20 border-indigo-400/35 text-indigo-200"
                        : "bg-[#282b8f]/10 border-[#282b8f]/20 text-[#282b8f]"
                    }`}
                  >
                    Spacing &amp; ATS Layout
                  </span>
                  <span className={`text-[11px] font-semibold inline-flex items-center gap-1 ${bodyColor}`}>
                    <Clock size={11} /> 4 min read
                  </span>
                </div>
                <h3
                  className={`text-lg font-extrabold leading-snug group-hover:text-[#1a91f0] transition-colors ${headingColor}`}
                >
                  Resume Spacing: Margins, Line Height, and White Space Guide
                </h3>
                <p className={`text-xs sm:text-sm leading-relaxed ${bodyColor}`}>
                  Recruiters skim resumes in seconds. Learn exact font sizes, margins, and section spacing rules for screen and print.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1a91f0]">
                Read guide <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>

            {/* Bento Card 4 (Wide 7 cols): 5-Step Modern Application System */}
            <Link
              href="/resume-help"
              className={`group md:col-span-7 rounded-2xl border p-6 flex flex-col justify-between gap-5 shadow-xs hover:shadow-lg hover:border-[#1a91f0] transition-all ${cardSurface}`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      dark
                        ? "bg-amber-500/20 border-amber-500/35 text-amber-300"
                        : "bg-amber-50 border-amber-200 text-amber-800"
                    }`}
                  >
                    Land the Job
                  </span>
                  <span className={`text-[11px] font-semibold inline-flex items-center gap-1 ${bodyColor}`}>
                    <Clock size={11} /> 7 min read
                  </span>
                </div>
                <h3
                  className={`text-lg sm:text-xl font-extrabold leading-snug group-hover:text-[#1a91f0] transition-colors ${headingColor}`}
                >
                  How to Land a Job Faster: A 5-Step Modern Application System
                </h3>
                <p className={`text-xs sm:text-sm leading-relaxed ${bodyColor}`}>
                  Sending 100 identical resumes rarely works. Focus on 2–3 clear target roles, tailor your top third to each job description, apply early, follow up politely, and track every stage through interviews.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    "1. Pick Target Roles",
                    "2. Tailor Top Third",
                    "3. Apply Early",
                    "4. Follow Up Politely",
                    "5. Track & Prep Interviews",
                  ].map((stepPill) => (
                    <span
                      key={stepPill}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        dark
                          ? "bg-slate-800 text-slate-200"
                          : "bg-[#eff2f9] text-[#1e2532]"
                      }`}
                    >
                      <BookOpen size={10} className="text-[#1a91f0]" /> {stepPill}
                    </span>
                  ))}
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1a91f0]">
                Read guide <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 10. FAQ ACCORDION ("Frequently Asked Questions") */}
      <section id="faq" className="py-16 sm:py-22 px-4 sm:px-8">
        <div className="max-w-3xl mx-auto">
          <h2
            className={`text-3xl sm:text-4xl font-extrabold tracking-tight text-center mb-10 ${headingColor}`}
          >
            Frequently Asked Questions
          </h2>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {HOME_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-5 text-left flex items-center justify-between gap-4 transition-colors"
                  >
                    <span
                      className={`text-sm sm:text-base font-bold transition-colors ${
                        isOpen
                          ? "text-[#1a91f0]"
                          : dark
                          ? "text-slate-100 hover:text-[#1a91f0]"
                          : "text-[#1e2532] hover:text-[#1a91f0]"
                      }`}
                    >
                      {item.q}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-[#1a91f0] transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className={`pb-5 pr-8 text-sm leading-relaxed ${bodyColor}`}>
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11A. PRE-FOOTER CTA BANNER */}
      <section className="px-4 sm:px-8 pb-16">
        <div
          className={`max-w-7xl mx-auto rounded-3xl border px-6 py-12 sm:p-14 text-center space-y-5 ${bandAltBg}`}
        >
          <h2
            className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${headingColor}`}
          >
            Ready to build your{" "}
            <span className="text-[#1a91f0]">next resume?</span>
          </h2>
          <p className={`text-sm sm:text-base max-w-xl mx-auto ${bodyColor}`}>
            Create an ATS-ready resume from scratch or score your existing CV with our free 16-point checker.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onOpenEditor()}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-sm font-bold shadow-sm transition-colors"
            >
              Create my resume <ArrowRight size={15} />
            </button>
            <Link
              href="/resume-checker"
              className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-[5px] text-sm font-bold border transition-colors ${
                dark
                  ? "bg-slate-900 border-slate-700 text-slate-100 hover:border-[#1a91f0]"
                  : "bg-white border-slate-300 text-[#1e2532] hover:border-[#1a91f0] hover:text-[#1a91f0]"
              }`}
            >
              Score my resume
            </Link>
          </div>
        </div>
      </section>

      {/* 11B. SHARED DARK 5-COLUMN FOOTER (#0f141e) */}
      <DarkSiteFooter
        brandPrefix={brandPrefix}
        brandHighlight={brandHighlight}
        brandName={brandName}
        contactEmail={contactEmail}
        linkedinUrl={linkedinUrl}
        onOpenEditor={() => onOpenEditor()}
        onOpenCoverLetter={onOpenCoverLetter}
        onOpenContact={() => setContactOpen(true)}
      />

      {/* Interactive 30-Second Product Walkthrough Modal */}
      <WalkthroughModal
        open={walkthroughOpen}
        dark={dark}
        onClose={() => setWalkthroughOpen(false)}
        onOpenEditor={() => onOpenEditor()}
      />

      {/* Contact Modal (triggered from Navbar & Footer Contact links) */}
      {contactOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-4 ${cardSurface}`}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className={`text-lg font-extrabold ${headingColor}`}>Contact {brandName}</h3>
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                aria-label="Close contact dialog"
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>
            <p className={`text-xs leading-relaxed ${bodyColor}`}>
              Have a question, template request, or feedback? Send a direct message to{" "}
              <a href={`mailto:${contactEmail}`} className="text-[#1a91f0] font-bold hover:underline">
                {contactEmail}
              </a>
              .
            </p>
            <form onSubmit={handleContactSubmit} className="space-y-3">
              <div>
                <label className={`block text-xs font-bold mb-1 ${headingColor}`}>Your Name</label>
                <input
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Full name"
                  className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-[#1a91f0] ${
                    dark
                      ? "bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
                      : "bg-white border-slate-200 text-[#1e2532] placeholder:text-slate-400"
                  }`}
                />
              </div>
              <div>
                <label className={`block text-xs font-bold mb-1 ${headingColor}`}>Your Email</label>
                <input
                  type="email"
                  required
                  value={contactEmailInput}
                  onChange={(e) => setContactEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-[#1a91f0] ${
                    dark
                      ? "bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
                      : "bg-white border-slate-200 text-[#1e2532] placeholder:text-slate-400"
                  }`}
                />
              </div>
              <div>
                <label className={`block text-xs font-bold mb-1 ${headingColor}`}>Message</label>
                <textarea
                  required
                  rows={3}
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  placeholder="How can we help?"
                  className={`w-full p-3 rounded-lg border text-sm resize-y focus:outline-none focus:border-[#1a91f0] ${
                    dark
                      ? "bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
                      : "bg-white border-slate-200 text-[#1e2532] placeholder:text-slate-400"
                  }`}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Send size={14} /> Send Message
              </button>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @keyframes heroFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        .animate-hero-float {
          animation: heroFloat 5.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
