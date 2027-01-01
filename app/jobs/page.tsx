"use client";

import React, { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Bookmark,
  Briefcase,
  Building2,
  Check,
  CheckCircle,
  Clock,
  Crown,
  ExternalLink,
  FileCheck2,
  FileText,
  Globe,
  Kanban,
  Layers,
  LogIn,
  MapPin,
  Menu,
  Moon,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import JobTrackerBoard from "@/components/JobTrackerBoard";
import DarkSiteFooter from "@/components/DarkSiteFooter";
import {
  createSampleTrackedJobs,
  getServerTrackerSnapshot,
  getTrackerSnapshot,
  isJobAlreadySaved,
  saveTrackerItems,
  subscribeTracker,
  type ApplicationStatus,
  type TrackedJob,
} from "@/lib/job-tracker";

interface JobItem {
  id: string;
  title: string;
  company: string;
  category: string;
  location: string;
  region: "rwanda" | "remote";
  source: string;
  jobType: string;
  salary: string;
  publishedAt: string;
  url: string;
  tags: string[];
  snippet: string;
}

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

function subscribeUrlTab(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getUrlTabSnapshot(): "browse" | "tracker" {
  if (typeof window === "undefined") return "browse";
  try {
    return new URLSearchParams(window.location.search).get("tab") === "tracker"
      ? "tracker"
      : "browse";
  } catch {
    return "browse";
  }
}

function getServerTabSnapshot(): "browse" | "tracker" {
  return "browse";
}

export default function LiveJobsPage() {
  const dark = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);
  const urlTab = useSyncExternalStore(subscribeUrlTab, getUrlTabSnapshot, getServerTabSnapshot);
  const trackedJobs = useSyncExternalStore(
    subscribeTracker,
    getTrackerSnapshot,
    getServerTrackerSnapshot
  );

  const [tabOverride, setTabOverride] = useState<"browse" | "tracker" | null>(null);
  const activeTab = tabOverride ?? urlTab;
  const setActiveTab = (next: "browse" | "tracker") => setTabOverride(next);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Live Jobs Feed state
  const [region, setRegion] = useState<"all" | "rwanda" | "remote">("all");
  const [search, setSearch] = useState("");
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [counts, setCounts] = useState({ total: 0, rwanda: 0, remote: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  // Job-Landing Help Waitlist state
  const [wlName, setWlName] = useState("");
  const [wlEmail, setWlEmail] = useState("");
  const [wlPhone, setWlPhone] = useState("");
  const [wlLocation, setWlLocation] = useState("Kigali, Rwanda");
  const [wlRole, setWlRole] = useState("");
  const [wlLevel, setWlLevel] = useState("Entry-Level / Graduate");
  const [wlHelp, setWlHelp] = useState("Full Job-Landing Support (Resume + Alerts + Prep)");
  const [wlNotes, setWlNotes] = useState("");
  const [wlLoading, setWlLoading] = useState(false);
  const [wlStatus, setWlStatus] = useState<{ ok: boolean; text: string } | null>(null);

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

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  const fetchJobs = useCallback(async (q: string, reg: "all" | "rwanda" | "remote") => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("search", q.trim());
      params.set("region", reg);
      const res = await fetch(`/api/jobs?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load jobs");
      setJobs(json.jobs || []);
      if (json.counts) setCounts(json.counts);
      setUpdatedAt(json.updatedAt || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load live jobs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs("", "all");
  }, [fetchJobs]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchJobs(search, region);
  };

  // Tracker actions
  const handleSaveJobFromFeed = (job: JobItem) => {
    if (isJobAlreadySaved(trackedJobs, job)) {
      setActiveTab("tracker");
      return;
    }
    const nextEntry: TrackedJob = {
      id: `trk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sourceJobId: job.id,
      title: job.title,
      company: job.company,
      location: job.location,
      url: job.url,
      source: job.source || (job.region === "rwanda" ? "Rwanda Feed" : "Remote Feed"),
      status: "saved",
      notes: "",
      dateAdded: new Date().toISOString(),
    };
    saveTrackerItems([nextEntry, ...trackedJobs]);
    showToast(`Saved "${job.title}" to My Tracker`);
  };

  const handleAddManualJob = (entry: Omit<TrackedJob, "id" | "dateAdded">) => {
    const nextEntry: TrackedJob = {
      ...entry,
      id: `trk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dateAdded: new Date().toISOString(),
    };
    saveTrackerItems([nextEntry, ...trackedJobs]);
    showToast(`Added "${entry.title}" to My Tracker`);
  };

  const handleUpdateStatus = (id: string, nextStatus: ApplicationStatus) => {
    saveTrackerItems(
      trackedJobs.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
  };

  const handleUpdateNotes = (id: string, nextNotes: string) => {
    saveTrackerItems(
      trackedJobs.map((item) => (item.id === id ? { ...item, notes: nextNotes } : item))
    );
  };

  const handleDeleteTracked = (id: string) => {
    saveTrackerItems(trackedJobs.filter((item) => item.id !== id));
    showToast("Removed from My Tracker");
  };

  const handleLoadSamples = () => {
    saveTrackerItems(createSampleTrackedJobs());
    showToast("Loaded 4 sample applications");
  };

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWlLoading(true);
    setWlStatus(null);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: wlName,
          email: wlEmail,
          phone: wlPhone,
          location: wlLocation,
          targetRole: wlRole,
          experienceLevel: wlLevel,
          helpNeeded: wlHelp,
          notes: wlNotes,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not submit registration.");
      setWlStatus({
        ok: true,
        text:
          json.savedTo === "supabase"
            ? "You are on the Job-Landing Waitlist! We will reach out as spots open."
            : "Registration received! (Connect Supabase in Vercel to store entries in your cloud table.)",
      });
      setWlName("");
      setWlEmail("");
      setWlPhone("");
      setWlRole("");
      setWlNotes("");
    } catch (err) {
      setWlStatus({
        ok: false,
        text: err instanceof Error ? err.message : "Something went wrong.",
      });
    } finally {
      setWlLoading(false);
    }
  };

  const encodedQuery = encodeURIComponent(search.trim() || "Data Analyst");

  const pageBg = dark ? "bg-slate-950 text-slate-100" : "bg-[#f8fafd] text-[#1e2532]";
  const headingColor = dark ? "text-white" : "text-[#1e2532]";
  const bodyColor = dark ? "text-slate-300" : "text-[#515c70]";
  const cardSurface = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/90";

  return (
    <div className={`min-h-screen transition-colors ${pageBg}`}>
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
            className={`hidden lg:flex items-center gap-4 xl:gap-5 text-[13px] font-semibold whitespace-nowrap ${
              dark ? "text-slate-200" : "text-[#1e2532]"
            }`}
          >
            <Link href="/#templates" className="hover:text-[#1a91f0] transition-colors">
              Templates
            </Link>
            <Link href="/resume-examples" className="hover:text-[#1a91f0] transition-colors">
              Resume Examples
            </Link>
            <Link href="/resume-checker" className="hover:text-[#1a91f0] transition-colors">
              Resume Checker
            </Link>
            <Link href="/resume-help" className="hover:text-[#1a91f0] transition-colors">
              Resume Help
            </Link>
            <Link href="/jobs" className="text-[#1a91f0] font-bold">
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
              href="/jobs"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-[#1a91f0] bg-[#1a91f0]/10"
            >
              <Briefcase size={15} /> Rwanda &amp; Global Jobs + Tracker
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

      {/* Hero + 2-Tab Switcher */}
      <header
        className={`border-b transition-colors ${
          dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/90"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-3xl space-y-2.5">
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${
                  dark
                    ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                    : "bg-emerald-50 border-emerald-200 text-emerald-700"
                }`}
              >
                <Sparkles size={13} /> Rwanda &amp; Global Auto-Updating Job Feeds + Personal Tracker
              </div>
              <h1
                className={`text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-tight ${headingColor}`}
              >
                Rwanda &amp; Global <span className="text-[#1a91f0]">Jobs &amp; Tracker</span>
              </h1>
              <p className={`text-sm sm:text-base leading-relaxed ${bodyColor}`}>
                Browse fresh Rwanda and worldwide remote openings, save roles to your personal Kanban tracker in one click, and move applications from Saved to Offer.
              </p>
            </div>

            {/* Clean 2-Tab Switcher: Browse Jobs vs My Tracker (N) */}
            <div
              role="tablist"
              aria-label="Jobs workspace view"
              className={`inline-flex p-1.5 rounded-xl border self-start lg:self-end shrink-0 ${
                dark ? "bg-slate-950 border-slate-800" : "bg-[#eff2f9] border-[#dce5f4]"
              }`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "browse"}
                onClick={() => setActiveTab("browse")}
                className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
                  activeTab === "browse"
                    ? "bg-[#1a91f0] text-white shadow-xs"
                    : dark
                    ? "text-slate-300 hover:text-white"
                    : "text-[#1e2532] hover:text-[#1a91f0]"
                }`}
              >
                <Briefcase size={15} />
                Browse Jobs
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "tracker"}
                onClick={() => setActiveTab("tracker")}
                className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
                  activeTab === "tracker"
                    ? "bg-[#1a91f0] text-white shadow-xs"
                    : dark
                    ? "text-slate-300 hover:text-white"
                    : "text-[#1e2532] hover:text-[#1a91f0]"
                }`}
              >
                <Kanban size={15} />
                My Tracker
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-black tabular-nums ${
                    activeTab === "tracker"
                      ? "bg-white/20 text-white"
                      : dark
                      ? "bg-slate-800 text-slate-200"
                      : "bg-white text-[#1a91f0]"
                  }`}
                >
                  {trackedJobs.length}
                </span>
              </button>
            </div>
          </div>

          {/* Search & Region Controls (only shown in Browse Jobs tab) */}
          {activeTab === "browse" && (
            <div className="space-y-4 pt-1">
              <form
                onSubmit={handleSearchSubmit}
                className="flex flex-col sm:flex-row gap-2.5 max-w-2xl"
              >
                <div className="relative flex-1">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1a91f0]"
                  />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search role, company, or skill (e.g. Kigali, Analyst, Engineer, Finance)..."
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1a91f0]/30 focus:border-[#1a91f0] ${
                      dark
                        ? "bg-slate-950 border-slate-700 text-white placeholder:text-slate-400"
                        : "bg-[#eff2f9]/60 focus:bg-white border-slate-200 text-[#1e2532] placeholder:text-slate-400"
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shrink-0 transition-colors"
                >
                  <Search size={15} /> Search Jobs
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: "all", label: `All Jobs (${counts.total})` },
                  { id: "rwanda", label: `Rwanda Jobs (${counts.rwanda})` },
                  { id: "remote", label: `Global Remote (${counts.remote})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      const next = tab.id as "all" | "rwanda" | "remote";
                      setRegion(next);
                      fetchJobs(search, next);
                    }}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                      region === tab.id
                        ? "bg-[#1a91f0] text-white border-[#1a91f0] shadow-xs"
                        : dark
                        ? "bg-slate-800 border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                        : "bg-[#eff2f9] border-transparent text-[#1e2532] hover:border-[#1a91f0]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      {activeTab === "tracker" ? (
        <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-10">
          <JobTrackerBoard
            items={trackedJobs}
            dark={dark}
            onAddManual={handleAddManualJob}
            onUpdateStatus={handleUpdateStatus}
            onUpdateNotes={handleUpdateNotes}
            onDelete={handleDeleteTracked}
            onLoadSamples={handleLoadSamples}
            onBrowseJobs={() => setActiveTab("browse")}
          />
        </main>
      ) : (
        <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-10 grid lg:grid-cols-12 gap-8 items-start">
          {/* Left: Live Jobs Feed */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className={`text-xs font-bold ${bodyColor}`}>
                {loading
                  ? "Syncing Rwanda & global feeds..."
                  : `Showing ${jobs.length} active openings`}
                {updatedAt && !loading
                  ? ` · Updated ${new Date(updatedAt).toLocaleTimeString()}`
                  : ""}
              </p>
              <button
                type="button"
                onClick={() => fetchJobs(search, region)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#1a91f0] hover:underline"
              >
                <RefreshCw size={12} className={loading ? "animate-spin" : ""} /> Refresh
              </button>
            </div>

            {error && (
              <div
                className={`rounded-2xl border p-5 text-sm ${
                  dark
                    ? "bg-amber-950/50 border-amber-800 text-amber-200"
                    : "bg-amber-50 border-amber-200 text-amber-900"
                }`}
              >
                {error} Use the Rwanda &amp; Global job board links on the right to continue browsing.
              </div>
            )}

            {!loading && !error && jobs.length === 0 && (
              <div className={`rounded-2xl border p-10 text-center space-y-2 ${cardSurface}`}>
                <p className={`text-base font-extrabold ${headingColor}`}>
                  No exact matches for &ldquo;{search}&rdquo;
                </p>
                <p className={`text-xs ${bodyColor}`}>
                  Try clearing the search box or switching between Rwanda Jobs and Global Remote.
                </p>
              </div>
            )}

            <div className="space-y-4">
              {jobs.map((job) => {
                const alreadySaved = isJobAlreadySaved(trackedJobs, job);
                return (
                  <div
                    key={job.id}
                    className={`rounded-2xl border hover:border-[#1a91f0] transition-all p-5 sm:p-6 space-y-3 shadow-xs ${cardSurface}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div>
                        <h2
                          className={`text-base sm:text-lg font-extrabold leading-snug ${headingColor}`}
                        >
                          {job.title}
                        </h2>
                        <div
                          className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs mt-1 ${bodyColor}`}
                        >
                          <span className={`font-bold inline-flex items-center gap-1 ${headingColor}`}>
                            <Building2 size={12} className="text-[#1a91f0]" /> {job.company}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={12} /> {job.location}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} /> {new Date(job.publishedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 self-start shrink-0">
                        <span
                          className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                            job.region === "rwanda"
                              ? dark
                                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/35"
                                : "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : dark
                              ? "bg-[#1a91f0]/15 text-[#7ac5ff] border-[#1a91f0]/35"
                              : "bg-[#1a91f0]/10 text-[#117dd3] border-[#1a91f0]/25"
                          }`}
                        >
                          {job.region === "rwanda" ? "Rwanda" : job.source}
                        </span>
                      </div>
                    </div>

                    <p className={`text-xs sm:text-sm leading-relaxed ${bodyColor}`}>
                      {job.snippet}
                    </p>

                    <div
                      className={`pt-3 border-t flex flex-wrap items-center justify-between gap-2 ${
                        dark ? "border-slate-800" : "border-slate-100"
                      }`}
                    >
                      <span className={`text-[11px] font-semibold capitalize ${bodyColor}`}>
                        {job.jobType}{" "}
                        {job.salary !== "Not listed" && job.salary !== "See posting"
                          ? `· ${job.salary}`
                          : ""}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveJobFromFeed(job)}
                          className={`px-3.5 py-2 rounded-[5px] border text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                            alreadySaved
                              ? dark
                                ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30"
                                : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                              : dark
                              ? "bg-slate-800 border-slate-700 text-slate-200 hover:border-[#1a91f0] hover:text-[#7ac5ff]"
                              : "bg-[#eff2f9] border-transparent text-[#1e2532] hover:border-[#1a91f0] hover:text-[#117dd3]"
                          }`}
                        >
                          {alreadySaved ? (
                            <>
                              <Check size={13} strokeWidth={3} /> Saved
                            </>
                          ) : (
                            <>
                              <Bookmark size={12} /> Save to Tracker
                            </>
                          )}
                        </button>
                        <Link
                          href="/"
                          className={`px-3.5 py-2 rounded-[5px] border text-xs font-bold transition-colors ${
                            dark
                              ? "border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                              : "border-slate-200 text-[#1e2532] hover:border-[#1a91f0] hover:text-[#1a91f0]"
                          }`}
                        >
                          Tailor Resume
                        </Link>
                        <a
                          href={job.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                        >
                          Apply Now <ExternalLink size={12} />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Rwanda Portals + Job-Landing Waitlist */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Rwanda & Global Portals */}
            <div className={`rounded-2xl border p-5 space-y-3 ${cardSurface}`}>
              <h3 className={`text-sm font-extrabold flex items-center gap-2 ${headingColor}`}>
                <Globe size={16} className="text-[#1a91f0]" /> Top Rwanda &amp; Global Portals
              </h3>
              <div className="space-y-2">
                {[
                  {
                    name: "Job in Rwanda (Local Jobs & Tenders)",
                    url: "https://www.jobinrwanda.com/",
                  },
                  {
                    name: "The New Times Jobs (Rwanda)",
                    url: "https://jobs.newtimes.co.rw/jobs/search",
                  },
                  {
                    name: "MIFOTRA E-Recruitment (Public Sector)",
                    url: "https://recruitment.mifotra.gov.rw/",
                  },
                  { name: "Kora Job Portal (Rwanda)", url: "https://kora.rw/" },
                  {
                    name: "LinkedIn Jobs (Rwanda)",
                    url: `https://www.linkedin.com/jobs/search/?keywords=${encodedQuery}&location=Rwanda`,
                  },
                  {
                    name: "ReliefWeb Rwanda",
                    url: "https://reliefweb.int/jobs?list=Rwanda%20Jobs&advanced-search=%28C198%29",
                  },
                ].map((board) => (
                  <a
                    key={board.name}
                    href={board.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center justify-between p-3 rounded-xl border text-xs font-bold transition-colors ${
                      dark
                        ? "border-slate-800 bg-slate-950/60 text-slate-200 hover:border-[#1a91f0]"
                        : "border-slate-200 text-[#1e2532] hover:border-[#1a91f0]"
                    }`}
                  >
                    <span>{board.name}</span>
                    <ExternalLink size={13} className="text-slate-400 shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            {/* Job-Landing Help Waitlist Form */}
            <section
              id="waitlist"
              className="bg-[#0f141e] text-white rounded-3xl p-6 space-y-4 shadow-lg border border-slate-800"
            >
              <div className="space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                  1-on-1 Career Support
                </span>
                <h3 className="text-xl font-extrabold leading-snug">
                  Join the Job-Landing Help Waitlist
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Register below if you want direct help improving your resume, preparing for interviews, and finding matching roles in Rwanda or remotely.
                </p>
              </div>

              <form onSubmit={handleWaitlistSubmit} className="space-y-3">
                <input
                  required
                  value={wlName}
                  onChange={(e) => setWlName(e.target.value)}
                  placeholder="Full Name *"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1a91f0] ${
                    dark
                      ? "bg-slate-800/95 border-slate-700 text-slate-100 placeholder:text-slate-400"
                      : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
                  }`}
                />
                <input
                  type="email"
                  required
                  value={wlEmail}
                  onChange={(e) => setWlEmail(e.target.value)}
                  placeholder="Email Address *"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1a91f0] ${
                    dark
                      ? "bg-slate-800/95 border-slate-700 text-slate-100 placeholder:text-slate-400"
                      : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
                  }`}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={wlPhone}
                    onChange={(e) => setWlPhone(e.target.value)}
                    placeholder="WhatsApp / Phone"
                    className={`w-full px-3 py-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#1a91f0] ${
                      dark
                        ? "bg-slate-800/95 border-slate-700 text-slate-100 placeholder:text-slate-400"
                        : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
                    }`}
                  />
                  <input
                    value={wlLocation}
                    onChange={(e) => setWlLocation(e.target.value)}
                    placeholder="City / Country"
                    className={`w-full px-3 py-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#1a91f0] ${
                      dark
                        ? "bg-slate-800/95 border-slate-700 text-slate-100 placeholder:text-slate-400"
                        : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
                    }`}
                  />
                </div>
                <input
                  required
                  value={wlRole}
                  onChange={(e) => setWlRole(e.target.value)}
                  placeholder="Target Job Role (e.g. Data Analyst, Finance) *"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1a91f0] ${
                    dark
                      ? "bg-slate-800/95 border-slate-700 text-slate-100 placeholder:text-slate-400"
                      : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
                  }`}
                />
                <select
                  value={wlLevel}
                  onChange={(e) => setWlLevel(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#1a91f0] ${
                    dark
                      ? "bg-slate-800/95 border-slate-700 text-slate-100"
                      : "bg-white border-slate-200 text-slate-900"
                  }`}
                >
                  <option>Student / Internship</option>
                  <option>Entry-Level / Graduate</option>
                  <option>Mid-Level (2–5 Years)</option>
                  <option>Senior / Management</option>
                </select>
                <select
                  value={wlHelp}
                  onChange={(e) => setWlHelp(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#1a91f0] ${
                    dark
                      ? "bg-slate-800/95 border-slate-700 text-slate-100"
                      : "bg-white border-slate-200 text-slate-900"
                  }`}
                >
                  <option>Full Job-Landing Support (Resume + Alerts + Prep)</option>
                  <option>Resume &amp; Cover Letter Review</option>
                  <option>Interview Preparation &amp; Mock Practice</option>
                  <option>Rwanda &amp; Remote Job Matching</option>
                </select>
                <textarea
                  rows={2}
                  value={wlNotes}
                  onChange={(e) => setWlNotes(e.target.value)}
                  placeholder="Anything else we should know? (Optional)"
                  className={`w-full p-3 rounded-xl border text-xs resize-none focus:outline-none focus:ring-2 focus:ring-[#1a91f0] ${
                    dark
                      ? "bg-slate-800/95 border-slate-700 text-slate-100 placeholder:text-slate-400"
                      : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
                  }`}
                />
                <button
                  type="submit"
                  disabled={wlLoading}
                  className="w-full py-3 rounded-[5px] bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors"
                >
                  <Send size={14} /> {wlLoading ? "Registering..." : "Register for Job-Landing Help"}
                </button>
              </form>

              {wlStatus && (
                <div
                  className={`rounded-xl p-3 text-xs font-semibold flex items-start gap-2 ${
                    wlStatus.ok
                      ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30"
                      : "bg-red-500/20 text-red-200 border border-red-400/30"
                  }`}
                >
                  <CheckCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{wlStatus.text}</span>
                </div>
              )}
            </section>
          </aside>
        </main>
      )}

      {/* Shared Dark 5-Column Footer (#0f141e) */}
      <div className="mt-8">
        <DarkSiteFooter />
      </div>
    </div>
  );
}
