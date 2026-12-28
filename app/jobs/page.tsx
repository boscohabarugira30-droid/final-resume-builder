"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  FileText,
  ArrowLeft,
  Search,
  Briefcase,
  MapPin,
  Clock,
  ExternalLink,
  RefreshCw,
  BookOpen,
  CheckCircle,
  Sparkles,
  Globe,
  Building2,
  UserCheck,
  Send,
  LogIn,
} from "lucide-react";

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

export default function LiveJobsPage() {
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 font-black text-base sm:text-lg tracking-tight">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <FileText size={16} />
            </div>
            <span>
              Bosco<span className="text-blue-600">Resume</span>
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/" className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-blue-600 px-2 py-1.5">
              <ArrowLeft size={14} /> Builder
            </Link>
            <Link href="/resume-checker" className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:border-blue-500 text-xs font-bold">
              Resume Checker
            </Link>
            <Link href="/resume-help" className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:border-blue-500 text-xs font-bold">
              <BookOpen size={13} /> Resume Help
            </Link>
            <a href="#waitlist" className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
              <UserCheck size={13} /> Join Job Waitlist
            </a>
            <Link href="/login" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
              <LogIn size={13} /> Sign In
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero & Search */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-6">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              <Sparkles size={13} /> Rwanda &amp; Global Auto-Updating Job Feeds
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900">
              Rwanda &amp; Global Live Job Openings
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Fresh openings in Rwanda and worldwide remote roles—automatically synced from live feeds. Need personal help landing a role? Register for our Job-Landing Waitlist below.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5 max-w-2xl">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search role, company, or skill (e.g. Kigali, Analyst, Engineer, Finance)..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shrink-0"
            >
              <Search size={15} /> Search Jobs
            </button>
          </form>

          {/* Region Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: `All Jobs (${counts.total})` },
              { id: "rwanda", label: `🇷🇼 Rwanda Jobs (${counts.rwanda})` },
              { id: "remote", label: `🌍 Global Remote (${counts.remote})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  const next = tab.id as "all" | "rwanda" | "remote";
                  setRegion(next);
                  fetchJobs(search, next);
                }}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                  region === tab.id
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-10 grid lg:grid-cols-12 gap-8 items-start">
        {/* Left: Live Jobs Feed */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-slate-500">
              {loading ? "Syncing Rwanda & global feeds..." : `Showing ${jobs.length} active openings`}
              {updatedAt && !loading ? ` · Updated ${new Date(updatedAt).toLocaleTimeString()}` : ""}
            </p>
            <button
              type="button"
              onClick={() => fetchJobs(search, region)}
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
            >
              <RefreshCw size={12} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
          </div>

          {error && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 text-sm text-amber-900">
              {error} Use the Rwanda &amp; Global job board links on the right to continue browsing.
            </div>
          )}

          {!loading && !error && jobs.length === 0 && (
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-2">
              <p className="text-base font-black">No exact matches for &ldquo;{search}&rdquo;</p>
              <p className="text-xs text-slate-500">Try clearing the search box or switching between Rwanda Jobs and Global Remote.</p>
            </div>
          )}

          <div className="space-y-4">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-2xl border border-slate-200 hover:border-blue-500 transition-all p-5 sm:p-6 space-y-3 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                      {job.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1">
                      <span className="font-bold text-slate-700 inline-flex items-center gap-1">
                        <Building2 size={12} /> {job.company}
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
                      className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                        job.region === "rwanda"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {job.region === "rwanda" ? "Rwanda" : job.source}
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{job.snippet}</p>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-500 capitalize">
                    {job.jobType} {job.salary !== "Not listed" && job.salary !== "See posting" ? `· ${job.salary}` : ""}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      href="/"
                      className="px-3.5 py-2 rounded-xl border border-slate-200 hover:border-blue-500 text-xs font-bold text-slate-700"
                    >
                      Tailor Resume
                    </Link>
                    <a
                      href={job.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      Apply Now <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Rwanda Portals + Job-Landing Waitlist */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Rwanda & Global Portals */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-black flex items-center gap-2">
              <Globe size={16} className="text-blue-600" /> Top Rwanda &amp; Global Portals
            </h3>
            <div className="space-y-2">
              {[
                { name: "Job in Rwanda (Local Jobs & Tenders)", url: "https://www.jobinrwanda.com/" },
                { name: "The New Times Jobs (Rwanda)", url: "https://jobs.newtimes.co.rw/jobs/search" },
                { name: "MIFOTRA E-Recruitment (Public Sector)", url: "https://recruitment.mifotra.gov.rw/" },
                { name: "Kora Job Portal (Rwanda)", url: "https://kora.rw/" },
                { name: "LinkedIn Jobs (Rwanda)", url: `https://www.linkedin.com/jobs/search/?keywords=${encodedQuery}&location=Rwanda` },
                { name: "ReliefWeb Rwanda", url: "https://reliefweb.int/jobs?list=Rwanda%20Jobs&advanced-search=%28C198%29" },
              ].map((board) => (
                <a
                  key={board.name}
                  href={board.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-blue-500 text-xs font-bold text-slate-800 transition-colors"
                >
                  <span>{board.name}</span>
                  <ExternalLink size={13} className="text-slate-400 shrink-0" />
                </a>
              ))}
            </div>
          </div>

          {/* Job-Landing Help Waitlist Form */}
          <section id="waitlist" className="bg-slate-900 text-white rounded-3xl p-6 space-y-4 shadow-lg">
            <div className="space-y-1.5">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                1-on-1 Career Support
              </span>
              <h3 className="text-xl font-black leading-snug">
                Join the Job-Landing Help Waitlist
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Register below if you want direct help improving your resume, preparing for interviews, and finding matching roles in Rwanda or remotely.
              </p>
            </div>

            <form onSubmit={handleWaitlistSubmit} className="space-y-3 text-slate-900">
              <input
                required
                value={wlName}
                onChange={(e) => setWlName(e.target.value)}
                placeholder="Full Name *"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <input
                type="email"
                required
                value={wlEmail}
                onChange={(e) => setWlEmail(e.target.value)}
                placeholder="Email Address *"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={wlPhone}
                  onChange={(e) => setWlPhone(e.target.value)}
                  placeholder="WhatsApp / Phone"
                  className="w-full px-3 py-2.5 rounded-xl bg-white text-xs focus:outline-none"
                />
                <input
                  value={wlLocation}
                  onChange={(e) => setWlLocation(e.target.value)}
                  placeholder="City / Country"
                  className="w-full px-3 py-2.5 rounded-xl bg-white text-xs focus:outline-none"
                />
              </div>
              <input
                required
                value={wlRole}
                onChange={(e) => setWlRole(e.target.value)}
                placeholder="Target Job Role (e.g. Data Analyst, Finance) *"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <select
                value={wlLevel}
                onChange={(e) => setWlLevel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white text-xs font-semibold focus:outline-none"
              >
                <option>Student / Internship</option>
                <option>Entry-Level / Graduate</option>
                <option>Mid-Level (2–5 Years)</option>
                <option>Senior / Management</option>
              </select>
              <select
                value={wlHelp}
                onChange={(e) => setWlHelp(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white text-xs font-semibold focus:outline-none"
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
                className="w-full p-3 rounded-xl bg-white text-xs resize-none focus:outline-none"
              />
              <button
                type="submit"
                disabled={wlLoading}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors"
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
    </div>
  );
}
