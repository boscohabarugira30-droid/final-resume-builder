"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  FileText,
  ArrowLeft,
  Search,
  BookOpen,
  Clock,
  CheckCircle,
  XCircle,
  ChevronRight,
  X,
  Sparkles,
  Layout,
  Briefcase,
  Target,
  Lightbulb,
} from "lucide-react";

type GuideCategory =
  | "All Posts"
  | "Build Your Resume"
  | "Resume vs Portfolio"
  | "Cover Letters"
  | "Land the Job"
  | "Interviews";

interface GuideArticle {
  id: string;
  title: string;
  category: Exclude<GuideCategory, "All Posts">;
  readTime: string;
  summary: string;
  accent: string;
  visualType?: "resume-vs-portfolio" | "spacing" | "car-method" | "standard";
  sections: { heading: string; body: string; bullets?: string[] }[];
  doList?: string[];
  dontList?: string[];
}

const CATEGORIES: GuideCategory[] = [
  "All Posts",
  "Build Your Resume",
  "Resume vs Portfolio",
  "Cover Letters",
  "Land the Job",
  "Interviews",
];

const GUIDES: GuideArticle[] = [
  {
    id: "resume-vs-portfolio",
    title: "Resume vs. Portfolio: The Exact Difference and How to Link Both",
    category: "Resume vs Portfolio",
    readTime: "6 min read",
    summary:
      "Understand when employers want a 1-page resume, when they expect a live portfolio, and how to connect them cleanly with links and QR codes.",
    accent: "#1e40af",
    visualType: "resume-vs-portfolio",
    sections: [
      {
        heading: "What a Resume Does vs. What a Portfolio Does",
        body: "Your resume is a structured 1-to-2 page summary of your career timeline, qualifications, and measurable impact. Your portfolio is visual or interactive proof of the actual work you built—dashboards, code repositories, hardware prototypes, designs, or writing samples.",
        bullets: [
          "Resume = Scannable overview (Who you are, where you worked, what you achieved).",
          "Portfolio = Deep evidence (Live demos, case studies, GitHub repos, before/after results).",
          "Best strategy: Keep your resume clean and concise, then place your portfolio URL in the header so interested recruiters can explore deeper.",
        ],
      },
      {
        heading: "How to Link Your Portfolio on Your Resume",
        body: "Put a short, clean link (like yourname.dev or github.com/yourname) right next to your email and LinkedIn in the header. For print or in-person career fairs, you can also enable the QR Code toggle in Bosco Resume.",
      },
    ],
    doList: [
      "Feature 3–5 of your strongest, working projects with clear problem-and-result notes.",
      "Test every link in your exported PDF before sending an application.",
    ],
    dontList: [
      "Do not paste giant screenshots into your resume—link to your portfolio instead.",
      "Do not link to broken pages or unfinished placeholder sites.",
    ],
  },
  {
    id: "car-method-resume",
    title: "The CAR Method for Resume Bullets: Challenge, Action, Result",
    category: "Build Your Resume",
    readTime: "5 min read",
    summary:
      "Turn boring job-description duties into sharp, high-impact bullet points without inventing fake numbers.",
    accent: "#0f766e",
    visualType: "car-method",
    sections: [
      {
        heading: "How the CAR Formula Works",
        body: "Instead of listing what you were 'responsible for', structure each experience bullet around three parts: the Challenge you faced, the Action you took, and the Result you delivered.",
        bullets: [
          "Weak: Responsible for managing spreadsheets and cleaning contact lists.",
          "Strong (CAR): Audited a 4,000-row member directory, built validation rules in Google Sheets, and removed duplicate entries to improve campaign delivery.",
        ],
      },
      {
        heading: "What If You Don't Have Exact Percentages?",
        body: "Never fabricate metrics. Use honest scope instead: team size, frequency (weekly/monthly), tool names, or the specific bottleneck you removed.",
      },
    ],
    doList: [
      "Start every bullet with a strong action verb (Built, Audited, Designed, Coordinated).",
      "Keep each bullet to 1–2 crisp lines.",
    ],
    dontList: [
      "Avoid repeating 'Responsible for' or 'Helped with' on every line.",
    ],
  },
  {
    id: "resume-spacing-guide",
    title: "Resume Spacing: Margins, Line Height, and White Space Guide",
    category: "Build Your Resume",
    readTime: "4 min read",
    summary:
      "Recruiters skim resumes in seconds. Learn the exact spacing rules that make your layout effortless to read on screen and in print.",
    accent: "#6b21a8",
    visualType: "spacing",
    sections: [
      {
        heading: "Why White Space Beats Cramming Everything In",
        body: "A cramped wall of 8pt text signals poor prioritization. Clean margins, consistent spacing between sections, and short bullet lists guide the reader's eye straight to your best achievements.",
        bullets: [
          "Font size: 10pt–11.5pt for body text, 12pt–14pt for section headings, 20pt–26pt for your name.",
          "Margins: Use Balanced or Spacious density when under 1 page; switch to Compact only if a few lines spill onto page 2.",
          "Section separation: Always leave slightly more space above a section heading than below it.",
        ],
      },
    ],
  },
  {
    id: "how-to-land-a-job-playbook",
    title: "How to Land a Job Faster: A 5-Step Modern Application System",
    category: "Land the Job",
    readTime: "7 min read",
    summary:
      "Sending 100 identical resumes rarely works. Use this structured 5-step system to get more interviews from fewer, higher-quality applications.",
    accent: "#c2410c",
    visualType: "standard",
    sections: [
      {
        heading: "Step 1: Narrow Down to 2–3 Clear Target Roles",
        body: "Pick specific titles that match your real background (for example, Data Analyst or Operations Coordinator) so your summary and skills speak directly to what hiring managers search for.",
      },
      {
        heading: "Step 2: Tailor Your Top Third for Each Posting",
        body: "You do not need to rewrite your entire resume every time. Focus on aligning your target title, 2-sentence summary, and top 6 skills with the real keywords in the job description.",
      },
      {
        heading: "Step 3: Apply Early & Follow Up Politely",
        body: "Jobs posted within the last 48–72 hours have far fewer applicants. After applying, send a short, respectful message to the recruiter or hiring lead on LinkedIn mentioning one relevant project.",
      },
      {
        heading: "Step 4: Track Every Application",
        body: "Keep a simple log of the company, role, date applied, resume version used, and follow-up date so you never get caught off guard when an employer calls.",
      },
    ],
  },
  {
    id: "how-many-jobs-to-list",
    title: "How Many Jobs Should You List on a Resume?",
    category: "Build Your Resume",
    readTime: "4 min read",
    summary:
      "Know what to keep, what to summarize, and what to leave off based on whether you are a student, career changer, or experienced professional.",
    accent: "#065f46",
    visualType: "standard",
    sections: [
      {
        heading: "Focus on Relevance, Not Every Job You Ever Held",
        body: "Early-career applicants should include internships, part-time roles, volunteering, and major academic or personal projects. Experienced professionals should focus on the last 10–12 years of relevant roles.",
        bullets: [
          "0–3 years experience: 1 page, 2–4 relevant roles/internships/projects.",
          "4–10 years experience: 1–2 pages, 3–5 most relevant positions with strongest impact.",
        ],
      },
    ],
  },
  {
    id: "cover-letter-structure",
    title: "How to Write a Short Cover Letter Recruiters Actually Read",
    category: "Cover Letters",
    readTime: "5 min read",
    summary:
      "Skip stiff 500-word essays. Use this 4-paragraph structure to connect your real experience directly to the employer's goals.",
    accent: "#0369a1",
    visualType: "standard",
    sections: [
      {
        heading: "The 4-Paragraph Framework (200–300 Words Total)",
        body: "A great cover letter complements your resume instead of repeating it word for word.",
        bullets: [
          "Paragraph 1 (Hook): Name the exact role and one honest reason you are interested in the company.",
          "Paragraph 2 (Proof): Highlight 1–2 real projects or results that match their core needs.",
          "Paragraph 3 (Fit): Explain how your working style and skills help their team immediately.",
          "Paragraph 4 (Close): Thank them clearly and invite a conversation.",
        ],
      },
    ],
  },
  {
    id: "interview-prep-basics",
    title: "Interview Preparation: Answering 'Tell Me About Yourself' & Behavioral Questions",
    category: "Interviews",
    readTime: "6 min read",
    summary:
      "Prepare clear 90-second introductions and structured STAR stories so you walk into every interview calm and ready.",
    accent: "#991b1b",
    visualType: "standard",
    sections: [
      {
        heading: "The Present → Past → Future Formula",
        body: "When asked 'Tell me about yourself', avoid reading your resume chronologically from high school. Use 3 crisp beats:",
        bullets: [
          "Present: What you currently do and your core strengths.",
          "Past: 1–2 key experiences or projects that built those strengths.",
          "Future: Why this specific role and company are the natural next step.",
        ],
      },
      {
        heading: "Prepare 4 Reusable Stories Before Any Interview",
        body: "Write short notes for: (1) a project you are proud of, (2) a problem you debugged or fixed under pressure, (3) a time you worked with a team or stakeholder, and (4) something new you taught yourself quickly.",
      },
    ],
  },
];

