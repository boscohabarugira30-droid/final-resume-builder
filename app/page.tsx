// @ts-nocheck
"use client";
import React, { useState, useEffect, useRef, useCallback, useReducer } from "react";
import Link from "next/link";
import {
  Sparkles, Heart, ArrowLeft, Mail, Phone, Layout, Camera,
  Linkedin, FileText, ChevronRight, ChevronLeft, ChevronDown, MapPin,
  CheckCircle, Search, X, Loader, Download, Save, Moon, Sun,
  Plus, Trash2, Clock, SpellCheck, Wand2, ExternalLink, Bold, Italic, List,
  GripVertical, QrCode, Undo2, Redo2, FileDown, BookOpen, Target, Check,
  Copy, Shield, Database, Code2, Cloud, Cpu, Send, ArrowUp,
  ArrowDown, Briefcase, LogOut, Eye, Edit3, Crown, Lock,
  ZoomIn, ZoomOut, Maximize2, PanelLeftClose, PanelLeftOpen,
  PanelRightClose, PanelRightOpen, RotateCcw, Palette
} from "lucide-react";
import {
  loadLocalSession,
  saveLocalSession,
  clearLocalSession,
  fetchSupabaseUser,
  signOutSupabase,
  getUserProfile,
  listCloudResumes,
  saveCloudResume,
  deleteCloudResume,
  getTodayAiUsageCount,
  logAiUsage,
  type AuthSession,
  type UserProfile,
  type CloudResumeRecord,
} from "@/lib/supabase-rest";
import { getPlanEntitlements, isTemplateUnlocked } from "@/lib/plans";
import { useTheme } from "@/lib/theme";
import UpgradeModal from "@/components/UpgradeModal";
import SiteNavbar from "@/components/SiteNavbar";

// ─── Brand & Platform Config ──────────────────────────────────────────────────
const PLATFORM_CONFIG = {
  brandName: "Bosco Resume",
  brandHighlight: "Resume",
  brandPrefix: "Bosco",
  contactEmail: "boscohabarugira30@gmail.com",
  linkedinUrl: "https://linkedin.com/in/bosco-habarugira",
};

// ─── Types ────────────────────────────────────────────────────────────────────
type PageSizeId = "a4" | "letter";
type TemplateCategory = "modern" | "minimalist" | "executive" | "creative" | "technical";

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
  accent: string; atsFriendly: boolean; desc: string;
}

interface CustomSection { id: string; title: string; content: string; }

interface SavedResume {
  id: string; name: string; data: ResumeData; template: string;
  themeColor: string; fontFamily: string; density: string; pageSize: PageSizeId;
  photo?: string | null; showPhoto?: boolean; showQR?: boolean;
  sectionOrder: string[]; sectionLabels: Record<string, string>;
  customSections: CustomSection[]; savedAt: string;
}

interface GrammarIssue {
  fieldKey: keyof ResumeData; field: string; original: string;
  suggestion: string; replacement?: string;
  type: "spelling" | "style"; message: string;
}

interface CourseItem {
  id: string; title: string; level: string; duration: string;
  summary: string; skills: string[]; modules: string[];
  freeResourceName: string; freeResourceUrl: string; accent: string;
}

// ─── Pure Undo/Redo History Reducer ───────────────────────────────────────────
interface HistoryState {
  past: ResumeData[];
  present: ResumeData;
  future: ResumeData[];
}

type HistoryAction =
  | { type: "UPDATE_FIELD"; key: keyof ResumeData; value: string; syncJobTitle?: boolean }
  | { type: "SET_ALL"; data: ResumeData; recordHistory?: boolean }
  | { type: "UNDO" }
  | { type: "REDO" };

function historyReducer(state: HistoryState, action: HistoryAction): HistoryState {
  switch (action.type) {
    case "UPDATE_FIELD": {
      const nextPresent: ResumeData = { ...state.present, [action.key]: action.value };
      if (action.key === "role" && action.syncJobTitle) {
        nextPresent.jobTitle = action.value;
      }
      if (
        state.present[action.key] === action.value &&
        state.present.jobTitle === nextPresent.jobTitle
      ) {
        return state;
      }
      return {
        past: [...state.past.slice(-24), state.present],
        present: nextPresent,
        future: [],
      };
    }
    case "SET_ALL": {
      return {
        past: action.recordHistory ? [...state.past.slice(-24), state.present] : state.past,
        present: action.data,
        future: [],
      };
    }
    case "UNDO": {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future],
      };
    }
    case "REDO": {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      return {
        past: [...state.past, state.present],
        present: next,
        future: state.future.slice(1),
      };
    }
    default:
      return state;
  }
}

// ─── Resize Uploaded Photo to Persistent Base64 Data URL ──────────────────────
function resizeImageToDataURL(file: File, maxSize = 400): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(String(reader.result));
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ─── Constants: 10 Distinct Templates ─────────────────────────────────────────
const COLORS = ["#0f172a", "#1e40af", "#0f766e", "#065f46", "#991b1b", "#6b21a8", "#c2410c", "#334155"];

