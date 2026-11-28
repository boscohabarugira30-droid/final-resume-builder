// @ts-nocheck
"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Sparkles, Heart, ArrowLeft, Mail, Phone, Layout, Camera, Palette,
  Linkedin, FileText, ChevronRight, ChevronLeft, ChevronDown, MapPin, Globe,
  User as UserIcon, CheckCircle, Search, PenTool, X, Loader, Download, Save,
  FolderOpen, Moon, Sun, Plus, Trash2, Clock, SpellCheck, Wand2, ExternalLink,
  Bold, Italic, List, GripVertical, QrCode, Undo2, Redo2, Type, Sliders,
  FileDown, BookOpen, Target, Check, Copy, CreditCard, GraduationCap, Shield,
  Database, Code2, Cloud, Cpu, Send
} from "lucide-react";

// ─── Central Brand & Future Monetization Config (Ready for .com Rebrand) ──────
const PLATFORM_CONFIG = {
  brandName: "Bosco Resume",
  brandHighlight: "Resume",
  brandPrefix: "Bosco",
  domainPlaceholder: "boscoresume.com",
  contactEmail: "boscohabarugira30@gmail.com",
  linkedinUrl: "https://linkedin.com/in/bosco-habarugira",
  plansEnabled: false,
  plans: [
    { id: "starter", name: "Starter (Current)", price: "Free", note: "Core editor, templates, PDF, DOCX, TXT & JSON" },
    { id: "pro", name: "Pro Career (Planned)", price: "Coming Soon", note: "Cloud sync, portfolio hosting & expanded AI tools" },
  ],
};

// ─── Types ────────────────────────────────────────────────────────────────────
type PageSizeId = "a4" | "letter";
type TemplateCategory = "modern" | "minimalist" | "executive" | "creative" | "academic" | "technical";

interface ResumeData {
  name: string; role: string; email: string; phone: string;
  linkedin: string; website: string; location: string;
  summary: string; experience: string; projects: string;
  education: string; skills: string; certifications: string;
  achievements: string; languages: string;
  hiringManager: string; companyName: string; jobTitle: string; date: string;
  openingParagraph: string; bodyParagraph1: string; bodyParagraph2: string; closingParagraph: string;
}

interface TemplatePreset {
  id: string; name: string; category: TemplateCategory;
  engine: "sidebar" | "minimal" | "corporate" | "split" | "card" | "editorial";
  accent: string; atsFriendly: boolean; desc: string;
}

interface CustomSection { id: string; title: string; content: string; }

interface SavedResume {
  id: string; name: string; data: ResumeData; template: string;
  themeColor: string; fontFamily: string; density: string;
  pageSize: PageSizeId; customSections: CustomSection[]; savedAt: string;
}

interface GrammarIssue {
  fieldKey: keyof ResumeData; field: string; original: string;
  suggestion: string; replacement?: string;
  type: "spelling" | "grammar" | "style" | "clarity"; message: string;
}

interface CourseItem {
  id: string; title: string; level: string; duration: string;
  summary: string; skills: string[]; modules: string[];
  freeResourceName: string; freeResourceUrl: string; accent: string;
}

// ─── Constants & 28 Templates Across 6 Categories ─────────────────────────────
const COLORS = ["#0f172a", "#1e40af", "#0f766e", "#065f46", "#991b1b", "#6b21a8", "#c2410c", "#334155"];