// Clean visual reference cards (no broken external images)
function GuideVisualPreview({ type, accent }: { type?: GuideArticle["visualType"]; accent: string }) {
  if (type === "resume-vs-portfolio") {
    return (
      <div className="h-36 rounded-xl bg-slate-100 p-3 flex items-center justify-center gap-3 overflow-hidden border border-slate-200">
        <div className="w-24 h-28 bg-white rounded-lg shadow-sm border border-slate-200 p-2 flex flex-col gap-1.5">
          <div className="h-2 w-12 rounded" style={{ backgroundColor: accent }} />
          <div className="h-1 w-16 rounded bg-slate-200" />
          <div className="h-1 w-full rounded bg-slate-200 mt-1" />
          <div className="h-1 w-4/5 rounded bg-slate-200" />
          <div className="h-1 w-full rounded bg-slate-200" />
          <span className="mt-auto text-[8px] font-black uppercase text-slate-400">1-Page Resume</span>
        </div>
        <span className="text-[10px] font-black text-slate-400">VS</span>
        <div className="w-28 h-28 bg-slate-900 rounded-lg shadow-sm p-2 flex flex-col gap-1.5 text-white">
          <div className="flex gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          </div>
          <div className="grid grid-cols-2 gap-1 mt-1 flex-1">
            <div className="rounded bg-blue-500/30 border border-blue-400/40" />
            <div className="rounded bg-emerald-500/30 border border-emerald-400/40" />
          </div>
          <span className="text-[8px] font-black uppercase text-slate-300">Live Portfolio</span>
        </div>
      </div>
    );
  }

  if (type === "spacing") {
    return (
      <div className="h-36 rounded-xl bg-slate-100 p-3 flex items-center justify-center gap-4 border border-slate-200">
        <div className="w-24 h-28 bg-white rounded-lg border border-red-200 p-1.5 flex flex-col justify-between">
          <div className="space-y-0.5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-1 w-full bg-slate-300 rounded-xs" />
            ))}
          </div>
          <span className="text-[8px] font-bold text-red-600 flex items-center gap-0.5">
            <XCircle size={9} /> Too Cramped
          </span>
        </div>
        <div className="w-24 h-28 bg-white rounded-lg border border-emerald-300 p-2.5 flex flex-col justify-between shadow-sm">
          <div className="space-y-2">
            <div className="h-1.5 w-10 rounded" style={{ backgroundColor: accent }} />
            <div className="space-y-1">
              <div className="h-1 w-full bg-slate-200 rounded" />
              <div className="h-1 w-4/5 bg-slate-200 rounded" />
            </div>
            <div className="h-1.5 w-12 rounded bg-slate-300" />
          </div>
          <span className="text-[8px] font-bold text-emerald-700 flex items-center gap-0.5">
            <CheckCircle size={9} /> Clean Air
          </span>
        </div>
      </div>
    );
  }

  if (type === "car-method") {
    return (
      <div className="h-36 rounded-xl bg-slate-100 p-3 flex flex-col justify-center gap-2 border border-slate-200">
        {[
          { letter: "C", label: "Challenge", desc: "What problem existed?" },
          { letter: "A", label: "Action", desc: "What did you build or fix?" },
          { letter: "R", label: "Result", desc: "What changed after?" },
        ].map((step) => (
          <div key={step.letter} className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
            <span className="w-5 h-5 rounded text-[10px] font-black text-white flex items-center justify-center shrink-0" style={{ backgroundColor: accent }}>
              {step.letter}
            </span>
            <span className="text-[10px] font-black text-slate-800">{step.label}:</span>
            <span className="text-[10px] text-slate-500 truncate">{step.desc}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="h-36 rounded-xl p-4 flex flex-col justify-between text-white" style={{ background: `linear-gradient(135deg, ${accent}, #0f172a)` }}>
      <span className="text-[10px] font-black uppercase tracking-widest text-white/75">Career Guide</span>
      <div className="flex items-center justify-between">
        <BookOpen size={26} className="text-white/90" />
        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/15">Actionable Playbook</span>
      </div>
    </div>
  );
}

export default function ResumeHelpPage() {
  const [activeCategory, setActiveCategory] = useState<GuideCategory>("All Posts");
  const [query, setQuery] = useState("");
  const [selectedGuide, setSelectedGuide] = useState<GuideArticle | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GUIDES.filter((g) => {
      if (activeCategory !== "All Posts" && g.category !== activeCategory) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, query]);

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
            <Link href="/resume-checker" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:border-blue-500 text-xs font-bold">
              Resume Checker
            </Link>
            <Link href="/jobs" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:border-blue-500 text-xs font-bold">
              <Briefcase size={13} /> Live Jobs
            </Link>
            <Link href="/" className="hidden sm:inline-flex px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold">
              Create Resume
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-6">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold">
              <Sparkles size={13} /> Resume Help &amp; Career Guides
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900">
              Practical Resume Advice &amp; Job-Landing Guides
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Learn the difference between a resume and a portfolio, master clean spacing and CAR bullet points, and follow a proven system to land interviews.
            </p>
          </div>

          {/* Search & Category Pills */}
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="relative max-w-md w-full">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search guides (e.g. Portfolio, Spacing, CAR method)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    activeCategory === cat
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Featured Visual Comparison Banner: Resume vs. Portfolio */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10">
        <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-9 grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="text-[11px] font-black uppercase tracking-widest text-blue-400">
              Featured Visual Reference
            </span>
            <h2 className="text-2xl sm:text-3xl font-black leading-tight">
              Resume vs. Portfolio: Which One Gets You Hired?
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Use your resume to pass initial screening in 15 seconds, and use your portfolio to prove real skill in technical, data, engineering, or creative interviews.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => setSelectedGuide(GUIDES[0])}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                Read Full Comparison <ChevronRight size={14} />
              </button>
              <Link
                href="/jobs"
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                Browse Live Jobs <Briefcase size={13} />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-2">
              <p className="font-black text-blue-300 flex items-center gap-1.5">
                <Layout size={14} /> Resume
              </p>
              <ul className="space-y-1 text-slate-200 text-[11px]">
                <li>• 1–2 pages max</li>
                <li>• Timeline &amp; outcomes</li>
                <li>• Sent to every employer</li>
                <li>• PDF + ATS TXT</li>
              </ul>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-2">
              <p className="font-black text-emerald-300 flex items-center gap-1.5">
                <Target size={14} /> Portfolio
              </p>
              <ul className="space-y-1 text-slate-200 text-[11px]">
                <li>• Live website / GitHub</li>
                <li>• Visual proof &amp; demos</li>
                <li>• Linked in resume header</li>
                <li>• Differentiates finalists</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((guide) => (
            <article
              key={guide.id}
              onClick={() => setSelectedGuide(guide)}
              className="group cursor-pointer bg-white rounded-2xl border border-slate-200 hover:border-blue-500 hover:shadow-lg transition-all p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                <GuideVisualPreview type={guide.visualType} accent={guide.accent} />
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-blue-600">{guide.category}</span>
                  <span className="text-slate-400 inline-flex items-center gap-1">
                    <Clock size={11} /> {guide.readTime}
                  </span>
                </div>
                <h3 className="text-base font-black text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                  {guide.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                  {guide.summary}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600">
                <span>Read Guide</span>
                <ChevronRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* Full Article Reader Modal */}
      {selectedGuide && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-slate-100 px-6 py-4 flex items-center justify-between gap-3">
              <span className="text-xs font-black uppercase tracking-wider text-blue-600">
                {selectedGuide.category} · {selectedGuide.readTime}
              </span>
              <button
                type="button"
                onClick={() => setSelectedGuide(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 sm:p-8 space-y-6">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                {selectedGuide.title}
              </h2>
              <GuideVisualPreview type={selectedGuide.visualType} accent={selectedGuide.accent} />

              {selectedGuide.sections.map((sec, idx) => (
                <div key={idx} className="space-y-2">
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Lightbulb size={16} className="text-blue-600 shrink-0" /> {sec.heading}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{sec.body}</p>
                  {sec.bullets && (
                    <ul className="space-y-1.5 pt-1 text-sm text-slate-700">
                      {sec.bullets.map((b, bi) => (
                        <li key={bi} className="flex items-start gap-2">
                          <CheckCircle size={14} className="text-emerald-600 shrink-0 mt-1" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}

              {(selectedGuide.doList || selectedGuide.dontList) && (
                <div className="grid sm:grid-cols-2 gap-4 pt-2">
                  {selectedGuide.doList && (
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-2">
                      <p className="text-xs font-black uppercase text-emerald-800">Do This</p>
                      {selectedGuide.doList.map((d, i) => (
                        <p key={i} className="text-xs text-emerald-900 flex items-start gap-1.5">
                          <CheckCircle size={13} className="shrink-0 mt-0.5" /> {d}
                        </p>
                      ))}
                    </div>
                  )}
                  {selectedGuide.dontList && (
                    <div className="rounded-2xl bg-red-50 border border-red-200 p-4 space-y-2">
                      <p className="text-xs font-black uppercase text-red-800">Avoid This</p>
                      {selectedGuide.dontList.map((d, i) => (
                        <p key={i} className="text-xs text-red-900 flex items-start gap-1.5">
                          <XCircle size={13} className="shrink-0 mt-0.5" /> {d}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href="/"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  Apply This in Resume Builder <ChevronRight size={14} />
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedGuide(null)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800"
                >
                  Close Guide
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
