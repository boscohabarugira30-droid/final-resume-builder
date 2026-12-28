"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Crown,
  Eye,
  FileCheck2,
  FileText,
  GraduationCap,
  Heart,
  Layers,
  Lightbulb,
  LogIn,
  MapPin,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import {
  EXAMPLE_CATEGORIES,
  RESUME_EXAMPLES_LIBRARY,
  type ExampleExperienceLevel,
  type ExampleIndustryCategory,
  type ResumeExampleItem,
} from "@/lib/resume-examples-data";

const THEME_STORAGE_KEY = "bosco_theme_v1";
const THEME_EVENT = "bosco-theme-change";

function subscribeTheme(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getThemeSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "dark";
  } catch {
    return false;
  }
}

function getServerThemeSnapshot(): boolean {
  return false;
}

const QUICK_SEARCH_CHIPS = [
  "Data Analyst",
  "Solar Engineer",
  "M&E Officer",
  "Accountant",
  "Software Developer",
  "Graduate",
];

function extractFirstBullets(experience: string, max = 3): string[] {
  return experience
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("•") || l.startsWith("-"))
    .map((l) => l.replace(/^[•-]\s*/, "").trim())
    .slice(0, max);
}

function extractFirstRoleLine(experience: string): string {
  const first = experience
    .split("\n")
    .map((l) => l.trim())
    .find((l) => l.includes("|"));
  return first || "";
}

function levelBadgeCls(level: ExampleExperienceLevel, dark: boolean): string {
  if (level === "Entry") {
    return dark
      ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
      : "bg-emerald-50 border-emerald-200 text-emerald-700";
  }
  if (level === "Mid") {
    return dark
      ? "bg-[#1a91f0]/20 border-[#1a91f0]/40 text-[#7ac5ff]"
      : "bg-[#1a91f0]/10 border-[#1a91f0]/30 text-[#117dd3]";
  }
  return dark
    ? "bg-indigo-500/20 border-indigo-400/40 text-indigo-200"
    : "bg-[#282b8f]/10 border-[#282b8f]/25 text-[#282b8f]";
}