const FONT_OPTIONS = [
  { id: "sans", label: "Modern Sans", stack: "Inter, ui-sans-serif, system-ui, sans-serif", sample: "Clean & Readable" },
  { id: "serif", label: "Classic Serif", stack: "Georgia, Cambria, 'Times New Roman', serif", sample: "Formal & Editorial" },
  { id: "humanist", label: "Humanist", stack: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", sample: "Balanced & Clear" },
  { id: "mono", label: "Technical", stack: "ui-monospace, SFMono-Regular, Menlo, monospace", sample: "Structured & Dev" },
];

const DENSITY_OPTIONS = [
  { id: "compact", label: "Compact", pad: "p-9", gap: "space-y-4", text: "text-[10.5px]" },
  { id: "balanced", label: "Balanced", pad: "p-12", gap: "space-y-6", text: "text-[11px]" },
  { id: "spacious", label: "Spacious", pad: "p-16", gap: "space-y-8", text: "text-[11.5px]" },
];

const PAGE_SIZES: Record<PageSizeId, { label: string; widthMm: number; minHeightMm: number }> = {
  a4: { label: "A4 (210 × 297 mm)", widthMm: 210, minHeightMm: 297 },
  letter: { label: "US Letter (215.9 × 279.4 mm)", widthMm: 215.9, minHeightMm: 279.4 },
};

const TEMPLATE_CATEGORIES: { id: "all" | TemplateCategory; label: string }[] = [
  { id: "all", label: "All (28)" },
  { id: "modern", label: "Modern" },
  { id: "minimalist", label: "Minimalist" },
  { id: "executive", label: "Executive" },
  { id: "creative", label: "Creative" },
  { id: "academic", label: "Academic" },
  { id: "technical", label: "Technical" },
];

const RESUME_TEMPLATES: TemplatePreset[] = [
  // Modern (5)
  { id: "modern-split", name: "Harbor Split", category: "modern", engine: "split", accent: "#1e40af", atsFriendly: true, desc: "Clean header band with structured two-column body" },
  { id: "modern-card", name: "Kigali Card", category: "modern", engine: "card", accent: "#0f766e", atsFriendly: true, desc: "Framed sidebar panel paired with a crisp main sheet" },
  { id: "modern-pulse", name: "Pulse Modern", category: "modern", engine: "split", accent: "#2563eb", atsFriendly: true, desc: "Crisp top banner with balanced content hierarchy" },
  { id: "modern-horizon", name: "Horizon Frame", category: "modern", engine: "card", accent: "#0369a1", atsFriendly: true, desc: "Structured card layout for product and operations roles" },
  { id: "modern-slate", name: "Slate Contrast", category: "modern", engine: "sidebar", accent: "#1e293b", atsFriendly: true, desc: "High-contrast sidebar with clear section dividers" },
  // Minimalist (5)
  { id: "min-clean", name: "Pure Minimal", category: "minimalist", engine: "minimal", accent: "#0f172a", atsFriendly: true, desc: "Uncluttered single-column layout focused on text clarity" },
  { id: "min-line", name: "Rule & Line", category: "minimalist", engine: "minimal", accent: "#334155", atsFriendly: true, desc: "Subtle horizontal rules separating core sections" },
  { id: "min-airy", name: "Open Margin", category: "minimalist", engine: "minimal", accent: "#0f766e", atsFriendly: true, desc: "Generous breathing room for concise 1-page resumes" },
  { id: "min-direct", name: "Direct ATS", category: "minimalist", engine: "minimal", accent: "#1e40af", atsFriendly: true, desc: "Linear flow with standard headings and zero visual noise" },
  { id: "min-mono", name: "Typewriter Clean", category: "minimalist", engine: "minimal", accent: "#18181b", atsFriendly: true, desc: "Sharp typographic hierarchy for clarity and speed" },
  // Executive (5)
  { id: "exec-sidebar", name: "Executive Sidebar", category: "executive", engine: "sidebar", accent: "#0f172a", atsFriendly: true, desc: "Commanding left column for leadership & strategy" },
  { id: "exec-board", name: "Boardroom Classic", category: "executive", engine: "corporate", accent: "#0f172a", atsFriendly: true, desc: "Centered formal header for senior & director roles" },
  { id: "exec-editorial", name: "Editorial Serif", category: "executive", engine: "editorial", accent: "#1e293b", atsFriendly: true, desc: "Refined serif presentation for leadership & advisory" },
  { id: "exec-crest", name: "Deep Navy Crest", category: "executive", engine: "sidebar", accent: "#172554", atsFriendly: true, desc: "Deep navy sidebar with high-legibility typography" },
  { id: "exec-summit", name: "Summit Formal", category: "executive", engine: "corporate", accent: "#334155", atsFriendly: true, desc: "Traditional structured layout for corporate & finance" },
  // Creative (4)
  { id: "creative-studio", name: "Studio Banner", category: "creative", engine: "split", accent: "#c2410c", atsFriendly: false, desc: "Expressive header banner for design, media & brand roles" },
  { id: "creative-folio", name: "Folio Accent", category: "creative", engine: "card", accent: "#991b1b", atsFriendly: false, desc: "Distinct accent framing for creative & event professionals" },
  { id: "creative-plum", name: "Atelier Plum", category: "creative", engine: "split", accent: "#6b21a8", atsFriendly: false, desc: "Bold color header with clean body readability" },
  { id: "creative-gallery", name: "Gallery Serif", category: "creative", engine: "editorial", accent: "#b45309", atsFriendly: false, desc: "Editorial spacing suited to portfolios and creative leads" },
  // Academic (5)
  { id: "acad-scholar", name: "Scholar Standard", category: "academic", engine: "corporate", accent: "#1e3a8a", atsFriendly: true, desc: "Structured layout emphasizing education, research & credentials" },
  { id: "acad-fellow", name: "Fellowship Clean", category: "academic", engine: "minimal", accent: "#065f46", atsFriendly: true, desc: "Clear academic hierarchy for research & grant applications" },
  { id: "acad-dean", name: "Dean's Serif", category: "academic", engine: "editorial", accent: "#1e293b", atsFriendly: true, desc: "Classic academic typography with clear section breaks" },
  { id: "acad-campus", name: "Campus Structured", category: "academic", engine: "minimal", accent: "#0f766e", atsFriendly: true, desc: "Organized layout for students, fellows & instructors" },
  { id: "acad-archive", name: "Monograph Index", category: "academic", engine: "corporate", accent: "#374151", atsFriendly: true, desc: "Formal academic layout for multi-part qualifications" },
  // Technical (5)
  { id: "tech-grid", name: "Systems Grid", category: "technical", engine: "minimal", accent: "#0f766e", atsFriendly: true, desc: "Crisp technical layout highlighting stack, projects & systems" },
  { id: "tech-stack", name: "Stack Sidebar", category: "technical", engine: "sidebar", accent: "#0f172a", atsFriendly: true, desc: "Sidebar skills & links paired with engineering experience" },
  { id: "tech-circuit", name: "Circuit Blue", category: "technical", engine: "card", accent: "#1d4ed8", atsFriendly: true, desc: "Structured engineering card layout for hardware & software" },
  { id: "tech-field", name: "Field Ops Precision", category: "technical", engine: "minimal", accent: "#065f46", atsFriendly: true, desc: "Clear layout for electrical, IoT, data & operations roles" },
];

const COURSES: CourseItem[] = [
  {
    id: "data-analytics",
    title: "Data Analytics Foundations",
    level: "Beginner → Intermediate",
    duration: "6–8 Weeks (Self-Paced)",
    summary: "Learn spreadsheet modeling, SQL querying, data cleaning, and KPI dashboard reporting for real business decisions.",
    skills: ["Excel & Google Sheets", "SQL Queries", "Data Cleaning", "KPI Dashboards"],
    modules: [
      "Module 1: Structuring clean datasets & removing duplicates",
      "Module 2: Pivot tables, lookup formulas & automated trackers",
      "Module 3: SQL SELECT, JOIN, GROUP BY & filtering",
      "Module 4: Designing clear executive KPI dashboards",
    ],
    freeResourceName: "Explore on Kaggle Learn (Free)",
    freeResourceUrl: "https://www.kaggle.com/learn",
    accent: "#1e40af",
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity Essentials",
    level: "Beginner",
    duration: "4–6 Weeks (Self-Paced)",
    summary: "Understand network security, threat detection, access control, password hygiene, and defensive IT practices.",
    skills: ["Network Basics", "Threat Awareness", "Access Control", "Incident Response"],
    modules: [
      "Module 1: Core security principles (CIA Triad & risk)",
      "Module 2: Network protocols, firewalls & Wi-Fi hardening",
      "Module 3: Phishing, social engineering & endpoint defense",
      "Module 4: Security monitoring & career pathways (SOC / IT)",
    ],
    freeResourceName: "Explore on Cisco Skills for All (Free)",
    freeResourceUrl: "https://skillsforall.com/",
    accent: "#991b1b",
  },
  {
    id: "web-dev",
    title: "Modern Web Development",
    level: "Beginner → Intermediate",
    duration: "8–12 Weeks (Self-Paced)",
    summary: "Build responsive websites and full-stack web apps with HTML, CSS, JavaScript, React, Next.js, and Git.",
    skills: ["HTML & CSS", "JavaScript / TypeScript", "React & Next.js", "Git & Deployment"],
    modules: [
      "Module 1: Responsive layouts with Flexbox & Grid",
      "Module 2: Modern JavaScript & TypeScript fundamentals",
      "Module 3: Component architecture with React & Next.js",
      "Module 4: Version control on GitHub & deploying to Vercel",
    ],
    freeResourceName: "Explore on freeCodeCamp (Free)",
    freeResourceUrl: "https://www.freecodecamp.org/",
    accent: "#0f766e",
  },
  {
    id: "cloud-it",
    title: "Cloud & IT Fundamentals",
    level: "Beginner",
    duration: "4 Weeks (Self-Paced)",
    summary: "Master core cloud concepts including resource management, role-based access control (RBAC), storage tiers, and scaling.",
    skills: ["Cloud Concepts", "RBAC & Identity", "Storage Tiers", "Autoscaling"],
    modules: [
      "Module 1: Cloud computing models (IaaS, PaaS, SaaS)",
      "Module 2: Identity, governance & role-based access control",
      "Module 3: Cloud storage tiers, backups & cost management",
      "Module 4: Preparing for Azure Fundamentals (AZ-900)",
    ],
    freeResourceName: "Explore on Microsoft Learn (Free)",
    freeResourceUrl: "https://learn.microsoft.com/en-us/training/",
    accent: "#6b21a8",
  },
  {
    id: "project-mgmt",
    title: "Project & Operations Management",
    level: "All Levels",
    duration: "4–6 Weeks (Self-Paced)",
    summary: "Plan timelines, coordinate cross-functional stakeholders, manage deliverables, and track operational milestones.",
    skills: ["Project Planning", "Agile & Kanban", "Risk Tracking", "Stakeholder Updates"],
    modules: [
      "Module 1: Scoping deliverables, milestones & budgets",
      "Module 2: Kanban boards, task prioritization & standups",
      "Module 3: Managing vendors, timelines & event logistics",
      "Module 4: Post-project retrospectives & reporting",
    ],
    freeResourceName: "Explore on OpenLearn (Free)",
    freeResourceUrl: "https://www.open.edu/openlearn/",
    accent: "#c2410c",
  },
  {
    id: "electrical-solar",
    title: "Electrical & Clean Energy Basics",
    level: "Beginner → Technical",
    duration: "5–7 Weeks (Self-Paced)",
    summary: "Study circuit diagnostics, solar PV fundamentals, load sizing, electrical safety, and IoT hardware monitoring.",
    skills: ["Circuit Diagnostics", "Solar PV Sizing", "Safety Protocols", "IoT Prototyping"],
    modules: [
      "Module 1: Electrical safety, testing & fault isolation",
      "Module 2: Load calculations & power distribution basics",
      "Module 3: Solar PV components, batteries & clean cooling",
      "Module 4: Sensor monitoring with Arduino & ESP32",
    ],
    freeResourceName: "Explore on Coursera (Audit Free)",
    freeResourceUrl: "https://www.coursera.org/search?query=solar+energy",
    accent: "#065f46",
  },
];

const CL_TEMPLATES = [
  { id: "cl-modern", label: "Modern" },
  { id: "cl-executive", label: "Executive" },
  { id: "cl-minimal", label: "Minimal" },
  { id: "cl-corporate", label: "Corporate" },
  { id: "cl-bold", label: "Bold" },
  { id: "cl-elegant", label: "Elegant" },
];

const DEFAULT_LABELS: Record<string, string> = {
  summary: "Professional Summary",
  experience: "Work Experience",
  projects: "Projects",
  achievements: "Achievements",
  education: "Education",
  certifications: "Certifications",
  skills: "Skills",
};

const SAMPLE_PHOTOS = {
  analyst: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=400&auto=format&fit=crop",
  engineer: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop",
  marketing: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&auto=format&fit=crop",
};

const TODAY = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

const ROLE_EXAMPLES: Record<string, { label: string; photo: string; data: ResumeData }> = {
  analyst: {
    label: "Data Analyst",
    photo: SAMPLE_PHOTOS.analyst,
    data: {
      name: "Samuel Mugisha",
      role: "Data Analyst",
      email: "samuel.mugisha@example.com",
      phone: "+250 788 000 123",
      linkedin: "linkedin.com/in/samuelmugisha",
      website: "samueldata.dev",
      location: "Kigali, Rwanda",
      summary:
        "Data Analyst experienced in multi-departmental KPI reporting, database validation, and market intelligence tracking. Skilled in turning structured spreadsheet data and workflow automation into clear, reliable reporting.",
      experience:
        "CleanGrid Africa | Data Analyst | 2025 – Present\n• Collect, validate, and analyze multi-departmental data to maintain KPI dashboards and member directories.\n• Audit event branding and support operations and delegate networking workflows for regional forums.\n\nMetro Events & Operations | Technical Assistant | 2023 – 2025\n• Assisted with screen, lighting, sound, and electrical wiring installations for large-venue events.\n• Standardized equipment checklists and post-event reporting logs.",
      projects:
        "• Automated Solar Market Monitor: Built a Google Sheets & Make.com tracking pipeline with structured JSON extraction.\n• Regional Solar Projects Dataset: Compiled and verified project records with source URLs and capacity data.",
      education:
        "Kigali Independent University (ULK) | Advanced Diploma in Electrical Technology | 2021 – 2025",
      skills:
        "Excel, Google Sheets, KPI Dashboards, Data Cleaning & Validation, SQL Basics, Make.com, Mailchimp, WordPress, React, Next.js",
      certifications:
        "Microsoft Azure Fundamentals, Sustainable Solar Refrigeration Training",
      achievements:
        "• Reclaimed over 50 GB during a shared cloud storage audit and delivered a structured audit tracker.\n• Automated web form lead routing into CRM audiences with custom source tracking.",
      languages: "English (Fluent), Kinyarwanda (Native), French (Learning)",
      hiringManager: "Hiring Manager",
      companyName: "Target Organization",
      jobTitle: "Data Analyst",
      date: TODAY,
      openingParagraph:
        "I am writing to apply for the Data Analyst position at Target Organization. With hands-on experience in KPI reporting, database validation, and workflow automation, I focus on keeping operational data accurate and actionable.",
      bodyParagraph1:
        "In my recent work, I have maintained KPI dashboards, audited stakeholder databases, and automated form-to-mailing-list workflows using Excel, Google Sheets, and Make.com.",
      bodyParagraph2:
        "Combined with my background in electrical technology and technical operations, I bring strong attention to detail, clear documentation, and practical problem-solving across teams.",
      closingParagraph:
        "Thank you for your time and consideration. I would welcome the opportunity to discuss how my analytical and operational skills can support your team.",
    },
  },
  engineer: {
    label: "Electrical & IoT",
    photo: SAMPLE_PHOTOS.engineer,
    data: {
      name: "Daniel Okafor",
      role: "Electrical & Embedded Systems Specialist",
      email: "daniel.okafor@example.com",
      phone: "+44 7700 900412",
      linkedin: "linkedin.com/in/danielokafor",
      website: "github.com/dokafor",
      location: "London, UK",
      summary:
        "Electrical and embedded systems specialist with hands-on experience in wiring diagnostics, facility systems, and microcontroller prototyping. Focused on safe installation, clear schematics, and dependable troubleshooting.",
      experience:
        "Northgate Technical Services | Systems Technician | 2024 – Present\n• Performed diagnostic checks, wiring maintenance, and safety verification across commercial facilities.\n• Documented fault logs and preventive maintenance schedules for team reference.",
      projects:
        "• Dual-LDR Solar Tracking Prototype: Built an Arduino solar tracker using dual LDR sensors, servo actuation, and a 16x2 I2C LCD display.\n• ESP32 Security Prototype: Integrated keypad input, PIR motion sensing, buzzer alerts, and GSM notifications.",
      education:
        "University of Technology | Diploma / B.Sc. in Electrical Engineering",
      skills:
        "Circuit Diagnostics, Electrical Safety, Arduino, ESP32, Sensors & Actuators, Technical Documentation, C/C++, Git",
      certifications: "Electrical Safety & First Aid",
      achievements:
        "• Built working hardware prototypes from breadboard testing to documented circuit layouts.",
      languages: "English (Fluent)",
      hiringManager: "Hiring Manager",
      companyName: "Target Engineering Team",
      jobTitle: "Electrical & Embedded Technician",
      date: TODAY,
      openingParagraph:
        "I am applying for the Electrical & Embedded Technician position. My background combines practical electrical troubleshooting with hands-on microcontroller and sensor prototyping.",
      bodyParagraph1:
        "I enjoy diagnosing faults methodically, verifying safety before energizing circuits, and keeping clear records of wiring and hardware configurations.",
      bodyParagraph2:
        "I am eager to contribute careful workmanship and reliable technical support to your engineering operations.",
      closingParagraph:
        "Thank you for considering my application. I look forward to speaking with you.",
    },
  },
  marketing: {
    label: "Operations & Growth",
    photo: SAMPLE_PHOTOS.marketing,
    data: {
      name: "Claire Niyonkuru",
      role: "Operations & Outreach Coordinator",
      email: "claire.n@example.com",
      phone: "+1 (555) 234-8910",
      linkedin: "linkedin.com/in/claireniyonkuru",
      website: "clairework.example.com",
      location: "Toronto, Canada",
      summary:
        "Organized Operations & Outreach Coordinator experienced in stakeholder communication, campaign tracking, and event coordination. Focused on clear schedules, accurate contact lists, and smooth execution.",
      experience:
        "Civic Growth Partners | Operations Coordinator | 2023 – Present\n• Coordinated outreach schedules, partner directories, and event checklists across programs.\n• Tracked campaign responses in spreadsheets to keep team priorities clear.",
      projects:
        "• Stakeholder Directory Cleanup: Standardized contact records and removed duplicate entries prior to regional outreach.",
      education:
        "University of Waterloo | B.A. in Business & Communications",
      skills:
        "Stakeholder Outreach, Spreadsheet Tracking, Event Coordination, Copywriting, Email Campaigns, Time Management",
      certifications: "Digital Communications Certificate",
      achievements:
        "• Delivered multi-session community workshops on schedule with clear participant tracking.",
      languages: "English (Fluent), French (Intermediate)",
      hiringManager: "Hiring Manager",
      companyName: "Target Organization",
      jobTitle: "Operations & Outreach Coordinator",
      date: TODAY,
      openingParagraph:
        "I am writing to express my interest in the Operations & Outreach Coordinator role. I bring practical experience keeping schedules, outreach lists, and team workflows organized.",
      bodyParagraph1:
        "In my recent coordination work, I focused on clear communication with stakeholders and accurate tracking so nothing slips through the cracks.",
      bodyParagraph2:
        "I would be glad to bring structured coordination and dependable follow-through to your team.",
      closingParagraph:
        "Thank you for your time and consideration.",
    },
  },
};

const STOP_WORDS = new Set([
  "about","above","after","again","against","all","also","and","any","are","because","been","before","being",
  "below","between","both","but","can","could","did","does","doing","down","during","each","few","for","from",
  "further","had","has","have","having","her","here","hers","herself","him","himself","his","how","into","its",
  "itself","just","more","most","must","myself","need","nor","not","now","off","once","only","other","our",
  "ours","ourselves","out","over","own","per","same","she","should","some","such","than","that","the","their",
  "theirs","them","themselves","then","there","these","they","this","those","through","too","under","until",
  "very","was","were","what","when","where","which","while","who","whom","why","will","with","work","working",
  "would","you","your","yours","yourself","role","team","company","position","experience","years","ability",
  "strong","skills","including","looking","join","help","make","within","across","using","ideal","candidate",
  "responsibilities","requirements","qualifications","preferred","required","plus","apply","equal","opportunity"
]);

const FAQ_ITEMS = [
  {
    q: "How should I choose between A4 and US Letter page sizes?",
    a: "Choose A4 (210 × 297 mm) for most countries outside North America—including Rwanda, the UK, and Europe—and US Letter (8.5 × 11 in) when applying to US or Canadian employers.",
  },
  {
    q: "Can I export both visual PDF/DOCX and plain-text TXT versions?",
    a: "Yes. Use PDF or Word-compatible DOCX to preserve your layout when sending directly, and download TXT or JSON when pasting into strict online forms or backing up your draft.",
  },
  {
    q: "Does the ATS checker guarantee I will pass every employer's screening system?",
    a: "No tool can guarantee passing every ATS because employers configure screening rules differently. Our analyzer shows why your resume matches or misses keywords, flags formatting/contact gaps, and lets you compare before and after edits.",
  },
  {
    q: "Are the courses in the Learning Hub free to start?",
    a: "Yes. Every learning track includes a structured module roadmap and links directly to reputable free platforms (such as Kaggle Learn, Cisco Skills for All, freeCodeCamp, and Microsoft Learn) so you can build real skills to add to your resume.",
  },
];

// ─── Text & Export Helpers ────────────────────────────────────────────────────
function renderText(text: string): React.ReactNode {
  if (!text) return null;
  return (
    <>
      {text.split("\n").map((line, li) => {
        const parseInline = (str: string): React.ReactNode[] => {
          const nodes: React.ReactNode[] = [];
          const re = /(\*\*(.+?)\*\*|_(.+?)_)/g;
          let last = 0, m: RegExpExecArray | null;
          while ((m = re.exec(str)) !== null) {
            if (m.index > last) nodes.push(str.slice(last, m.index));
            if (m[0].startsWith("**")) nodes.push(<strong key={`b${m.index}`}>{m[2]}</strong>);
            else nodes.push(<em key={`i${m.index}`}>{m[3]}</em>);
            last = m.index + m[0].length;
          }
          if (last < str.length) nodes.push(str.slice(last));
          return nodes;
        };
        const trimmed = line.trim();
        const isBullet = trimmed.startsWith("• ") || trimmed.startsWith("- ");
        const content = isBullet ? trimmed.slice(2) : line;
        const parsed = parseInline(content);
        if (isBullet) {
          return (
            <div key={li} className="flex gap-1.5 items-start mt-0.5">
              <span className="shrink-0 mt-[0.05em]">•</span>
              <span>{parsed}</span>
            </div>
          );
        }
        return <span key={li} className="block">{parsed.length ? parsed : <>&nbsp;</>}</span>;
      })}
    </>
  );
}

function stripMarkdown(s: string) {
  return (s || "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/_(.+?)_/g, "$1");
}

function buildPlainTextResume(data: ResumeData, labels: Record<string, string>, customSections: CustomSection[]) {
  const lines = [
    data.name.toUpperCase(),
    data.role,
    [data.email, data.phone, data.location, data.linkedin, data.website].filter(Boolean).join(" | "),
    "",
    labels.summary.toUpperCase(),
    stripMarkdown(data.summary),
    "",
    labels.experience.toUpperCase(),
    stripMarkdown(data.experience),
    "",
    labels.projects.toUpperCase(),
    stripMarkdown(data.projects),
    "",
    labels.achievements.toUpperCase(),
    stripMarkdown(data.achievements),
    "",
    labels.skills.toUpperCase(),
    data.skills,
    "",
    labels.education.toUpperCase(),
    stripMarkdown(data.education),
  ];
  if (data.certifications?.trim()) lines.push("", labels.certifications.toUpperCase(), stripMarkdown(data.certifications));
  if (data.languages?.trim()) lines.push("", "LANGUAGES", data.languages);
  customSections.filter(s => s.title || s.content).forEach(sec => {
    lines.push("", (sec.title || "ADDITIONAL").toUpperCase(), stripMarkdown(sec.content));
  });
  return lines.join("\n").trim() + "\n";
}

function buildWordDocHtml(title: string, bodyHtml: string) {
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${title}</title>
<style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#1e293b;line-height:1.45}h1{font-size:20pt;margin:0 0 4pt 0;color:#0f172a}h2{font-size:12pt;margin:14pt 0 6pt 0;border-bottom:1px solid #cbd5e1;padding-bottom:2pt;text-transform:uppercase;color:#1e40af}p{margin:0 0 6pt 0;white-space:pre-line}</style>
</head><body>${bodyHtml}</body></html>`;
}

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── ATS & Completeness Analyzer ──────────────────────────────────────────────
function analyzeATS(data: ResumeData, jobDesc: string, template: TemplatePreset | undefined, customSections: CustomSection[]) {
  const resumeText = `${data.role} ${data.summary} ${data.experience} ${data.projects} ${data.skills} ${data.education} ${data.certifications} ${data.achievements} ${customSections.map(s => s.content).join(" ")}`.toLowerCase();

  const tokens = (jobDesc || "")
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .filter(w => w.length >= 3 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  const freq = new Map<string, number>();
  tokens.forEach(w => freq.set(w, (freq.get(w) || 0) + 1));
  for (let i = 0; i < tokens.length - 1; i++) {
    const bg = `${tokens[i]} ${tokens[i + 1]}`;
    if (tokens[i] !== tokens[i + 1]) freq.set(bg, (freq.get(bg) || 0) + 1);
  }

  const ranked = Array.from(freq.entries())
    .filter(([term, c]) => (term.includes(" ") ? c >= 2 : c >= 1))
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .map(([term]) => term);

  const keywords = Array.from(new Set(ranked)).slice(0, 16);
  const matched = keywords.filter(k => resumeText.includes(k));
  const missing = keywords.filter(k => !resumeText.includes(k));
  const keywordMatchPct = keywords.length ? Math.round((matched.length / keywords.length) * 100) : 0;

  const contactOk = Boolean(data.name.trim() && /\S+@\S+\.\S+/.test(data.email) && data.phone.trim().length > 5 && data.location.trim());
  const sectionsPresent = [data.summary, data.experience, data.education, data.skills].filter(s => s.trim().length > 5).length;
  const completenessPct = Math.round((sectionsPresent / 4) * 100);

  const formattingIssues: string[] = [];
  if (template && !template.atsFriendly) {
    formattingIssues.push(`${template.name} uses a creative/decorative style—prefer a Minimalist or Standard template for strict ATS portals.`);
  }
  if (!data.experience.includes("•") && !data.experience.includes("- ")) {
    formattingIssues.push("Work experience lacks bullet points (•), which can make responsibilities harder to parse quickly.");
  }
  if (!contactOk) formattingIssues.push("Contact header is missing a valid email, phone number, or location.");
  if (!data.skills.trim()) formattingIssues.push("Skills section is empty.");

  const reasons: string[] = [
    `Keyword match: ${matched.length}/${keywords.length || 0} extracted job-description terms (${keywordMatchPct}%).`,
    `Core sections populated: ${sectionsPresent}/4 (${completenessPct}%).`,
    contactOk ? "Contact details (name, email, phone, location) are complete." : "One or more contact fields need attention.",
  ];

  return {
    keywordMatchPct, completenessPct, matched, missing, totalKeywords: keywords.length,
    contactOk, formattingIssues, reasons,
    disclaimer: "Screening rules vary by employer and ATS software. No tool can guarantee passing every automated filter.",
  };
}

function calcChecklist(data: ResumeData) {
  const checks = [
    { label: "Name & target role", pass: data.name.trim().length > 2 && data.role.trim().length > 2 },
    { label: "Email & phone", pass: /\S+@\S+\.\S+/.test(data.email) && data.phone.trim().length > 5 },
    { label: "Location & profile link", pass: data.location.trim().length > 2 && Boolean(data.linkedin.trim() || data.website.trim()) },
    { label: "Summary (20–95 words)", pass: (() => { const w = data.summary.trim().split(/\s+/).filter(Boolean).length; return w >= 20 && w <= 95; })() },
    { label: "Bullet-formatted experience", pass: data.experience.includes("•") || data.experience.includes("- ") },
    { label: "Education & skills added", pass: data.education.trim().length > 6 && data.skills.split(",").filter(s => s.trim()).length >= 3 },
  ];
  const passed = checks.filter(c => c.pass).length;
  return { passed, total: checks.length, pct: Math.round((passed / checks.length) * 100), checks };
}

function checkGrammar(data: ResumeData): GrammarIssue[] {
  const issues: GrammarIssue[] = [];
  const typos: Record<string, string> = {
    recieve: "receive", occured: "occurred", seperate: "separate", definately: "definitely",
    accomodate: "accommodate", achive: "achieve", acheive: "achieve", experiance: "experience",
    experince: "experience", managment: "management", professionaly: "professionally",
    recomend: "recommend", succesfull: "successful", successfull: "successful", tecnical: "technical",
    developement: "development", colaborated: "collaborated", responsibilites: "responsibilities",
  };
  const weakPhrases = [
    { pattern: /\bresponsible for\b/gi, replacement: "Led", suggestion: "Led / Managed / Coordinated", message: "Passive phrasing — start with a direct action verb" },
    { pattern: /\bworked on\b/gi, replacement: "Built", suggestion: "Built / Delivered / Developed", message: "Vague phrasing — state what you built or delivered" },
    { pattern: /\bhelped with\b/gi, replacement: "Supported", suggestion: "Supported / Contributed to", message: "Soft phrasing — clarify your exact role" },
    { pattern: /\bteam player\b/gi, replacement: "cross-functional collaborator", suggestion: "Show teamwork through specific collaboration", message: "Generic cliché" },
  ];

  const fields: { key: keyof ResumeData; label: string }[] = [
    { key: "summary", label: "Summary" },
    { key: "experience", label: "Experience" },
    { key: "projects", label: "Projects" },
    { key: "achievements", label: "Achievements" },
  ];

  for (const { key, label } of fields) {
    const text = data[key] || "";
    if (!text) continue;
    for (const raw of text.split(/\b/)) {
      const clean = raw.toLowerCase().replace(/[^a-z]/g, "");
      if (typos[clean]) {
        issues.push({ fieldKey: key, field: label, original: raw, suggestion: typos[clean], replacement: typos[clean], type: "spelling", message: `Check spelling of "${raw}"` });
      }
    }
    for (const rule of weakPhrases) {
      const m = text.match(rule.pattern);
      if (m) {
        issues.push({ fieldKey: key, field: label, original: m[0], suggestion: rule.suggestion, replacement: rule.replacement, type: "style", message: rule.message });
      }
      rule.pattern.lastIndex = 0;
    }
  }
  return issues.slice(0, 12);
}

// ─── Truthful AI Assistant ────────────────────────────────────────────────────
async function generateTruthfulAISuggestions(data: ResumeData, jobDesc?: string) {
  try {
    const res = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: jobDesc?.trim() ? "tailor_job" : "resume_coach",
        resume: data,
        jobDescription: jobDesc || "",
      }),
    });
    if (res.ok) {
      const json = await res.json();
      const d = json.data;
      if (d) {
        return {
          mode: d.tailoredSummary ? "tailor" : "coach",
          summary: d.tailoredSummary || d.summarySuggestion || "",
          experience: d.experience || "",
          achievements: d.achievements || "",
          note: d.honestNote || "Review every suggestion and keep only statements that accurately reflect your real experience.",
        };
      }
    }
  } catch {}

  await new Promise(r => setTimeout(r, 450));
  const role = data.role.trim() || "Professional";
  const skills = data.skills.split(",").map(s => s.trim()).filter(Boolean).slice(0, 4).join(", ");
  const cleanedExp = (data.experience || "")
    .replace(/\bresponsible for\b/gi, "Coordinated")
    .replace(/\bworked on\b/gi, "Developed")
    .replace(/\bhelped with\b/gi, "Supported");

  return {
    mode: "local",
    summary: `${role} with practical experience in ${skills || "structured workflows, analysis, and collaboration"}. Focused on accurate execution, clear communication, and dependable results.`,
    experience: cleanedExp,
    achievements: data.achievements,
    note: "Generated locally using only your existing details—no new jobs or metrics were invented.",
  };
}

// ─── QR Code SVG ──────────────────────────────────────────────────────────────
const _GFexp = new Uint8Array(512), _GFlog = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) { _GFexp[i] = x; _GFlog[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) _GFexp[i] = _GFexp[i - 255];
})();
const _gfMul = (a: number, b: number) => (!a || !b) ? 0 : _GFexp[(_GFlog[a] + _GFlog[b]) % 255];
const _genPoly = (n: number) => {
  let g = [1];
  for (let i = 0; i < n; i++) {
    const t = new Array(g.length + 1).fill(0);
    for (let j = 0; j < g.length; j++) { t[j] ^= _gfMul(g[j], _GFexp[i]); t[j + 1] ^= g[j]; }
    g = t;
  }
  return g;
};
const _polyDiv = (msg: number[], gen: number[]) => {
  const r = [...msg];
  for (let i = 0; i < msg.length; i++) {
    const c = r[i]; if (c) for (let j = 1; j < gen.length; j++) r[i + j] ^= _gfMul(gen[j], c);
  }
  return r.slice(msg.length);
};
const _VT: [number, number, number, number][] = [
  [0, 0, 0, 0], [19, 7, 1, 21], [34, 10, 1, 25], [55, 15, 1, 29],
  [80, 20, 1, 33], [108, 26, 1, 37], [68, 18, 2, 41], [78, 20, 2, 45],
];
const _FMT_L2 = 0b110110001000001;

function _buildQRMatrix(text: string): number[][] | null {
  const bytes: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const cp = text.charCodeAt(i);
    if (cp < 128) bytes.push(cp);
    else if (cp < 0x800) { bytes.push(0xC0 | (cp >> 6), 0x80 | (cp & 0x3F)); }
    else { bytes.push(0xE0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F)); }
  }
  const v = _VT.findIndex(([dc]) => dc && bytes.length <= dc);
  if (v < 1) return null;
  const [dc, ec, blocks, sz] = _VT[v];
  const bits: number[] = [];
  const push = (val: number, len: number) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  push(4, 4); push(bytes.length, 8);
  for (const b of bytes) push(b, 8);
  push(0, 4);
  while (bits.length % 8) bits.push(0);
  const cw: number[] = [];
  for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | (bits[i + j] || 0); cw.push(b); }
  const pads = [0xEC, 0x11]; let pi = 0;
  while (cw.length < dc) cw.push(pads[pi++ % 2]);
  const bsz = Math.floor(dc / blocks); const allEC: number[] = [];
  for (let b = 0; b < blocks; b++) {
    const bd = cw.slice(b * bsz, (b + 1) * bsz);
    allEC.push(..._polyDiv([...bd, ...new Array(ec).fill(0)], _genPoly(ec)));
  }
  const allBits: number[] = [];
  for (const c of [...cw, ...allEC]) for (let i = 7; i >= 0; i--) allBits.push((c >> i) & 1);
  const M: number[][] = Array.from({ length: sz }, () => new Array(sz).fill(-1));
  const set = (r: number, c: number, val: number) => { if (r >= 0 && r < sz && c >= 0 && c < sz) M[r][c] = val; };
  const finder = (tr: number, tc: number) => {
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++)
      set(tr + r, tc + c, (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)) ? 1 : 0);
    for (let i = -1; i <= 7; i++) { set(tr - 1, tc + i, 0); set(tr + 7, tc + i, 0); set(tr + i, tc - 1, 0); set(tr + i, tc + 7, 0); }
  };
  finder(0, 0); finder(0, sz - 7); finder(sz - 7, 0);
  for (let i = 8; i < sz - 8; i++) { set(6, i, i % 2 === 0 ? 1 : 0); set(i, 6, i % 2 === 0 ? 1 : 0); }
  set(sz - 8, 8, 1);
  const fmtArr: number[] = [];
  for (let i = 14; i >= 0; i--) fmtArr.push((_FMT_L2 >> i) & 1);
  const fp1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
  const fp2 = [[sz-1,8],[sz-2,8],[sz-3,8],[sz-4,8],[sz-5,8],[sz-6,8],[sz-7,8],[8,sz-8],[8,sz-7],[8,sz-6],[8,sz-5],[8,sz-4],[8,sz-3],[8,sz-2],[8,sz-1]];
  for (let i = 0; i < 15; i++) { set(fp1[i][0], fp1[i][1], fmtArr[i]); set(fp2[i][0], fp2[i][1], fmtArr[i]); }
  let bi = 0;
  const cols: number[] = [];
  for (let c = sz - 1; c >= 1; c -= 2) { if (c === 6) c--; cols.push(c); }
  cols.forEach((rc, ci) => {
    for (let row = 0; row < sz; row++) {
      const r = ci % 2 === 0 ? sz - 1 - row : row;
      for (const c of [rc, rc - 1]) {
        if (M[r][c] === -1) {
          const bit = bi < allBits.length ? allBits[bi++] : 0;
          M[r][c] = bit ^ (((r + c) % 3 === 0) ? 1 : 0);
        }
      }
    }
  });
  for (let r = 0; r < sz; r++) for (let c = 0; c < sz; c++) if (M[r][c] === -1) M[r][c] = 0;
  return M;
}

function QRCodeSVG({ value, size = 56, color = "#0f172a" }: { value: string; size?: number; color?: string }) {
  let url = value || "";
  if (url && !url.startsWith("http") && !url.startsWith("mailto:")) url = "https://" + url;
  const matrix = _buildQRMatrix(url || "https://linkedin.com");
  if (!matrix) return null;
  const modules = matrix.length;
  const pad = size * 0.04;
  const cell = (size - pad * 2) / modules;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} xmlns="http://www.w3.org/2000/svg">
      <rect width={size} height={size} fill="white" />
      {matrix.flatMap((row, r) =>
        row.map((val, c) =>
          val === 1 ? <rect key={`${r}-${c}`} x={pad + c * cell} y={pad + r * cell} width={cell + 0.4} height={cell + 0.4} fill={color} /> : null
        )
      )}
    </svg>
  );
}

// ─── Rich Textarea ────────────────────────────────────────────────────────────
function RichTextarea({
  label, fieldKey, value, onChange, rows, dark, placeholder,
}: {
  label: string; fieldKey: keyof ResumeData; value: string; onChange: (k: keyof ResumeData, v: string) => void;
  rows: number; dark: boolean; placeholder?: string;
}) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const selRef = useRef({ start: 0, end: 0 });
  const saveSel = () => { if (taRef.current) selRef.current = { start: taRef.current.selectionStart, end: taRef.current.selectionEnd }; };

  const format = (type: "bold" | "italic" | "bullet") => {
    const { start, end } = selRef.current;
    const sel = value.slice(start, end);
    let next = value, ns = start, ne = end;
    if (type === "bold") {
      if (sel) { next = value.slice(0, start) + `**${sel}**` + value.slice(end); ne = end + 4; }
      else { next = value.slice(0, start) + "**bold**" + value.slice(end); ns = start + 2; ne = start + 8; }
    } else if (type === "italic") {
      if (sel) { next = value.slice(0, start) + `_${sel}_` + value.slice(end); ne = end + 2; }
      else { next = value.slice(0, start) + "_italic_" + value.slice(end); ns = start + 1; ne = start + 7; }
    } else {
      if (sel) {
        const lines = sel.split("\n").map(l => (l.startsWith("• ") ? l.slice(2) : `• ${l}`)).join("\n");
        next = value.slice(0, start) + lines + value.slice(end);
        ne = start + lines.length;
      } else {
        const ls = value.lastIndexOf("\n", start - 1) + 1;
        next = value.slice(0, ls) + "• " + value.slice(ls);
        ns = start + 2; ne = ns;
      }
    }
    onChange(fieldKey, next);
    selRef.current = { start: ns, end: ne };
    requestAnimationFrame(() => { if (taRef.current) { taRef.current.focus(); taRef.current.setSelectionRange(ns, ne); } });
  };

  const btnCls = `p-1.5 rounded transition-colors ${dark ? "text-slate-400 hover:text-white hover:bg-slate-700" : "text-slate-500 hover:text-slate-900 hover:bg-slate-200"}`;

  return (
    <div>
      <label className={`block text-xs font-bold mb-1 ${dark ? "text-slate-200" : "text-slate-700"}`}>{label}</label>
      <div className={`rounded-xl border overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/30 ${dark ? "border-slate-700" : "border-slate-200"}`}>
        <div className={`flex items-center gap-1 px-2 py-1 border-b ${dark ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-200"}`}>
          <button type="button" aria-label="Bold" className={btnCls} onMouseDown={e => { e.preventDefault(); format("bold"); }}><Bold size={12} /></button>
          <button type="button" aria-label="Italic" className={btnCls} onMouseDown={e => { e.preventDefault(); format("italic"); }}><Italic size={12} /></button>
          <button type="button" aria-label="Bullet" className={btnCls} onMouseDown={e => { e.preventDefault(); format("bullet"); }}><List size={12} /></button>
          <span className="ml-auto text-[10px] text-slate-400">{value.trim() ? value.trim().split(/\s+/).length : 0}w</span>
        </div>
        <textarea
          ref={taRef}
          rows={rows}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(fieldKey, e.target.value)}
          onSelect={saveSel} onKeyUp={saveSel} onMouseUp={saveSel} onFocus={saveSel}
          className={`w-full p-3 text-sm leading-relaxed resize-y focus:outline-none ${dark ? "bg-slate-900 text-slate-100 placeholder:text-slate-500" : "bg-white text-slate-900 placeholder:text-slate-400"}`}
        />
      </div>
    </div>
  );
}

// ─── Document Export Helpers ──────────────────────────────────────────────────
function exportDocumentPDF(docId: string, pageSizeId: PageSizeId) {
  const el = document.getElementById(docId);
  if (!el) return;
  const ps = PAGE_SIZES[pageSizeId] || PAGE_SIZES.a4;
  const clone = el.cloneNode(true) as HTMLElement;
  clone.style.transform = "none";
  clone.style.margin = "0 auto";
  clone.style.width = `${ps.widthMm}mm`;
  clone.style.minHeight = `${ps.minHeightMm}mm`;
  clone.style.boxShadow = "none";

  const styleTexts: string[] = [];
  Array.from(document.styleSheets).forEach(sheet => {
    try { styleTexts.push(Array.from(sheet.cssRules).map(r => r.cssText).join("\n")); } catch {}
  });

  const w = window.open("", "_blank", "width=920,height=1200");
  if (!w) { window.print(); return; }
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Export</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  <style>${styleTexts.join("\n")}
  @page{size:${pageSizeId === "letter" ? "letter portrait" : "A4 portrait"};margin:0}
  html,body{margin:0;padding:0;background:#fff;width:${ps.widthMm}mm}
  *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
  </style></head><body>${clone.outerHTML}
  <script>window.onload=function(){setTimeout(function(){window.print();},850);};<\/script>
  </body></html>`);
  w.document.close();
}

function exportResumeDOCX(data: ResumeData, labels: Record<string, string>, customSections: CustomSection[]) {
  const esc = (s: string) => stripMarkdown(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = `
    <h1>${esc(data.name)}</h1>
    <p><strong>${esc(data.role)}</strong> · ${esc([data.email, data.phone, data.location, data.linkedin, data.website].filter(Boolean).join(" | "))}</p>
    ${data.summary ? `<h2>${esc(labels.summary)}</h2><p>${esc(data.summary)}</p>` : ""}
    ${data.experience ? `<h2>${esc(labels.experience)}</h2><p>${esc(data.experience)}</p>` : ""}
    ${data.projects ? `<h2>${esc(labels.projects)}</h2><p>${esc(data.projects)}</p>` : ""}
    ${data.achievements ? `<h2>${esc(labels.achievements)}</h2><p>${esc(data.achievements)}</p>` : ""}
    ${data.skills ? `<h2>${esc(labels.skills)}</h2><p>${esc(data.skills)}</p>` : ""}
    ${data.education ? `<h2>${esc(labels.education)}</h2><p>${esc(data.education)}</p>` : ""}
    ${data.certifications ? `<h2>${esc(labels.certifications)}</h2><p>${esc(data.certifications)}</p>` : ""}
    ${data.languages ? `<h2>Languages</h2><p>${esc(data.languages)}</p>` : ""}
    ${customSections.filter(s => s.title || s.content).map(s => `<h2>${esc(s.title || "Section")}</h2><p>${esc(s.content)}</p>`).join("")}
  `;
  triggerDownload(`${(data.name || "resume").replace(/\s+/g, "_")}.doc`, buildWordDocHtml(data.name, html), "application/msword");
}

// ─── Resume Renderer (Full A4 / Letter Resume with Profile Photo) ────────────
function ResumeRenderer({
  data, preset, themeColor, photo, showPhoto, customSections, showQR, labels, fontStack, densityId, pageSizeId, idAttr = "resume-document",
}: {
  data: ResumeData; preset: TemplatePreset; themeColor: string; photo: string | null; showPhoto: boolean;
  customSections: CustomSection[]; showQR: boolean; labels: Record<string, string>;
  fontStack: string; densityId: string; pageSizeId: PageSizeId; idAttr?: string;
}) {
  const dens = DENSITY_OPTIONS.find(d => d.id === densityId) || DENSITY_OPTIONS[1];
  const ps = PAGE_SIZES[pageSizeId] || PAGE_SIZES.a4;
  const activePhoto = showPhoto ? photo : null;
  const qrUrl = data.linkedin || data.website || `mailto:${data.email}`;
  const skillList = (data.skills || "").split(",").map(s => s.trim()).filter(Boolean);
  const validCustom = (customSections || []).filter(s => s.title.trim() || s.content.trim());

  const sheetStyle: React.CSSProperties = {
    fontFamily: preset.engine === "editorial" ? "Georgia, Cambria, serif" : fontStack,
    width: `${ps.widthMm}mm`,
    minHeight: `${ps.minHeightMm}mm`,
  };

  if (preset.engine === "minimal") {
    return (
      <div id={idAttr} style={sheetStyle} className={`bg-white text-slate-900 ${dens.pad}`}>
        <div className="flex items-start justify-between gap-5 border-b-2 pb-5 mb-6" style={{ borderColor: themeColor }}>
          <div className="flex items-center gap-4 min-w-0">
            {activePhoto && <img src={activePhoto} alt={data.name} className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0" />}
            <div className="min-w-0">
              <h1 className="text-3xl font-black tracking-tight text-slate-900 break-words">{data.name}</h1>
              <p className="text-sm font-semibold mt-0.5" style={{ color: themeColor }}>{data.role}</p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-600 mt-2">
                {data.email && <span className="inline-flex items-center gap-1"><Mail size={10} />{data.email}</span>}
                {data.phone && <span className="inline-flex items-center gap-1"><Phone size={10} />{data.phone}</span>}
                {data.location && <span className="inline-flex items-center gap-1"><MapPin size={10} />{data.location}</span>}
                {data.linkedin && <span className="inline-flex items-center gap-1"><Globe size={10} />{data.linkedin}</span>}
              </div>
            </div>
          </div>
          {showQR && <QRCodeSVG value={qrUrl} size={54} color={themeColor} />}
        </div>

        <div className={dens.gap}>
          {data.summary && <section><h2 className="text-[11px] font-black uppercase tracking-widest mb-1.5" style={{ color: themeColor }}>{labels.summary}</h2><div className={`${dens.text} text-slate-700 leading-relaxed`}>{renderText(data.summary)}</div></section>}
          {data.experience && <section><h2 className="text-[11px] font-black uppercase tracking-widest border-b border-slate-200 pb-1 mb-2" style={{ color: themeColor }}>{labels.experience}</h2><div className={`${dens.text} text-slate-800 leading-relaxed`}>{renderText(data.experience)}</div></section>}
          {data.projects && <section><h2 className="text-[11px] font-black uppercase tracking-widest border-b border-slate-200 pb-1 mb-2" style={{ color: themeColor }}>{labels.projects}</h2><div className={`${dens.text} text-slate-800 leading-relaxed`}>{renderText(data.projects)}</div></section>}
          {data.achievements && <section><h2 className="text-[11px] font-black uppercase tracking-widest border-b border-slate-200 pb-1 mb-2" style={{ color: themeColor }}>{labels.achievements}</h2><div className={`${dens.text} text-slate-800 leading-relaxed`}>{renderText(data.achievements)}</div></section>}
          {skillList.length > 0 && <section><h2 className="text-[11px] font-black uppercase tracking-widest border-b border-slate-200 pb-1 mb-2" style={{ color: themeColor }}>{labels.skills}</h2><div className="flex flex-wrap gap-1.5">{skillList.map((s, i) => <span key={i} className="text-[9.5px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-800">{s}</span>)}</div></section>}
          <div className="grid grid-cols-2 gap-6">
            {data.education && <section><h2 className="text-[11px] font-black uppercase tracking-widest border-b border-slate-200 pb-1 mb-1.5" style={{ color: themeColor }}>{labels.education}</h2><div className={`${dens.text} text-slate-700 leading-relaxed`}>{renderText(data.education)}</div></section>}
            {(data.certifications || data.languages) && <section><h2 className="text-[11px] font-black uppercase tracking-widest border-b border-slate-200 pb-1 mb-1.5" style={{ color: themeColor }}>{labels.certifications}</h2><div className={`${dens.text} text-slate-700 leading-relaxed`}>{renderText(data.certifications)}</div>{data.languages && <p className="text-[10px] text-slate-600 mt-2"><strong>Languages:</strong> {data.languages}</p>}</section>}
          </div>
          {validCustom.map(sec => <section key={sec.id}><h2 className="text-[11px] font-black uppercase tracking-widest border-b border-slate-200 pb-1 mb-1.5" style={{ color: themeColor }}>{sec.title || "Additional"}</h2><div className={`${dens.text} text-slate-700 leading-relaxed`}>{renderText(sec.content)}</div></section>)}
        </div>
      </div>
    );
  }

  if (preset.engine === "corporate" || preset.engine === "editorial") {
    return (
      <div id={idAttr} style={sheetStyle} className={`bg-white text-slate-900 ${dens.pad}`}>
        <div className="text-center border-b pb-5 mb-6 space-y-2">
          {activePhoto && <img src={activePhoto} alt={data.name} className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-slate-200" />}
          <h1 className="text-3xl font-black uppercase tracking-tight break-words">{data.name}</h1>
          <p className="text-xs font-bold uppercase tracking-[0.22em]" style={{ color: themeColor }}>{data.role}</p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[10px] text-slate-600">
            {data.email && <span>{data.email}</span>}
            {data.phone && <span>· {data.phone}</span>}
            {data.location && <span>· {data.location}</span>}
          </div>
          {showQR && <div className="flex justify-center pt-1"><QRCodeSVG value={qrUrl} size={50} color={themeColor} /></div>}
        </div>
        <div className={dens.gap}>
          {data.summary && <section><h2 className="text-[11px] font-black uppercase tracking-widest border-b pb-1 mb-2" style={{ borderColor: themeColor, color: themeColor }}>{labels.summary}</h2><div className={`${dens.text} text-slate-700 leading-relaxed`}>{renderText(data.summary)}</div></section>}
          {data.experience && <section><h2 className="text-[11px] font-black uppercase tracking-widest border-b pb-1 mb-2" style={{ borderColor: themeColor, color: themeColor }}>{labels.experience}</h2><div className={`${dens.text} text-slate-800 leading-relaxed`}>{renderText(data.experience)}</div></section>}
          {data.projects && <section><h2 className="text-[11px] font-black uppercase tracking-widest border-b pb-1 mb-2" style={{ borderColor: themeColor, color: themeColor }}>{labels.projects}</h2><div className={`${dens.text} text-slate-800 leading-relaxed`}>{renderText(data.projects)}</div></section>}
          {data.achievements && <section><h2 className="text-[11px] font-black uppercase tracking-widest border-b pb-1 mb-2" style={{ borderColor: themeColor, color: themeColor }}>{labels.achievements}</h2><div className={`${dens.text} text-slate-800 leading-relaxed`}>{renderText(data.achievements)}</div></section>}
          <div className="grid grid-cols-2 gap-6">
            {data.education && <section><h2 className="text-[11px] font-black uppercase tracking-widest border-b pb-1 mb-2" style={{ borderColor: themeColor, color: themeColor }}>{labels.education}</h2><div className={`${dens.text} text-slate-700 leading-relaxed`}>{renderText(data.education)}</div></section>}
            {skillList.length > 0 && <section><h2 className="text-[11px] font-black uppercase tracking-widest border-b pb-1 mb-2" style={{ borderColor: themeColor, color: themeColor }}>{labels.skills}</h2><p className={`${dens.text} text-slate-700 leading-relaxed`}>{skillList.join(" · ")}</p></section>}
          </div>
          {validCustom.map(sec => <section key={sec.id}><h2 className="text-[11px] font-black uppercase tracking-widest border-b pb-1 mb-2" style={{ borderColor: themeColor, color: themeColor }}>{sec.title}</h2><div className={`${dens.text} text-slate-700 leading-relaxed`}>{renderText(sec.content)}</div></section>)}
        </div>
      </div>
    );
  }

  if (preset.engine === "split") {
    return (
      <div id={idAttr} style={sheetStyle} className="bg-white flex flex-col text-slate-900">
        <div className="px-10 py-8 text-white flex items-center justify-between gap-5" style={{ backgroundColor: themeColor }}>
          <div className="min-w-0">
            <h1 className="text-3xl font-black uppercase tracking-tight leading-tight text-white break-words">{data.name}</h1>
            <p className="text-sm font-semibold text-white/85 mt-1">{data.role}</p>
            <div className="flex flex-wrap gap-3 text-[10px] text-white/80 mt-3">
              {data.email && <span className="inline-flex items-center gap-1"><Mail size={10} />{data.email}</span>}
              {data.phone && <span className="inline-flex items-center gap-1"><Phone size={10} />{data.phone}</span>}
              {data.location && <span className="inline-flex items-center gap-1"><MapPin size={10} />{data.location}</span>}
            </div>
          </div>
          {activePhoto && <img src={activePhoto} alt={data.name} className="w-24 h-24 rounded-2xl border-4 border-white/25 object-cover shrink-0" />}
        </div>
        <div className="flex-1 flex px-10 py-8 gap-8 bg-white">
          <div className={`flex-1 ${dens.gap}`}>
            {data.summary && <section><h2 className="text-[11px] font-black uppercase tracking-widest mb-2" style={{ color: themeColor }}>{labels.summary}</h2><div className={`${dens.text} text-slate-700 leading-relaxed`}>{renderText(data.summary)}</div></section>}
            {data.experience && <section><h2 className="text-[11px] font-black uppercase tracking-widest mb-2" style={{ color: themeColor }}>{labels.experience}</h2><div className={`${dens.text} text-slate-800 leading-relaxed border-l-2 border-slate-200 pl-3.5`}>{renderText(data.experience)}</div></section>}
            {data.projects && <section><h2 className="text-[11px] font-black uppercase tracking-widest mb-2" style={{ color: themeColor }}>{labels.projects}</h2><div className={`${dens.text} text-slate-800 leading-relaxed`}>{renderText(data.projects)}</div></section>}
            {data.achievements && <section><h2 className="text-[11px] font-black uppercase tracking-widest mb-2" style={{ color: themeColor }}>{labels.achievements}</h2><div className={`${dens.text} text-slate-800 bg-slate-50 p-3.5 rounded-xl leading-relaxed`}>{renderText(data.achievements)}</div></section>}
            {validCustom.map(sec => <section key={sec.id}><h2 className="text-[11px] font-black uppercase tracking-widest mb-2" style={{ color: themeColor }}>{sec.title}</h2><div className={`${dens.text} text-slate-700 leading-relaxed`}>{renderText(sec.content)}</div></section>)}
          </div>
          <div className="w-[58mm] space-y-5 border-l border-slate-100 pl-6 shrink-0">
            {skillList.length > 0 && <section><h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{labels.skills}</h3><div className="flex flex-wrap gap-1">{skillList.map((s, i) => <span key={i} className="text-[8.5px] font-semibold px-2 py-0.5 rounded" style={{ backgroundColor: `${themeColor}14`, color: themeColor }}>{s}</span>)}</div></section>}
            {data.education && <section><h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">{labels.education}</h3><div className="text-[10px] text-slate-700 leading-relaxed">{renderText(data.education)}</div></section>}
            {data.certifications && <section><h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">{labels.certifications}</h3><div className="text-[10px] text-slate-700 leading-relaxed">{renderText(data.certifications)}</div></section>}
            {data.languages && <section><h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Languages</h3><p className="text-[10px] text-slate-700">{data.languages}</p></section>}
            {showQR && <div className="pt-1"><QRCodeSVG value={qrUrl} size={56} color={themeColor} /></div>}
          </div>
        </div>
      </div>
    );
  }

  // Sidebar & Card engines
  const isCard = preset.engine === "card";
  return (
    <div id={idAttr} style={sheetStyle} className={`bg-white flex text-slate-900 ${isCard ? "p-6 gap-5 bg-slate-100" : ""}`}>
      <div className={`w-[66mm] min-w-[66mm] p-7 text-white space-y-6 shrink-0 ${isCard ? "rounded-2xl" : ""}`} style={{ backgroundColor: themeColor }}>
        {activePhoto && <img src={activePhoto} alt={data.name} className="w-24 h-24 rounded-full border-4 border-white/20 mx-auto object-cover" />}
        <section className="space-y-2">
          <h3 className="text-[10px] font-black uppercase border-b border-white/20 pb-1 tracking-widest text-white/80">Contact</h3>
          <div className="text-[9.5px] space-y-2 text-white/95">
            {data.email && <p className="flex items-center gap-2 break-all"><Mail size={10} />{data.email}</p>}
            {data.phone && <p className="flex items-center gap-2"><Phone size={10} />{data.phone}</p>}
            {data.location && <p className="flex items-center gap-2"><MapPin size={10} />{data.location}</p>}
            {data.linkedin && <p className="flex items-center gap-2 break-all"><Globe size={10} />{data.linkedin}</p>}
          </div>
        </section>
        {data.education && <section className="space-y-1.5"><h3 className="text-[10px] font-black uppercase border-b border-white/20 pb-1 tracking-widest text-white/80">{labels.education}</h3><div className="text-[9.5px] leading-relaxed text-white/90">{renderText(data.education)}</div></section>}
        {skillList.length > 0 && <section className="space-y-2"><h3 className="text-[10px] font-black uppercase border-b border-white/20 pb-1 tracking-widest text-white/80">{labels.skills}</h3><div className="flex flex-wrap gap-1">{skillList.map((s, i) => <span key={i} className="text-[8.5px] font-semibold px-2 py-0.5 rounded-full bg-white/15 text-white">{s}</span>)}</div></section>}
        {data.certifications && <section className="space-y-1.5"><h3 className="text-[10px] font-black uppercase border-b border-white/20 pb-1 tracking-widest text-white/80">{labels.certifications}</h3><div className="text-[9.5px] leading-relaxed text-white/90">{renderText(data.certifications)}</div></section>}
        {showQR && <div className="pt-2 flex justify-center"><div className="bg-white p-1.5 rounded-lg"><QRCodeSVG value={qrUrl} size={52} color={themeColor} /></div></div>}
      </div>

      <div className={`flex-1 bg-white ${isCard ? "rounded-2xl p-8 border border-slate-200" : "p-10"}`}>
        <div className="mb-6 pb-4 border-b border-slate-100">
          <h1 className="text-3xl font-black uppercase tracking-tight text-slate-900 leading-tight break-words">{data.name}</h1>
          <p className="text-xs font-bold uppercase tracking-[0.28em] mt-2" style={{ color: themeColor }}>{data.role}</p>
        </div>
        <div className={dens.gap}>
          {data.summary && <section><h2 className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 pb-1 mb-2">{labels.summary}</h2><div className={`${dens.text} text-slate-700 leading-relaxed`}>{renderText(data.summary)}</div></section>}
          {data.experience && <section><h2 className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 pb-1 mb-2">{labels.experience}</h2><div className={`${dens.text} text-slate-800 leading-relaxed`}>{renderText(data.experience)}</div></section>}
          {data.projects && <section><h2 className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 pb-1 mb-2">{labels.projects}</h2><div className={`${dens.text} text-slate-800 leading-relaxed`}>{renderText(data.projects)}</div></section>}
          {data.achievements && <section><h2 className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 pb-1 mb-2">{labels.achievements}</h2><div className={`${dens.text} text-slate-800 font-medium leading-relaxed`}>{renderText(data.achievements)}</div></section>}
          {validCustom.map(sec => <section key={sec.id}><h2 className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 pb-1 mb-2">{sec.title}</h2><div className={`${dens.text} text-slate-700 leading-relaxed`}>{renderText(sec.content)}</div></section>)}
        </div>
      </div>
    </div>
  );
}

// ─── Floating Hero Resume Card ────────────────────────────────────────────────
function FloatingResumeCard({ example, accent, className = "" }: { example: { label: string; photo: string; data: ResumeData }; accent: string; className?: string }) {
  const skills = example.data.skills.split(",").map(s => s.trim()).slice(0, 4);
  return (
    <div className={`w-[235px] sm:w-[260px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden text-left transition-transform duration-500 hover:-translate-y-1 ${className}`}>
      <div className="h-1.5 w-full" style={{ backgroundColor: accent }} />
      <div className="p-4 space-y-2.5">
        <div className="flex items-center gap-3">
          <img src={example.photo} alt={example.data.name} className="w-11 h-11 rounded-full object-cover border-2" style={{ borderColor: `${accent}45` }} />
          <div className="min-w-0">
            <p className="font-black text-slate-900 dark:text-white text-xs truncate">{example.data.name}</p>
            <p className="text-[10px] font-semibold truncate" style={{ color: accent }}>{example.data.role}</p>
            <p className="text-[9px] text-slate-400 truncate">{example.data.location}</p>
          </div>
        </div>
        <p className="text-[9.5px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 bg-slate-50 dark:bg-slate-800/70 p-2 rounded-xl">
          {example.data.summary}
        </p>
        <div className="flex flex-wrap gap-1 pt-0.5">
          {skills.map((s, i) => (
            <span key={i} className="text-[8.5px] font-semibold px-2 py-0.5 rounded-md" style={{ backgroundColor: `${accent}14`, color: accent }}>{s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Cover Letter Renderer ────────────────────────────────────────────────────
function CoverLetterRenderer({
  data, template, themeColor, photo, showPhoto, fontStack, pageSizeId,
}: {
  data: ResumeData; template: string; themeColor: string; photo: string | null;
  showPhoto: boolean; fontStack: string; pageSizeId: PageSizeId;
}) {
  const ps = PAGE_SIZES[pageSizeId] || PAGE_SIZES.a4;
  const activePhoto = showPhoto ? photo : null;
  const style: React.CSSProperties = {
    fontFamily: template === "cl-elegant" ? "Georgia, serif" : fontStack,
    width: `${ps.widthMm}mm`,
    minHeight: `${ps.minHeightMm}mm`,
  };

  return (
    <div id="cover-letter-document" style={style} className="bg-white text-slate-900 flex flex-col">
      {template !== "cl-minimal" && (
        <div className="px-12 py-9 text-white flex items-center justify-between gap-4" style={{ backgroundColor: themeColor }}>
          <div>
            <p className="text-[9px] uppercase tracking-[0.3em] text-white/70 mb-1">Cover Letter · {data.jobTitle || data.role}</p>
            <h1 className="text-3xl font-black uppercase tracking-tight text-white">{data.name}</h1>
            <p className="text-xs font-semibold text-white/85 mt-1">{data.role}</p>
            <div className="flex flex-wrap gap-3 text-[10px] text-white/80 mt-2.5">
              {data.email && <span>{data.email}</span>}
              {data.phone && <span>· {data.phone}</span>}
              {data.location && <span>· {data.location}</span>}
            </div>
          </div>
          {activePhoto && <img src={activePhoto} alt={data.name} className="w-20 h-20 rounded-2xl border-2 border-white/30 object-cover shrink-0" />}
        </div>
      )}

      <div className="flex-1 p-12 space-y-5">
        {template === "cl-minimal" && (
          <div className="border-b-2 pb-4 mb-6 flex justify-between items-start" style={{ borderColor: themeColor }}>
            <div>
              <h1 className="text-2xl font-black uppercase">{data.name}</h1>
              <p className="text-xs font-semibold" style={{ color: themeColor }}>{data.role}</p>
            </div>
            <div className="text-[10px] text-slate-500 text-right">
              <p>{data.email}</p><p>{data.phone}</p><p>{data.location}</p>
            </div>
          </div>
        )}
        <div className="flex justify-between items-baseline text-xs">
          <div>
            <p className="font-bold text-slate-900">Dear {data.hiringManager || "Hiring Manager"},</p>
            <p className="text-slate-500 text-[11px]">{data.companyName} — {data.jobTitle}</p>
          </div>
          <p className="text-[11px] text-slate-400">{data.date}</p>
        </div>
        <div className="space-y-4 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
          <p>{data.openingParagraph}</p>
          <p>{data.bodyParagraph1}</p>
          <p>{data.bodyParagraph2}</p>
          <p>{data.closingParagraph}</p>
        </div>
        <div className="pt-4">
          <p className="text-xs text-slate-500 mb-3">Sincerely,</p>
          <p className="text-base font-black uppercase" style={{ color: themeColor }}>{data.name}</p>
        </div>
      </div>
    </div>
  );
}

// ─── ATS & AI Assistant Drawer ────────────────────────────────────────────────
function AssistantDrawer({
  data, templatePreset, customSections, onUpdate, dark,
}: {
  data: ResumeData; templatePreset: TemplatePreset; customSections: CustomSection[];
  onUpdate: (k: keyof ResumeData, v: string) => void; dark: boolean;
}) {
  const [tab, setTab] = useState<"ats" | "ai" | "proof">("ats");
  const [jobDesc, setJobDesc] = useState("");
  const [atsReport, setAtsReport] = useState<ReturnType<typeof analyzeATS> | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiDraft, setAiDraft] = useState<{ summary: string; experience: string; achievements: string; note: string } | null>(null);
  const [editedSummary, setEditedSummary] = useState("");
  const [editedExp, setEditedExp] = useState("");
  const [showBeforeAfter, setShowBeforeAfter] = useState(false);

  const checklist = calcChecklist(data);
  const grammarIssues = checkGrammar(data);

  const runAnalysis = () => setAtsReport(analyzeATS(data, jobDesc, templatePreset, customSections));

  const runAICoach = async () => {
    setAiLoading(true);
    const out = await generateTruthfulAISuggestions(data, jobDesc);
    setAiDraft(out);
    setEditedSummary(out.summary || data.summary);
    setEditedExp(out.experience || data.experience);
    setAiLoading(false);
  };

  const applyGrammarFix = (issue: GrammarIssue) => {
    if (!issue.replacement) return;
    const cur = data[issue.fieldKey] || "";
    const esc = issue.original.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    onUpdate(issue.fieldKey, cur.replace(new RegExp(esc, "i"), issue.replacement));
  };

  const card = dark ? "bg-slate-800/80 border-slate-700" : "bg-slate-50 border-slate-200";
  const inputCls = dark ? "bg-slate-900 border-slate-700 text-slate-100 placeholder:text-slate-500" : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400";

  return (
    <div className={`flex flex-col h-full ${dark ? "bg-slate-900 text-slate-100" : "bg-white text-slate-900"}`}>
      <div className={`grid grid-cols-3 border-b ${dark ? "border-slate-700 bg-slate-800/50" : "border-slate-200 bg-slate-50"}`}>
        {[
          { id: "ats", label: "ATS Check", icon: <Target size={13} /> },
          { id: "ai", label: "AI Coach", icon: <Sparkles size={13} /> },
          { id: "proof", label: `Proof (${grammarIssues.length})`, icon: <SpellCheck size={13} /> },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as any)}
            className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold border-b-2 transition-colors ${tab === t.id ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
          >
            {t.icon}<span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {tab === "ats" && (
          <div className="space-y-4">
            <div className={`p-3.5 rounded-2xl border ${card} space-y-2`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Section Completeness</span>
                <span className="text-xs font-black text-blue-600">{checklist.passed}/{checklist.total} ({checklist.pct}%)</span>
              </div>
              <div className={`h-2 rounded-full overflow-hidden ${dark ? "bg-slate-700" : "bg-slate-200"}`}>
                <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${checklist.pct}%` }} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Job Description (Optional for Keyword Match)</label>
              <textarea
                rows={4}
                value={jobDesc}
                onChange={e => setJobDesc(e.target.value)}
                placeholder="Paste a target job description to analyze keyword & skill overlap..."
                className={`w-full p-3 rounded-xl border text-xs resize-none focus:outline-none ${inputCls}`}
              />
            </div>

            <button
              type="button"
              onClick={runAnalysis}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2"
            >
              <Search size={13} /> Run ATS &amp; Formatting Check
            </button>

            {atsReport && (
              <div className="space-y-3">
                <div className={`p-3.5 rounded-2xl border ${card} space-y-2`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">Keyword Match</span>
                    <span className="text-lg font-black text-blue-600">{atsReport.keywordMatchPct}%</span>
                  </div>
                  <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                    {atsReport.reasons.map((r, i) => <p key={i}>• {r}</p>)}
                  </div>
                </div>

                {atsReport.matched.length > 0 && (
                  <div className={`p-3 rounded-xl border ${dark ? "border-emerald-800/50 bg-emerald-950/20" : "border-emerald-200 bg-emerald-50"}`}>
                    <p className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 mb-1.5">Matched Keywords</p>
                    <div className="flex flex-wrap gap-1">
                      {atsReport.matched.map(k => <span key={k} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-600/15 text-emerald-800 dark:text-emerald-200">{k}</span>)}
                    </div>
                  </div>
                )}

                {atsReport.missing.length > 0 && (
                  <div className={`p-3 rounded-xl border ${dark ? "border-amber-800/50 bg-amber-950/20" : "border-amber-200 bg-amber-50"}`}>
                    <p className="text-[10px] font-black uppercase text-amber-700 dark:text-amber-400 mb-1.5">Missing Terms (Add Only If True for You)</p>
                    <div className="flex flex-wrap gap-1">
                      {atsReport.missing.map(k => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => onUpdate("skills", data.skills ? `${data.skills}, ${k}` : k)}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-600/15 text-amber-900 dark:text-amber-200 hover:bg-amber-600 hover:text-white transition-colors"
                        >
                          + {k}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {atsReport.formattingIssues.length > 0 && (
                  <div className={`p-3 rounded-xl border ${card} space-y-1`}>
                    <p className="text-[10px] font-black uppercase text-slate-400">Formatting &amp; Completeness Notes</p>
                    {atsReport.formattingIssues.map((f, i) => <p key={i} className="text-[11px] text-amber-700 dark:text-amber-300">• {f}</p>)}
                  </div>
                )}

                <p className="text-[10px] text-slate-400 leading-relaxed">{atsReport.disclaimer}</p>
              </div>
            )}
          </div>
        )}

        {tab === "ai" && (
          <div className="space-y-4">
            <div className={`p-3.5 rounded-2xl border ${card} space-y-1.5`}>
              <p className="text-xs font-bold">Truthful Resume Assistant</p>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Refines wording from your real details without inventing employers, degrees, or unverified numbers.
              </p>
            </div>

            <button
              type="button"
              onClick={runAICoach}
              disabled={aiLoading}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2"
            >
              {aiLoading ? <><Loader size={13} className="animate-spin" /> Reviewing...</> : <><Wand2 size={13} /> Suggest Truthful Improvements</>}
            </button>

            {aiDraft && (
              <div className="space-y-3">
                <p className="text-[10px] text-slate-500">{aiDraft.note}</p>
                <button type="button" onClick={() => setShowBeforeAfter(!showBeforeAfter)} className="text-[11px] font-bold text-blue-600 hover:underline">
                  {showBeforeAfter ? "Hide Before / After Comparison" : "Show Before / After Comparison"}
                </button>
                {showBeforeAfter && (
                  <div className={`p-3 rounded-xl border text-[11px] space-y-2 ${card}`}>
                    <p className="font-bold text-slate-400 uppercase text-[10px]">Before (Current Summary)</p>
                    <p className="line-through opacity-75">{data.summary || "(empty)"}</p>
                    <p className="font-bold text-blue-600 uppercase text-[10px] pt-1">After (Drafted Edit)</p>
                    <p>{editedSummary}</p>
                  </div>
                )}
                {editedSummary && (
                  <div className={`p-3 rounded-xl border ${card} space-y-2`}>
                    <p className="text-[10px] font-black uppercase text-slate-400">Suggested Summary (Editable)</p>
                    <textarea rows={3} value={editedSummary} onChange={e => setEditedSummary(e.target.value)} className={`w-full p-2 rounded-lg border text-xs resize-y ${inputCls}`} />
                    <div className="flex gap-2">
                      <button type="button" onClick={() => { onUpdate("summary", editedSummary); setEditedSummary(""); }} className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold">Accept</button>
                      <button type="button" onClick={() => setEditedSummary("")} className="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-600 text-[11px] font-bold">Reject</button>
                    </div>
                  </div>
                )}
                {editedExp && editedExp !== data.experience && (
                  <div className={`p-3 rounded-xl border ${card} space-y-2`}>
                    <p className="text-[10px] font-black uppercase text-slate-400">Suggested Experience Phrasing (Editable)</p>
                    <textarea rows={4} value={editedExp} onChange={e => setEditedExp(e.target.value)} className={`w-full p-2 rounded-lg border text-xs resize-y ${inputCls}`} />
                    <div className="flex gap-2">
                      <button type="button" onClick={() => { onUpdate("experience", editedExp); setEditedExp(""); }} className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold">Accept</button>
                      <button type="button" onClick={() => setEditedExp("")} className="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-600 text-[11px] font-bold">Reject</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === "proof" && (
          <div className="space-y-3">
            {grammarIssues.length === 0 ? (
              <div className={`p-6 rounded-2xl border text-center space-y-1.5 ${card}`}>
                <CheckCircle size={22} className="text-emerald-500 mx-auto" />
                <p className="text-xs font-bold">No obvious spelling or weak-phrase issues detected</p>
              </div>
            ) : (
              grammarIssues.map((issue, i) => (
                <div key={i} className={`p-3 rounded-xl border space-y-1.5 ${card}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-amber-600">{issue.field} · {issue.type}</span>
                    {issue.replacement && (
                      <button type="button" onClick={() => applyGrammarFix(issue)} className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-600 text-white">Apply Fix</button>
                    )}
                  </div>
                  <p className="text-xs">{issue.message}</p>
                  <p className="text-[11px]">
                    <span className="line-through text-red-500 mr-1.5">{issue.original}</span>
                    <span className="font-semibold text-emerald-600">→ {issue.suggestion}</span>
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Bosco Resume Application ────────────────────────────────────────────
export default function BoscoResumeApp() {
  const [view, setView] = useState<"landing" | "editor" | "cover-letter">("landing");
  const [templateId, setTemplateId] = useState("modern-split");
  const [clTemplate, setClTemplate] = useState("cl-modern");
  const [themeColor, setThemeColor] = useState("#1e40af");
  const [fontId, setFontId] = useState("sans");
  const [densityId, setDensityId] = useState("balanced");
  const [pageSizeId, setPageSizeId] = useState<PageSizeId>("a4");
  const [photo, setPhoto] = useState<string | null>(SAMPLE_PHOTOS.analyst);
  const [showPhoto, setShowPhoto] = useState(true);
  const [showQR, setShowQR] = useState(false);
  const [dark, setDark] = useState(false);

  // Landing state
  const [selectedCategory, setSelectedCategory] = useState<"all" | TemplateCategory>("all");
  const [activeExampleKey, setActiveExampleKey] = useState<string>("analyst");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeCourse, setActiveCourse] = useState<CourseItem | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  // Contact form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactNeed, setContactNeed] = useState("Resume Help");
  const [contactMsg, setContactMsg] = useState("");
  const [contactSent, setContactSent] = useState(false);

  // Editor state
  const [editorStep, setEditorStep] = useState<"profile" | "content" | "design" | "more">("profile");
  const [mobilePane, setMobilePane] = useState<"edit" | "preview" | "tools">("edit");
  const [toolsOpen, setToolsOpen] = useState(true);
  const [data, setData] = useState<ResumeData>(ROLE_EXAMPLES.analyst.data);
  const [past, setPast] = useState<ResumeData[]>([]);
  const [future, setFuture] = useState<ResumeData[]>([]);
  const [sectionLabels, setSectionLabels] = useState<Record<string, string>>(DEFAULT_LABELS);
  const [customSections, setCustomSections] = useState<CustomSection[]>([]);
  const [saves, setSaves] = useState<SavedResume[]>([]);
  const [savesOpen, setSavesOpen] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [restorePrompt, setRestorePrompt] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const activePreset = RESUME_TEMPLATES.find(t => t.id === templateId) || RESUME_TEMPLATES[0];
  const fontStack = FONT_OPTIONS.find(f => f.id === fontId)?.stack || FONT_OPTIONS[0].stack;

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

  const update = useCallback((key: keyof ResumeData, val: string) => {
    setData(prev => {
      setPast(p => [...p.slice(-24), prev]);
      setFuture([]);
      return { ...prev, [key]: val };
    });
  }, []);

  const undo = () => {
    if (!past.length) return;
    const prev = past[past.length - 1];
    setFuture(f => [data, ...f]);
    setPast(p => p.slice(0, -1));
    setData(prev);
  };

  const redo = () => {
    if (!future.length) return;
    const next = future[0];
    setPast(p => [...p, data]);
    setFuture(f => f.slice(1));
    setData(next);
  };

  const selectTemplate = (preset: TemplatePreset) => {
    setTemplateId(preset.id);
    setThemeColor(preset.accent);
  };

  const loadExample = (key: string, goEditor = false) => {
    const ex = ROLE_EXAMPLES[key];
    if (!ex) return;
    setPast(p => [...p.slice(-15), data]);
    setActiveExampleKey(key);
    setData(ex.data);
    setPhoto(ex.photo);
    setShowPhoto(true);
    if (goEditor) setView("editor");
    notify(`Loaded ${ex.label} sample`);
  };

  const scrollTemplates = (dir: "left" | "right") => {
    if (!sliderRef.current) return;
    const amount = sliderRef.current.clientWidth * 0.8;
    sliderRef.current.scrollBy({ left: dir === "left" ? -amount : amount, behavior: "smooth" });
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactMsg.trim()) return;
    const subject = encodeURIComponent(`[${PLATFORM_CONFIG.brandName}] ${contactNeed} — ${contactName}`);
    const body = encodeURIComponent(`Name: ${contactName}\nEmail: ${contactEmail || "Not provided"}\nTopic: ${contactNeed}\n\nMessage:\n${contactMsg}`);
    window.location.href = `mailto:${PLATFORM_CONFIG.contactEmail}?subject=${subject}&body=${body}`;
    setContactSent(true);
    setContactName("");
    setContactEmail("");
    setContactMsg("");
    notify("Opened your email client to send message");
  };

  useEffect(() => {
    try {
      const savedList = localStorage.getItem("bosco_resume_versions_v3");
      if (savedList) setSaves(JSON.parse(savedList));
      const auto = localStorage.getItem("bosco_resume_autosave_v3");
      if (auto) {
        const parsed = JSON.parse(auto);
        if (parsed?.data?.name && parsed.data.name !== ROLE_EXAMPLES.analyst.data.name) setRestorePrompt(true);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (view === "landing") return;
    const timer = setInterval(() => {
      try {
        localStorage.setItem(
          "bosco_resume_autosave_v3",
          JSON.stringify({ data, templateId, themeColor, fontId, densityId, pageSizeId, customSections, sectionLabels })
        );
        setLastSaved(new Date());
      } catch {}
    }, 5000);
    return () => clearInterval(timer);
  }, [view, data, templateId, themeColor, fontId, densityId, pageSizeId, customSections, sectionLabels]);

  const restoreAutosave = () => {
    try {
      const auto = localStorage.getItem("bosco_resume_autosave_v3");
      if (auto) {
        const p = JSON.parse(auto);
        if (p.data) setData(p.data);
        if (p.templateId) setTemplateId(p.templateId);
        if (p.themeColor) setThemeColor(p.themeColor);
        if (p.fontId) setFontId(p.fontId);
        if (p.densityId) setDensityId(p.densityId);
        if (p.pageSizeId) setPageSizeId(p.pageSizeId);
        if (p.customSections) setCustomSections(p.customSections);
        if (p.sectionLabels) setSectionLabels(p.sectionLabels);
        setView("editor");
        notify("Recovered saved progress");
      }
    } catch {}
    setRestorePrompt(false);
  };

  const saveVersion = (customTitle?: string) => {
    const title = (customTitle || saveName).trim() || `${data.name} - ${activePreset.name}`;
    const entry: SavedResume = {
      id: Date.now().toString(), name: title, data, template: templateId,
      themeColor, fontFamily: fontId, density: densityId, pageSize: pageSizeId,
      customSections, savedAt: new Date().toISOString(),
    };
    const updated = [entry, ...saves.filter(s => s.name !== title)].slice(0, 15);
    setSaves(updated);
    localStorage.setItem("bosco_resume_versions_v3", JSON.stringify(updated));
    setSaveName("");
    notify(`Saved "${title}"`);
  };

  const duplicateCurrentResume = () => saveVersion(`${data.name} (Copy ${saves.length + 1})`);

  const deleteVersion = (id: string) => {
    const updated = saves.filter(s => s.id !== id);
    setSaves(updated);
    localStorage.setItem("bosco_resume_versions_v3", JSON.stringify(updated));
  };

  const generateCoverLetterFromResume = () => {
    const topSkills = data.skills.split(",").map(s => s.trim()).filter(Boolean).slice(0, 3).join(", ");
    setData(prev => ({
      ...prev,
      openingParagraph: `I am writing to apply for the ${prev.jobTitle || prev.role} position at ${prev.companyName || "your organization"}. With experience as a ${prev.role}, I bring practical strengths in ${topSkills || "clear communication and structured execution"}.`,
      bodyParagraph1: prev.summary || prev.bodyParagraph1,
      bodyParagraph2: prev.experience
        ? `Key highlights from my recent work include:\n${stripMarkdown(prev.experience).split("\n").slice(0, 3).join("\n")}`
        : prev.bodyParagraph2,
      closingParagraph: `Thank you for your time and consideration. I would welcome the opportunity to discuss how my background aligns with ${prev.companyName || "your team"}'s needs.`,
    }));
    notify("Cover letter generated from resume details");
  };

  const checklist = calcChecklist(data);
  const inputCls = dark
    ? "bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500"
    : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400";

  const toastEl = toast ? (
    <div className="fixed bottom-4 right-4 z-[110] bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl text-xs font-bold flex items-center gap-2 no-print">
      <Check size={14} className="text-emerald-400" /> {toast}
    </div>
  ) : null;

  const courseModalEl = activeCourse ? (
    <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`w-full max-w-lg rounded-2xl border p-6 space-y-4 shadow-2xl ${dark ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-200 text-slate-900"}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full text-white" style={{ backgroundColor: activeCourse.accent }}>
              {activeCourse.level} · {activeCourse.duration}
            </span>
            <h3 className="text-lg font-black mt-2">{activeCourse.title}</h3>
          </div>
          <button type="button" onClick={() => setActiveCourse(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{activeCourse.summary}</p>
        <div className="space-y-1.5">
          <p className="text-xs font-black uppercase text-slate-400">Learning Roadmap</p>
          {activeCourse.modules.map((m, i) => (
            <div key={i} className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 ${dark ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-200"}`}>
              <CheckCircle size={13} className="text-emerald-500 shrink-0" />
              <span>{m}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <a
            href={activeCourse.freeResourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
          >
            {activeCourse.freeResourceName} <ExternalLink size={13} />
          </a>
          <button
            type="button"
            onClick={() => { setActiveCourse(null); setView("editor"); }}
            className={`py-2.5 px-4 rounded-xl border text-xs font-bold ${dark ? "border-slate-700" : "border-slate-200"}`}
          >
            Add Skills to Resume
          </button>
        </div>
      </div>
    </div>
  ) : null;

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. LANDING PAGE (Resume.io-Inspired Flow)
  // ═══════════════════════════════════════════════════════════════════════════
  if (view === "landing") {
    const visibleTemplates = selectedCategory === "all"
      ? RESUME_TEMPLATES
      : RESUME_TEMPLATES.filter(t => t.category === selectedCategory);
    const activeExample = ROLE_EXAMPLES[activeExampleKey] || ROLE_EXAMPLES.analyst;

    const courseIcons: Record<string, React.ReactNode> = {
      "data-analytics": <Database size={18} />,
      cybersecurity: <Shield size={18} />,
      "web-dev": <Code2 size={18} />,
      "cloud-it": <Cloud size={18} />,
      "project-mgmt": <BookOpen size={18} />,
      "electrical-solar": <Cpu size={18} />,
    };

    return (
      <div className={`min-h-screen transition-colors ${dark ? "bg-slate-950 text-slate-100" : "bg-white text-slate-900"}`}>
        {toastEl}
        {courseModalEl}

        {restorePrompt && (
          <div className="bg-blue-600 text-white px-4 py-2.5 text-xs font-semibold flex flex-wrap items-center justify-center gap-3">
            <Clock size={14} />
            <span>Saved draft found in this browser.</span>
            <button type="button" onClick={restoreAutosave} className="underline font-bold">Resume Editing</button>
            <button type="button" onClick={() => setRestorePrompt(false)} className="opacity-80 hover:opacity-100"><X size={14} /></button>
          </div>
        )}

        {/* Navigation */}
        <nav className={`sticky top-0 z-50 border-b backdrop-blur-md ${dark ? "bg-slate-950/90 border-slate-800" : "bg-white/90 border-slate-200"}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-black text-base sm:text-lg tracking-tight">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center"><FileText size={16} /></div>
              <span>{PLATFORM_CONFIG.brandPrefix}<span className="text-blue-600">{PLATFORM_CONFIG.brandHighlight}</span></span>
            </div>

            <div className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <a href="#templates" className="hover:text-blue-600 transition-colors">Templates</a>
              <a href="#courses" className="hover:text-blue-600 transition-colors">Courses</a>
              <a href="#tools" className="hover:text-blue-600 transition-colors">Features</a>
              <a href="#contact" className="hover:text-blue-600 transition-colors">Contact Us</a>
              <a href="#faq" className="hover:text-blue-600 transition-colors">FAQ</a>
            </div>

            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setDark(!dark)} aria-label="Toggle dark mode" className={`p-2 rounded-xl border ${dark ? "border-slate-700 text-amber-400" : "border-slate-200 text-slate-600"}`}>
                {dark ? <Sun size={15} /> : <Moon size={15} />}
              </button>
              <button type="button" onClick={() => setView("cover-letter")} className={`hidden sm:inline-flex px-3.5 py-2 rounded-xl text-xs font-bold border ${dark ? "border-slate-700 hover:border-blue-500" : "border-slate-200 hover:border-blue-600"}`}>
                Cover Letter
              </button>
              <button type="button" onClick={() => setView("editor")} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm">
                Build My Resume
              </button>
            </div>
          </div>
        </nav>

        {/* Hero Section with Floating Resumes */}
        <header className="relative overflow-hidden border-b border-slate-100 dark:border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14 lg:py-22 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800">
                <Sparkles size={13} /> Online Resume, Cover Letter &amp; Career Hub
              </div>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08]">
                Build a Better Resume. <span className="text-blue-600">Create Better Opportunities.</span>
              </h1>
              <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl mx-auto lg:mx-0">
                Create professional resumes, optimize your job applications, learn in-demand skills, and export clean PDF, DOCX, or TXT files—on desktop or mobile.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                <button type="button" onClick={() => setView("editor")} className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2">
                  Build My Resume <ChevronRight size={16} />
                </button>
                <a href="#templates" className={`w-full sm:w-auto px-6 py-3.5 rounded-xl border font-bold text-sm flex items-center justify-center gap-2 ${dark ? "border-slate-700 bg-slate-900 hover:border-blue-500" : "border-slate-300 bg-white hover:border-blue-600"}`}>
                  Explore Templates
                </a>
                <a href="#courses" className={`w-full sm:w-auto px-5 py-3.5 rounded-xl border font-bold text-sm flex items-center justify-center gap-2 ${dark ? "border-slate-800 text-slate-300 hover:border-blue-500" : "border-slate-200 text-slate-700 hover:border-blue-600"}`}>
                  <GraduationCap size={15} /> Courses
                </a>
              </div>
            </div>

            {/* Floating Resumes Composition */}
            <div className="lg:col-span-6 relative flex justify-center items-center min-h-[300px]">
              <div className="relative flex items-center justify-center">
                <div className="hidden sm:block -mr-12 -rotate-6 translate-y-5 animate-float-slow">
                  <FloatingResumeCard example={ROLE_EXAMPLES.marketing} accent="#0f766e" />
                </div>
                <div className="relative z-10 animate-float">
                  <FloatingResumeCard example={ROLE_EXAMPLES.analyst} accent="#1e40af" />
                </div>
                <div className="hidden xl:block -ml-12 rotate-6 translate-y-6 animate-float-delayed">
                  <FloatingResumeCard example={ROLE_EXAMPLES.engineer} accent="#0f172a" />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Compact Horizontal Template Carousel with Real Resume Previews & Left/Right Buttons */}
        <section id="templates" className={`py-14 sm:py-18 px-4 sm:px-8 ${dark ? "bg-slate-900/40" : "bg-slate-50"} border-b ${dark ? "border-slate-800" : "border-slate-200"}`}>
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-blue-600 mb-1">Live Template Carousel</p>
                <h2 className="text-2xl sm:text-4xl font-black tracking-tight">Pick a template and start editing</h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">Use the left and right arrows to browse all {visibleTemplates.length} real resume previews.</p>
              </div>

              {/* Role Sample Switcher + Left/Right Carousel Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                {Object.entries(ROLE_EXAMPLES).map(([k, ex]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setActiveExampleKey(k)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${activeExampleKey === k ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900" : (dark ? "border-slate-700 text-slate-300" : "bg-white border-slate-200 text-slate-600 hover:border-slate-400")}`}
                  >
                    {ex.label}
                  </button>
                ))}
                <div className="flex items-center gap-1.5 ml-auto sm:ml-2">
                  <button
                    type="button"
                    onClick={() => scrollTemplates("left")}
                    aria-label="Previous templates"
                    className={`p-2.5 rounded-full border shadow-sm transition-colors ${dark ? "bg-slate-900 border-slate-700 hover:border-blue-500 text-white" : "bg-white border-slate-200 hover:border-blue-600 text-slate-800"}`}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollTemplates("right")}
                    aria-label="Next templates"
                    className={`p-2.5 rounded-full border shadow-sm transition-colors ${dark ? "bg-slate-900 border-slate-700 hover:border-blue-500 text-white" : "bg-white border-slate-200 hover:border-blue-600 text-slate-800"}`}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {TEMPLATE_CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => { setSelectedCategory(cat.id); if (sliderRef.current) sliderRef.current.scrollTo({ left: 0, behavior: "smooth" }); }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${selectedCategory === cat.id ? "bg-blue-600 text-white" : (dark ? "bg-slate-800 text-slate-300 hover:bg-slate-700" : "bg-white border border-slate-200 text-slate-600 hover:border-slate-400")}`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Horizontal Slider with Full Real Resume Previews + Centered "Use This Resume" Button */}
            <div
              ref={sliderRef}
              className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
              style={{ scrollbarWidth: "none" }}
            >
              {visibleTemplates.map(preset => (
                <div
                  key={preset.id}
                  onClick={() => {
                    selectTemplate(preset);
                    setData(activeExample.data);
                    setPhoto(activeExample.photo);
                    setShowPhoto(true);
                    setView("editor");
                  }}
                  className={`group cursor-pointer flex-none w-[250px] sm:w-[285px] snap-start rounded-2xl border p-3 transition-all hover:shadow-xl hover:border-blue-500 ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}
                >
                  <div className={`aspect-[210/297] rounded-xl overflow-hidden relative flex items-start justify-center ${dark ? "bg-slate-800" : "bg-slate-100"}`}>
                    <div className="origin-top scale-[0.30] sm:scale-[0.33] pointer-events-none shadow-md">
                      <ResumeRenderer
                        idAttr={`preview-${preset.id}`}
                        data={activeExample.data}
                        preset={preset}
                        themeColor={preset.accent}
                        photo={activeExample.photo}
                        showPhoto={true}
                        customSections={[]}
                        showQR={false}
                        labels={DEFAULT_LABELS}
                        fontStack={fontStack}
                        densityId="balanced"
                        pageSizeId="a4"
                      />
                    </div>
                    {/* Centered "Use This Resume" Button */}
                    <div className="absolute inset-0 bg-slate-950/15 group-hover:bg-slate-950/45 transition-colors flex items-center justify-center p-4">
                      <span className="px-4 py-2.5 rounded-xl bg-blue-600 group-hover:bg-blue-500 text-white text-xs font-bold shadow-xl transition-transform group-hover:scale-105">
                        Use This Resume
                      </span>
                    </div>
                  </div>
                  <div className="pt-3 px-1 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-black truncate group-hover:text-blue-600 transition-colors">{preset.name}</p>
                      <p className="text-[11px] text-slate-500 capitalize">{preset.category}</p>
                    </div>
                    {preset.atsFriendly && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 shrink-0">
                        ATS
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Learn & Career Courses Section */}
        <section id="courses" className="py-16 sm:py-20 px-4 sm:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-black uppercase tracking-widest text-blue-600 mb-1">Career Learning Hub</p>
                <h2 className="text-2xl sm:text-4xl font-black tracking-tight">Learn in-demand skills for your next role</h2>
                <p className="text-sm text-slate-500 mt-1.5">
                  Explore practical learning roadmaps in Data Analytics, Cybersecurity, Web Development, Cloud, and more—then add your new skills directly to your resume.
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {COURSES.map(course => (
                <div
                  key={course.id}
                  className={`rounded-2xl border p-6 flex flex-col justify-between gap-5 transition-all hover:shadow-lg hover:border-blue-500 ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: course.accent }}>
                        {courseIcons[course.id] || <GraduationCap size={18} />}
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {course.level}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-black">{course.title}</h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">{course.duration}</p>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{course.summary}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {course.skills.map(sk => (
                        <span key={sk} className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${dark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-700"}`}>
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveCourse(course)}
                    className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 hover:opacity-90 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    View Course Roadmap <ChevronRight size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Core Capabilities */}
        <section id="tools" className={`py-16 px-4 sm:px-8 border-y ${dark ? "bg-slate-900/40 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-8">Built for speed, clarity, and real applications</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                { icon: <Layout size={18} />, title: "Mobile & Desktop Friendly", desc: "Switch smoothly between Edit, Live Preview, and ATS/AI tools on phones, tablets, and desktops." },
                { icon: <Target size={18} />, title: "Job-Description & Formatting Check", desc: "Inspect keyword overlap, contact/section completeness, and formatting flags with clear explanations." },
                { icon: <Wand2 size={18} />, title: "Truthful AI & Proofreading", desc: "Refine wording and catch typos or passive phrases while keeping your real history intact." },
                { icon: <FileDown size={18} />, title: "PDF, DOCX, TXT & JSON Exports", desc: "Export A4 or US Letter PDFs, Word-compatible DOCX files, plain-text TXT, or JSON backups." },
                { icon: <FolderOpen size={18} />, title: "Versions, Duplicate & Undo/Redo", desc: "Save multiple tailored versions, duplicate drafts, undo/redo edits, and recover auto-saved work." },
                { icon: <FileText size={18} />, title: "Coordinated Cover Letter Builder", desc: "Generate a cover letter from your resume details and export in matching layouts." },
              ].map((item, idx) => (
                <div key={idx} className={`p-5 rounded-2xl border space-y-2 ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
                  <div className="w-9 h-9 rounded-lg bg-blue-600/10 text-blue-600 flex items-center justify-center">{item.icon}</div>
                  <h3 className="text-sm font-black">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Us Section */}
        <section id="contact" className="py-16 sm:py-20 px-4 sm:px-8">
          <div className="max-w-5xl mx-auto grid md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 space-y-4">
              <p className="text-xs font-black uppercase tracking-widest text-blue-600">Contact Us</p>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Need help or have a request?</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Reach out directly for resume template requests, career course suggestions, bug reports, or partnership inquiries.
              </p>
              <div className={`p-4 rounded-2xl border space-y-3 ${dark ? "bg-slate-900 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
                <a href={`mailto:${PLATFORM_CONFIG.contactEmail}`} className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-blue-600 hover:underline break-all">
                  <Mail size={16} className="shrink-0" /> {PLATFORM_CONFIG.contactEmail}
                </a>
                <a href={PLATFORM_CONFIG.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600">
                  <Linkedin size={16} className="shrink-0" /> Connect on LinkedIn
                </a>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className={`md:col-span-7 rounded-2xl border p-6 space-y-4 shadow-sm ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}
            >
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Your Name</label>
                  <input
                    required
                    value={contactName}
                    onChange={e => setContactName(e.target.value)}
                    placeholder="Full name"
                    className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Your Email</label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={e => setContactEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${inputCls}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">What do you need help with?</label>
                <select
                  value={contactNeed}
                  onChange={e => setContactNeed(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none ${inputCls}`}
                >
                  <option>Resume Help</option>
                  <option>Cover Letter Support</option>
                  <option>Course / Learning Request</option>
                  <option>Feature Suggestion or Bug Report</option>
                  <option>Business / Partnership</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Message</label>
                <textarea
                  required
                  rows={4}
                  value={contactMsg}
                  onChange={e => setContactMsg(e.target.value)}
                  placeholder="Tell us what you need..."
                  className={`w-full p-3 rounded-xl border text-sm resize-y focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${inputCls}`}
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Send size={15} /> Send Message
              </button>

              {contactSent && (
                <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1.5">
                  <CheckCircle size={14} /> Your email app opened with your message addressed to {PLATFORM_CONFIG.contactEmail}.
                </p>
              )}
            </form>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className={`py-16 px-4 sm:px-8 border-t ${dark ? "bg-slate-900/40 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
          <div className="max-w-3xl mx-auto space-y-4">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-6">Frequently Asked Questions</h2>
            {FAQ_ITEMS.map((item, i) => (
              <div key={i} className={`rounded-2xl border overflow-hidden ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 text-sm font-bold"
                >
                  <span>{item.q}</span>
                  <ChevronDown size={16} className={`shrink-0 text-slate-400 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className={`py-8 px-4 sm:px-8 border-t ${dark ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-white"}`}>
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-black text-slate-900 dark:text-white">{PLATFORM_CONFIG.brandName}</span>
              <a href={`mailto:${PLATFORM_CONFIG.contactEmail}`} className="hover:text-blue-600 flex items-center gap-1"><Mail size={12} /> {PLATFORM_CONFIG.contactEmail}</a>
              <a href={PLATFORM_CONFIG.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 flex items-center gap-1"><Linkedin size={12} /> LinkedIn</a>
            </div>
            <div className="flex items-center gap-1">
              Built with <Heart size={12} className="text-red-500 fill-red-500" /> by <span className="font-bold text-slate-900 dark:text-white">Bosco Habarugira</span>
            </div>
          </div>
        </footer>

        <style>{`
          @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
          .animate-float { animation: float 5s ease-in-out infinite; }
          .animate-float-slow { animation: float 6.5s ease-in-out infinite 0.8s; }
          .animate-float-delayed { animation: float 6s ease-in-out infinite 1.6s; }
        `}</style>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. RESUME BUILDER WORKSPACE (MOBILE & DESKTOP)
  // ═══════════════════════════════════════════════════════════════════════════
  if (view === "editor") {
    const editorFormBody = (
      <div className="space-y-4">
        <div className={`grid grid-cols-4 gap-1 p-1 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-100"}`}>
          {[
            { id: "profile", label: "Profile" },
            { id: "content", label: "Content" },
            { id: "design", label: "Design" },
            { id: "more", label: "Sections" },
          ].map(st => (
            <button
              key={st.id}
              type="button"
              onClick={() => setEditorStep(st.id as any)}
              className={`py-2 rounded-lg text-xs font-bold ${editorStep === st.id ? (dark ? "bg-slate-900 text-white shadow" : "bg-white text-blue-600 shadow-sm") : "text-slate-500"}`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {editorStep === "profile" && (
          <div className="space-y-3">
            <div className={`p-3 rounded-xl border ${dark ? "bg-slate-800/60 border-slate-700" : "bg-slate-50 border-slate-200"}`}>
              <p className="text-[10px] font-black uppercase text-blue-600 mb-2">Sample Profiles</p>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(ROLE_EXAMPLES).map(([k, ex]) => (
                  <button key={k} type="button" onClick={() => loadExample(k)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${dark ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200"}`}>
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={`p-3 rounded-xl border flex items-center gap-3 ${dark ? "bg-slate-800/60 border-slate-700" : "bg-slate-50 border-slate-200"}`}>
              <div className={`w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center relative border shrink-0 ${dark ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200"}`}>
                {photo ? <img src={photo} alt="Profile" className="w-full h-full object-cover" /> : <Camera size={16} className="text-slate-400" />}
                <input type="file" accept="image/*" aria-label="Upload photo" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => { const f = e.target.files?.[0]; if (f) { setPhoto(URL.createObjectURL(f)); setShowPhoto(true); } }} />
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => setShowPhoto(!showPhoto)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${showPhoto ? "bg-blue-600 text-white" : (dark ? "bg-slate-700" : "bg-white border border-slate-200")}`}>
                  {showPhoto ? "Photo On" : "Photo Off"}
                </button>
                <button type="button" onClick={() => setShowQR(!showQR)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${showQR ? "bg-blue-600 text-white" : (dark ? "bg-slate-700" : "bg-white border border-slate-200")}`}>
                  <QrCode size={11} /> QR {showQR ? "On" : "Off"}
                </button>
              </div>
            </div>

            {([
              ["Full Name", "name"],
              ["Target Title / Role", "role"],
              ["Email", "email"],
              ["Phone", "phone"],
              ["Location", "location"],
              ["LinkedIn", "linkedin"],
              ["Website / Portfolio", "website"],
            ] as [string, keyof ResumeData][]).map(([lbl, key]) => (
              <div key={key}>
                <label className="block text-xs font-bold mb-1">{lbl}</label>
                <input value={data[key]} onChange={e => update(key, e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm ${inputCls}`} />
              </div>
            ))}
          </div>
        )}

        {editorStep === "content" && (
          <div className="space-y-3.5">
            <RichTextarea label={sectionLabels.summary} fieldKey="summary" value={data.summary} onChange={update} rows={3} dark={dark} />
            <RichTextarea label={sectionLabels.experience} fieldKey="experience" value={data.experience} onChange={update} rows={6} dark={dark} />
            <RichTextarea label={sectionLabels.projects} fieldKey="projects" value={data.projects} onChange={update} rows={3} dark={dark} />
            <RichTextarea label={sectionLabels.achievements} fieldKey="achievements" value={data.achievements} onChange={update} rows={3} dark={dark} />
            <div>
              <label className="block text-xs font-bold mb-1">{sectionLabels.skills} (comma separated)</label>
              <input value={data.skills} onChange={e => update("skills", e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm ${inputCls}`} />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{sectionLabels.education}</label>
              <textarea rows={2} value={data.education} onChange={e => update("education", e.target.value)} className={`w-full p-2.5 rounded-xl border text-sm resize-y ${inputCls}`} />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{sectionLabels.certifications}</label>
              <textarea rows={2} value={data.certifications} onChange={e => update("certifications", e.target.value)} className={`w-full p-2.5 rounded-xl border text-sm resize-y ${inputCls}`} />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Languages</label>
              <input value={data.languages} onChange={e => update("languages", e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm ${inputCls}`} />
            </div>
          </div>
        )}

        {editorStep === "design" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold mb-1.5">Template ({RESUME_TEMPLATES.length} available)</label>
              <select
                value={templateId}
                onChange={e => {
                  const found = RESUME_TEMPLATES.find(t => t.id === e.target.value);
                  if (found) selectTemplate(found);
                }}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold ${inputCls}`}
              >
                {RESUME_TEMPLATES.map(t => (
                  <option key={t.id} value={t.id}>{t.name} ({t.category})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">Page Size</label>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(PAGE_SIZES) as PageSizeId[]).map(psKey => (
                  <button
                    key={psKey}
                    type="button"
                    onClick={() => setPageSizeId(psKey)}
                    className={`py-2 px-2.5 rounded-xl border text-xs font-bold ${pageSizeId === psKey ? "bg-blue-600 text-white border-blue-600" : (dark ? "border-slate-700" : "border-slate-200")}`}
                  >
                    {psKey === "a4" ? "A4" : "US Letter"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">Spacing &amp; Density</label>
              <div className="grid grid-cols-3 gap-2">
                {DENSITY_OPTIONS.map(dOpt => (
                  <button
                    key={dOpt.id}
                    type="button"
                    onClick={() => setDensityId(dOpt.id)}
                    className={`py-2 rounded-xl border text-xs font-bold ${densityId === dOpt.id ? "bg-blue-600 text-white border-blue-600" : (dark ? "border-slate-700" : "border-slate-200")}`}
                  >
                    {dOpt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">Font Pairing</label>
              <div className="grid grid-cols-2 gap-2">
                {FONT_OPTIONS.map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFontId(f.id)}
                    className={`p-2 rounded-xl border text-left text-xs font-bold ${fontId === f.id ? "border-blue-600 bg-blue-600/10" : (dark ? "border-slate-700" : "border-slate-200")}`}
                  >
                    <span style={{ fontFamily: f.stack }}>{f.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">Accent Color</label>
              <div className="flex flex-wrap items-center gap-2">
                {COLORS.map(c => (
                  <button key={c} type="button" onClick={() => setThemeColor(c)} className={`w-7 h-7 rounded-full border-2 ${themeColor === c ? "scale-110 border-blue-500 ring-2 ring-blue-500/30" : "border-transparent"}`} style={{ backgroundColor: c }} />
                ))}
                <input type="color" value={themeColor} onChange={e => setThemeColor(e.target.value)} aria-label="Pick custom color" className="w-7 h-7 rounded-full cursor-pointer border-0 p-0" />
              </div>
            </div>
          </div>
        )}

        {editorStep === "more" && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <button type="button" onClick={duplicateCurrentResume} className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${dark ? "border-slate-700 hover:border-blue-500" : "bg-white border-slate-200 hover:border-blue-500"}`}>
                <Copy size={13} /> Duplicate Resume
              </button>
              <button
                type="button"
                onClick={() => triggerDownload(`${(data.name || "resume").replace(/\s+/g, "_")}.json`, JSON.stringify({ data, templateId, themeColor, fontId, densityId, pageSizeId, customSections, sectionLabels }, null, 2), "application/json")}
                className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${dark ? "border-slate-700 hover:border-blue-500" : "bg-white border-slate-200 hover:border-blue-500"}`}
              >
                <FileDown size={13} /> JSON Backup
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Custom Sections (Drag to Reorder)</span>
                <button
                  type="button"
                  onClick={() => setCustomSections(prev => [...prev, { id: Date.now().toString(), title: "Section", content: "" }])}
                  className="text-xs font-bold text-blue-600 flex items-center gap-1"
                >
                  <Plus size={13} /> Add
                </button>
              </div>
              {customSections.map((sec, idx) => (
                <div
                  key={sec.id}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={e => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx === null || dragIdx === idx) return;
                    setCustomSections(prev => {
                      const arr = [...prev];
                      const [moved] = arr.splice(dragIdx, 1);
                      arr.splice(idx, 0, moved);
                      return arr;
                    });
                    setDragIdx(null);
                  }}
                  className={`p-3 rounded-xl border space-y-2 ${dark ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-200"}`}
                >
                  <div className="flex items-center gap-2">
                    <GripVertical size={14} className="text-slate-400 cursor-grab" />
                    <input
                      value={sec.title}
                      onChange={e => setCustomSections(prev => prev.map(s => s.id === sec.id ? { ...s, title: e.target.value } : s))}
                      placeholder="Section Title"
                      className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold ${inputCls}`}
                    />
                    <button type="button" onClick={() => setCustomSections(prev => prev.filter(s => s.id !== sec.id))} className="text-slate-400 hover:text-red-500"><Trash2 size={14} /></button>
                  </div>
                  <textarea
                    rows={3}
                    value={sec.content}
                    onChange={e => setCustomSections(prev => prev.map(s => s.id === sec.id ? { ...s, content: e.target.value } : s))}
                    placeholder="Section details..."
                    className={`w-full p-2 rounded-lg border text-xs resize-y ${inputCls}`}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );

    return (
      <div className={`flex flex-col h-screen overflow-hidden ${dark ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"}`}>
        {toastEl}

        {/* Top Bar */}
        <header className={`h-14 px-3 sm:px-5 border-b flex items-center justify-between gap-2 shrink-0 no-print ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button type="button" onClick={() => setView("landing")} aria-label="Back to home" className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
              <ArrowLeft size={16} />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs font-black">{PLATFORM_CONFIG.brandName}</p>
              <p className="text-[10px] text-slate-400">{lastSaved ? `Saved ${lastSaved.toLocaleTimeString()}` : "Auto-save active"}</p>
            </div>
            <button type="button" onClick={undo} disabled={!past.length} aria-label="Undo" className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"><Undo2 size={15} /></button>
            <button type="button" onClick={redo} disabled={!future.length} aria-label="Redo" className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"><Redo2 size={15} /></button>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="relative">
              <button type="button" onClick={() => setSavesOpen(!savesOpen)} className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 ${dark ? "border-slate-700" : "border-slate-200"}`}>
                <FolderOpen size={13} /> <span className="hidden md:inline">Versions ({saves.length})</span>
              </button>
              {savesOpen && (
                <div className={`absolute right-0 top-11 w-72 rounded-2xl border shadow-2xl p-4 z-50 space-y-3 ${dark ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200"}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black">Saved Versions</span>
                    <button type="button" onClick={() => setSavesOpen(false)}><X size={14} /></button>
                  </div>
                  <div className="flex gap-1.5">
                    <input value={saveName} onChange={e => setSaveName(e.target.value)} placeholder="Version label..." className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs ${inputCls}`} />
                    <button type="button" onClick={() => saveVersion()} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold"><Save size={12} /></button>
                  </div>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {saves.length === 0 && <p className="text-xs text-slate-400 text-center py-2">No versions saved yet.</p>}
                    {saves.map(s => (
                      <div key={s.id} className={`flex items-center gap-2 p-2 rounded-xl border text-xs ${dark ? "border-slate-800 bg-slate-800/50" : "border-slate-100 bg-slate-50"}`}>
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.themeColor }} />
                        <div className="flex-1 min-w-0">
                          <p className="font-bold truncate">{s.name}</p>
                          <p className="text-[10px] text-slate-400">{new Date(s.savedAt).toLocaleDateString()}</p>
                        </div>
                        <button type="button" onClick={() => { setData(s.data); setTemplateId(s.template); setThemeColor(s.themeColor); setFontId(s.fontFamily || "sans"); setDensityId(s.density || "balanced"); setPageSizeId(s.pageSize || "a4"); setCustomSections(s.customSections || []); setSavesOpen(false); notify(`Loaded "${s.name}"`); }} className="text-blue-600 font-bold">Load</button>
                        <button type="button" onClick={() => deleteVersion(s.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={12} /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button type="button" onClick={() => setView("cover-letter")} className={`hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold ${dark ? "border-slate-700" : "border-slate-200"}`}>
              <FileText size={13} /> Letter
            </button>
            <button type="button" onClick={() => { exportResumeDOCX(data, sectionLabels, customSections); notify("Downloaded Word (.doc)"); }} className={`hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold ${dark ? "border-slate-700" : "border-slate-200"}`}>
              DOCX
            </button>
            <button type="button" onClick={() => { triggerDownload(`${(data.name || "resume").replace(/\s+/g, "_")}.txt`, buildPlainTextResume(data, sectionLabels, customSections), "text/plain;charset=utf-8"); notify("Downloaded TXT"); }} className={`hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold ${dark ? "border-slate-700" : "border-slate-200"}`}>
              TXT
            </button>
            <button type="button" onClick={() => exportDocumentPDF("resume-document", pageSizeId)} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1">
              <Download size={13} /> PDF
            </button>
            <button type="button" onClick={() => setDark(!dark)} aria-label="Toggle dark mode" className={`p-2 rounded-lg border ${dark ? "border-slate-700 text-amber-400" : "border-slate-200 text-slate-600"}`}>
              {dark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </header>

        {/* Mobile Tab Switcher */}
        <div className={`md:hidden grid grid-cols-3 border-b no-print ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
          {[
            { id: "edit", label: "Edit" },
            { id: "preview", label: "Preview" },
            { id: "tools", label: `ATS & AI (${checklist.passed}/${checklist.total})` },
          ].map(t => (
            <button key={t.id} type="button" onClick={() => setMobilePane(t.id as any)} className={`py-2.5 text-xs font-bold border-b-2 ${mobilePane === t.id ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Main Workspace */}
        <div className="flex-1 flex overflow-hidden">
          <aside className={`${mobilePane === "edit" ? "flex w-full" : "hidden"} md:flex flex-col md:w-[360px] lg:w-[390px] border-r overflow-y-auto p-4 sm:p-5 shrink-0 no-print ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
            {editorFormBody}
          </aside>

          <main className={`${mobilePane === "preview" ? "flex w-full" : "hidden"} md:flex flex-1 flex-col items-center overflow-auto p-4 sm:p-6 ${dark ? "bg-slate-950" : "bg-slate-200/70"}`}>
            <div className="w-full flex justify-center overflow-x-auto">
              <div className="origin-top scale-[0.42] sm:scale-[0.62] lg:scale-[0.72] xl:scale-[0.86] shadow-2xl print:scale-100 print:shadow-none">
                <ResumeRenderer
                  data={data}
                  preset={activePreset}
                  themeColor={themeColor}
                  photo={photo}
                  showPhoto={showPhoto}
                  customSections={customSections}
                  showQR={showQR}
                  labels={sectionLabels}
                  fontStack={fontStack}
                  densityId={densityId}
                  pageSizeId={pageSizeId}
                />
              </div>
            </div>
          </main>

          <aside className={`${mobilePane === "tools" ? "flex w-full" : "hidden"} md:flex flex-col border-l shrink-0 no-print transition-all ${toolsOpen ? "md:w-[320px]" : "md:w-12"} ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
            <button
              type="button"
              onClick={() => setToolsOpen(!toolsOpen)}
              className={`hidden md:flex items-center justify-between px-3.5 py-3 border-b text-xs font-bold ${dark ? "border-slate-800 bg-slate-800/40" : "border-slate-200 bg-slate-50"}`}
            >
              {toolsOpen ? (
                <>
                  <span className="flex items-center gap-1.5"><Sparkles size={13} className="text-blue-600" /> ATS &amp; AI Assistant</span>
                  <ChevronRight size={15} className="text-slate-400" />
                </>
              ) : (
                <Sparkles size={16} className="text-blue-600 mx-auto" />
              )}
            </button>
            {(toolsOpen || mobilePane === "tools") && (
              <div className="flex-1 overflow-hidden">
                <AssistantDrawer data={data} templatePreset={activePreset} customSections={customSections} onUpdate={update} dark={dark} />
              </div>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. COVER LETTER STUDIO
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div className={`flex flex-col h-screen overflow-hidden ${dark ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"}`}>
      {toastEl}
      <header className={`h-14 px-3 sm:px-5 border-b flex items-center justify-between gap-2 shrink-0 no-print ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setView("editor")} className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-blue-600">
            <ArrowLeft size={15} /> Resume
          </button>
          <span className="text-sm font-black">Cover Letter</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={generateCoverLetterFromResume} className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1">
            <Wand2 size={13} /> Generate from Resume
          </button>
          <button type="button" onClick={() => { const html = `<h1>${stripMarkdown(data.name)}</h1><p>${stripMarkdown(data.openingParagraph)}</p><p>${stripMarkdown(data.bodyParagraph1)}</p><p>${stripMarkdown(data.bodyParagraph2)}</p><p>${stripMarkdown(data.closingParagraph)}</p>`; triggerDownload(`${(data.name || "cover_letter").replace(/\s+/g, "_")}_letter.doc`, buildWordDocHtml(data.name, html), "application/msword"); notify("Downloaded DOCX"); }} className={`hidden sm:inline-flex px-2.5 py-1.5 rounded-lg border text-xs font-bold ${dark ? "border-slate-700" : "border-slate-200"}`}>
            DOCX
          </button>
          <button type="button" onClick={() => { const txt = `${data.name}\n${data.role}\n${data.email} | ${data.phone}\n\n${data.date}\n\nDear ${data.hiringManager},\n\n${data.openingParagraph}\n\n${data.bodyParagraph1}\n\n${data.bodyParagraph2}\n\n${data.closingParagraph}\n\nSincerely,\n${data.name}\n`; triggerDownload(`${(data.name || "cover_letter").replace(/\s+/g, "_")}_letter.txt`, txt, "text/plain;charset=utf-8"); notify("Downloaded TXT"); }} className={`hidden sm:inline-flex px-2.5 py-1.5 rounded-lg border text-xs font-bold ${dark ? "border-slate-700" : "border-slate-200"}`}>
            TXT
          </button>
          <button type="button" onClick={() => exportDocumentPDF("cover-letter-document", pageSizeId)} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1">
            <Download size={13} /> PDF
          </button>
          <button type="button" onClick={() => setDark(!dark)} aria-label="Toggle dark mode" className={`p-2 rounded-lg border ${dark ? "border-slate-700 text-amber-400" : "border-slate-200 text-slate-600"}`}>
            {dark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        <aside className={`w-full md:w-[390px] border-r overflow-y-auto p-4 sm:p-5 space-y-3.5 shrink-0 no-print ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
          <div>
            <p className="text-xs font-bold mb-1.5">Layout</p>
            <div className="grid grid-cols-3 gap-1.5">
              {CL_TEMPLATES.map(t => (
                <button key={t.id} type="button" onClick={() => setClTemplate(t.id)} className={`py-1.5 rounded-lg text-xs font-bold border ${clTemplate === t.id ? "bg-blue-600 text-white border-blue-600" : (dark ? "border-slate-700" : "border-slate-200")}`}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold mb-1">Hiring Manager</label>
              <input value={data.hiringManager} onChange={e => update("hiringManager", e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`} />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Company</label>
              <input value={data.companyName} onChange={e => update("companyName", e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`} />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Target Role</label>
              <input value={data.jobTitle} onChange={e => update("jobTitle", e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`} />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Date</label>
              <input value={data.date} onChange={e => update("date", e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`} />
            </div>
          </div>

          {([
            ["Opening", "openingParagraph"],
            ["Background & Fit", "bodyParagraph1"],
            ["Relevant Work", "bodyParagraph2"],
            ["Closing", "closingParagraph"],
          ] as [string, keyof ResumeData][]).map(([lbl, key]) => (
            <div key={key}>
              <label className="block text-xs font-bold mb-1">{lbl}</label>
              <textarea rows={3} value={data[key]} onChange={e => update(key, e.target.value)} className={`w-full p-2.5 rounded-xl border text-xs leading-relaxed resize-y ${inputCls}`} />
            </div>
          ))}
        </aside>

        <main className={`flex-1 flex justify-center overflow-auto p-4 sm:p-6 ${dark ? "bg-slate-950" : "bg-slate-200/70"}`}>
          <div className="origin-top scale-[0.42] sm:scale-[0.62] lg:scale-[0.72] xl:scale-[0.86] shadow-2xl print:scale-100 print:shadow-none">
            <CoverLetterRenderer data={data} template={clTemplate} themeColor={themeColor} photo={photo} showPhoto={showPhoto} fontStack={fontStack} pageSizeId={pageSizeId} />
          </div>
        </main>
      </div>
    </div>
  );
}