const FONT_OPTIONS = [
  { id: "sans", label: "Modern Sans", stack: "Inter, ui-sans-serif, system-ui, sans-serif" },
  { id: "serif", label: "Classic Serif", stack: "Georgia, Cambria, 'Times New Roman', serif" },
  { id: "humanist", label: "Humanist", stack: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" },
  { id: "mono", label: "Technical", stack: "ui-monospace, SFMono-Regular, Menlo, monospace" },
];

const DENSITY_OPTIONS = [
  { id: "compact", label: "Compact", pad: "p-8", gap: "space-y-4", text: "text-[10.5px]" },
  { id: "balanced", label: "Balanced", pad: "p-11", gap: "space-y-5", text: "text-[11px]" },
  { id: "spacious", label: "Spacious", pad: "p-14", gap: "space-y-7", text: "text-[11.5px]" },
];

const PAGE_SIZES: Record<PageSizeId, { label: string; widthMm: number; minHeightMm: number }> = {
  a4: { label: "A4 (210 × 297 mm)", widthMm: 210, minHeightMm: 297 },
  letter: { label: "US Letter (215.9 × 279.4 mm)", widthMm: 215.9, minHeightMm: 279.4 },
};

const TEMPLATE_CATEGORIES: { id: "all" | TemplateCategory; label: string }[] = [
  { id: "all", label: "All (10)" },
  { id: "modern", label: "Modern" },
  { id: "minimalist", label: "Minimalist" },
  { id: "executive", label: "Executive" },
  { id: "creative", label: "Creative" },
  { id: "technical", label: "Technical" },
];

const RESUME_TEMPLATES: TemplatePreset[] = [
  { id: "left-sidebar", name: "Executive Left Sidebar", category: "executive", accent: "#0f172a", atsFriendly: true, desc: "Dark left contact panel paired with a crisp main column" },
  { id: "right-sidebar", name: "Modern Right Sidebar", category: "modern", accent: "#0f766e", atsFriendly: true, desc: "Main content on the left with a colored right profile rail" },
  { id: "split-banner", name: "Top Split Banner", category: "modern", accent: "#1e40af", atsFriendly: true, desc: "Full-width colored header banner with structured body" },
  { id: "minimal-ats", name: "Pure Minimal ATS", category: "minimalist", accent: "#18181b", atsFriendly: true, desc: "Single-column linear flow built for maximum readability" },
  { id: "corporate-classic", name: "Classic Corporate", category: "executive", accent: "#1e3a8a", atsFriendly: true, desc: "Centered formal header with traditional double-rule dividers" },
  { id: "editorial-serif", name: "Editorial Serif", category: "creative", accent: "#7c2d12", atsFriendly: true, desc: "Refined Georgia serif typography with centered headings" },
  { id: "two-col-grid", name: "Two-Column Grid", category: "technical", accent: "#0369a1", atsFriendly: true, desc: "Clean header above a balanced two-column section grid" },
  { id: "timeline-rail", name: "Timeline Rail", category: "modern", accent: "#6b21a8", atsFriendly: true, desc: "Vertical timeline accent line with dot markers per section" },
  { id: "card-modern", name: "Framed Card Modern", category: "creative", accent: "#c2410c", atsFriendly: false, desc: "Soft slate canvas with rounded white section cards" },
  { id: "bold-stripe", name: "Bold Accent Stripe", category: "technical", accent: "#065f46", atsFriendly: true, desc: "Full-height left accent stripe with sharp uppercase headers" },
];

const DEFAULT_SECTION_ORDER: string[] = [
  "summary",
  "experience",
  "projects",
  "skills",
  "achievements",
  "education",
  "certifications",
  "languages",
];

const DEFAULT_LABELS: Record<string, string> = {
  summary: "Professional Summary",
  experience: "Work Experience",
  projects: "Projects",
  achievements: "Key Achievements",
  skills: "Skills",
  education: "Education",
  certifications: "Certifications",
  languages: "Languages",
};

const COURSES: CourseItem[] = [
  {
    id: "data-analytics", title: "Data Analytics Foundations", level: "Beginner → Intermediate", duration: "6–8 Weeks",
    summary: "Learn spreadsheet modeling, SQL querying, data cleaning, and KPI dashboard reporting for real business decisions.",
    skills: ["Excel & Google Sheets", "SQL Queries", "Data Cleaning", "KPI Dashboards"],
    modules: [
      "Module 1: Structuring clean datasets & removing duplicates",
      "Module 2: Pivot tables, lookup formulas & automated trackers",
      "Module 3: SQL SELECT, JOIN, GROUP BY & filtering",
      "Module 4: Designing clear executive KPI dashboards",
    ],
    freeResourceName: "Explore on Kaggle Learn (Free)", freeResourceUrl: "https://www.kaggle.com/learn", accent: "#1e40af",
  },
  {
    id: "cybersecurity", title: "Cybersecurity Essentials", level: "Beginner", duration: "4–6 Weeks",
    summary: "Understand network security, threat detection, access control, password hygiene, and defensive IT practices.",
    skills: ["Network Basics", "Threat Awareness", "Access Control", "Incident Response"],
    modules: [
      "Module 1: Core security principles (CIA Triad & risk)",
      "Module 2: Network protocols, firewalls & Wi-Fi hardening",
      "Module 3: Phishing, social engineering & endpoint defense",
      "Module 4: Security monitoring & career pathways (SOC / IT)",
    ],
    freeResourceName: "Explore on Cisco Skills for All (Free)", freeResourceUrl: "https://skillsforall.com/", accent: "#991b1b",
  },
  {
    id: "web-dev", title: "Modern Web Development", level: "Beginner → Intermediate", duration: "8–12 Weeks",
    summary: "Build responsive websites and full-stack web apps with HTML, CSS, JavaScript, React, Next.js, and Git.",
    skills: ["HTML & CSS", "JavaScript / TypeScript", "React & Next.js", "Git & Deployment"],
    modules: [
      "Module 1: Responsive layouts with Flexbox & Grid",
      "Module 2: Modern JavaScript & TypeScript fundamentals",
      "Module 3: Component architecture with React & Next.js",
      "Module 4: Version control on GitHub & deploying to Vercel",
    ],
    freeResourceName: "Explore on freeCodeCamp (Free)", freeResourceUrl: "https://www.freecodecamp.org/", accent: "#0f766e",
  },
  {
    id: "cloud-it", title: "Cloud & IT Fundamentals", level: "Beginner", duration: "4 Weeks",
    summary: "Master core cloud concepts including resource management, role-based access control (RBAC), storage tiers, and scaling.",
    skills: ["Cloud Concepts", "RBAC & Identity", "Storage Tiers", "Autoscaling"],
    modules: [
      "Module 1: Cloud computing models (IaaS, PaaS, SaaS)",
      "Module 2: Identity, governance & role-based access control",
      "Module 3: Cloud storage tiers, backups & cost management",
      "Module 4: Preparing for Azure Fundamentals (AZ-900)",
    ],
    freeResourceName: "Explore on Microsoft Learn (Free)", freeResourceUrl: "https://learn.microsoft.com/en-us/training/", accent: "#6b21a8",
  },
  {
    id: "project-mgmt", title: "Project & Operations Management", level: "All Levels", duration: "4–6 Weeks",
    summary: "Plan timelines, coordinate cross-functional stakeholders, manage deliverables, and track operational milestones.",
    skills: ["Project Planning", "Agile & Kanban", "Risk Tracking", "Stakeholder Updates"],
    modules: [
      "Module 1: Scoping deliverables, milestones & budgets",
      "Module 2: Kanban boards, task prioritization & standups",
      "Module 3: Managing vendors, timelines & event logistics",
      "Module 4: Post-project retrospectives & reporting",
    ],
    freeResourceName: "Explore on OpenLearn (Free)", freeResourceUrl: "https://www.open.edu/openlearn/", accent: "#c2410c",
  },
  {
    id: "electrical-solar", title: "Electrical & Clean Energy Basics", level: "Beginner → Technical", duration: "5–7 Weeks",
    summary: "Study circuit diagnostics, solar PV fundamentals, load sizing, electrical safety, and IoT hardware monitoring.",
    skills: ["Circuit Diagnostics", "Solar PV Sizing", "Safety Protocols", "IoT Prototyping"],
    modules: [
      "Module 1: Electrical safety, testing & fault isolation",
      "Module 2: Load calculations & power distribution basics",
      "Module 3: Solar PV components, batteries & clean cooling",
      "Module 4: Sensor monitoring with Arduino & ESP32",
    ],
    freeResourceName: "Explore on Coursera (Audit Free)", freeResourceUrl: "https://www.coursera.org/search?query=solar+energy", accent: "#065f46",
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
      name: "Samuel Mugisha", role: "Data Analyst", email: "samuel.mugisha@example.com",
      phone: "+250 788 000 123", linkedin: "linkedin.com/in/samuelmugisha", website: "samueldata.dev",
      location: "Kigali, Rwanda",
      summary: "Data Analyst experienced in multi-departmental KPI reporting, database validation, and market intelligence tracking. Skilled in turning structured spreadsheet data and workflow automation into clear, reliable reporting.",
      experience: "CleanGrid Africa | Data Analyst | 2025 – Present\n• Collect, validate, and analyze multi-departmental data to maintain KPI dashboards and member directories.\n• Support operations and delegate networking workflows for regional energy forums.\n\nMetro Events & Operations | Technical Assistant | 2023 – 2025\n• Assisted with screen, lighting, sound, and electrical wiring installations for large-venue events.\n• Standardized equipment checklists and post-event reporting logs.",
      projects: "• Automated Solar Market Monitor: Built a Google Sheets & Make.com tracking pipeline with structured JSON extraction.\n• Regional Solar Projects Dataset: Compiled and verified project records with source URLs and capacity data.",
      education: "Kigali Independent University (ULK) | Advanced Diploma in Electrical Technology | 2021 – 2025",
      skills: "Excel, Google Sheets, KPI Dashboards, Data Cleaning & Validation, SQL Basics, Make.com, Mailchimp, WordPress, React, Next.js",
      certifications: "Microsoft Azure Fundamentals, Sustainable Solar Refrigeration Training",
      achievements: "• Reclaimed over 50 GB during a shared cloud storage audit and delivered a structured audit tracker.\n• Automated web form lead routing into CRM audiences with custom source tracking.",
      languages: "English (Fluent), Kinyarwanda (Native), French (Learning)",
      hiringManager: "Hiring Manager", companyName: "Target Organization", jobTitle: "Data Analyst", date: TODAY,
      openingParagraph: "I am writing to apply for the Data Analyst position at Target Organization. With hands-on experience in KPI reporting, database validation, and workflow automation, I focus on keeping operational data accurate and actionable.",
      bodyParagraph1: "In my recent work, I have maintained KPI dashboards, audited stakeholder databases, and automated form-to-mailing-list workflows using Excel, Google Sheets, and Make.com.",
      bodyParagraph2: "Combined with my background in electrical technology and technical operations, I bring strong attention to detail, clear documentation, and practical problem-solving across teams.",
      closingParagraph: "Thank you for your time and consideration. I would welcome the opportunity to discuss how my analytical and operational skills can support your team.",
    },
  },
  engineer: {
    label: "Electrical & IoT",
    photo: SAMPLE_PHOTOS.engineer,
    data: {
      name: "Daniel Okafor", role: "Electrical & Embedded Systems Specialist", email: "daniel.okafor@example.com",
      phone: "+44 7700 900412", linkedin: "linkedin.com/in/danielokafor", website: "github.com/dokafor",
      location: "London, UK",
      summary: "Electrical and embedded systems specialist with hands-on experience in wiring diagnostics, facility systems, and microcontroller prototyping. Focused on safe installation, clear schematics, and dependable troubleshooting.",
      experience: "Northgate Technical Services | Systems Technician | 2024 – Present\n• Performed diagnostic checks, wiring maintenance, and safety verification across commercial facilities.\n• Documented fault logs and preventive maintenance schedules for team reference.",
      projects: "• Dual-LDR Solar Tracking Prototype: Built an Arduino solar tracker using dual LDR sensors, servo actuation, and a 16x2 I2C LCD display.\n• ESP32 Security Prototype: Integrated keypad input, PIR motion sensing, buzzer alerts, and GSM notifications.",
      education: "University of Technology | Diploma / B.Sc. in Electrical Engineering",
      skills: "Circuit Diagnostics, Electrical Safety, Arduino, ESP32, Sensors & Actuators, Technical Documentation, C/C++, Git",
      certifications: "Electrical Safety & First Aid",
      achievements: "• Built working hardware prototypes from breadboard testing to documented circuit layouts.",
      languages: "English (Fluent)",
      hiringManager: "Hiring Manager", companyName: "Target Engineering Team", jobTitle: "Electrical & Embedded Technician", date: TODAY,
      openingParagraph: "I am applying for the Electrical & Embedded Technician position. My background combines practical electrical troubleshooting with hands-on microcontroller and sensor prototyping.",
      bodyParagraph1: "I enjoy diagnosing faults methodically, verifying safety before energizing circuits, and keeping clear records of wiring and hardware configurations.",
      bodyParagraph2: "I am eager to contribute careful workmanship and reliable technical support to your engineering operations.",
      closingParagraph: "Thank you for considering my application. I look forward to speaking with you.",
    },
  },
  marketing: {
    label: "Operations & Growth",
    photo: SAMPLE_PHOTOS.marketing,
    data: {
      name: "Claire Niyonkuru", role: "Operations & Outreach Coordinator", email: "claire.n@example.com",
      phone: "+1 (555) 234-8910", linkedin: "linkedin.com/in/claireniyonkuru", website: "clairework.example.com",
      location: "Toronto, Canada",
      summary: "Organized Operations & Outreach Coordinator experienced in stakeholder communication, campaign tracking, and event coordination. Focused on clear schedules, accurate contact lists, and smooth execution.",
      experience: "Civic Growth Partners | Operations Coordinator | 2023 – Present\n• Coordinated outreach schedules, partner directories, and event checklists across programs.\n• Tracked campaign responses in spreadsheets to keep team priorities clear.",
      projects: "• Stakeholder Directory Cleanup: Standardized contact records and removed duplicate entries prior to regional outreach.",
      education: "University of Waterloo | B.A. in Business & Communications",
      skills: "Stakeholder Outreach, Spreadsheet Tracking, Event Coordination, Copywriting, Email Campaigns, Time Management",
      certifications: "Digital Communications Certificate",
      achievements: "• Delivered multi-session community workshops on schedule with clear participant tracking.",
      languages: "English (Fluent), French (Intermediate)",
      hiringManager: "Hiring Manager", companyName: "Target Organization", jobTitle: "Operations & Outreach Coordinator", date: TODAY,
      openingParagraph: "I am writing to express my interest in the Operations & Outreach Coordinator role. I bring practical experience keeping schedules, outreach lists, and team workflows organized.",
      bodyParagraph1: "In my recent coordination work, I focused on clear communication with stakeholders and accurate tracking so nothing slips through the cracks.",
      bodyParagraph2: "I would be glad to bring structured coordination and dependable follow-through to your team.",
      closingParagraph: "Thank you for your time and consideration.",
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
  { q: "Can I rename section titles and reorder sections on every template?", a: "Yes. Open the Sections tab in the editor to rename any heading (such as changing Work Experience to Career History) and drag or tap arrows to move any section—like placing Experience under Skills—across all 10 templates." },
  { q: "How does Cloud Sync work?", a: "Sign in with your free Bosco Resume account to save resumes directly to your private cloud workspace, access them from phone or laptop, and track your daily AI credits." },
  { q: "Can I export both visual PDF/DOCX and plain-text TXT versions?", a: "Yes. Export A4 or US Letter PDFs, Word-compatible DOCX files, plain-text TXT for strict portals, or JSON backups." },
  { q: "Are the courses in the Learning Hub free to start?", a: "Yes. Every learning track includes a structured module roadmap and links directly to reputable free platforms like Kaggle Learn, Cisco Skills for All, freeCodeCamp, and Microsoft Learn." },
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

function buildPlainTextResume(
  data: ResumeData,
  sectionOrder: string[],
  labels: Record<string, string>,
  customSections: CustomSection[]
) {
  const lines = [
    data.name.toUpperCase(),
    data.role,
    [data.email, data.phone, data.location, data.linkedin, data.website].filter(Boolean).join(" | "),
  ];
  sectionOrder.forEach(key => {
    if (key.startsWith("custom:")) {
      const id = key.slice(7);
      const sec = customSections.find(s => s.id === id);
      if (sec && (sec.title.trim() || sec.content.trim())) {
        lines.push("", (sec.title || "ADDITIONAL").toUpperCase(), stripMarkdown(sec.content));
      }
    } else {
      const val = (data as any)[key];
      if (val && String(val).trim()) {
        lines.push("", (labels[key] || key).toUpperCase(), stripMarkdown(String(val)));
      }
    }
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

function exportDocumentPDF(_docId: string, pageSizeId: PageSizeId) {
  const styleId = "bosco-dynamic-page-size";
  let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = styleId;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = `@media print { @page { size: ${pageSizeId === "letter" ? "letter portrait" : "A4 portrait"}; margin: 0; } }`;
  window.print();
}

function exportResumeDOCX(data: ResumeData, sectionOrder: string[], labels: Record<string, string>, customSections: CustomSection[]) {
  const esc = (s: string) => stripMarkdown(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const blocks = sectionOrder.map(key => {
    if (key.startsWith("custom:")) {
      const sec = customSections.find(s => s.id === key.slice(7));
      return sec && (sec.title || sec.content) ? `<h2>${esc(sec.title || "Section")}</h2><p>${esc(sec.content)}</p>` : "";
    }
    const val = (data as any)[key];
    return val && String(val).trim() ? `<h2>${esc(labels[key] || key)}</h2><p>${esc(String(val))}</p>` : "";
  }).join("");

  const html = `<h1>${esc(data.name)}</h1><p><strong>${esc(data.role)}</strong> · ${esc([data.email, data.phone, data.location, data.linkedin, data.website].filter(Boolean).join(" | "))}</p>${blocks}`;
  triggerDownload(`${(data.name || "resume").replace(/\s+/g, "_")}.doc`, buildWordDocHtml(data.name, html), "application/msword");
}

// ─── ATS & Grammar Analyzers ──────────────────────────────────────────────────
function analyzeATS(data: ResumeData, jobDesc: string, template: TemplatePreset | undefined, customSections: CustomSection[]) {
  const resumeText = `${data.role} ${data.summary} ${data.experience} ${data.projects} ${data.skills} ${data.education} ${data.certifications} ${data.achievements} ${customSections.map(s => s.content).join(" ")}`.toLowerCase();
  const hasJobDesc = Boolean(jobDesc && jobDesc.trim().length > 0);
  const tokens = (jobDesc || "").toLowerCase().replace(/[^a-z0-9+#.\s-]/g, " ").split(/\s+/).filter(w => w.length >= 3 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));
  const freq = new Map<string, number>();
  tokens.forEach(w => freq.set(w, (freq.get(w) || 0) + 1));
  for (let i = 0; i < tokens.length - 1; i++) {
    const bg = `${tokens[i]} ${tokens[i + 1]}`;
    if (tokens[i] !== tokens[i + 1]) freq.set(bg, (freq.get(bg) || 0) + 1);
  }
  const ranked = Array.from(freq.entries()).filter(([term, c]) => (term.includes(" ") ? c >= 2 : c >= 1)).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length).map(([term]) => term);
  const keywords = Array.from(new Set(ranked)).slice(0, 16);
  const matched = keywords.filter(k => resumeText.includes(k));
  const missing = keywords.filter(k => !resumeText.includes(k));
  const keywordMatchPct = hasJobDesc && keywords.length > 0 ? Math.round((matched.length / keywords.length) * 100) : null;
  const contactOk = Boolean(data.name.trim() && /\S+@\S+\.\S+/.test(data.email) && data.phone.trim().length > 5 && data.location.trim());
  const sectionsPresent = [data.summary, data.experience, data.education, data.skills].filter(s => s.trim().length > 5).length;
  const formattingIssues: string[] = [];
  if (template && !template.atsFriendly) formattingIssues.push(`${template.name} uses card styling—prefer Minimal or Sidebar for strict ATS portals.`);
  if (!data.experience.includes("•") && !data.experience.includes("- ")) formattingIssues.push("Work experience lacks bullet points (•).");
  if (!contactOk) formattingIssues.push("Contact header is missing a valid email, phone, or location.");
  const keywordReason = !hasJobDesc
    ? "Paste a job description to calculate keyword match and surface missing terms."
    : keywords.length === 0
    ? "No specific keywords were extracted—try pasting more of the job requirements."
    : `Keyword match: ${matched.length}/${keywords.length} extracted job-description terms (${keywordMatchPct}%).`;
  return {
    hasJobDesc, keywordMatchPct, matched, missing, contactOk, formattingIssues,
    reasons: [
      keywordReason,
      `Core sections populated: ${sectionsPresent}/4.`,
      contactOk ? "Contact details are complete." : "One or more contact fields need attention.",
    ],
    disclaimer: "Screening rules vary by employer and ATS software. No tool can guarantee passing every automated filter.",
  };
}

function calcChecklist(data: ResumeData) {
  const checks = [
    { label: "Name & target role", pass: data.name.trim().length > 2 && data.role.trim().length > 2 },
    { label: "Email & phone", pass: /\S+@\S+\.\S+/.test(data.email) && data.phone.trim().length > 5 },
    { label: "Location & LinkedIn/Website", pass: data.location.trim().length > 2 && Boolean(data.linkedin.trim() || data.website.trim()) },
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
    { key: "summary", label: "Summary" }, { key: "experience", label: "Experience" },
    { key: "projects", label: "Projects" }, { key: "achievements", label: "Achievements" },
  ];
  for (const { key, label } of fields) {
    const text = data[key] || "";
    if (!text) continue;
    for (const raw of text.split(/\b/)) {
      const clean = raw.toLowerCase().replace(/[^a-z]/g, "");
      if (typos[clean]) issues.push({ fieldKey: key, field: label, original: raw, suggestion: typos[clean], replacement: typos[clean], type: "spelling", message: `Check spelling of "${raw}"` });
    }
    for (const rule of weakPhrases) {
      const m = text.match(rule.pattern);
      if (m) issues.push({ fieldKey: key, field: label, original: m[0], suggestion: rule.suggestion, replacement: rule.replacement, type: "style", message: rule.message });
      rule.pattern.lastIndex = 0;
    }
  }
  return issues.slice(0, 12);
}

async function generateTruthfulAISuggestions(data: ResumeData, jobDesc?: string) {
  try {
    const res = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: jobDesc?.trim() ? "tailor_job" : "resume_coach", resume: data, jobDescription: jobDesc || "" }),
    });
    if (res.ok) {
      const json = await res.json();
      const d = json.data;
      if (d) {
        return {
          summary: d.tailoredSummary || d.summarySuggestion || "",
          experience: d.experience || "",
          note: d.honestNote || "Review every suggestion and keep only statements that accurately reflect your real experience.",
        };
      }
    }
  } catch {}
  await new Promise(r => setTimeout(r, 400));
  const role = data.role.trim() || "Professional";
  const skills = data.skills.split(",").map(s => s.trim()).filter(Boolean).slice(0, 4).join(", ");
  return {
    summary: `${role} with practical experience in ${skills || "structured workflows, analysis, and collaboration"}. Focused on accurate execution, clear communication, and dependable results.`,
    experience: (data.experience || "").replace(/\bresponsible for\b/gi, "Coordinated").replace(/\bworked on\b/gi, "Developed").replace(/\bhelped with\b/gi, "Supported"),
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
          ref={taRef} rows={rows} placeholder={placeholder} value={value}
          onChange={e => onChange(fieldKey, e.target.value)}
          onSelect={saveSel} onKeyUp={saveSel} onMouseUp={saveSel} onFocus={saveSel}
          className={`w-full p-3 text-sm leading-relaxed resize-y focus:outline-none ${dark ? "bg-slate-900 text-slate-100 placeholder:text-slate-500" : "bg-white text-slate-900 placeholder:text-slate-400"}`}
        />
      </div>
    </div>
  );
}

// ─── Unified Dynamic Resume Renderer ──────────────────────────────────────────
function ResumeRenderer({
  data, preset, themeColor, photo, showPhoto, sectionOrder, customSections,
  showQR, labels, fontStack, densityId, pageSizeId, idAttr = "resume-document",
}: {
  data: ResumeData; preset: TemplatePreset; themeColor: string; photo: string | null;
  showPhoto: boolean; sectionOrder: string[]; customSections: CustomSection[];
  showQR: boolean; labels: Record<string, string>; fontStack: string;
  densityId: string; pageSizeId: PageSizeId; idAttr?: string;
}) {
  const dens = DENSITY_OPTIONS.find(d => d.id === densityId) || DENSITY_OPTIONS[1];
  const ps = PAGE_SIZES[pageSizeId] || PAGE_SIZES.a4;
  const activePhoto = showPhoto ? photo : null;
  const qrUrl = data.linkedin || data.website || `mailto:${data.email}`;
  const skillList = (data.skills || "").split(",").map(s => s.trim()).filter(Boolean);

  const sheetStyle: React.CSSProperties = {
    fontFamily: preset.id === "editorial-serif" ? "Georgia, Cambria, serif" : fontStack,
    width: `${ps.widthMm}mm`,
    minHeight: `${ps.minHeightMm}mm`,
  };

  const contactItems = [
    data.email ? { icon: <Mail size={10} />, text: data.email } : null,
    data.phone ? { icon: <Phone size={10} />, text: data.phone } : null,
    data.location ? { icon: <MapPin size={10} />, text: data.location } : null,
    data.linkedin ? { icon: <Linkedin size={10} />, text: data.linkedin } : null,
    data.website ? { icon: <ExternalLink size={10} />, text: data.website } : null,
  ].filter(Boolean) as { icon: React.ReactNode; text: string }[];

  const resolvedSections = sectionOrder
    .map(key => {
      if (key.startsWith("custom:")) {
        const sec = customSections.find(s => s.id === key.slice(7));
        if (!sec || (!sec.title.trim() && !sec.content.trim())) return null;
        return { key, title: sec.title || "Additional Section", content: sec.content, isSkills: false };
      }
      const val = (data as any)[key] as string;
      if (!val || !val.trim()) return null;
      return { key, title: labels[key] || key, content: val, isSkills: key === "skills" };
    })
    .filter(Boolean) as { key: string; title: string; content: string; isSkills: boolean }[];

  const renderSectionBody = (sec: { key: string; title: string; content: string; isSkills: boolean }, pillStyle: "soft" | "outline" | "plain" = "soft") => {
    if (sec.isSkills && skillList.length > 0) {
      if (pillStyle === "plain") {
        return <p className={`${dens.text} text-slate-700 leading-relaxed`}>{skillList.join(" · ")}</p>;
      }
      return (
        <div className="flex flex-wrap gap-1.5">
          {skillList.map((s, i) => (
            <span
              key={i}
              className="text-[9.5px] font-semibold px-2 py-0.5 rounded"
              style={pillStyle === "outline"
                ? { border: `1px solid ${themeColor}55`, color: themeColor }
                : { backgroundColor: `${themeColor}14`, color: themeColor }}
            >
              {s}
            </span>
          ))}
        </div>
      );
    }
    return <div className={`${dens.text} text-slate-800 leading-relaxed`}>{renderText(sec.content)}</div>;
  };

  if (preset.id === "left-sidebar" || preset.id === "right-sidebar") {
    const isRight = preset.id === "right-sidebar";
    const sidebar = (
      <div className="w-[64mm] min-w-[64mm] p-7 text-white space-y-6 shrink-0 flex flex-col" style={{ backgroundColor: themeColor }}>
        {activePhoto && <img src={activePhoto} alt={data.name} className="w-24 h-24 rounded-full border-4 border-white/25 mx-auto object-cover shadow-md" />}
        <div className="text-center">
          <h1 className="text-xl font-black uppercase tracking-tight text-white leading-tight break-words">{data.name}</h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80 mt-1.5">{data.role}</p>
        </div>
        <section className="space-y-2.5 border-t border-white/20 pt-5">
          <h3 className="text-[9.5px] font-black uppercase tracking-[0.2em] text-white/70">Contact</h3>
          <div className="text-[9.5px] space-y-2 text-white/95">
            {contactItems.map((c, i) => (
              <p key={i} className="flex items-start gap-2 break-all"><span className="mt-0.5 shrink-0">{c.icon}</span><span>{c.text}</span></p>
            ))}
          </div>
        </section>
        {showQR && (
          <div className="mt-auto pt-4 border-t border-white/20 flex flex-col items-center gap-1.5">
            <span className="text-[8px] uppercase tracking-widest text-white/60">Digital Profile</span>
            <div className="bg-white p-1.5 rounded-lg"><QRCodeSVG value={qrUrl} size={54} color={themeColor} /></div>
          </div>
        )}
      </div>
    );
    const main = (
      <div className={`flex-1 bg-white p-10 ${dens.gap}`}>
        {resolvedSections.map(sec => (
          <section key={sec.key}>
            <h2 className="text-[10.5px] font-black uppercase tracking-[0.22em] border-b border-slate-200 pb-1 mb-2" style={{ color: themeColor }}>
              {sec.title}
            </h2>
            {renderSectionBody(sec, "soft")}
          </section>
        ))}
      </div>
    );
    return (
      <div id={idAttr} style={sheetStyle} className="bg-white flex text-slate-900">
        {isRight ? <>{main}{sidebar}</> : <>{sidebar}{main}</>}
      </div>
    );
  }

  if (preset.id === "split-banner") {
    return (
      <div id={idAttr} style={sheetStyle} className="bg-white flex flex-col text-slate-900">
        <div className="px-11 py-8 text-white flex items-center justify-between gap-5" style={{ backgroundColor: themeColor }}>
          <div className="min-w-0">
            <h1 className="text-3xl font-black uppercase tracking-tight leading-tight text-white break-words">{data.name}</h1>
            <p className="text-sm font-semibold text-white/85 mt-1">{data.role}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-white/85 mt-3">
              {contactItems.map((c, i) => <span key={i} className="inline-flex items-center gap-1">{c.icon}{c.text}</span>)}
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {activePhoto && <img src={activePhoto} alt={data.name} className="w-24 h-24 rounded-2xl border-4 border-white/25 object-cover" />}
            {showQR && <div className="bg-white p-1 rounded-lg"><QRCodeSVG value={qrUrl} size={50} color={themeColor} /></div>}
          </div>
        </div>
        <div className={`flex-1 px-11 py-8 ${dens.gap}`}>
          {resolvedSections.map(sec => (
            <section key={sec.key} className="border-l-2 pl-4" style={{ borderColor: `${themeColor}35` }}>
              <h2 className="text-[11px] font-black uppercase tracking-widest mb-1.5" style={{ color: themeColor }}>{sec.title}</h2>
              {renderSectionBody(sec, "soft")}
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (preset.id === "corporate-classic") {
    return (
      <div id={idAttr} style={sheetStyle} className={`bg-white text-slate-900 ${dens.pad}`}>
        <div className="text-center border-b-4 border-double pb-5 mb-6 space-y-2" style={{ borderColor: themeColor }}>
          {activePhoto && <img src={activePhoto} alt={data.name} className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-slate-200" />}
          <h1 className="text-3xl font-black uppercase tracking-wide">{data.name}</h1>
          <p className="text-xs font-bold uppercase tracking-[0.25em]" style={{ color: themeColor }}>{data.role}</p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[10px] text-slate-600 pt-1">
            {contactItems.map((c, i) => <span key={i} className="inline-flex items-center gap-1">{c.icon}{c.text}</span>)}
          </div>
          {showQR && <div className="flex justify-center pt-1"><QRCodeSVG value={qrUrl} size={48} color={themeColor} /></div>}
        </div>
        <div className={dens.gap}>
          {resolvedSections.map(sec => (
            <section key={sec.key}>
              <h2 className="text-[11px] font-black uppercase tracking-widest border-b pb-1 mb-2" style={{ borderColor: themeColor, color: themeColor }}>{sec.title}</h2>
              {renderSectionBody(sec, "outline")}
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (preset.id === "editorial-serif") {
    return (
      <div id={idAttr} style={sheetStyle} className={`bg-white text-slate-900 ${dens.pad}`}>
        <div className="text-center mb-7">
          {activePhoto && <img src={activePhoto} alt={data.name} className="w-20 h-20 rounded-full mx-auto mb-3 object-cover border border-slate-300" />}
          <h1 className="text-4xl font-normal tracking-[0.14em] uppercase">{data.name}</h1>
          <p className="text-xs tracking-[0.3em] uppercase mt-2" style={{ color: themeColor }}>{data.role}</p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[10px] text-slate-500 border-y border-slate-200 py-2 mt-4">
            {contactItems.map((c, i) => <span key={i} className="inline-flex items-center gap-1">{c.icon}{c.text}</span>)}
          </div>
          {showQR && <div className="flex justify-center pt-2"><QRCodeSVG value={qrUrl} size={48} color={themeColor} /></div>}
        </div>
        <div className={dens.gap}>
          {resolvedSections.map(sec => (
            <section key={sec.key}>
              <h2 className="text-center text-[11px] font-bold uppercase tracking-[0.28em] mb-2.5" style={{ color: themeColor }}>{sec.title}</h2>
              {renderSectionBody(sec, "plain")}
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (preset.id === "two-col-grid") {
    return (
      <div id={idAttr} style={sheetStyle} className={`bg-white text-slate-900 ${dens.pad}`}>
        <div className="flex items-center justify-between gap-4 border-b-2 pb-4 mb-6" style={{ borderColor: themeColor }}>
          <div className="flex items-center gap-4 min-w-0">
            {activePhoto && <img src={activePhoto} alt={data.name} className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0" />}
            <div className="min-w-0">
              <h1 className="text-2xl font-black uppercase tracking-tight">{data.name}</h1>
              <p className="text-xs font-bold mt-0.5" style={{ color: themeColor }}>{data.role}</p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[9.5px] text-slate-600 mt-1.5">
                {contactItems.map((c, i) => <span key={i} className="inline-flex items-center gap-1">{c.icon}{c.text}</span>)}
              </div>
            </div>
          </div>
          {showQR && <QRCodeSVG value={qrUrl} size={50} color={themeColor} />}
        </div>
        <div className="grid grid-cols-2 gap-6">
          {resolvedSections.map(sec => (
            <section key={sec.key} className={sec.key === "experience" || sec.key === "summary" ? "col-span-2" : ""}>
              <h2 className="text-[10.5px] font-black uppercase tracking-widest border-b pb-1 mb-2" style={{ borderColor: `${themeColor}40`, color: themeColor }}>{sec.title}</h2>
              {renderSectionBody(sec, "soft")}
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (preset.id === "timeline-rail") {
    return (
      <div id={idAttr} style={sheetStyle} className={`bg-white text-slate-900 ${dens.pad}`}>
        <div className="flex items-center justify-between gap-4 mb-7">
          <div className="flex items-center gap-4">
            {activePhoto && <img src={activePhoto} alt={data.name} className="w-20 h-20 rounded-2xl object-cover border-2 shrink-0" style={{ borderColor: themeColor }} />}
            <div>
              <h1 className="text-3xl font-black tracking-tight">{data.name}</h1>
              <p className="text-xs font-bold uppercase tracking-widest mt-1" style={{ color: themeColor }}>{data.role}</p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-600 mt-2">
                {contactItems.map((c, i) => <span key={i} className="inline-flex items-center gap-1">{c.icon}{c.text}</span>)}
              </div>
            </div>
          </div>
          {showQR && <QRCodeSVG value={qrUrl} size={52} color={themeColor} />}
        </div>
        <div className="relative pl-6 border-l-2 space-y-6" style={{ borderColor: `${themeColor}35` }}>
          {resolvedSections.map(sec => (
            <section key={sec.key} className="relative">
              <span className="absolute -left-[31px] top-1 w-3 h-3 rounded-full border-2 border-white" style={{ backgroundColor: themeColor }} />
              <h2 className="text-[11px] font-black uppercase tracking-widest mb-1.5" style={{ color: themeColor }}>{sec.title}</h2>
              {renderSectionBody(sec, "soft")}
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (preset.id === "card-modern") {
    return (
      <div id={idAttr} style={sheetStyle} className="bg-slate-100 text-slate-900 p-8 space-y-4">
        <div className="rounded-2xl p-6 text-white flex items-center justify-between gap-4 shadow-sm" style={{ backgroundColor: themeColor }}>
          <div className="flex items-center gap-4 min-w-0">
            {activePhoto && <img src={activePhoto} alt={data.name} className="w-20 h-20 rounded-2xl border-2 border-white/30 object-cover shrink-0" />}
            <div className="min-w-0">
              <h1 className="text-2xl font-black uppercase tracking-tight">{data.name}</h1>
              <p className="text-xs font-semibold text-white/85 mt-0.5">{data.role}</p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[9.5px] text-white/85 mt-2">
                {contactItems.map((c, i) => <span key={i} className="inline-flex items-center gap-1">{c.icon}{c.text}</span>)}
              </div>
            </div>
          </div>
          {showQR && <div className="bg-white p-1 rounded-lg shrink-0"><QRCodeSVG value={qrUrl} size={48} color={themeColor} /></div>}
        </div>
        <div className="space-y-3.5">
          {resolvedSections.map(sec => (
            <section key={sec.key} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
              <h2 className="text-[10.5px] font-black uppercase tracking-widest mb-2" style={{ color: themeColor }}>{sec.title}</h2>
              {renderSectionBody(sec, "soft")}
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (preset.id === "bold-stripe") {
    return (
      <div id={idAttr} style={sheetStyle} className="bg-white text-slate-900 flex">
        <div className="w-4 shrink-0" style={{ backgroundColor: themeColor }} />
        <div className={`flex-1 ${dens.pad}`}>
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5 mb-6">
            <div className="flex items-center gap-4">
              {activePhoto && <img src={activePhoto} alt={data.name} className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0" />}
              <div>
                <h1 className="text-3xl font-black uppercase tracking-tighter">{data.name}</h1>
                <p className="text-xs font-black uppercase tracking-widest mt-1" style={{ color: themeColor }}>{data.role}</p>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-600 mt-2">
                  {contactItems.map((c, i) => <span key={i} className="inline-flex items-center gap-1">{c.icon}{c.text}</span>)}
                </div>
              </div>
            </div>
            {showQR && <QRCodeSVG value={qrUrl} size={52} color={themeColor} />}
          </div>
          <div className={dens.gap}>
            {resolvedSections.map(sec => (
              <section key={sec.key}>
                <div className="inline-block px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-widest text-white mb-2" style={{ backgroundColor: themeColor }}>
                  {sec.title}
                </div>
                {renderSectionBody(sec, "outline")}
              </section>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id={idAttr} style={sheetStyle} className={`bg-white text-slate-900 ${dens.pad}`}>
      <div className="flex items-start justify-between gap-5 border-b-2 pb-5 mb-6" style={{ borderColor: themeColor }}>
        <div className="flex items-center gap-4 min-w-0">
          {activePhoto && <img src={activePhoto} alt={data.name} className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0" />}
          <div className="min-w-0">
            <h1 className="text-3xl font-black tracking-tight text-slate-900 break-words">{data.name}</h1>
            <p className="text-sm font-semibold mt-0.5" style={{ color: themeColor }}>{data.role}</p>
            <div className="flex flex-wrap gap-x-3.5 gap-y-1 text-[10px] text-slate-600 mt-2">
              {contactItems.map((c, i) => <span key={i} className="inline-flex items-center gap-1">{c.icon}{c.text}</span>)}
            </div>
          </div>
        </div>
        {showQR && <QRCodeSVG value={qrUrl} size={54} color={themeColor} />}
      </div>
      <div className={dens.gap}>
        {resolvedSections.map(sec => (
          <section key={sec.key}>
            <h2 className="text-[11px] font-black uppercase tracking-widest border-b border-slate-200 pb-1 mb-2" style={{ color: themeColor }}>{sec.title}</h2>
            {renderSectionBody(sec, "soft")}
          </section>
        ))}
      </div>
    </div>
  );
}

// ─── Floating Hero Card ───────────────────────────────────────────────────────
function FloatingResumeCard({
  example,
  accent,
  darkAccent,
  dark = false,
  className = "",
}: {
  example: { label: string; photo: string; data: ResumeData };
  accent: string;
  darkAccent?: string;
  dark?: boolean;
  className?: string;
}) {
  const skills = example.data.skills.split(",").map(s => s.trim()).slice(0, 4);
  const displayAccent = dark ? (darkAccent || accent) : accent;
  return (
    <div className={`w-[205px] sm:w-[218px] xl:w-[228px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden text-left transition-transform duration-500 hover:-translate-y-1 ${className}`}>
      <div className="h-1.5 w-full" style={{ backgroundColor: displayAccent }} />
      <div className="p-3.5 space-y-2">
        <div className="flex items-center gap-2.5">
          <img src={example.photo} alt={example.data.name} className="w-10 h-10 rounded-full object-cover border-2 shrink-0" style={{ borderColor: `${displayAccent}65` }} />
          <div className="min-w-0">
            <p className="font-black text-slate-900 dark:text-white text-xs truncate">{example.data.name}</p>
            <p className="text-[10px] font-semibold truncate" style={{ color: displayAccent }}>{example.data.role}</p>
            <p className="text-[9px] text-slate-500 dark:text-slate-400 truncate">{example.data.location}</p>
          </div>
        </div>
        <p className="text-[9.5px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 bg-slate-50 dark:bg-slate-800/80 p-2 rounded-xl">
          {example.data.summary}
        </p>
        <div className="flex flex-wrap gap-1 pt-0.5">
          {skills.map((s, i) => (
            <span
              key={i}
              className="text-[8.5px] font-semibold px-2 py-0.5 rounded-md"
              style={{
                backgroundColor: dark ? `${displayAccent}24` : `${accent}14`,
                color: displayAccent,
              }}
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Auto-Fit & Zoomable Document Preview Canvas ─────────────────────────────
function ScaledDocumentCanvas({
  pageSizeId,
  dark,
  leftSidebarOpen,
  onToggleLeftSidebar,
  leftSidebarLabel = "Editor",
  rightSidebarOpen,
  onToggleRightSidebar,
  rightSidebarLabel = "ATS & AI",
  children,
}: {
  pageSizeId: PageSizeId;
  dark: boolean;
  leftSidebarOpen?: boolean;
  onToggleLeftSidebar?: () => void;
  leftSidebarLabel?: string;
  rightSidebarOpen?: boolean;
  onToggleRightSidebar?: () => void;
  rightSidebarLabel?: string;
  children: React.ReactNode;
}) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const innerDocRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [docHeight, setDocHeight] = useState(1123);
  const [zoomMode, setZoomMode] = useState<"fit" | "manual">("fit");
  const [manualZoom, setManualZoom] = useState(0.85);

  const ps = PAGE_SIZES[pageSizeId] || PAGE_SIZES.a4;
  const docWidthPx = Math.round(ps.widthMm * 3.7795275591);
  const docMinHeightPx = Math.round(ps.minHeightMm * 3.7795275591);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      setContainerWidth(el.clientWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = innerDocRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      setDocHeight(Math.max(docMinHeightPx, el.scrollHeight));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [docMinHeightPx, children]);

  const availableWidth = Math.max(240, containerWidth - 32);
  const fitScale = containerWidth > 0 ? Math.min(1, Math.max(0.32, availableWidth / docWidthPx)) : 0.65;
  const effectiveScale = zoomMode === "fit" ? fitScale : manualZoom;
  const zoomPct = Math.round(effectiveScale * 100);

  const stepZoom = (delta: number) => {
    const base = zoomMode === "fit" ? fitScale : manualZoom;
    const next = Math.min(1.25, Math.max(0.4, Math.round((base + delta) * 20) / 20));
    setManualZoom(next);
    setZoomMode("manual");
  };

  return (
    <div className="print-reset-wrapper flex-1 flex flex-col min-w-0 h-full overflow-hidden">
      {/* Preview Zoom & Sidebar Controls Bar */}
      <div
        className={`no-print px-3 py-2 border-b flex items-center justify-between gap-2 text-xs shrink-0 ${
          dark ? "bg-slate-900/90 border-slate-800 text-slate-200" : "bg-white/90 border-slate-200 text-slate-700"
        }`}
      >
        <div className="flex items-center gap-1.5">
          {onToggleLeftSidebar && (
            <button
              type="button"
              onClick={onToggleLeftSidebar}
              aria-label={leftSidebarOpen ? `Collapse ${leftSidebarLabel} sidebar` : `Expand ${leftSidebarLabel} sidebar`}
              title={leftSidebarOpen ? `Collapse ${leftSidebarLabel} sidebar` : `Expand ${leftSidebarLabel} sidebar`}
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-bold transition-colors ${
                dark ? "border-slate-700 hover:border-blue-500 text-slate-200" : "border-slate-200 hover:border-blue-500 text-slate-700"
              }`}
            >
              {leftSidebarOpen ? <PanelLeftClose size={14} /> : <PanelLeftOpen size={14} />}
              <span className="hidden lg:inline">{leftSidebarOpen ? `Hide ${leftSidebarLabel}` : `Show ${leftSidebarLabel}`}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => stepZoom(-0.1)}
            aria-label="Zoom out preview"
            title="Zoom out"
            className={`p-1.5 rounded-lg border transition-colors ${
              dark ? "border-slate-700 hover:border-blue-500 text-slate-200" : "border-slate-200 hover:border-blue-500 text-slate-700"
            }`}
          >
            <ZoomOut size={13} />
          </button>
          <button
            type="button"
            onClick={() => setZoomMode("fit")}
            aria-label="Fit document to available width"
            title="Auto-fit document width"
            className={`px-2.5 py-1 rounded-lg border font-bold text-[11px] inline-flex items-center gap-1 transition-colors ${
              zoomMode === "fit"
                ? "bg-blue-600 text-white border-blue-600"
                : dark
                ? "border-slate-700 text-slate-200 hover:border-blue-500"
                : "border-slate-200 text-slate-700 hover:border-blue-500"
            }`}
          >
            <Maximize2 size={11} /> {zoomMode === "fit" ? `Fit (${zoomPct}%)` : `${zoomPct}%`}
          </button>
          <button
            type="button"
            onClick={() => stepZoom(0.1)}
            aria-label="Zoom in preview"
            title="Zoom in"
            className={`p-1.5 rounded-lg border transition-colors ${
              dark ? "border-slate-700 hover:border-blue-500 text-slate-200" : "border-slate-200 hover:border-blue-500 text-slate-700"
            }`}
          >
            <ZoomIn size={13} />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {onToggleRightSidebar && (
            <button
              type="button"
              onClick={onToggleRightSidebar}
              aria-label={rightSidebarOpen ? `Collapse ${rightSidebarLabel} sidebar` : `Expand ${rightSidebarLabel} sidebar`}
              title={rightSidebarOpen ? `Collapse ${rightSidebarLabel} sidebar` : `Expand ${rightSidebarLabel} sidebar`}
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-bold transition-colors ${
                dark ? "border-slate-700 hover:border-blue-500 text-slate-200" : "border-slate-200 hover:border-blue-500 text-slate-700"
              }`}
            >
              <span className="hidden lg:inline">{rightSidebarOpen ? `Hide ${rightSidebarLabel}` : `Show ${rightSidebarLabel}`}</span>
              {rightSidebarOpen ? <PanelRightClose size={14} /> : <PanelRightOpen size={14} />}
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Auto-Scaled Document Area */}
      <div
        ref={scrollContainerRef}
        className="print-reset-wrapper flex-1 overflow-auto p-4 flex justify-center items-start"
      >
        <div
          className="print-scale-reset relative shrink-0"
          style={{
            width: `${Math.round(docWidthPx * effectiveScale)}px`,
            minHeight: `${Math.round(docHeight * effectiveScale)}px`,
          }}
        >
          <div
            ref={innerDocRef}
            className="print-scale-reset origin-top-left shadow-2xl print:shadow-none"
            style={{
              width: `${docWidthPx}px`,
              transform: `scale(${effectiveScale})`,
            }}
          >
            {children}
          </div>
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
    fontFamily: template === "cl-elegant" ? "Georgia, Cambria, serif" : fontStack,
    width: `${ps.widthMm}mm`,
    minHeight: `${ps.minHeightMm}mm`,
  };

  const letterBody = (
    <>
      <div className="flex justify-between items-baseline text-xs gap-4">
        <div>
          <p className="font-bold text-slate-900">Dear {data.hiringManager || "Hiring Manager"},</p>
          <p className="text-slate-500 text-[11px]">{data.companyName} — {data.jobTitle}</p>
        </div>
        <p className="text-[11px] text-slate-400 shrink-0">{data.date}</p>
      </div>
      <div className="space-y-4 text-xs sm:text-[13px] text-slate-700 leading-relaxed whitespace-pre-line">
        <p>{data.openingParagraph}</p>
        <p>{data.bodyParagraph1}</p>
        <p>{data.bodyParagraph2}</p>
        <p>{data.closingParagraph}</p>
      </div>
      <div className="pt-4">
        <p className="text-xs text-slate-500 mb-3">Sincerely,</p>
        <p className="text-base font-black uppercase" style={{ color: themeColor }}>{data.name}</p>
      </div>
    </>
  );

  if (template === "cl-minimal") {
    return (
      <div id="cover-letter-document" style={style} className="bg-white text-slate-900 p-12 space-y-5">
        <div className="border-b-2 pb-4 mb-6 flex justify-between items-start gap-4" style={{ borderColor: themeColor }}>
          <div>
            <h1 className="text-2xl font-black uppercase">{data.name}</h1>
            <p className="text-xs font-semibold" style={{ color: themeColor }}>{data.role}</p>
          </div>
          <div className="text-[10px] text-slate-500 text-right">
            <p>{data.email}</p>
            <p>{data.phone}</p>
            <p>{data.linkedin}</p>
          </div>
        </div>
        {letterBody}
      </div>
    );
  }

  if (template === "cl-corporate") {
    return (
      <div id="cover-letter-document" style={style} className="bg-white text-slate-900 p-12 space-y-5">
        <div className="text-center border-b-4 border-double pb-5 mb-6 space-y-1.5" style={{ borderColor: themeColor }}>
          <h1 className="text-3xl font-black uppercase tracking-wide">{data.name}</h1>
          <p className="text-xs font-bold uppercase tracking-[0.22em]" style={{ color: themeColor }}>{data.role}</p>
          <p className="text-[10px] text-slate-500">
            {[data.email, data.phone, data.location, data.linkedin].filter(Boolean).join(" · ")}
          </p>
        </div>
        {letterBody}
      </div>
    );
  }

  if (template === "cl-bold") {
    return (
      <div id="cover-letter-document" style={style} className="bg-white text-slate-900 flex">
        <div className="w-4 shrink-0" style={{ backgroundColor: themeColor }} />
        <div className="flex-1 p-12 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-5 mb-6">
            <div>
              <h1 className="text-3xl font-black uppercase tracking-tighter">{data.name}</h1>
              <p className="text-xs font-black uppercase tracking-widest mt-1" style={{ color: themeColor }}>{data.role}</p>
              <p className="text-[10px] text-slate-500 mt-1.5">
                {[data.email, data.phone, data.location, data.linkedin].filter(Boolean).join(" | ")}
              </p>
            </div>
            {activePhoto && <img src={activePhoto} alt={data.name} className="w-16 h-16 rounded-xl object-cover border border-slate-200" />}
          </div>
          {letterBody}
        </div>
      </div>
    );
  }

  if (template === "cl-elegant") {
    return (
      <div id="cover-letter-document" style={style} className="bg-white text-slate-900 p-12 space-y-5">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-normal tracking-[0.14em] uppercase">{data.name}</h1>
          <p className="text-xs tracking-[0.28em] uppercase mt-2" style={{ color: themeColor }}>{data.role}</p>
          <div className="border-y border-slate-200 py-2 mt-4 text-[10px] text-slate-500">
            {[data.email, data.phone, data.location, data.linkedin].filter(Boolean).join(" · ")}
          </div>
        </div>
        {letterBody}
      </div>
    );
  }

  return (
    <div id="cover-letter-document" style={style} className="bg-white text-slate-900 flex flex-col">
      <div className="px-12 py-9 text-white flex items-center justify-between gap-4" style={{ backgroundColor: themeColor }}>
        <div>
          <p className="text-[9px] uppercase tracking-[0.3em] text-white/70 mb-1">Cover Letter · {data.jobTitle || data.role}</p>
          <h1 className="text-3xl font-black uppercase tracking-tight text-white">{data.name}</h1>
          <p className="text-xs font-semibold text-white/85 mt-1">{data.role}</p>
          <div className="flex flex-wrap gap-3 text-[10px] text-white/80 mt-2.5">
            {data.email && <span>{data.email}</span>}
            {data.phone && <span>· {data.phone}</span>}
            {data.location && <span>· {data.location}</span>}
            {data.linkedin && <span>· {data.linkedin}</span>}
          </div>
        </div>
        {activePhoto && <img src={activePhoto} alt={data.name} className="w-20 h-20 rounded-2xl border-2 border-white/30 object-cover shrink-0" />}
      </div>
      <div className="flex-1 p-12 space-y-5">{letterBody}</div>
    </div>
  );
}

// ─── ATS & AI Assistant Drawer ────────────────────────────────────────────────
function AssistantDrawer({
  data, templatePreset, customSections, onUpdate, dark,
  aiRemaining, aiLimit, planName, onConsumeAiCredit,
}: {
  data: ResumeData; templatePreset: TemplatePreset; customSections: CustomSection[];
  onUpdate: (k: keyof ResumeData, v: string) => void; dark: boolean;
  aiRemaining: number; aiLimit: number; planName: string;
  onConsumeAiCredit: (feature: string) => Promise<boolean>;
}) {
  const [tab, setTab] = useState<"ats" | "ai" | "proof">("ats");
  const [jobDesc, setJobDesc] = useState("");
  const [atsReport, setAtsReport] = useState<ReturnType<typeof analyzeATS> | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiDraft, setAiDraft] = useState<{ summary: string; experience: string; note: string } | null>(null);
  const [editedSummary, setEditedSummary] = useState("");
  const [editedExp, setEditedExp] = useState("");
  const [creditWarning, setCreditWarning] = useState<string | null>(null);

  const checklist = calcChecklist(data);
  const grammarIssues = checkGrammar(data);

  const runAICoach = async () => {
    setCreditWarning(null);
    const allowed = await onConsumeAiCredit(jobDesc.trim() ? "tailor_job" : "resume_coach");
    if (!allowed) {
      setCreditWarning(`You have reached today's ${aiLimit} AI credits on the ${planName} plan. Upgrade to Bosco Plus for 25 daily credits.`);
      return;
    }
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
          <button key={t.id} onClick={() => setTab(t.id as any)} className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold border-b-2 transition-colors ${tab === t.id ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
            {t.icon}<span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {tab === "ats" && (
          <div className="space-y-4">
            <div className={`p-3.5 rounded-2xl border ${card} space-y-2`}>
              <div className="flex items-center justify-between"><span className="text-xs font-bold">Section Completeness</span><span className="text-xs font-black text-blue-600">{checklist.passed}/{checklist.total} ({checklist.pct}%)</span></div>
              <div className={`h-2 rounded-full overflow-hidden ${dark ? "bg-slate-700" : "bg-slate-200"}`}><div className="h-full bg-blue-600 rounded-full" style={{ width: `${checklist.pct}%` }} /></div>
            </div>
            <textarea rows={4} value={jobDesc} onChange={e => setJobDesc(e.target.value)} placeholder="Paste a target job description to analyze keyword overlap..." className={`w-full p-3 rounded-xl border text-xs resize-none focus:outline-none ${inputCls}`} />
            <button type="button" onClick={() => setAtsReport(analyzeATS(data, jobDesc, templatePreset, customSections))} className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2">
              <Search size={13} /> Run ATS &amp; Formatting Check
            </button>
            {atsReport && (
              <div className="space-y-3">
                <div className={`p-3.5 rounded-2xl border ${card} space-y-1.5`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold">Keyword Match</span>
                    {atsReport.keywordMatchPct !== null ? (
                      <span className="text-lg font-black text-blue-600 dark:text-blue-400">{atsReport.keywordMatchPct}%</span>
                    ) : (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                        Paste JD
                      </span>
                    )}
                  </div>
                  {!atsReport.hasJobDesc && (
                    <p className="text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-800/70 rounded-xl px-2.5 py-2">
                      Paste a job description above to calculate keyword match and missing terms.
                    </p>
                  )}
                  {atsReport.reasons
                    .filter((r, i) => !(i === 0 && !atsReport.hasJobDesc))
                    .map((r, i) => (
                      <p key={i} className="text-[11px] text-slate-600 dark:text-slate-300">• {r}</p>
                    ))}
                </div>
                {atsReport.formattingIssues.length > 0 && (
                  <div className={`p-3 rounded-xl border ${dark ? "border-amber-800/50 bg-amber-950/20" : "border-amber-200 bg-amber-50"} space-y-1`}>
                    <p className="text-[10px] font-black uppercase text-amber-700 dark:text-amber-400">Formatting Notes</p>
                    {atsReport.formattingIssues.map((issue, idx) => (
                      <p key={idx} className="text-[11px] text-amber-900 dark:text-amber-200">• {issue}</p>
                    ))}
                  </div>
                )}
                {atsReport.missing.length > 0 && (
                  <div className={`p-3 rounded-xl border ${dark ? "border-amber-800/50 bg-amber-950/20" : "border-amber-200 bg-amber-50"}`}>
                    <p className="text-[10px] font-black uppercase text-amber-700 dark:text-amber-400 mb-1.5">Missing Terms (Click to add if true)</p>
                    <div className="flex flex-wrap gap-1">
                      {atsReport.missing.map(k => (
                        <button key={k} type="button" onClick={() => onUpdate("skills", data.skills ? `${data.skills}, ${k}` : k)} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-600/15 text-amber-900 dark:text-amber-200 hover:bg-amber-600 hover:text-white">+ {k}</button>
                      ))}
                    </div>
                  </div>
                )}
                <p className="text-[10px] text-slate-500 dark:text-slate-400">{atsReport.disclaimer}</p>
              </div>
            )}
          </div>
        )}

        {tab === "ai" && (
          <div className="space-y-4">
            <div className={`p-3.5 rounded-2xl border ${card} space-y-1.5`}>
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold">Truthful Resume Assistant</p>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400">
                  {aiRemaining}/{aiLimit} credits left
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">Refines wording without inventing employers, degrees, or unverified metrics.</p>
            </div>
            {creditWarning && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-900 dark:text-amber-200 font-semibold">
                {creditWarning}
              </div>
            )}
            <button type="button" onClick={runAICoach} disabled={aiLoading} className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2">
              {aiLoading ? <><Loader size={13} className="animate-spin" /> Reviewing...</> : <><Wand2 size={13} /> Suggest Improvements</>}
            </button>
            {aiDraft && (
              <div className="space-y-3">
                <p className="text-[10px] text-slate-500 dark:text-slate-400">{aiDraft.note}</p>
                {editedSummary && (
                  <div className={`p-3 rounded-xl border ${card} space-y-2`}>
                    <p className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-400">Suggested Summary</p>
                    <textarea rows={3} value={editedSummary} onChange={e => setEditedSummary(e.target.value)} className={`w-full p-2 rounded-lg border text-xs ${inputCls}`} />
                    <div className="flex gap-2">
                      <button type="button" onClick={() => { onUpdate("summary", editedSummary); setEditedSummary(""); }} className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold">Accept</button>
                      <button type="button" onClick={() => setEditedSummary("")} className="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-600 text-[11px] font-bold">Reject</button>
                    </div>
                  </div>
                )}
                {editedExp && editedExp !== data.experience && (
                  <div className={`p-3 rounded-xl border ${card} space-y-2`}>
                    <p className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-400">Suggested Experience Phrasing</p>
                    <textarea rows={4} value={editedExp} onChange={e => setEditedExp(e.target.value)} className={`w-full p-2 rounded-lg border text-xs ${inputCls}`} />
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
              <div className={`p-6 rounded-2xl border text-center space-y-1.5 ${card}`}><CheckCircle size={22} className="text-emerald-500 mx-auto" /><p className="text-xs font-bold">No spelling or weak-phrase issues detected</p></div>
            ) : grammarIssues.map((issue, i) => (
              <div key={i} className={`p-3 rounded-xl border space-y-1.5 ${card}`}>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-amber-600 dark:text-amber-400">{issue.field} · {issue.type}</span>
                  {issue.replacement && <button type="button" onClick={() => applyGrammarFix(issue)} className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-600 text-white">Apply Fix</button>}
                </div>
                <p className="text-xs">{issue.message}</p>
                <p className="text-[11px]"><span className="line-through text-red-500 mr-1.5">{issue.original}</span><span className="font-semibold text-emerald-600 dark:text-emerald-400">→ {issue.suggestion}</span></p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Bosco Resume Application ────────────────────────────────────────────
export default function BoscoResumeApp() {
  const [view, setView] = useState<"landing" | "editor" | "cover-letter">("landing");
  const [templateId, setTemplateId] = useState("minimal-ats");
  const [clTemplate, setClTemplate] = useState("cl-modern");
  const [themeColor, setThemeColor] = useState("#18181b");
  const [fontId, setFontId] = useState("sans");
  const [densityId, setDensityId] = useState("balanced");
  const [pageSizeId, setPageSizeId] = useState<PageSizeId>("a4");
  const [photo, setPhoto] = useState<string | null>(SAMPLE_PHOTOS.analyst);
  const [showPhoto, setShowPhoto] = useState(true);
  const [showQR, setShowQR] = useState(false);
  const { dark, toggleDark } = useTheme();

  // Account, Cloud Sync, Paywall & Plan Entitlements State
  const [session, setSession] = useState<AuthSession | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [cloudResumes, setCloudResumes] = useState<CloudResumeRecord[]>([]);
  const [activeCloudId, setActiveCloudId] = useState<string | null>(null);
  const [cloudSaving, setCloudSaving] = useState(false);
  const [aiUsedToday, setAiUsedToday] = useState(0);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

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

  // Editor & Cover Letter Pane / Sidebar state
  const [editorStep, setEditorStep] = useState<"profile" | "content" | "design" | "sections">("profile");
  const [mobilePane, setMobilePane] = useState<"edit" | "preview" | "tools">("edit");
  const [clMobilePane, setClMobilePane] = useState<"edit" | "preview">("edit");
  const [editorSidebarOpen, setEditorSidebarOpen] = useState(true);
  const [clSidebarOpen, setClSidebarOpen] = useState(true);
  const [toolsOpen, setToolsOpen] = useState(true);
  const [jobTitleManuallyEdited, setJobTitleManuallyEdited] = useState(false);

  const [history, dispatchHistory] = useReducer(historyReducer, {
    past: [],
    present: ROLE_EXAMPLES.analyst.data,
    future: [],
  });
  const data = history.present;
  const past = history.past;
  const future = history.future;

  const setData = useCallback((next: ResumeData | ((prev: ResumeData) => ResumeData)) => {
    if (typeof next === "function") {
      dispatchHistory({ type: "SET_ALL", data: next(history.present), recordHistory: true });
    } else {
      dispatchHistory({ type: "SET_ALL", data: next, recordHistory: true });
    }
  }, [history.present]);

  const [sectionOrder, setSectionOrder] = useState<string[]>(DEFAULT_SECTION_ORDER);
  const [sectionLabels, setSectionLabels] = useState<Record<string, string>>(DEFAULT_LABELS);
  const [customSections, setCustomSections] = useState<CustomSection[]>([]);
  const [saves, setSaves] = useState<SavedResume[]>([]);
  const [savesOpen, setSavesOpen] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [restorePrompt, setRestorePrompt] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const entitlements = getPlanEntitlements(profile?.plan);
  const activePreset = RESUME_TEMPLATES.find(t => t.id === templateId) || RESUME_TEMPLATES[0];
  const fontStack = FONT_OPTIONS.find(f => f.id === fontId)?.stack || FONT_OPTIONS[0].stack;
  const currentTemplateUnlocked = isTemplateUnlocked(templateId, profile?.plan);
  const aiRemaining = Math.max(0, entitlements.dailyAiCredits - aiUsedToday);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }, []);

  const update = useCallback((key: keyof ResumeData, val: string) => {
    if (key === "jobTitle") {
      setJobTitleManuallyEdited(val.trim().length > 0 && val !== data.role);
      dispatchHistory({ type: "UPDATE_FIELD", key, value: val });
      return;
    }
    if (key === "role") {
      dispatchHistory({ type: "UPDATE_FIELD", key, value: val, syncJobTitle: !jobTitleManuallyEdited });
      return;
    }
    dispatchHistory({ type: "UPDATE_FIELD", key, value: val });
  }, [data.role, jobTitleManuallyEdited]);

  const undo = () => dispatchHistory({ type: "UNDO" });
  const redo = () => dispatchHistory({ type: "REDO" });

  // Support direct navigation to Editor or Cover Letter from subpages (e.g. /?view=editor)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const requestedView = params.get("view");
    if (requestedView === "editor" || requestedView === "cover-letter") {
      setView(requestedView);
    }
  }, []);

  // Reset template carousel scroll position to start whenever category filter changes
  useEffect(() => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollLeft = 0;
  }, [selectedCategory]);

  // Handle BOTH email confirmation redirect (#access_token=...) AND existing saved session
  useEffect(() => {
    const hydrateAccount = async (activeSession: AuthSession) => {
      try {
        const [prof, resumes, used] = await Promise.all([
          getUserProfile(activeSession.accessToken, activeSession.user.id),
          listCloudResumes(activeSession.accessToken, activeSession.user.id),
          getTodayAiUsageCount(activeSession.accessToken, activeSession.user.id),
        ]);
        if (prof) setProfile(prof);
        setCloudResumes(resumes);
        setAiUsedToday(used);

        if (typeof window !== "undefined" && localStorage.getItem("bosco_pending_upgrade") === "1") {
          localStorage.removeItem("bosco_pending_upgrade");
          const auto = localStorage.getItem("bosco_resume_autosave_v4");
          if (auto) {
            const p = JSON.parse(auto);
            if (p.data) {
              dispatchHistory({ type: "SET_ALL", data: p.data, recordHistory: false });
              setJobTitleManuallyEdited(Boolean(p.data.jobTitle && p.data.jobTitle !== p.data.role));
            }
            if (p.templateId) setTemplateId(p.templateId);
            if (p.themeColor) setThemeColor(p.themeColor);
          }
          setView("editor");
          if (prof?.plan !== "plus" && prof?.plan !== "pro") setUpgradeOpen(true);
        }
      } catch {}
    };

    const initAuth = async () => {
      if (typeof window !== "undefined" && window.location.hash.includes("access_token=")) {
        const hashParams = new URLSearchParams(window.location.hash.slice(1));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token") || undefined;
        if (accessToken) {
          const user = await fetchSupabaseUser(accessToken);
          if (user) {
            const newSession: AuthSession = { accessToken, refreshToken, user };
            saveLocalSession(newSession);
            setSession(newSession);
            window.history.replaceState(null, "", window.location.pathname);
            notify(`Email confirmed! Welcome, ${user.fullName || user.email}`);
            await hydrateAccount(newSession);
            return;
          }
        }
      }

      const existing = loadLocalSession();
      if (existing) {
        setSession(existing);
        await hydrateAccount(existing);
      } else {
        try {
          const todayKey = `bosco_guest_ai_${new Date().toISOString().slice(0, 10)}`;
          const used = Number(localStorage.getItem(todayKey) || "0");
          setAiUsedToday(used);
        } catch {}
      }
    };

    initAuth();
  }, [notify]);

  const handleSignOut = async () => {
    if (session?.accessToken) {
      await signOutSupabase(session.accessToken);
    }
    clearLocalSession();
    setSession(null);
    setProfile(null);
    setCloudResumes([]);
    setActiveCloudId(null);
    notify("Signed out");
  };

  const handleConsumeAiCredit = async (feature: string): Promise<boolean> => {
    if (aiUsedToday >= entitlements.dailyAiCredits) return false;
    setAiUsedToday(prev => prev + 1);
    if (session) {
      await logAiUsage(session.accessToken, session.user.id, feature);
    } else {
      try {
        const todayKey = `bosco_guest_ai_${new Date().toISOString().slice(0, 10)}`;
        localStorage.setItem(todayKey, String(aiUsedToday + 1));
      } catch {}
    }
    return true;
  };

  const handleSaveToCloud = async () => {
    if (!session) {
      notify("Sign in to save resumes to your cloud account.");
      return;
    }
    if (!activeCloudId && cloudResumes.length >= entitlements.maxCloudResumes) {
      notify(`Cloud limit reached (${entitlements.maxCloudResumes} resumes on ${entitlements.name} plan).`);
      return;
    }
    setCloudSaving(true);
    try {
      const title = saveName.trim() || `${data.name || "Untitled"} - ${activePreset.name}`;
      const saved = await saveCloudResume(session.accessToken, {
        id: activeCloudId || undefined,
        userId: session.user.id,
        title,
        templateId,
        themeColor,
        resumeJson: {
          data,
          fontId,
          densityId,
          pageSizeId,
          photo,
          showPhoto,
          showQR,
          sectionOrder,
          sectionLabels,
          customSections,
        },
      });
      setActiveCloudId(saved.id);
      setCloudResumes(prev => [saved, ...prev.filter(r => r.id !== saved.id)]);
      setSaveName("");
      notify(`Saved "${saved.title}" to Cloud`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Cloud save failed");
    } finally {
      setCloudSaving(false);
    }
  };

  const handleLoadCloudResume = (record: CloudResumeRecord) => {
    const j = record.resume_json as any;
    if (j?.data) {
      dispatchHistory({ type: "SET_ALL", data: j.data, recordHistory: true });
      setJobTitleManuallyEdited(Boolean(j.data.jobTitle && j.data.jobTitle !== j.data.role));
    }
    if (record.template_id) setTemplateId(record.template_id);
    if (record.theme_color) setThemeColor(record.theme_color);
    if (j?.fontId) setFontId(j.fontId);
    if (j?.densityId) setDensityId(j.densityId);
    if (j?.pageSizeId) setPageSizeId(j.pageSizeId);
    if (j?.photo !== undefined) setPhoto(j.photo);
    if (typeof j?.showPhoto === "boolean") setShowPhoto(j.showPhoto);
    if (typeof j?.showQR === "boolean") setShowQR(j.showQR);
    if (j?.sectionOrder) setSectionOrder(j.sectionOrder);
    if (j?.sectionLabels) setSectionLabels(j.sectionLabels);
    if (j?.customSections) setCustomSections(j.customSections);
    setActiveCloudId(record.id);
    setSavesOpen(false);
    notify(`Loaded "${record.title}" from Cloud`);
  };

  const handleDeleteCloudResume = async (resumeId: string) => {
    if (!session) return;
    try {
      await deleteCloudResume(session.accessToken, resumeId);
      setCloudResumes(prev => prev.filter(r => r.id !== resumeId));
      if (activeCloudId === resumeId) setActiveCloudId(null);
      notify("Deleted cloud resume");
    } catch {
      notify("Could not delete cloud resume");
    }
  };

  const selectTemplate = (preset: TemplatePreset) => {
    setTemplateId(preset.id);
    setThemeColor(preset.accent);
  };

  const loadExample = (key: string, goEditor = false) => {
    const ex = ROLE_EXAMPLES[key];
    if (!ex) return;
    dispatchHistory({ type: "SET_ALL", data: { ...ex.data, jobTitle: ex.data.role }, recordHistory: true });
    setJobTitleManuallyEdited(false);
    setActiveExampleKey(key);
    setPhoto(ex.photo);
    setShowPhoto(true);
    if (goEditor) setView("editor");
    notify(`Loaded ${ex.label} sample`);
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sectionOrder.length) return;
    setSectionOrder(prev => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const addCustomSection = () => {
    const id = Date.now().toString();
    setCustomSections(prev => [...prev, { id, title: "Additional Section", content: "" }]);
    setSectionOrder(prev => [...prev, `custom:${id}`]);
  };

  const removeCustomSection = (id: string) => {
    setCustomSections(prev => prev.filter(s => s.id !== id));
    setSectionOrder(prev => prev.filter(k => k !== `custom:${id}`));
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
    setContactName(""); setContactEmail(""); setContactMsg("");
    notify("Opened your email client to send message");
  };

  useEffect(() => {
    try {
      const savedList = localStorage.getItem("bosco_resume_versions_v4");
      if (savedList) setSaves(JSON.parse(savedList));
      const auto = localStorage.getItem("bosco_resume_autosave_v4");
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
          "bosco_resume_autosave_v4",
          JSON.stringify({ data, templateId, themeColor, fontId, densityId, pageSizeId, photo, showPhoto, showQR, sectionOrder, sectionLabels, customSections })
        );
        setLastSaved(new Date());
      } catch {}
    }, 5000);
    return () => clearInterval(timer);
  }, [view, data, templateId, themeColor, fontId, densityId, pageSizeId, photo, showPhoto, showQR, sectionOrder, sectionLabels, customSections]);

  const restoreAutosave = () => {
    try {
      const auto = localStorage.getItem("bosco_resume_autosave_v4");
      if (auto) {
        const p = JSON.parse(auto);
        if (p.data) {
          dispatchHistory({ type: "SET_ALL", data: p.data, recordHistory: false });
          setJobTitleManuallyEdited(Boolean(p.data.jobTitle && p.data.jobTitle !== p.data.role));
        }
        if (p.templateId) setTemplateId(p.templateId);
        if (p.themeColor) setThemeColor(p.themeColor);
        if (p.fontId) setFontId(p.fontId);
        if (p.densityId) setDensityId(p.densityId);
        if (p.pageSizeId) setPageSizeId(p.pageSizeId);
        if (p.photo !== undefined) setPhoto(p.photo);
        if (typeof p.showPhoto === "boolean") setShowPhoto(p.showPhoto);
        if (typeof p.showQR === "boolean") setShowQR(p.showQR);
        if (p.sectionOrder) setSectionOrder(p.sectionOrder);
        if (p.sectionLabels) setSectionLabels(p.sectionLabels);
        if (p.customSections) setCustomSections(p.customSections);
        setView("editor");
        notify("Recovered saved progress");
      }
    } catch {}
    setRestorePrompt(false);
  };

  const saveVersion = (customTitle?: string) => {
    const title = (customTitle || saveName).trim() || `${data.name} - ${activePreset.name}`;
    const entry: SavedResume = {
      id: Date.now().toString(), name: title, data, template: templateId, themeColor,
      fontFamily: fontId, density: densityId, pageSize: pageSizeId,
      photo, showPhoto, showQR,
      sectionOrder, sectionLabels, customSections, savedAt: new Date().toISOString(),
    };
    const updated = [entry, ...saves.filter(s => s.name !== title)].slice(0, 15);
    setSaves(updated);
    localStorage.setItem("bosco_resume_versions_v4", JSON.stringify(updated));
    setSaveName("");
    notify(`Saved "${title}" locally`);
  };

  const deleteVersion = (id: string) => {
    const updated = saves.filter(s => s.id !== id);
    setSaves(updated);
    localStorage.setItem("bosco_resume_versions_v4", JSON.stringify(updated));
  };

  const generateCoverLetterFromResume = () => {
    const topSkills = data.skills.split(",").map(s => s.trim()).filter(Boolean).slice(0, 3).join(", ");
    setData(prev => ({
      ...prev,
      jobTitle: jobTitleManuallyEdited ? prev.jobTitle : prev.role,
      openingParagraph: `I am writing to apply for the ${(jobTitleManuallyEdited ? prev.jobTitle : prev.role) || prev.role} position at ${prev.companyName || "your organization"}. With experience as a ${prev.role}, I bring practical strengths in ${topSkills || "clear communication and structured execution"}.`,
      bodyParagraph1: prev.summary || prev.bodyParagraph1,
      bodyParagraph2: prev.experience ? `Key highlights from my recent work include:\n${stripMarkdown(prev.experience).split("\n").slice(0, 3).join("\n")}` : prev.bodyParagraph2,
      closingParagraph: `Thank you for your time and consideration. I would welcome the opportunity to discuss how my background aligns with ${prev.companyName || "your team"}'s needs.`,
    }));
    setClMobilePane("preview");
    notify("Cover letter generated from resume details");
  };

  const checklist = calcChecklist(data);
  const inputCls = dark ? "bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-400" : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400";
  const displayName = profile?.full_name || session?.user.fullName || session?.user.email?.split("@")[0] || "Account";

  const toastEl = toast ? (
    <div className="fixed bottom-4 right-4 z-[110] bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl text-xs font-bold flex items-center gap-2 no-print border border-slate-700">
      <Check size={14} className="text-emerald-400" /> {toast}
    </div>
  ) : null;

  const courseModalEl = activeCourse ? (
    <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`w-full max-w-lg rounded-2xl border p-6 space-y-4 shadow-2xl ${dark ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-200 text-slate-900"}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full text-white" style={{ backgroundColor: activeCourse.accent }}>{activeCourse.level} · {activeCourse.duration}</span>
            <h3 className="text-lg font-black mt-2">{activeCourse.title}</h3>
          </div>
          <button type="button" onClick={() => setActiveCourse(null)} aria-label="Close course modal" className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={18} /></button>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{activeCourse.summary}</p>
        <div className="space-y-1.5">
          <p className="text-xs font-black uppercase text-slate-500 dark:text-slate-400">Learning Roadmap</p>
          {activeCourse.modules.map((m, i) => (
            <div key={i} className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 ${dark ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-200"}`}>
              <CheckCircle size={13} className="text-emerald-500 shrink-0" /><span>{m}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <a href={activeCourse.freeResourceUrl} target="_blank" rel="noopener noreferrer" className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5">
            {activeCourse.freeResourceName} <ExternalLink size={13} />
          </a>
          <button type="button" onClick={() => { setActiveCourse(null); setView("editor"); }} className={`py-2.5 px-4 rounded-xl border text-xs font-bold ${dark ? "border-slate-700 text-slate-100 hover:border-blue-500" : "border-slate-200 text-slate-800 hover:border-blue-600"}`}>
            Add Skills to Resume
          </button>
        </div>
      </div>
    </div>
  ) : null;

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. LANDING PAGE
  // ═══════════════════════════════════════════════════════════════════════════
  if (view === "landing") {
    const visibleTemplates = selectedCategory === "all" ? RESUME_TEMPLATES : RESUME_TEMPLATES.filter(t => t.category === selectedCategory);
    const activeExample = ROLE_EXAMPLES[activeExampleKey] || ROLE_EXAMPLES.analyst;
    const courseIcons: Record<string, React.ReactNode> = {
      "data-analytics": <Database size={18} />, cybersecurity: <Shield size={18} />,
      "web-dev": <Code2 size={18} />, "cloud-it": <Cloud size={18} />,
      "project-mgmt": <BookOpen size={18} />, "electrical-solar": <Cpu size={18} />,
    };

    return (
      <div className={`min-h-screen transition-colors ${dark ? "bg-slate-950 text-slate-100" : "bg-white text-slate-900"}`}>
        {toastEl}
        {courseModalEl}

        {restorePrompt && (
          <div className="bg-blue-600 text-white px-4 py-2.5 text-xs font-semibold flex flex-wrap items-center justify-center gap-3">
            <Clock size={14} /><span>Saved draft found in this browser.</span>
            <button type="button" onClick={restoreAutosave} className="underline font-bold">Resume Editing</button>
            <button type="button" onClick={() => setRestorePrompt(false)} aria-label="Dismiss restore prompt" className="opacity-80 hover:opacity-100"><X size={14} /></button>
          </div>
        )}

        <SiteNavbar
          onOpenEditor={() => setView("editor")}
          onOpenCoverLetter={() => setView("cover-letter")}
          onSignOut={handleSignOut}
          session={session}
          displayName={displayName}
          planName={entitlements.name}
        />

        {/* Signed-In Workspace Bar */}
        {session && (
          <div className={`border-b ${dark ? "bg-slate-900 border-slate-800" : "bg-blue-50/70 border-blue-100"}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-black text-slate-900 dark:text-white">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  Welcome back, {displayName}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-black uppercase">
                  <Crown size={10} /> {entitlements.name} Plan
                </span>
                <span className="text-slate-600 dark:text-slate-300 font-semibold">
                  · {cloudResumes.length}/{entitlements.maxCloudResumes} Cloud Resumes
                </span>
                <span className="text-slate-600 dark:text-slate-300 font-semibold">
                  · {aiRemaining}/{entitlements.dailyAiCredits} AI Credits Today
                </span>
              </div>
              <div className="flex items-center gap-2">
                {profile?.role === "admin" && (
                  <Link
                    href="/admin"
                    className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold"
                  >
                    Admin
                  </Link>
                )}
                <Link
                  href="/login"
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold ${dark ? "bg-slate-800 border-slate-700 text-white hover:border-blue-500" : "bg-white border-blue-200 text-blue-700 hover:border-blue-400"}`}
                >
                  My Account
                </Link>
                <button
                  type="button"
                  onClick={() => setView("editor")}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                >
                  Open Cloud Editor
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 inline-flex items-center gap-1"
                >
                  <LogOut size={13} /> Sign Out
                </button>
              </div>
            </div>
          </div>
        )}

        <header className="relative overflow-x-clip border-b border-slate-100 dark:border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-12 lg:gap-12 xl:gap-16 items-center">
            <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200/80 dark:bg-blue-950/90 dark:text-blue-200 dark:border-blue-700/80">
                <Sparkles size={13} /> Online Resume, Cover Letter &amp; Career Hub
              </div>
              <h1 className="text-3xl sm:text-5xl xl:text-[3.35rem] font-black tracking-tight leading-[1.08] text-slate-900 dark:text-white">
                Build a Better Resume. <span className="text-blue-600 dark:text-blue-400">Create Better Opportunities.</span>
              </h1>
              <p className="text-sm sm:text-base xl:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mx-auto lg:mx-0">
                Customize every section title and order, sync resumes to your free cloud account, explore live Rwanda &amp; global job openings, and export clean PDF, DOCX, or TXT files.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                <button type="button" onClick={() => setView("editor")} className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2">
                  Build My Resume <ChevronRight size={16} />
                </button>
                <Link href="/jobs" className={`w-full sm:w-auto px-5 py-3.5 rounded-xl border font-bold text-sm flex items-center justify-center gap-2 ${dark ? "border-slate-700 bg-slate-900 text-slate-100 hover:border-blue-400" : "border-slate-300 bg-white text-slate-800 hover:border-blue-600"}`}>
                  <Briefcase size={15} /> Rwanda &amp; Global Jobs
                </Link>
                <Link href="/pricing" className={`w-full sm:w-auto px-5 py-3.5 rounded-xl border font-bold text-sm flex items-center justify-center gap-2 ${dark ? "border-slate-700 bg-slate-900/60 text-slate-200 hover:border-blue-400" : "border-slate-200 text-slate-700 hover:border-blue-600"}`}>
                  <Crown size={15} className="text-amber-500" /> Pricing
                </Link>
              </div>
            </div>
            <div className="lg:col-span-7 relative flex justify-center items-center py-6 px-2 sm:px-4 min-h-[290px]">
              <div className="relative flex items-center justify-center">
                <div className="hidden sm:block -mr-8 xl:-mr-7 -rotate-4 translate-y-4 animate-float-slow">
                  <FloatingResumeCard example={ROLE_EXAMPLES.marketing} accent="#0f766e" darkAccent="#2dd4bf" dark={dark} />
                </div>
                <div className="relative z-10 animate-float">
                  <FloatingResumeCard example={ROLE_EXAMPLES.analyst} accent="#1e40af" darkAccent="#60a5fa" dark={dark} />
                </div>
                <div className="hidden lg:block -ml-8 xl:-ml-7 rotate-4 translate-y-4 animate-float-delayed">
                  <FloatingResumeCard example={ROLE_EXAMPLES.engineer} accent="#0f172a" darkAccent="#93c5fd" dark={dark} />
                </div>
              </div>
            </div>
          </div>
        </header>

        <section id="templates" className={`py-14 sm:py-18 px-4 sm:px-8 ${dark ? "bg-slate-900/50" : "bg-slate-50"} border-b ${dark ? "border-slate-800" : "border-slate-200"}`}>
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-1">10 Distinct Layouts</p>
                <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">Pick a template and start editing</h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">Edit and preview any layout freely. 1 Free template (Pure Minimal ATS) + 9 Bosco Plus templates.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {Object.entries(ROLE_EXAMPLES).map(([k, ex]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setActiveExampleKey(k)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      activeExampleKey === k
                        ? dark
                          ? "bg-white text-slate-950 border-white shadow-sm"
                          : "bg-slate-900 text-white border-slate-900 shadow-sm"
                        : dark
                        ? "bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500"
                        : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    {ex.label}
                  </button>
                ))}
                <div className="flex items-center gap-1.5 ml-auto sm:ml-2">
                  <button type="button" onClick={() => scrollTemplates("left")} aria-label="Previous templates" className={`p-2.5 rounded-full border shadow-sm ${dark ? "bg-slate-900 border-slate-700 hover:border-blue-500 text-white" : "bg-white border-slate-200 hover:border-blue-600 text-slate-800"}`}><ChevronLeft size={18} /></button>
                  <button type="button" onClick={() => scrollTemplates("right")} aria-label="Next templates" className={`p-2.5 rounded-full border shadow-sm ${dark ? "bg-slate-900 border-slate-700 hover:border-blue-500 text-white" : "bg-white border-slate-200 hover:border-blue-600 text-slate-800"}`}><ChevronRight size={18} /></button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {TEMPLATE_CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    selectedCategory === cat.id
                      ? "bg-blue-600 text-white shadow-xs"
                      : dark
                      ? "bg-slate-800 border border-slate-700 text-slate-200 hover:border-slate-500"
                      : "bg-white border border-slate-200 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div ref={sliderRef} className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth" style={{ scrollbarWidth: "none" }}>
              {visibleTemplates.map(preset => {
                const isFreeTpl = isTemplateUnlocked(preset.id, "free");
                const handlePickTemplate = () => {
                  selectTemplate(preset);
                  dispatchHistory({ type: "SET_ALL", data: { ...activeExample.data, jobTitle: activeExample.data.role }, recordHistory: true });
                  setJobTitleManuallyEdited(false);
                  setPhoto(activeExample.photo);
                  setShowPhoto(true);
                  setView("editor");
                };
                return (
                  <div
                    key={preset.id}
                    onClick={handlePickTemplate}
                    className={`group cursor-pointer flex-none w-[250px] sm:w-[285px] snap-start rounded-2xl border p-3 transition-all hover:shadow-xl hover:border-blue-500 flex flex-col ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}
                  >
                    <div className={`aspect-[210/297] rounded-xl overflow-hidden relative flex items-start justify-center border ${dark ? "bg-slate-800 border-slate-700/80" : "bg-slate-100 border-slate-200/70"}`}>
                      <div className="origin-top scale-[0.30] sm:scale-[0.33] pointer-events-none shadow-md">
                        <ResumeRenderer
                          idAttr={`preview-${preset.id}`} data={activeExample.data} preset={preset}
                          themeColor={preset.accent} photo={activeExample.photo} showPhoto={true}
                          sectionOrder={DEFAULT_SECTION_ORDER} customSections={[]} showQR={false}
                          labels={DEFAULT_LABELS} fontStack={fontStack} densityId="balanced" pageSizeId="a4"
                        />
                      </div>
                    </div>
                    <div className="pt-3 px-1 space-y-2.5 flex-1 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-black truncate text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{preset.name}</p>
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-300 capitalize">{preset.category}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {isFreeTpl ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-700/70">
                              Free
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-700/70 inline-flex items-center gap-0.5">
                              <Crown size={9} /> Plus
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          handlePickTemplate();
                        }}
                        className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1"
                      >
                        Use This Resume <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="courses" className="py-16 sm:py-20 px-4 sm:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-1">Career Learning Hub</p>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">Learn in-demand skills for your next role</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">Explore structured tracks in Data Analytics, Cybersecurity, Web Development, Cloud, and more.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {COURSES.map(course => (
                <div key={course.id} className={`rounded-2xl border p-6 flex flex-col justify-between gap-5 transition-all hover:shadow-lg hover:border-blue-500 ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: course.accent }}>{courseIcons[course.id]}</div>
                      <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">{course.level}</span>
                    </div>
                    <div>
                      <h3 className="text-base font-black text-slate-900 dark:text-white">{course.title}</h3>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-300">{course.duration}</p>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{course.summary}</p>
                    <div className="flex flex-wrap gap-1.5">{course.skills.map(sk => <span key={sk} className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${dark ? "bg-slate-800 text-slate-200" : "bg-slate-100 text-slate-700"}`}>{sk}</span>)}</div>
                  </div>
                  <button type="button" onClick={() => setActiveCourse(course)} className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors">
                    View Course Roadmap <ChevronRight size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="tools" className={`py-16 px-4 sm:px-8 border-y ${dark ? "bg-slate-900/50 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-8 text-slate-900 dark:text-white">Full control over your resume</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                { icon: <Layout size={18} />, title: "Reorder & Rename Every Section", desc: "Move Work Experience under Skills, rename any heading, and add custom sections across all 10 templates." },
                { icon: <Cloud size={18} />, title: "Cloud Sync Across Devices", desc: "Save resumes securely to your free cloud account and edit them from laptop or mobile." },
                { icon: <Target size={18} />, title: "Job-Description & Formatting Check", desc: "Inspect keyword overlap, contact/section completeness, and formatting flags with clear explanations." },
                { icon: <Wand2 size={18} />, title: "Truthful AI & Proofreading", desc: "Refine wording and catch typos or passive phrases while keeping your real history intact." },
                { icon: <FileDown size={18} />, title: "PDF, DOCX, TXT & JSON Exports", desc: "Export A4 or US Letter PDFs, Word-compatible DOCX files, plain-text TXT, or JSON backups." },
                { icon: <FileText size={18} />, title: "Coordinated Cover Letter Builder", desc: "Generate a cover letter from your resume details and export in 6 matching layouts." },
              ].map((item, idx) => (
                <div key={idx} className={`p-5 rounded-2xl border space-y-2 ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
                  <div className="w-9 h-9 rounded-lg bg-blue-600/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">{item.icon}</div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="py-16 sm:py-20 px-4 sm:px-8">
          <div className="max-w-5xl mx-auto grid md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 space-y-4">
              <p className="text-xs font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">Contact Us</p>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">Need help or have a request?</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">Reach out directly for resume template requests, career course suggestions, bug reports, or partnerships.</p>
              <div className={`p-4 rounded-2xl border space-y-3 ${dark ? "bg-slate-900 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
                <a href={`mailto:${PLATFORM_CONFIG.contactEmail}`} className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline break-all"><Mail size={16} className="shrink-0" /> {PLATFORM_CONFIG.contactEmail}</a>
                <a href={PLATFORM_CONFIG.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400"><Linkedin size={16} className="shrink-0" /> Connect on LinkedIn</a>
              </div>
            </div>
            <form onSubmit={handleContactSubmit} className={`md:col-span-7 rounded-2xl border p-6 space-y-4 shadow-sm ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
              <div className="grid sm:grid-cols-2 gap-3">
                <div><label className="block text-xs font-bold mb-1">Your Name</label><input required value={contactName} onChange={e => setContactName(e.target.value)} placeholder="Full name" className={`w-full px-3 py-2.5 rounded-xl border text-sm ${inputCls}`} /></div>
                <div><label className="block text-xs font-bold mb-1">Your Email</label><input type="email" required value={contactEmail} onChange={e => setContactEmail(e.target.value)} placeholder="you@example.com" className={`w-full px-3 py-2.5 rounded-xl border text-sm ${inputCls}`} /></div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">What do you need help with?</label>
                <select value={contactNeed} onChange={e => setContactNeed(e.target.value)} className={`w-full px-3 py-2.5 rounded-xl border text-sm ${inputCls}`}>
                  <option>Resume Help</option><option>Cover Letter Support</option><option>Course / Learning Request</option><option>Feature Suggestion or Bug Report</option><option>Business / Partnership</option>
                </select>
              </div>
              <div><label className="block text-xs font-bold mb-1">Message</label><textarea required rows={4} value={contactMsg} onChange={e => setContactMsg(e.target.value)} placeholder="Tell us what you need..." className={`w-full p-3 rounded-xl border text-sm resize-y ${inputCls}`} /></div>
              <button type="submit" className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2"><Send size={15} /> Send Message</button>
              {contactSent && <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5"><CheckCircle size={14} /> Opened your email app addressed to {PLATFORM_CONFIG.contactEmail}.</p>}
            </form>
          </div>
        </section>

        <section id="faq" className={`py-16 px-4 sm:px-8 border-t ${dark ? "bg-slate-900/50 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
          <div className="max-w-3xl mx-auto space-y-4">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-6 text-slate-900 dark:text-white">Frequently Asked Questions</h2>
            {FAQ_ITEMS.map((item, i) => (
              <div key={i} className={`rounded-2xl border overflow-hidden ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
                <button type="button" onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 text-sm font-bold text-slate-900 dark:text-white">
                  <span>{item.q}</span><ChevronDown size={16} className={`shrink-0 text-slate-400 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">{item.a}</div>}
              </div>
            ))}
          </div>
        </section>

        <footer className={`py-8 px-4 sm:px-8 border-t ${dark ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-white"}`}>
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex flex-wrap items-center justify-center gap-4">
              <span className="font-black text-slate-900 dark:text-white">{PLATFORM_CONFIG.brandName}</span>
              <Link href="/pricing" className="hover:text-blue-600 dark:hover:text-blue-400 font-semibold">Pricing</Link>
              <Link href="/resume-help" className="hover:text-blue-600 dark:hover:text-blue-400 font-semibold">Resume Help</Link>
              <Link href="/jobs" className="hover:text-blue-600 dark:hover:text-blue-400 font-semibold">Live Jobs</Link>
              <Link href="/login" className="hover:text-blue-600 dark:hover:text-blue-400 font-semibold">Account</Link>
              <a href={`mailto:${PLATFORM_CONFIG.contactEmail}`} className="hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1"><Mail size={12} /> {PLATFORM_CONFIG.contactEmail}</a>
            </div>
            <div className="flex items-center gap-1">Built with <Heart size={12} className="text-red-500 fill-red-500" /> by <span className="font-bold text-slate-900 dark:text-white">Bosco Habarugira</span></div>
          </div>
        </footer>

        <style>{`@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}.animate-float{animation:float 5s ease-in-out infinite}.animate-float-slow{animation:float 6.5s ease-in-out infinite .8s}.animate-float-delayed{animation:float 6s ease-in-out infinite 1.6s}`}</style>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. RESUME BUILDER WORKSPACE
  // ═══════════════════════════════════════════════════════════════════════════
  if (view === "editor") {
    const editorFormBody = (
      <div className="space-y-4">
        <div className={`grid grid-cols-4 gap-1 p-1 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-100"}`}>
          {[
            { id: "profile", label: "Profile" },
            { id: "content", label: "Content" },
            { id: "design", label: "Design" },
            { id: "sections", label: "Sections" },
          ].map(st => (
            <button key={st.id} type="button" onClick={() => setEditorStep(st.id as any)} className={`py-2 rounded-lg text-xs font-bold ${editorStep === st.id ? (dark ? "bg-slate-900 text-white shadow" : "bg-white text-blue-600 shadow-sm") : "text-slate-500"}`}>
              {st.label}
            </button>
          ))}
        </div>

        {!currentTemplateUnlocked && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 text-[11px] text-amber-900 dark:text-amber-200 space-y-2">
            <div className="flex items-start gap-2">
              <Crown size={14} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="font-bold">Premium Template — Edit Freely</p>
                <p>You can edit and preview <strong>{activePreset.name}</strong> freely. Unlock downloads with Bosco Plus (MoMo or Card), or switch to <strong>Pure Minimal ATS</strong> (Free).</p>
              </div>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setUpgradeOpen(true)}
                className="flex-1 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-[11px]"
              >
                Unlock Download
              </button>
              <button
                type="button"
                onClick={() => {
                  const freePreset = RESUME_TEMPLATES.find(t => t.id === "minimal-ats");
                  if (freePreset) selectTemplate(freePreset);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/40 font-bold text-[11px]"
              >
                Use Free
              </button>
            </div>
          </div>
        )}

        {editorStep === "profile" && (
          <div className="space-y-3">
            <div className={`p-3 rounded-xl border ${dark ? "bg-slate-800/60 border-slate-700" : "bg-slate-50 border-slate-200"}`}>
              <p className="text-[10px] font-black uppercase text-blue-600 dark:text-blue-400 mb-2">Sample Profiles</p>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(ROLE_EXAMPLES).map(([k, ex]) => (
                  <button key={k} type="button" onClick={() => loadExample(k)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${dark ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200"}`}>{ex.label}</button>
                ))}
              </div>
            </div>
            <div className={`p-3 rounded-xl border flex items-center gap-3 ${dark ? "bg-slate-800/60 border-slate-700" : "bg-slate-50 border-slate-200"}`}>
              <div className={`w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center relative border shrink-0 ${dark ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200"}`}>
                {photo ? <img src={photo} alt="Profile" className="w-full h-full object-cover" /> : <Camera size={16} className="text-slate-400" />}
                <input
                  type="file"
                  accept="image/*"
                  aria-label="Upload photo"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={async e => {
                    const f = e.target.files?.[0];
                    if (f) {
                      try {
                        const dataUrl = await resizeImageToDataURL(f, 400);
                        setPhoto(dataUrl);
                        setShowPhoto(true);
                        notify("Photo saved to draft");
                      } catch {
                        notify("Could not read image file");
                      }
                    }
                  }}
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => setShowPhoto(!showPhoto)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${showPhoto ? "bg-blue-600 text-white" : (dark ? "bg-slate-700" : "bg-white border border-slate-200")}`}>{showPhoto ? "Photo On" : "Photo Off"}</button>
                <button type="button" onClick={() => setShowQR(!showQR)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${showQR ? "bg-blue-600 text-white" : (dark ? "bg-slate-700" : "bg-white border border-slate-200")}`}><QrCode size={11} /> QR {showQR ? "On" : "Off"}</button>
              </div>
            </div>
            {([["Full Name", "name"], ["Target Title / Role", "role"], ["Email", "email"], ["Phone", "phone"], ["Location", "location"], ["LinkedIn", "linkedin"], ["Website / Portfolio", "website"]] as [string, keyof ResumeData][]).map(([lbl, key]) => (
              <div key={key}><label className="block text-xs font-bold mb-1">{lbl}</label><input value={data[key]} onChange={e => update(key, e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm ${inputCls}`} /></div>
            ))}
          </div>
        )}

        {editorStep === "content" && (
          <div className="space-y-3.5">
            <RichTextarea label={sectionLabels.summary} fieldKey="summary" value={data.summary} onChange={update} rows={3} dark={dark} />
            <RichTextarea label={sectionLabels.experience} fieldKey="experience" value={data.experience} onChange={update} rows={6} dark={dark} />
            <RichTextarea label={sectionLabels.projects} fieldKey="projects" value={data.projects} onChange={update} rows={3} dark={dark} />
            <RichTextarea label={sectionLabels.achievements} fieldKey="achievements" value={data.achievements} onChange={update} rows={3} dark={dark} />
            <div><label className="block text-xs font-bold mb-1">{sectionLabels.skills} (comma separated)</label><input value={data.skills} onChange={e => update("skills", e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm ${inputCls}`} /></div>
            <div><label className="block text-xs font-bold mb-1">{sectionLabels.education}</label><textarea rows={2} value={data.education} onChange={e => update("education", e.target.value)} className={`w-full p-2.5 rounded-xl border text-sm resize-y ${inputCls}`} /></div>
            <div><label className="block text-xs font-bold mb-1">{sectionLabels.certifications}</label><textarea rows={2} value={data.certifications} onChange={e => update("certifications", e.target.value)} className={`w-full p-2.5 rounded-xl border text-sm resize-y ${inputCls}`} /></div>
            <div><label className="block text-xs font-bold mb-1">{sectionLabels.languages}</label><input value={data.languages} onChange={e => update("languages", e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm ${inputCls}`} /></div>
          </div>
        )}

        {editorStep === "design" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold mb-1.5">Template (1 Free · 9 Plus)</label>
              <select value={templateId} onChange={e => { const found = RESUME_TEMPLATES.find(t => t.id === e.target.value); if (found) selectTemplate(found); }} className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold ${inputCls}`}>
                {RESUME_TEMPLATES.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({isTemplateUnlocked(t.id, "free") ? "Free" : "Plus"})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">Page Size</label>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(PAGE_SIZES) as PageSizeId[]).map(psKey => (
                  <button key={psKey} type="button" onClick={() => setPageSizeId(psKey)} className={`py-2 rounded-xl border text-xs font-bold ${pageSizeId === psKey ? "bg-blue-600 text-white border-blue-600" : (dark ? "border-slate-700" : "border-slate-200")}`}>{psKey === "a4" ? "A4" : "US Letter"}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">Spacing &amp; Density</label>
              <div className="grid grid-cols-3 gap-2">
                {DENSITY_OPTIONS.map(dOpt => (
                  <button key={dOpt.id} type="button" onClick={() => setDensityId(dOpt.id)} className={`py-2 rounded-xl border text-xs font-bold ${densityId === dOpt.id ? "bg-blue-600 text-white border-blue-600" : (dark ? "border-slate-700" : "border-slate-200")}`}>{dOpt.label}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">Font Pairing</label>
              <div className="grid grid-cols-2 gap-2">
                {FONT_OPTIONS.map(f => (
                  <button key={f.id} type="button" onClick={() => setFontId(f.id)} className={`p-2 rounded-xl border text-left text-xs font-bold ${fontId === f.id ? "border-blue-600 bg-blue-600/10" : (dark ? "border-slate-700" : "border-slate-200")}`}><span style={{ fontFamily: f.stack }}>{f.label}</span></button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">Accent Color</label>
              <div className="flex flex-wrap items-center gap-2">
                {COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Select accent color ${c}`}
                    title={c}
                    onClick={() => setThemeColor(c)}
                    className={`w-7 h-7 rounded-full border-2 shrink-0 transition-transform ${themeColor === c ? "scale-110 border-blue-500 ring-2 ring-blue-500/30" : "border-transparent"}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
                {(() => {
                  const isCustomColor = !COLORS.includes(themeColor);
                  return (
                    <label
                      title="Pick custom accent color"
                      className={`w-7 h-7 rounded-full border-2 shrink-0 cursor-pointer relative overflow-hidden inline-flex items-center justify-center transition-transform ${
                        isCustomColor
                          ? "scale-110 border-blue-500 ring-2 ring-blue-500/30"
                          : dark
                          ? "border-slate-600"
                          : "border-slate-300"
                      }`}
                      style={{
                        background: isCustomColor
                          ? themeColor
                          : "conic-gradient(from 0deg, #ef4444, #f59e0b, #10b981, #3b82f6, #8b5cf6, #ef4444)",
                      }}
                    >
                      <Palette size={12} className="text-white drop-shadow-xs pointer-events-none" />
                      <input
                        type="color"
                        value={themeColor}
                        onChange={e => setThemeColor(e.target.value)}
                        aria-label="Custom accent color"
                        className="sr-only"
                      />
                    </label>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {editorStep === "sections" && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <button type="button" onClick={() => saveVersion(`${data.name} (Copy ${saves.length + 1})`)} className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${dark ? "border-slate-700" : "bg-white border-slate-200"}`}><Copy size={13} /> Duplicate</button>
              <button type="button" onClick={() => triggerDownload(`${(data.name || "resume").replace(/\s+/g, "_")}.json`, JSON.stringify({ data, templateId, themeColor, fontId, densityId, pageSizeId, photo, showPhoto, showQR, sectionOrder, sectionLabels, customSections }, null, 2), "application/json")} className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${dark ? "border-slate-700" : "bg-white border-slate-200"}`}><FileDown size={13} /> JSON</button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-black">Order &amp; Rename Sections</p>
                <button type="button" onClick={addCustomSection} className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1"><Plus size={13} /> Add Custom</button>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Drag rows or tap ↑ / ↓ to move any section, and edit any title directly.</p>

              <div className="space-y-2">
                {sectionOrder.map((key, idx) => {
                  const isCustom = key.startsWith("custom:");
                  const customId = isCustom ? key.slice(7) : null;
                  const customObj = isCustom ? customSections.find(s => s.id === customId) : null;

                  return (
                    <div
                      key={key}
                      draggable
                      onDragStart={() => setDragIdx(idx)}
                      onDragOver={e => e.preventDefault()}
                      onDrop={() => {
                        if (dragIdx === null || dragIdx === idx) return;
                        setSectionOrder(prev => {
                          const arr = [...prev];
                          const [moved] = arr.splice(dragIdx, 1);
                          arr.splice(idx, 0, moved);
                          return arr;
                        });
                        setDragIdx(null);
                      }}
                      className={`p-2.5 rounded-xl border space-y-2 ${dark ? "bg-slate-800/80 border-slate-700" : "bg-slate-50 border-slate-200"}`}
                    >
                      <div className="flex items-center gap-1.5">
                        <GripVertical size={14} className="text-slate-400 cursor-grab shrink-0" />
                        <input
                          value={isCustom ? (customObj?.title || "") : (sectionLabels[key] || key)}
                          onChange={e => {
                            if (isCustom && customId) {
                              setCustomSections(prev => prev.map(s => s.id === customId ? { ...s, title: e.target.value } : s));
                            } else {
                              setSectionLabels(prev => ({ ...prev, [key]: e.target.value }));
                            }
                          }}
                          className={`flex-1 px-2.5 py-1 rounded-lg border text-xs font-bold ${inputCls}`}
                        />
                        <button type="button" onClick={() => moveSection(idx, -1)} disabled={idx === 0} aria-label="Move up" className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"><ArrowUp size={13} /></button>
                        <button type="button" onClick={() => moveSection(idx, 1)} disabled={idx === sectionOrder.length - 1} aria-label="Move down" className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"><ArrowDown size={13} /></button>
                        {isCustom && customId && (
                          <button type="button" onClick={() => removeCustomSection(customId)} aria-label="Delete custom section" className="p-1 text-slate-400 hover:text-red-500"><Trash2 size={13} /></button>
                        )}
                      </div>
                      {isCustom && customId && (
                        <textarea
                          rows={2}
                          value={customObj?.content || ""}
                          onChange={e => setCustomSections(prev => prev.map(s => s.id === customId ? { ...s, content: e.target.value } : s))}
                          placeholder="Custom section content..."
                          className={`w-full p-2 rounded-lg border text-xs resize-y ${inputCls}`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );

    const handleDownload = (format: "pdf" | "docx" | "txt") => {
      if (!currentTemplateUnlocked) {
        setUpgradeOpen(true);
        return;
      }
      if (format === "pdf") {
        exportDocumentPDF("resume-document", pageSizeId);
      } else if (format === "docx") {
        exportResumeDOCX(data, sectionOrder, sectionLabels, customSections);
        notify("Downloaded Word (.doc)");
      } else {
        triggerDownload(`${(data.name || "resume").replace(/\s+/g, "_")}.txt`, buildPlainTextResume(data, sectionOrder, sectionLabels, customSections), "text/plain;charset=utf-8");
        notify("Downloaded TXT");
      }
    };

    const lockedTitle = !currentTemplateUnlocked
      ? `Upgrade to Bosco Plus or switch to Pure Minimal ATS (Free) to download`
      : undefined;

    return (
      <div className={`print-reset-wrapper flex flex-col h-screen overflow-hidden ${dark ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"}`}>
        {toastEl}
        <UpgradeModal
          open={upgradeOpen}
          onClose={() => setUpgradeOpen(false)}
          templateName={activePreset.name}
          session={session}
        />

        <header className={`h-14 px-3 sm:px-5 border-b flex items-center justify-between gap-2 shrink-0 no-print ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button type="button" onClick={() => setView("landing")} aria-label="Back to home" title="Back to Home" className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-300"><ArrowLeft size={16} /></button>
            <div className="hidden sm:block">
              <p className="text-xs font-black flex items-center gap-1.5">
                {PLATFORM_CONFIG.brandName}
                {session && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">{displayName}</span>}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">{lastSaved ? `Saved ${lastSaved.toLocaleTimeString()}` : "Auto-save active"}</p>
            </div>
            <button type="button" onClick={undo} disabled={!past.length} aria-label="Undo" title="Undo" className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"><Undo2 size={15} /></button>
            <button type="button" onClick={redo} disabled={!future.length} aria-label="Redo" title="Redo" className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"><Redo2 size={15} /></button>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="relative">
              <button type="button" onClick={() => setSavesOpen(!savesOpen)} className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 ${dark ? "border-slate-700" : "border-slate-200"}`}>
                <Cloud size={13} className="text-blue-600 dark:text-blue-400" />
                <span className="hidden md:inline">Versions ({cloudResumes.length + saves.length})</span>
              </button>
              {savesOpen && (
                <div className={`absolute right-0 top-11 w-80 rounded-2xl border shadow-2xl p-4 z-50 space-y-3 ${dark ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200"}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black">Cloud &amp; Local Versions</span>
                    <button type="button" onClick={() => setSavesOpen(false)} aria-label="Close versions menu"><X size={14} /></button>
                  </div>
                  <div className="space-y-2">
                    <input value={saveName} onChange={e => setSaveName(e.target.value)} placeholder="Resume title..." className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputCls}`} />
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={handleSaveToCloud}
                        disabled={cloudSaving}
                        className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-[11px] font-bold flex items-center justify-center gap-1"
                      >
                        <Cloud size={12} /> {cloudSaving ? "Saving..." : "Save to Cloud"}
                      </button>
                      <button
                        type="button"
                        onClick={() => saveVersion()}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 ${dark ? "border-slate-700" : "border-slate-200"}`}
                      >
                        <Save size={12} /> Save Locally
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-2.5">
                    <div className="flex items-center justify-between text-[10px] font-black uppercase text-slate-400">
                      <span>Cloud ({cloudResumes.length}/{entitlements.maxCloudResumes})</span>
                      {!session && <Link href="/login" className="text-blue-600 dark:text-blue-400 hover:underline">Sign In</Link>}
                    </div>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto">
                      {!session ? (
                        <p className="text-[11px] text-slate-400">Sign in to sync resumes across devices.</p>
                      ) : cloudResumes.length === 0 ? (
                        <p className="text-[11px] text-slate-400">No cloud resumes saved yet.</p>
                      ) : (
                        cloudResumes.map(r => (
                          <div key={r.id} className={`flex items-center gap-2 p-2 rounded-xl border text-xs ${dark ? "border-slate-800 bg-slate-800/50" : "border-slate-100 bg-slate-50"}`}>
                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: r.theme_color }} />
                            <div className="flex-1 min-w-0">
                              <p className="font-bold truncate">{r.title}</p>
                              <p className="text-[10px] text-slate-400">{new Date(r.updated_at).toLocaleDateString()}</p>
                            </div>
                            <button type="button" onClick={() => handleLoadCloudResume(r)} className="text-blue-600 dark:text-blue-400 font-bold">Load</button>
                            <button type="button" onClick={() => handleDeleteCloudResume(r.id)} aria-label="Delete cloud resume" className="text-slate-400 hover:text-red-500"><Trash2 size={12} /></button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-2.5">
                    <p className="text-[10px] font-black uppercase text-slate-400">Browser Drafts ({saves.length})</p>
                    <div className="space-y-1.5 max-h-32 overflow-y-auto">
                      {saves.length === 0 && <p className="text-[11px] text-slate-400">No local versions saved.</p>}
                      {saves.map(s => (
                        <div key={s.id} className={`flex items-center gap-2 p-2 rounded-xl border text-xs ${dark ? "border-slate-800 bg-slate-800/50" : "border-slate-100 bg-slate-50"}`}>
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.themeColor }} />
                          <div className="flex-1 min-w-0"><p className="font-bold truncate">{s.name}</p><p className="text-[10px] text-slate-400">{new Date(s.savedAt).toLocaleDateString()}</p></div>
                          <button type="button" onClick={() => { dispatchHistory({ type: "SET_ALL", data: s.data, recordHistory: true }); setJobTitleManuallyEdited(Boolean(s.data.jobTitle && s.data.jobTitle !== s.data.role)); setTemplateId(s.template); setThemeColor(s.themeColor); setFontId(s.fontFamily || "sans"); setDensityId(s.density || "balanced"); setPageSizeId(s.pageSize || "a4"); if (s.photo !== undefined) setPhoto(s.photo); if (typeof s.showPhoto === "boolean") setShowPhoto(s.showPhoto); if (typeof s.showQR === "boolean") setShowQR(s.showQR); if (s.sectionOrder) setSectionOrder(s.sectionOrder); if (s.sectionLabels) setSectionLabels(s.sectionLabels); setCustomSections(s.customSections || []); setSavesOpen(false); notify(`Loaded "${s.name}"`); }} className="text-blue-600 dark:text-blue-400 font-bold">Load</button>
                          <button type="button" onClick={() => deleteVersion(s.id)} aria-label="Delete local version" className="text-slate-400 hover:text-red-500"><Trash2 size={12} /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <button type="button" onClick={() => setView("cover-letter")} className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold ${dark ? "border-slate-700" : "border-slate-200"}`}><FileText size={13} /> <span className="hidden sm:inline">Letter</span></button>
            <button type="button" onClick={() => handleDownload("docx")} title={lockedTitle || "Download Word (.doc)"} className={`hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold ${dark ? "border-slate-700" : "border-slate-200"}`}>
              {!currentTemplateUnlocked && <Lock size={11} className="text-amber-500" />} DOCX
            </button>
            <button type="button" onClick={() => handleDownload("txt")} title={lockedTitle || "Download plain-text (.txt)"} className={`hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold ${dark ? "border-slate-700" : "border-slate-200"}`}>
              {!currentTemplateUnlocked && <Lock size={11} className="text-amber-500" />} TXT
            </button>
            <button type="button" onClick={() => handleDownload("pdf")} title={lockedTitle || "Export PDF"} className={`px-3 py-1.5 rounded-lg text-white text-xs font-bold flex items-center gap-1 ${currentTemplateUnlocked ? "bg-blue-600 hover:bg-blue-700" : "bg-amber-600 hover:bg-amber-700"}`}>
              {currentTemplateUnlocked ? <Download size={13} /> : <Lock size={13} />} PDF
            </button>
            <button type="button" onClick={toggleDark} aria-label="Toggle dark mode" title={dark ? "Switch to light mode" : "Switch to dark mode"} className={`p-2 rounded-lg border ${dark ? "border-slate-700 text-amber-400" : "border-slate-200 text-slate-600"}`}>{dark ? <Sun size={14} /> : <Moon size={14} />}</button>
          </div>
        </header>

        <div className={`md:hidden grid grid-cols-3 border-b no-print ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
          {[{ id: "edit", label: "Edit" }, { id: "preview", label: "Preview" }, { id: "tools", label: `ATS & AI (${checklist.passed}/${checklist.total})` }].map(t => (
            <button key={t.id} type="button" onClick={() => setMobilePane(t.id as any)} className={`py-2.5 text-xs font-bold border-b-2 ${mobilePane === t.id ? "border-blue-600 text-blue-600 dark:text-blue-400" : "border-transparent text-slate-500 dark:text-slate-400"}`}>{t.label}</button>
          ))}
        </div>

        <div className="print-reset-wrapper flex-1 flex overflow-hidden">
          <aside className={`${mobilePane === "edit" ? "flex w-full" : "hidden"} ${editorSidebarOpen ? "md:flex md:w-[350px] lg:w-[375px]" : "md:hidden"} flex-col border-r overflow-y-auto p-4 sm:p-5 shrink-0 no-print ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
            {editorFormBody}
          </aside>

          <main className={`print-reset-wrapper ${mobilePane === "preview" ? "flex w-full" : "hidden"} md:flex flex-1 flex-col min-w-0 overflow-hidden ${dark ? "bg-slate-950" : "bg-slate-200/70"}`}>
            <ScaledDocumentCanvas
              pageSizeId={pageSizeId}
              dark={dark}
              leftSidebarOpen={editorSidebarOpen}
              onToggleLeftSidebar={() => setEditorSidebarOpen(prev => !prev)}
              leftSidebarLabel="Editor"
              rightSidebarOpen={toolsOpen}
              onToggleRightSidebar={() => setToolsOpen(prev => !prev)}
              rightSidebarLabel="ATS & AI"
            >
              <ResumeRenderer
                data={data} preset={activePreset} themeColor={themeColor} photo={photo} showPhoto={showPhoto}
                sectionOrder={sectionOrder} customSections={customSections} showQR={showQR}
                labels={sectionLabels} fontStack={fontStack} densityId={densityId} pageSizeId={pageSizeId}
              />
            </ScaledDocumentCanvas>
          </main>

          <aside className={`${mobilePane === "tools" ? "flex w-full" : "hidden"} md:flex flex-col border-l shrink-0 no-print transition-all ${toolsOpen ? "md:w-[310px]" : "md:w-12"} ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
            <button type="button" onClick={() => setToolsOpen(!toolsOpen)} aria-label={toolsOpen ? "Collapse ATS & AI Assistant" : "Expand ATS & AI Assistant"} title={toolsOpen ? "Collapse ATS & AI Assistant" : "Expand ATS & AI Assistant"} className={`hidden md:flex items-center justify-between px-3.5 py-3 border-b text-xs font-bold ${dark ? "border-slate-800 bg-slate-800/40" : "border-slate-200 bg-slate-50"}`}>
              {toolsOpen ? <><span className="flex items-center gap-1.5"><Sparkles size={13} className="text-blue-600 dark:text-blue-400" /> ATS &amp; AI Assistant</span><ChevronRight size={15} className="text-slate-400" /></> : <Sparkles size={16} className="text-blue-600 dark:text-blue-400 mx-auto" />}
            </button>
            {(toolsOpen || mobilePane === "tools") && (
              <div className="flex-1 overflow-hidden">
                <AssistantDrawer
                  data={data}
                  templatePreset={activePreset}
                  customSections={customSections}
                  onUpdate={update}
                  dark={dark}
                  aiRemaining={aiRemaining}
                  aiLimit={entitlements.dailyAiCredits}
                  planName={entitlements.name}
                  onConsumeAiCredit={handleConsumeAiCredit}
                />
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
  const handleCoverLetterDownload = (format: "pdf" | "docx" | "txt") => {
    if (!currentTemplateUnlocked) {
      setUpgradeOpen(true);
      return;
    }
    if (format === "pdf") {
      exportDocumentPDF("cover-letter-document", pageSizeId);
    } else if (format === "docx") {
      const html = `<h1>${stripMarkdown(data.name)}</h1><p>${stripMarkdown(data.openingParagraph)}</p><p>${stripMarkdown(data.bodyParagraph1)}</p><p>${stripMarkdown(data.bodyParagraph2)}</p><p>${stripMarkdown(data.closingParagraph)}</p>`;
      triggerDownload(`${(data.name || "cover_letter").replace(/\s+/g, "_")}_letter.doc`, buildWordDocHtml(data.name, html), "application/msword");
      notify("Downloaded DOCX");
    } else {
      const txt = `${data.name}\n${data.role}\n${data.email} | ${data.phone}\n\n${data.date}\n\nDear ${data.hiringManager},\n\n${data.openingParagraph}\n\n${data.bodyParagraph1}\n\n${data.bodyParagraph2}\n\n${data.closingParagraph}\n\nSincerely,\n${data.name}\n`;
      triggerDownload(`${(data.name || "cover_letter").replace(/\s+/g, "_")}_letter.txt`, txt, "text/plain;charset=utf-8");
      notify("Downloaded TXT");
    }
  };

  const clLockedTitle = !currentTemplateUnlocked
    ? `Locked because "${activePreset.name}" (Plus) is selected — upgrade to Bosco Plus or switch to Pure Minimal ATS (Free)`
    : undefined;

  return (
    <div className={`print-reset-wrapper flex flex-col h-screen overflow-hidden ${dark ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"}`}>
      {toastEl}
      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        templateName={activePreset.name}
        session={session}
      />

      <header className={`h-14 px-3 sm:px-5 border-b flex items-center justify-between gap-2 shrink-0 no-print ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setView("editor")} className="flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"><ArrowLeft size={15} /> Resume</button>
          <span className="text-sm font-black">Cover Letter</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={generateCoverLetterFromResume}
            aria-label="Auto-fill cover letter from resume"
            title="Auto-fill cover letter paragraphs from your resume details"
            className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Wand2 size={13} /> <span>Auto-Fill</span>
          </button>
          <button
            type="button"
            onClick={() => handleCoverLetterDownload("docx")}
            title={clLockedTitle || "Download Word (.doc)"}
            className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold ${dark ? "border-slate-700" : "border-slate-200"}`}
          >
            {!currentTemplateUnlocked && <Lock size={11} className="text-amber-500" />} DOCX
          </button>
          <button
            type="button"
            onClick={() => handleCoverLetterDownload("txt")}
            title={clLockedTitle || "Download plain-text (.txt)"}
            className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold ${dark ? "border-slate-700" : "border-slate-200"}`}
          >
            {!currentTemplateUnlocked && <Lock size={11} className="text-amber-500" />} TXT
          </button>
          <button
            type="button"
            onClick={() => handleCoverLetterDownload("pdf")}
            title={clLockedTitle || "Export PDF"}
            className={`px-3 py-1.5 rounded-lg text-white text-xs font-bold flex items-center gap-1 ${currentTemplateUnlocked ? "bg-blue-600 hover:bg-blue-700" : "bg-amber-600 hover:bg-amber-700"}`}
          >
            {currentTemplateUnlocked ? <Download size={13} /> : <Lock size={13} />} PDF
          </button>
          <button type="button" onClick={toggleDark} aria-label="Toggle dark mode" title={dark ? "Switch to light mode" : "Switch to dark mode"} className={`p-2 rounded-lg border ${dark ? "border-slate-700 text-amber-400" : "border-slate-200 text-slate-600"}`}>{dark ? <Sun size={14} /> : <Moon size={14} />}</button>
        </div>
      </header>

      <div className={`md:hidden grid grid-cols-2 border-b no-print ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
        <button
          type="button"
          onClick={() => setClMobilePane("edit")}
          className={`py-2.5 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 ${clMobilePane === "edit" ? "border-blue-600 text-blue-600 dark:text-blue-400" : "border-transparent text-slate-500 dark:text-slate-400"}`}
        >
          <Edit3 size={13} /> Edit Letter
        </button>
        <button
          type="button"
          onClick={() => setClMobilePane("preview")}
          className={`py-2.5 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 ${clMobilePane === "preview" ? "border-blue-600 text-blue-600 dark:text-blue-400" : "border-transparent text-slate-500 dark:text-slate-400"}`}
        >
          <Eye size={13} /> Live Preview
        </button>
      </div>

      <div className="print-reset-wrapper flex-1 flex overflow-hidden">
        <aside className={`${clMobilePane === "edit" ? "flex w-full" : "hidden"} ${clSidebarOpen ? "md:flex md:w-[390px]" : "md:hidden"} flex-col border-r overflow-y-auto p-4 sm:p-5 space-y-3.5 shrink-0 no-print ${dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
          {!currentTemplateUnlocked && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 text-[11px] text-amber-900 dark:text-amber-200 space-y-2">
              <div className="flex items-start gap-2">
                <Crown size={14} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <div>
                  <p className="font-bold">Exports Locked on Plus Template</p>
                  <p>
                    Your active resume template is <strong>{activePreset.name}</strong> (Plus). Unlock DOCX, TXT &amp; PDF exports with Bosco Plus, or switch to <strong>Pure Minimal ATS</strong> (Free).
                  </p>
                </div>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setUpgradeOpen(true)}
                  className="flex-1 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-[11px]"
                >
                  Unlock Exports
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const freePreset = RESUME_TEMPLATES.find(t => t.id === "minimal-ats");
                    if (freePreset) selectTemplate(freePreset);
                    notify("Switched to Pure Minimal ATS (Free) — exports unlocked");
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/40 font-bold text-[11px]"
                >
                  Use Free
                </button>
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-bold mb-1.5">Layout</p>
            <div className="grid grid-cols-3 gap-1.5">
              {CL_TEMPLATES.map(t => (
                <button key={t.id} type="button" onClick={() => setClTemplate(t.id)} className={`py-1.5 rounded-lg text-xs font-bold border ${clTemplate === t.id ? "bg-blue-600 text-white border-blue-600" : (dark ? "border-slate-700" : "border-slate-200")}`}>{t.label}</button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div><label className="block text-xs font-bold mb-1">Hiring Manager</label><input value={data.hiringManager} onChange={e => update("hiringManager", e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`} /></div>
            <div><label className="block text-xs font-bold mb-1">Company</label><input value={data.companyName} onChange={e => update("companyName", e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`} /></div>
            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <label className="block text-xs font-bold">Target Role</label>
                {jobTitleManuallyEdited && data.jobTitle !== data.role ? (
                  <button
                    type="button"
                    onClick={() => {
                      setJobTitleManuallyEdited(false);
                      dispatchHistory({ type: "UPDATE_FIELD", key: "jobTitle", value: data.role });
                    }}
                    title="Sync back to Resume Target Title / Role"
                    className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-0.5"
                  >
                    <RotateCcw size={10} /> Sync
                  </button>
                ) : (
                  <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">Synced</span>
                )}
              </div>
              <input value={data.jobTitle} onChange={e => update("jobTitle", e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`} />
            </div>
            <div><label className="block text-xs font-bold mb-1">Date</label><input value={data.date} onChange={e => update("date", e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`} /></div>
          </div>
          {([["Opening", "openingParagraph"], ["Background & Fit", "bodyParagraph1"], ["Relevant Work", "bodyParagraph2"], ["Closing", "closingParagraph"]] as [string, keyof ResumeData][]).map(([lbl, key]) => (
            <div key={key}><label className="block text-xs font-bold mb-1">{lbl}</label><textarea rows={3} value={data[key]} onChange={e => update(key, e.target.value)} className={`w-full p-2.5 rounded-xl border text-xs leading-relaxed resize-y ${inputCls}`} /></div>
          ))}
          <button
            type="button"
            onClick={() => setClMobilePane("preview")}
            className="md:hidden w-full py-3 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Eye size={14} /> Preview Cover Letter
          </button>
        </aside>
        <main className={`print-reset-wrapper ${clMobilePane === "preview" ? "flex w-full" : "hidden"} md:flex flex-1 flex-col min-w-0 overflow-hidden ${dark ? "bg-slate-950" : "bg-slate-200/70"}`}>
          <ScaledDocumentCanvas
            pageSizeId={pageSizeId}
            dark={dark}
            leftSidebarOpen={clSidebarOpen}
            onToggleLeftSidebar={() => setClSidebarOpen(prev => !prev)}
            leftSidebarLabel="Form"
          >
            <CoverLetterRenderer data={data} template={clTemplate} themeColor={themeColor} photo={photo} showPhoto={showPhoto} fontStack={fontStack} pageSizeId={pageSizeId} />
          </ScaledDocumentCanvas>
        </main>
      </div>
    </div>
  );
}