/** Crisp miniature live-styled resume thumbnail rendered in each example's template style & accent color */
function MiniResumeThumb({ item }: { item: ResumeExampleItem }) {
  const bullets = extractFirstBullets(item.structured.experience, 2);
  const roleLine = extractFirstRoleLine(item.structured.experience);
  const skills = item.structured.skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 5);

  if (item.layoutStyle === "sidebar-left") {
    return (
      <div className="w-full h-full bg-white text-[#1e2532] grid grid-cols-12 text-[8px] leading-snug select-none overflow-hidden">
        <div
          className="col-span-4 p-2.5 text-white space-y-2"
          style={{ backgroundColor: item.accentColor }}
        >
          <div className="space-y-0.5">
            <p className="font-black text-[9.5px] leading-tight">{item.structured.name}</p>
            <p className="text-[7.5px] opacity-85 leading-tight">{item.structured.role}</p>
          </div>
          <div className="space-y-0.5 pt-1 border-t border-white/20 text-[7px] opacity-85">
            <p className="truncate">{item.structured.location}</p>
            <p className="truncate">{item.structured.email}</p>
          </div>
          <div className="space-y-1 pt-1 border-t border-white/20">
            <p className="text-[6.5px] font-black uppercase tracking-wider opacity-75">Skills</p>
            <div className="flex flex-wrap gap-0.5">
              {skills.slice(0, 4).map((s) => (
                <span key={s} className="px-1 py-0.5 rounded bg-white/15 text-[6.5px] font-semibold">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="col-span-8 p-2.5 space-y-2">
          <div className="space-y-0.5">
            <p className="text-[6.5px] font-black uppercase tracking-wider" style={{ color: item.accentColor }}>
              Summary
            </p>
            <p className="text-[7.5px] text-slate-600 line-clamp-3">{item.structured.summary}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[6.5px] font-black uppercase tracking-wider" style={{ color: item.accentColor }}>
              Experience
            </p>
            {roleLine && <p className="font-bold text-[7.5px] text-[#1e2532] truncate">{roleLine}</p>}
            {bullets.map((b, i) => (
              <p key={i} className="text-[7px] text-slate-600 line-clamp-2">
                • {b}
              </p>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (item.layoutStyle === "banner") {
    return (
      <div className="w-full h-full bg-white text-[#1e2532] flex flex-col text-[8px] leading-snug select-none overflow-hidden">
        <div className="px-3 py-2.5 text-white" style={{ backgroundColor: item.accentColor }}>
          <p className="font-black text-[10px] leading-tight">{item.structured.name}</p>
          <p className="text-[7.5px] opacity-90">{item.structured.role}</p>
          <p className="text-[6.5px] opacity-75 truncate mt-0.5">
            {item.structured.location} · {item.structured.email}
          </p>
        </div>
        <div className="p-2.5 space-y-2 flex-1">
          <p className="text-[7.5px] text-slate-600 line-clamp-3">{item.structured.summary}</p>
          <div className="space-y-1">
            <p className="text-[6.5px] font-black uppercase tracking-wider" style={{ color: item.accentColor }}>
              Work Experience
            </p>
            {roleLine && <p className="font-bold text-[7.5px] truncate">{roleLine}</p>}
            {bullets.map((b, i) => (
              <p key={i} className="text-[7px] text-slate-600 line-clamp-2">
                • {b}
              </p>
            ))}
          </div>
          <div className="flex flex-wrap gap-1 pt-0.5">
            {skills.slice(0, 4).map((s) => (
              <span
                key={s}
                className="px-1.5 py-0.5 rounded bg-[#eff2f9] text-[#1e2532] text-[6.5px] font-bold"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (item.layoutStyle === "stripe") {
    return (
      <div className="w-full h-full bg-white text-[#1e2532] flex text-[8px] leading-snug select-none overflow-hidden">
        <div className="w-2 shrink-0" style={{ backgroundColor: item.accentColor }} />
        <div className="p-2.5 space-y-2 flex-1 min-w-0">
          <div className="border-b border-slate-200 pb-1.5">
            <p className="font-black text-[10px] leading-tight truncate">{item.structured.name}</p>
            <p className="text-[7.5px] font-bold truncate" style={{ color: item.accentColor }}>
              {item.structured.role}
            </p>
            <p className="text-[6.5px] text-slate-400 truncate">{item.structured.location}</p>
          </div>
          <p className="text-[7.5px] text-slate-600 line-clamp-3">{item.structured.summary}</p>
          <div className="space-y-1">
            <p className="text-[6.5px] font-black uppercase tracking-wider" style={{ color: item.accentColor }}>
              Experience
            </p>
            {roleLine && <p className="font-bold text-[7.5px] truncate">{roleLine}</p>}
            {bullets.map((b, i) => (
              <p key={i} className="text-[7px] text-slate-600 line-clamp-2">
                • {b}
              </p>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            {skills.slice(0, 4).map((s) => (
              <span key={s} className="px-1.5 py-0.5 rounded bg-slate-100 text-[6.5px] font-bold">
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (item.layoutStyle === "two-col") {
    return (
      <div className="w-full h-full bg-white text-[#1e2532] p-2.5 space-y-2 text-[8px] leading-snug select-none overflow-hidden">
        <div className="border-b-2 pb-1.5" style={{ borderColor: item.accentColor }}>
          <p className="font-black text-[10px] leading-tight">{item.structured.name}</p>
          <p className="text-[7.5px] font-bold" style={{ color: item.accentColor }}>
            {item.structured.role}
          </p>
        </div>
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-7 space-y-1.5">
            <p className="text-[6.5px] font-black uppercase tracking-wider" style={{ color: item.accentColor }}>
              Experience
            </p>
            {roleLine && <p className="font-bold text-[7px] truncate">{roleLine}</p>}
            {bullets.map((b, i) => (
              <p key={i} className="text-[7px] text-slate-600 line-clamp-2">
                • {b}
              </p>
            ))}
          </div>
          <div className="col-span-5 space-y-1.5 border-l border-slate-100 pl-2">
            <p className="text-[6.5px] font-black uppercase tracking-wider" style={{ color: item.accentColor }}>
              Skills
            </p>
            <div className="flex flex-wrap gap-1">
              {skills.map((s) => (
                <span key={s} className="px-1 py-0.5 rounded bg-[#eff2f9] text-[6.5px] font-bold">
                  {s}
                </span>
              ))}
            </div>
            <p className="text-[6.5px] font-black uppercase tracking-wider pt-1" style={{ color: item.accentColor }}>
              Education
            </p>
            <p className="text-[6.5px] text-slate-600 line-clamp-2">{item.structured.education}</p>
          </div>
        </div>
      </div>
    );
  }

  // Minimal / Classic clean single-column layout
  const isClassic = item.layoutStyle === "classic";
  return (
    <div className="w-full h-full bg-white text-[#1e2532] p-3 space-y-2 text-[8px] leading-snug select-none overflow-hidden">
      <div
        className={`pb-1.5 border-b ${isClassic ? "text-center border-double border-b-2" : ""}`}
        style={{ borderColor: isClassic ? item.accentColor : "#e2e8f0" }}
      >
        <p className="font-black text-[10.5px] leading-tight tracking-tight">{item.structured.name}</p>
        <p className="text-[7.5px] font-bold" style={{ color: item.accentColor }}>
          {item.structured.role}
        </p>
        <p className="text-[6.5px] text-slate-400 truncate mt-0.5">
          {item.structured.location} · {item.structured.email}
        </p>
      </div>
      <div className="space-y-0.5">
        <p className="text-[6.5px] font-black uppercase tracking-wider" style={{ color: item.accentColor }}>
          Professional Summary
        </p>
        <p className="text-[7.5px] text-slate-600 line-clamp-3">{item.structured.summary}</p>
      </div>
      <div className="space-y-1">
        <p className="text-[6.5px] font-black uppercase tracking-wider" style={{ color: item.accentColor }}>
          Work Experience
        </p>
        {roleLine && <p className="font-bold text-[7.5px] truncate">{roleLine}</p>}
        {bullets.map((b, i) => (
          <p key={i} className="text-[7px] text-slate-600 line-clamp-2">
            • {b}
          </p>
        ))}
      </div>
      <div className="flex flex-wrap gap-1 pt-0.5">
        {skills.slice(0, 4).map((s) => (
          <span
            key={s}
            className="px-1.5 py-0.5 rounded bg-[#eff2f9] text-[#1e2532] text-[6.5px] font-bold"
          >
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ResumeExamplesPage() {
  const router = useRouter();
  const dark = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | ExampleIndustryCategory>("All");
  const [selectedLevel, setSelectedLevel] = useState<"All" | ExampleExperienceLevel>("All");
  const [previewItem, setPreviewItem] = useState<ResumeExampleItem | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const toggleDark = () => {
    const next = !dark;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
    } catch {}
    document.documentElement.classList.toggle("dark", next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: RESUME_EXAMPLES_LIBRARY.length };
    for (const item of RESUME_EXAMPLES_LIBRARY) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredExamples = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RESUME_EXAMPLES_LIBRARY.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) return false;
      if (selectedLevel !== "All" && item.level !== selectedLevel) return false;
      if (!q) return true;
      const haystack = [
        item.title,
        item.category,
        item.level,
        item.templateName,
        ...item.keySkills,
        item.structured.role,
        item.structured.skills,
        item.structured.summary,
        item.structured.location,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery, selectedCategory, selectedLevel]);

  const handleUseExample = (item: ResumeExampleItem) => {
    try {
      window.localStorage.setItem(
        "bosco_checker_import_v1",
        JSON.stringify({
          structured: item.structured,
          templateId: item.templateId,
          accentColor: item.accentColor,
          fileName: `${item.title} Example`,
          importedAt: Date.now(),
        })
      );
    } catch {}
    router.push("/?import=checker");
  };

  const handleStartBlank = () => {
    try {
      window.localStorage.setItem(
        "bosco_checker_import_v1",
        JSON.stringify({
          structured: {
            name: "",
            role: searchQuery.trim(),
            email: "",
            phone: "",
            location: "",
            linkedin: "",
            website: "",
            summary: "",
            experience: "",
            projects: "",
            education: "",
            skills: "",
            certifications: "",
            achievements: "",
            languages: "",
          },
          templateId: "minimal-ats",
          accentColor: "#1a91f0",
          fileName: "Blank Template",
          importedAt: Date.now(),
        })
      );
    } catch {}
    router.push("/?import=checker");
  };

  const pageBg = dark ? "bg-slate-950 text-slate-100" : "bg-white text-[#1e2532]";
  const headingColor = dark ? "text-white" : "text-[#1e2532]";
  const bodyColor = dark ? "text-slate-300" : "text-[#515c70]";
  const bandAltBg = dark ? "bg-slate-900/85 border-slate-800" : "bg-[#eff2f9] border-[#e2e8f4]";
  const cardSurface = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/90";

  return (
    <div className={`min-h-screen transition-colors ${pageBg}`}>
      {/* Sticky Top Navbar */}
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
            className={`hidden lg:flex items-center gap-4 xl:gap-5 text-[13px] font-semibold whitespace-nowrap ${
              dark ? "text-slate-200" : "text-[#1e2532]"
            }`}
          >
            <Link href="/#templates" className="hover:text-[#1a91f0] transition-colors">
              Templates
            </Link>
            <Link href="/resume-examples" className="text-[#1a91f0] font-bold">
              Resume Examples
            </Link>
            <Link href="/resume-checker" className="hover:text-[#1a91f0] transition-colors">
              Resume Checker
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
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span
              aria-hidden="true"
              className={`hidden lg:block h-5 w-px ${dark ? "bg-slate-700" : "bg-slate-200"}`}
            />
            <button
              type="button"
              onClick={toggleDark}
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
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-[5px] text-[13px] font-bold text-[#1a91f0] hover:text-[#117dd3] whitespace-nowrap"
            >
              Sign In
            </Link>
            <Link
              href="/"
              className="px-4 py-2 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-[13px] font-bold shadow-xs transition-colors whitespace-nowrap"
            >
              Create my resume
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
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
              href="/resume-examples"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-[#1a91f0] bg-[#1a91f0]/10"
            >
              <Layers size={15} /> Resume Examples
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

      {/* Hero Header + Live Search */}
      <section className="px-4 sm:px-8 pt-6 sm:pt-8 pb-8">
        <div
          className={`max-w-7xl mx-auto rounded-3xl border px-6 py-10 sm:p-12 lg:p-14 text-center space-y-6 ${bandAltBg}`}
        >
          <div className="max-w-3xl mx-auto space-y-3">
            <h1
              className={`text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] leading-[1.1] ${headingColor}`}
            >
              Free Resume Examples for{" "}
              <span className="text-[#1a91f0]">Every Career</span>
            </h1>
            <p className={`text-sm sm:text-lg leading-relaxed max-w-2xl mx-auto ${bodyColor}`}>
              Browse {RESUME_EXAMPLES_LIBRARY.length} realistic, ATS-tested resume examples crafted for Rwanda, East Africa, and global remote roles. Preview real bullet points or load any role straight into the builder.
            </p>
          </div>

          {/* Live Search Bar */}
          <div className="max-w-2xl mx-auto space-y-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1a91f0] pointer-events-none"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type a job title or skill... (e.g., Data Analyst, Solar, Power BI, M&E)"
                aria-label="Search resume examples by job title or skill"
                className={`w-full pl-11 pr-11 py-3.5 sm:py-4 rounded-xl border text-sm sm:text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1a91f0]/30 focus:border-[#1a91f0] transition-colors ${
                  dark
                    ? "bg-slate-950 border-slate-700 text-white placeholder:text-slate-400"
                    : "bg-white border-slate-200 text-[#1e2532] placeholder:text-slate-400"
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Quick Search Chips */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className={`font-semibold ${bodyColor}`}>Popular:</span>
              {QUICK_SEARCH_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setSearchQuery(chip);
                    setSelectedCategory("All");
                    setSelectedLevel("All");
                  }}
                  className={`px-3 py-1 rounded-full border font-semibold transition-colors ${
                    dark
                      ? "bg-slate-800 border-slate-700 text-slate-200 hover:border-[#1a91f0] hover:text-[#7ac5ff]"
                      : "bg-white border-slate-200 text-[#1e2532] hover:border-[#1a91f0] hover:text-[#1a91f0]"
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Filters + Searchable Library Grid */}
      <section className="px-4 sm:px-8 pb-16 sm:pb-20">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Industry Category Filter Pills with Counts */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                const count = categoryCounts[cat] ?? 0;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-bold border transition-colors ${
                      active
                        ? "bg-[#1a91f0] text-white border-[#1a91f0] shadow-xs"
                        : dark
                        ? "bg-slate-900 border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                        : "bg-white border-slate-200 text-[#1e2532] hover:border-[#1a91f0]"
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            {/* Compact Experience Level Filter */}
            <div className="flex items-center gap-1.5 shrink-0">
              {(["All", "Entry", "Mid", "Senior"] as const).map((lvl) => {
                const active = selectedLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedLevel(lvl)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      active
                        ? dark
                          ? "bg-white text-slate-950 border-white"
                          : "bg-[#1e2532] text-white border-[#1e2532]"
                        : dark
                        ? "bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500"
                        : "bg-[#eff2f9] border-transparent text-[#515c70] hover:border-slate-300"
                    }`}
                  >
                    {lvl === "All" ? "All Levels" : lvl}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results Count Bar */}
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className={bodyColor}>
              Showing <strong className={headingColor}>{filteredExamples.length}</strong> of{" "}
              {RESUME_EXAMPLES_LIBRARY.length} resume examples
              {searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ""}
            </span>
            {(searchQuery || selectedCategory !== "All" || selectedLevel !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                  setSelectedLevel("All");
                }}
                className="text-[#1a91f0] hover:underline font-bold"
              >
                Reset filters
              </button>
            )}
          </div>

          {/* Empty State */}
          {filteredExamples.length === 0 ? (
            <div
              className={`rounded-3xl border p-10 sm:p-14 text-center space-y-5 ${bandAltBg}`}
            >
              <div className="w-14 h-14 rounded-2xl bg-[#1a91f0]/15 text-[#1a91f0] flex items-center justify-center mx-auto">
                <Search size={24} />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className={`text-xl sm:text-2xl font-extrabold ${headingColor}`}>
                  No exact match — start from a blank template
                </h2>
                <p className={`text-sm ${bodyColor}`}>
                  We didn&apos;t find a pre-built example matching{" "}
                  <strong className={headingColor}>&ldquo;{searchQuery.trim()}&rdquo;</strong>. Open our ATS-clean builder with your role title pre-filled or browse all {RESUME_EXAMPLES_LIBRARY.length} examples.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleStartBlank}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-sm font-bold shadow-xs transition-colors"
                >
                  Start from a blank template <ArrowRight size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("All");
                    setSelectedLevel("All");
                  }}
                  className={`px-5 py-3 rounded-[5px] border text-sm font-bold transition-colors ${
                    dark
                      ? "bg-slate-900 border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                      : "bg-white border-slate-300 text-[#1e2532] hover:border-[#1a91f0]"
                  }`}
                >
                  Show all examples
                </button>
              </div>
            </div>
          ) : (
            /* 3-Column Resume Examples Card Grid */
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredExamples.map((item) => (
                <article
                  key={item.id}
                  className={`group rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-all hover:shadow-xl hover:border-[#1a91f0] ${cardSurface}`}
                >
                  <div className="space-y-3.5">
                    {/* Miniature Live-Styled Preview Thumbnail */}
                    <div
                      onClick={() => setPreviewItem(item)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setPreviewItem(item);
                        }
                      }}
                      aria-label={`Preview ${item.title} resume example`}
                      className={`aspect-[210/250] rounded-xl overflow-hidden border relative cursor-pointer shadow-xs transition-transform group-hover:scale-[1.01] ${
                        dark ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-[#f6f8fc]"
                      }`}
                    >
                      <MiniResumeThumb item={item} />
                      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-900/20 to-transparent pointer-events-none" />
                      <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                        <Eye size={11} /> Quick preview
                      </span>
                    </div>

                    {/* Role Header + Level Badge */}
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h2
                          className={`text-base font-extrabold leading-snug group-hover:text-[#1a91f0] transition-colors ${headingColor}`}
                        >
                          {item.title}
                        </h2>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border whitespace-nowrap shrink-0 ${levelBadgeCls(
                            item.level,
                            dark
                          )}`}
                        >
                          {item.level}
                        </span>
                      </div>
                      <p className={`text-xs font-medium flex items-center gap-1.5 ${bodyColor}`}>
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{item.templateName}</span>
                      </p>
                    </div>

                    {/* 3 Key Skills */}
                    <div className="flex flex-wrap gap-1.5">
                      {item.keySkills.map((sk) => (
                        <span
                          key={sk}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            dark
                              ? "bg-slate-800 border-slate-700 text-slate-200"
                              : "bg-[#eff2f9] border-slate-200/80 text-[#1e2532]"
                          }`}
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className={`px-3.5 py-2.5 rounded-[5px] border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                        dark
                          ? "bg-slate-800 border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                          : "bg-white border-slate-200 text-[#1e2532] hover:border-[#1a91f0] hover:text-[#1a91f0]"
                      }`}
                    >
                      <Eye size={13} /> Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUseExample(item)}
                      className="flex-1 py-2.5 px-4 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                    >
                      Use this example <ArrowRight size={13} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Pre-Footer CTA */}
      <section className="px-4 sm:px-8 pb-16">
        <div
          className={`max-w-7xl mx-auto rounded-3xl border px-6 py-12 text-center space-y-4 ${bandAltBg}`}
        >
          <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${headingColor}`}>
            Already have a draft?{" "}
            <span className="text-[#1a91f0]">Score it for free</span>
          </h2>
          <p className={`text-sm sm:text-base max-w-xl mx-auto ${bodyColor}`}>
            Upload your current PDF, DOCX, or TXT resume to run 16 ATS checks or open any example above directly in our live builder.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/resume-checker"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-sm font-bold shadow-xs transition-colors"
            >
              Check my resume score <ArrowRight size={15} />
            </Link>
            <Link
              href="/"
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-[5px] border text-sm font-bold transition-colors ${
                dark
                  ? "bg-slate-900 border-slate-700 text-slate-100 hover:border-[#1a91f0]"
                  : "bg-white border-slate-300 text-[#1e2532] hover:border-[#1a91f0]"
              }`}
            >
              Back to homepage
            </Link>
          </div>
        </div>
      </section>

      {/* Dark Footer (#0f141e) */}
      <footer className="bg-[#0f141e] text-slate-300 py-10 px-4 sm:px-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/" className="font-extrabold text-white">
              Bosco<span className="text-[#1a91f0]">Resume</span>
            </Link>
            <Link href="/resume-examples" className="text-[#1a91f0] font-semibold">
              Resume Examples
            </Link>
            <Link href="/resume-checker" className="hover:text-[#1a91f0] font-semibold">
              Resume Checker
            </Link>
            <Link href="/jobs" className="hover:text-[#1a91f0] font-semibold">
              Rwanda &amp; Global Jobs
            </Link>
            <Link href="/resume-help" className="hover:text-[#1a91f0] font-semibold">
              Resume Help
            </Link>
            <Link href="/pricing" className="hover:text-[#1a91f0] font-semibold">
              Pricing
            </Link>
          </div>
          <span className="inline-flex items-center gap-1 text-slate-400">
            Built with <Heart size={12} className="text-rose-500 fill-rose-500" /> by{" "}
            <strong className="text-white">Bosco Habarugira</strong>
          </span>
        </div>
      </footer>

      {/* Detail Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border p-6 sm:p-7 shadow-2xl space-y-5 ${cardSurface}`}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${levelBadgeCls(
                      previewItem.level,
                      dark
                    )}`}
                  >
                    {previewItem.level} Level
                  </span>
                  <span className={`text-xs font-semibold ${bodyColor}`}>
                    {previewItem.category} · {previewItem.templateName}
                  </span>
                </div>
                <h3 className={`text-xl sm:text-2xl font-extrabold ${headingColor}`}>
                  {previewItem.title} Resume Example
                </h3>
                <p className={`text-xs flex items-center gap-1.5 ${bodyColor}`}>
                  <MapPin size={12} className="text-[#1a91f0]" />
                  <span>
                    {previewItem.structured.name} · {previewItem.structured.location}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close preview"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            {/* Recruiter Tip */}
            <div
              className={`rounded-xl border p-3.5 flex items-start gap-2.5 text-xs sm:text-sm ${
                dark
                  ? "bg-[#1a91f0]/10 border-[#1a91f0]/30 text-slate-200"
                  : "bg-[#eff2f9] border-[#d6e4f8] text-[#1e2532]"
              }`}
            >
              <Lightbulb size={16} className="text-[#1a91f0] shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold">Recruiter Tip: </span>
                <span>{previewItem.recruiterTip}</span>
              </div>
            </div>

            {/* Summary */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-black uppercase tracking-wider text-[#1a91f0]">
                Professional Summary
              </p>
              <p className={`text-sm leading-relaxed ${bodyColor}`}>
                {previewItem.structured.summary}
              </p>
            </div>

            {/* Sample Experience Bullets */}
            <div className="space-y-2">
              <p className="text-[11px] font-black uppercase tracking-wider text-[#1a91f0]">
                Work Experience &amp; Bullet Samples
              </p>
              <div
                className={`rounded-xl border p-4 space-y-2 text-xs sm:text-sm whitespace-pre-line leading-relaxed ${
                  dark
                    ? "bg-slate-950/60 border-slate-800 text-slate-200"
                    : "bg-[#f8fafd] border-slate-200 text-[#1e2532]"
                }`}
              >
                {previewItem.structured.experience}
              </div>
            </div>

            {/* Skills & Education */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <p className="text-[11px] font-black uppercase tracking-wider text-[#1a91f0] flex items-center gap-1">
                  <Sparkles size={12} /> Key Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {previewItem.structured.skills
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .map((sk) => (
                      <span
                        key={sk}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          dark
                            ? "bg-slate-800 border-slate-700 text-slate-200"
                            : "bg-[#eff2f9] border-slate-200 text-[#1e2532]"
                        }`}
                      >
                        {sk}
                      </span>
                    ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <p className="text-[11px] font-black uppercase tracking-wider text-[#1a91f0] flex items-center gap-1">
                  <GraduationCap size={13} /> Education &amp; Credentials
                </p>
                <p className={`text-xs leading-relaxed ${bodyColor}`}>
                  {previewItem.structured.education}
                </p>
                {previewItem.structured.certifications && (
                  <p className={`text-xs flex items-start gap-1.5 pt-1 ${bodyColor}`}>
                    <CheckCircle2 size={13} className="text-emerald-500 shrink-0 mt-0.5" />
                    <span>{previewItem.structured.certifications}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Modal Footer CTA */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className={`px-4 py-2.5 rounded-[5px] border text-xs font-bold ${
                  dark
                    ? "border-slate-700 text-slate-200 hover:border-slate-500"
                    : "border-slate-300 text-[#1e2532] hover:border-slate-400"
                }`}
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleUseExample(previewItem)}
                className="px-6 py-2.5 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors"
              >
                Use this template <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
