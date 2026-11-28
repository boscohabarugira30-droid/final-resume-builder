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
} from "lucide-react";

interface JobItem {
  id: string;
  title: string;
  company: string;
  category: string;
  location: string;
  jobType: string;
  salary: string;
  publishedAt: string;
  url: string;
  tags: string[];
  snippet: string;
}

const JOB_CATEGORIES = [
  { id: "all", label: "All Roles" },
  { id: "data", label: "Data & Analytics" },
  { id: "software-dev", label: "Software Dev" },
  { id: "marketing", label: "Marketing" },
  { id: "customer-support", label: "Customer Support" },
  { id: "product", label: "Product" },
  { id: "finance-legal", label: "Finance & Ops" },
];

export default function LiveJobsPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const fetchJobs = useCallback(async (q: string, cat: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("search", q.trim());
      if (cat && cat !== "all") params.set("category", cat);
      const res = await fetch(`/api/jobs?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load jobs");
      setJobs(json.jobs || []);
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
    fetchJobs(search, category);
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
            <Link href="/" className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-blue-600 px-2.5 py-1.5">
              <ArrowLeft size={14} /> Builder
            </Link>
            <Link href="/resume-help" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:border-blue-500 text-xs font-bold">
              <BookOpen size={13} /> Resume Help
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero & Search Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-6">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              <Sparkles size={13} /> Live Auto-Updating Job Feed
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900">
              Real Job Openings &amp; Job-Landing Hub
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Browse live remote opportunities updated automatically, or launch pre-filled local &amp; international searches—then tailor your resume before applying.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5 max-w-2xl">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search job title or skill (e.g. Data Analyst, React, Support)..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shrink-0"
            >
              <Search size={15} /> Search Live Jobs
            </button>
          </form>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {JOB_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(cat.id);
                  fetchJobs(search, cat.id);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  category === cat.id
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-10 grid lg:grid-cols-12 gap-8 items-start">
        {/* Left: Live Job Feed */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-slate-500">
              {loading ? "Fetching latest openings..." : `Showing ${jobs.length} live openings`}
              {updatedAt && !loading ? ` · Synced ${new Date(updatedAt).toLocaleTimeString()}` : ""}
            </p>
            <button
              type="button"
              onClick={() => fetchJobs(search, category)}
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
            >
              <RefreshCw size={12} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
          </div>

          {error && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 text-sm text-amber-900">
              {error} You can still use the Regional &amp; Global Job Search launchers on the right.
            </div>
          )}

          {!loading && !error && jobs.length === 0 && (
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-2">
              <p className="text-base font-black">No live remote matches for &ldquo;{search}&rdquo;</p>
              <p className="text-xs text-slate-500">Try a broader keyword like &ldquo;Analyst&rdquo;, &ldquo;Engineer&rdquo;, or &ldquo;Marketing&rdquo;, or check the regional boards on the right.</p>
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
                  <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 self-start shrink-0">
                    {job.category}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{job.snippet}</p>

                {job.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {job.tags.map((tag) => (
                      <span key={tag} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-500 capitalize">
                    {job.jobType} {job.salary !== "Not listed" ? `· ${job.salary}` : ""}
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

        {/* Right: Regional Boards + Job-Landing Playbook */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-black flex items-center gap-2">
              <Globe size={16} className="text-blue-600" /> Local &amp; Global Job Boards
            </h3>
            <p className="text-xs text-slate-500">
              Launch pre-filled searches for <strong>{search.trim() || "Data Analyst"}</strong> across regional and global platforms:
            </p>
            <div className="space-y-2">
              {[
                { name: "LinkedIn Jobs", url: `https://www.linkedin.com/jobs/search/?keywords=${encodedQuery}` },
                { name: "Job in Rwanda", url: "https://www.jobinrwanda.com/" },
                { name: "ReliefWeb (NGO & Impact)", url: `https://reliefweb.int/jobs?search=${encodedQuery}` },
                { name: "Indeed Global", url: `https://www.indeed.com/jobs?q=${encodedQuery}` },
                { name: "Wellfound (Startups)", url: "https://wellfound.com/jobs" },
              ].map((board) => (
                <a
                  key={board.name}
                  href={board.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-blue-500 text-xs font-bold text-slate-800 transition-colors"
                >
                  <span>{board.name}</span>
                  <ExternalLink size={13} className="text-slate-400" />
                </a>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 text-white rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-black flex items-center gap-2">
              <Briefcase size={16} className="text-blue-400" /> How to Land the Job
            </h3>
            <ol className="space-y-2.5 text-xs text-slate-200">
              <li className="flex items-start gap-2">
                <CheckCircle size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                <span><strong>Copy the job description</strong> and run it through the Bosco Resume ATS Keyword Checker.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                <span><strong>Match your top 3 bullets</strong> to the exact problems the company needs solved.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                <span><strong>Attach a short 4-paragraph cover letter</strong> using our Cover Letter Studio.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                <span><strong>Follow up in 5–7 days</strong> with a polite note to the hiring manager.</span>
              </li>
            </ol>
            <Link
              href="/resume-help"
              className="block w-full text-center py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
            >
              Read Full Job-Landing Guides
            </Link>
          </div>
        </aside>
      </main>
    </div>
  );
}
