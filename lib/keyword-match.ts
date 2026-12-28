export interface KeywordMatchAnalysis {
  hasJobDesc: boolean;
  matchPct: number | null;
  matched: string[];
  missing: string[];
  total: number;
}

export type RequirementFitGrade = "Needs work" | "Good" | "Strong";

export interface RequirementFitRow {
  id: "role" | "skills" | "experience";
  label: string;
  score: number;
  grade: RequirementFitGrade;
  detail: string;
}

export interface TailoringResumeInput {
  role?: string;
  summary?: string;
  experience?: string;
  projects?: string;
  skills?: string;
  education?: string;
  certifications?: string;
  achievements?: string;
  languages?: string;
  customText?: string;
}

export interface JobTailoringAnalysis {
  hasJobDesc: boolean;
  keywordAnalysis: KeywordMatchAnalysis;
  fitBreakdown: RequirementFitRow[];
  overallMatchPct: number | null;
}

// Curated multi-word & special-syntax tech/domain phrases preserved with exact display casing.
// Ordered longest-first at runtime so "Power BI" matches before "Power", and "Next.js" stays intact.
const KNOWN_PHRASES: readonly string[] = [
  // Multi-word analytics, data & BI
  "Power BI",
  "Google Sheets",
  "Google Analytics",
  "Google Workspace",
  "Google Cloud",
  "Looker Studio",
  "Microsoft Excel",
  "Microsoft Office",
  "Microsoft Word",
  "Microsoft Azure",
  "Data Analysis",
  "Data Analytics",
  "Data Visualization",
  "Data Modeling",
  "Data Engineering",
  "Data Cleaning",
  "Data Validation",
  "Data Governance",
  "Data Quality",
  "Data Warehousing",
  "Business Intelligence",
  "Statistical Analysis",
  "Predictive Modeling",
  "A/B Testing",
  "KPI Reporting",
  "KPI Dashboards",
  "Executive Reporting",
  "Executive Dashboards",
  "Stakeholder Reporting",
  "Market Research",
  "Market Intelligence",
  // AI & Machine Learning
  "Machine Learning",
  "Deep Learning",
  "Natural Language Processing",
  "Computer Vision",
  "Artificial Intelligence",
  "Large Language Models",
  "Prompt Engineering",
  // Web, Software & Cloud
  "Next.js",
  "Node.js",
  "React.js",
  "Vue.js",
  "Nuxt.js",
  "Express.js",
  "Three.js",
  "ASP.NET",
  ".NET",
  "C++",
  "C#",
  "CI/CD",
  "UI/UX",
  "REST API",
  "RESTful API",
  "Tailwind CSS",
  "HTML5",
  "CSS3",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "GraphQL",
  "TypeScript",
  "JavaScript",
  "Python",
  "SQL",
  "NoSQL",
  "React",
  "Docker",
  "Kubernetes",
  "Terraform",
  "GitHub",
  "Git",
  "AWS",
  "GCP",
  "Azure",
  "Supabase",
  "Firebase",
  "Tableau",
  "Make.com",
  "Zapier",
  "WordPress",
  "Mailchimp",
  "Figma",
  "Jira",
  "Salesforce",
  "HubSpot",
  "SAP",
  "QuickBooks",
  "Cloud Architecture",
  "System Design",
  "Distributed Systems",
  "Version Control",
  "Unit Testing",
  "Automated Testing",
  "Quality Assurance",
  "Site Reliability",
  "Information Security",
  "Network Security",
  "Workflow Automation",
  // Management, Operations, Finance & Business
  "Project Management",
  "Program Management",
  "Product Management",
  "Operations Management",
  "Change Management",
  "Stakeholder Management",
  "Vendor Management",
  "Risk Management",
  "Budget Management",
  "Inventory Management",
  "Account Management",
  "Performance Management",
  "Process Improvement",
  "Supply Chain",
  "Financial Modeling",
  "Financial Analysis",
  "Financial Reporting",
  "Internal Audit",
  "Accounts Payable",
  "Accounts Receivable",
  "Cash Flow",
  "Business Development",
  "Customer Success",
  "Client Relations",
  "Sales Operations",
  "Digital Marketing",
  "Content Strategy",
  "Social Media",
  "Email Marketing",
  "User Research",
  "Design Systems",
  "Responsive Design",
  "Strategic Planning",
  "Team Leadership",
  "Cross-Functional Collaboration",
  "Technical Writing",
  "Public Speaking",
  "Problem Solving",
  "Critical Thinking",
  // NGO, Health, HR & Engineering
  "Monitoring & Evaluation",
  "Grant Writing",
  "Impact Assessment",
  "Public Health",
  "Clinical Research",
  "Patient Care",
  "Human Resources",
  "Talent Acquisition",
  "Electrical Safety",
  "Circuit Diagnostics",
  "Embedded Systems",
  "Solar PV",
  "Agile Scrum",
  // Short acronyms that carry strong ATS weight
  "KPI",
  "KPIs",
  "OKR",
  "OKRs",
  "ROI",
  "CRM",
  "ERP",
  "ETL",
  "ELT",
  "SEO",
  "SEM",
  "SOP",
  "IFRS",
  "GAAP",
  "P&L",
  "SaaS",
  "B2B",
  "B2C",
  "API",
  "APIs",
  "PMP",
  "CPA",
  "ACCA",
  "OSHA",
  "HIPAA",
  "GDPR",
  "M&E",
  "Excel",
  "Scrum",
  "Agile",
  "DevOps",
  "Cybersecurity",
];

// Single-word uppercase/special acronyms map for nice display formatting
const CANONICAL_CASE_MAP = new Map<string, string>(
  KNOWN_PHRASES.map((phrase) => [phrase.toLowerCase(), phrase])
);

const SORTED_KNOWN_PHRASES = [...KNOWN_PHRASES].sort((a, b) => b.length - a.length);

// Filler & stop words ignored when extracting unigrams from job descriptions
const KEYWORD_STOP_WORDS = new Set([
  // Common English stop words
  "about", "above", "after", "again", "against", "all", "also", "and", "any", "are",
  "because", "been", "before", "being", "below", "between", "both", "but", "can",
  "could", "did", "does", "doing", "down", "during", "each", "few", "for", "from",
  "further", "had", "has", "have", "having", "her", "here", "hers", "herself", "him",
  "himself", "his", "how", "into", "its", "itself", "just", "more", "most", "must",
  "myself", "need", "nor", "not", "now", "off", "once", "only", "other", "our",
  "ours", "ourselves", "out", "over", "own", "per", "same", "she", "should", "some",
  "such", "than", "that", "the", "their", "theirs", "them", "themselves", "then",
  "there", "these", "they", "this", "those", "through", "too", "under", "until",
  "very", "was", "were", "what", "when", "where", "which", "while", "who", "whom",
  "why", "will", "with", "would", "you", "your", "yours", "yourself",
  // Job-posting filler words & generic adjectives/verbs
  "skilled", "skill", "skills", "year", "years", "month", "months", "looking", "seek",
  "seeking", "hire", "hiring", "join", "joining", "role", "roles", "team", "teams",
  "company", "organization", "position", "job", "career", "opportunity", "opportunities",
  "experience", "experienced", "ideal", "candidate", "candidates", "applicant", "applicants",
  "strong", "ability", "abilities", "including", "include", "includes", "help", "helping",
  "make", "making", "within", "across", "using", "used", "use", "via", "based",
  "work", "working", "worked", "works", "build", "building", "built", "support",
  "supporting", "drive", "driving", "ensure", "ensuring", "great", "good", "well",
  "new", "high", "best", "key", "core", "various", "multiple", "complex", "related",
  "responsibilities", "responsibility", "requirements", "requirement", "qualifications",
  "qualification", "preferred", "required", "plus", "apply", "equal", "employer",
  "proven", "track", "record", "background", "knowledge", "understanding", "familiarity",
  "proficiency", "proficient", "excellent", "outstanding", "passionate", "motivated",
  "detail", "oriented", "fast", "paced", "dynamic", "collaborative", "environment",
  "hands", "end", "day", "full", "time", "part", "hybrid", "onsite", "remote",
  "salary", "benefits", "competitive", "bonus", "location", "office", "minimum",
  "degree", "bachelor", "master", "equivalent", "field", "someone", "bring", "deliver",
  "delivering", "manage", "managing", "lead", "leading", "develop", "developing",
  "create", "creating", "maintain", "maintaining", "improve", "improving", "collaborate",
  "collaborating", "partner", "partnering", "communicate", "communicating", "present",
  "presenting", "identify", "identifying", "solve", "solving", "practices", "practice",
  "senior", "junior", "mid", "level", "entry", "manager", "specialist", "associate",
  "intern", "internship", "staff", "principal", "director", "head", "lead", "member",
  "members", "people", "person", "individual", "business", "company", "client", "clients",
  "customer", "customers", "internal", "external", "daily", "weekly", "monthly",
  "quarterly", "annual", "timely", "accurate", "clear", "effective", "efficient",
  "actionable", "reliable", "structured", "practical", "solid", "deep", "broad",
  "relevant", "similar", "demonstrated", "committed", "dedicated", "focused", "driven",
  "ready", "eager", "willing", "able", "perform", "performing", "assist", "assisting",
  "provide", "providing", "review", "reviewing", "prepare", "preparing", "run",
  "running", "handle", "handling", "take", "taking", "keep", "keeping", "turn",
  "turning", "translate", "translating", "compile", "compiling", "track", "tracking",
  "monitor", "monitoring", "analyze", "analyzing", "report", "reports",
  "know", "knowing", "known", "understand", "write", "writing", "written", "want",
  "wants", "needs", "needed", "like", "raw", "decision", "decisions", "bonus",
  "ideal", "great", "every", "first", "next", "part", "real", "best", "top",
]);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildPhraseRegex(phrase: string): RegExp {
  const escaped = escapeRegex(phrase).replace(/\s+/g, "\\s+");
  const startsWord = /^[A-Za-z0-9]/.test(phrase);
  const endsWord = /[A-Za-z0-9]$/.test(phrase);
  const prefix = startsWord ? "(?<![A-Za-z0-9])" : "(?<!\\S)";
  const suffix = endsWord ? "(?![A-Za-z0-9])" : "(?!\\S)";
  return new RegExp(`${prefix}${escaped}${suffix}`, "gi");
}

/**
 * Strips leading and trailing punctuation from a raw word while keeping
 * meaningful internal symbols (e.g., Next.js, C++, C#, .NET, CI/CD, A/B).
 */
export function cleanToken(raw: string): string {
  if (!raw) return "";
  let token = raw.trim();
  // Preserve leading dot only for .NET
  const isDotNet = /^\.net\b/i.test(token);
  token = token.replace(/^[\s"'`(\[{<•▪◦‣–—/\\:;,!?]+/, "");
  if (!isDotNet) {
    token = token.replace(/^\.+/, "");
  }
  // Preserve trailing + or # for C++, C#, F#
  token = token.replace(/[\s"'`)\]}>.,:;!?/\\–—-]+$/, "");
  return token;
}

function formatKeywordDisplay(raw: string): string {
  const lower = raw.toLowerCase();
  const known = CANONICAL_CASE_MAP.get(lower);
  if (known) return known;
  // Preserve mixed/uppercase tech casing if input had intentional caps (e.g. PyTorch, GraphQL)
  if (/[A-Z]/.test(raw) && !/^[A-Z]+$/.test(raw)) return raw;
  if (raw.length <= 4 && /^[A-Z0-9]+$/.test(raw)) return raw;
  return raw
    .split(/\s+/)
    .map((part) => (part.length > 0 ? part[0].toUpperCase() + part.slice(1).toLowerCase() : part))
    .join(" ");
}

/**
 * Checks whether a resume text mentions a keyword/phrase, with boundary-aware matching
 * and simple singular/plural tolerance (e.g., Dashboard / Dashboards, KPI / KPIs).
 */
export function resumeHasKeyword(resumeText: string, keyword: string): boolean {
  const text = resumeText || "";
  const kw = keyword.trim();
  if (!text || !kw) return false;

  if (buildPhraseRegex(kw).test(text)) return true;

  // Allow singular/plural equivalence on the final word (e.g., KPIs <-> KPI, Dashboards <-> Dashboard)
  if (kw.length >= 4 && /s$/i.test(kw) && !/(ss|us|is|js)$/i.test(kw)) {
    const singular = kw.slice(0, -1);
    if (buildPhraseRegex(singular).test(text)) return true;
  } else if (kw.length >= 3 && /[a-z0-9]$/i.test(kw) && !/(s|js)$/i.test(kw)) {
    const plural = `${kw}s`;
    if (buildPhraseRegex(plural).test(text)) return true;
  }

  return false;
}

/**
 * Extracts clean, deduplicated, punctuation-free job description keywords & multi-word phrases.
 */
export function extractJobKeywords(jobDescription: string, limit = 14): string[] {
  const jd = (jobDescription || "").trim();
  if (!jd) return [];

  const phraseCounts = new Map<string, { display: string; count: number; isKnown: boolean }>();
  const coveredWords = new Set<string>();

  // 1. Detect curated multi-word & special-syntax phrases first (longest first)
  let maskedJd = jd;
  for (const phrase of SORTED_KNOWN_PHRASES) {
    const rx = buildPhraseRegex(phrase);
    const matches = maskedJd.match(rx);
    if (matches && matches.length > 0) {
      const key = phrase.toLowerCase();
      const existing = phraseCounts.get(key);
      phraseCounts.set(key, {
        display: phrase,
        count: (existing?.count || 0) + matches.length,
        isKnown: true,
      });
      // Mask matched span so sub-words (e.g. "Power" & "BI") aren't double-counted
      maskedJd = maskedJd.replace(rx, " ");
      if (phrase.includes(" ")) {
        for (const part of phrase.toLowerCase().split(/\s+/)) {
          coveredWords.add(part);
        }
      }
    }
  }

  // 2. Extract remaining clean unigrams from non-matched text
  const rawWords = maskedJd.split(/[\s,;|/()[\]{}]+/);
  const unigramCounts = new Map<string, { raw: string; count: number }>();

  for (const rawWord of rawWords) {
    const cleaned = cleanToken(rawWord);
    if (!cleaned) continue;
    const lower = cleaned.toLowerCase();

    // Reject numbers, overly short fragments, filler words, or sub-words of already-matched phrases
    if (lower.length < 3) continue;
    if (/^\d+(?:\.\d+)?%?$/.test(lower)) continue;
    if (KEYWORD_STOP_WORDS.has(lower)) continue;
    if (coveredWords.has(lower)) continue;
    if (!/[a-z]/i.test(lower)) continue;
    // Reject leftover URLs/emails
    if (lower.includes("@") || lower.startsWith("http") || lower.startsWith("www.")) continue;

    const existing = unigramCounts.get(lower);
    unigramCounts.set(lower, {
      raw: existing?.raw || cleaned,
      count: (existing?.count || 0) + 1,
    });
  }

  for (const [key, info] of unigramCounts.entries()) {
    if (!phraseCounts.has(key)) {
      phraseCounts.set(key, {
        display: formatKeywordDisplay(info.raw),
        count: info.count,
        isKnown: false,
      });
    }
  }

  // 3. Rank: known skills/tools/multi-word phrases prioritized, then frequency, then phrase length
  const ranked = Array.from(phraseCounts.values())
    .sort((a, b) => {
      if (a.isKnown !== b.isKnown) return a.isKnown ? -1 : 1;
      const aMulti = a.display.includes(" ") ? 1 : 0;
      const bMulti = b.display.includes(" ") ? 1 : 0;
      if (a.count !== b.count) return b.count - a.count;
      if (aMulti !== bMulti) return bMulti - aMulti;
      return b.display.length - a.display.length;
    })
    .map((item) => item.display);

  // Final case-insensitive deduplication
  const seen = new Set<string>();
  const result: string[] = [];
  for (const term of ranked) {
    const norm = term.toLowerCase();
    if (seen.has(norm)) continue;
    seen.add(norm);
    result.push(term);
    if (result.length >= limit) break;
  }

  return result;
}

/**
 * Shared keyword overlap analyzer used by both /resume-checker and the Editor's ATS/Tailor panel.
 */
export function analyzeJobKeywords(
  resumeText: string,
  jobDescription: string,
  limit = 14
): KeywordMatchAnalysis {
  const jd = (jobDescription || "").trim();
  if (!jd) {
    return { hasJobDesc: false, matchPct: null, matched: [], missing: [], total: 0 };
  }

  const keywords = extractJobKeywords(jd, limit);
  const matched = keywords.filter((kw) => resumeHasKeyword(resumeText, kw));
  const missing = keywords.filter((kw) => !resumeHasKeyword(resumeText, kw));
  const matchPct = keywords.length > 0 ? Math.round((matched.length / keywords.length) * 100) : 0;

  return {
    hasJobDesc: true,
    matchPct,
    matched,
    missing,
    total: keywords.length,
  };
}

/**
 * Cleanly appends one or more skill terms to a comma-separated skills string without duplicates.
 */
export function appendSkillsToList(existingSkills: string, skillsToAdd: string[]): string {
  const current = (existingSkills || "")
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const existingLower = new Set(current.map((s) => s.toLowerCase()));
  const next = [...current];

  for (const raw of skillsToAdd) {
    const cleaned = raw.trim();
    if (!cleaned) continue;
    const lower = cleaned.toLowerCase();
    if (!existingLower.has(lower)) {
      existingLower.add(lower);
      next.push(cleaned);
    }
  }

  return next.join(", ");
}

function gradeRequirement(score: number): RequirementFitGrade {
  if (score >= 75) return "Strong";
  if (score >= 45) return "Good";
  return "Needs work";
}

/**
 * Full Job Tailoring analysis for the Editor's right panel:
 * - Shared keyword match % + matched/missing pills
 * - 3-row Requirements Fit Breakdown (Title/Role Alignment, Core Skills Coverage, Experience Relevance)
 */
export function analyzeJobTailoring(
  input: TailoringResumeInput,
  jobDescription: string,
  limit = 14
): JobTailoringAnalysis {
  const jd = (jobDescription || "").trim();
  if (!jd) {
    return {
      hasJobDesc: false,
      keywordAnalysis: { hasJobDesc: false, matchPct: null, matched: [], missing: [], total: 0 },
      fitBreakdown: [],
      overallMatchPct: null,
    };
  }

  const fullResumeText = [
    input.role,
    input.summary,
    input.experience,
    input.projects,
    input.skills,
    input.education,
    input.certifications,
    input.achievements,
    input.languages,
    input.customText,
  ]
    .filter(Boolean)
    .join(" ");

  const keywordAnalysis = analyzeJobKeywords(fullResumeText, jd, limit);

  // 1. Title / Role Alignment
  const roleText = (input.role || "").trim();
  const roleTokens = roleText
    .split(/[\s/,&-]+/)
    .map((w) => cleanToken(w).toLowerCase())
    .filter((w) => w.length >= 3 && !KEYWORD_STOP_WORDS.has(w));
  const jdHead = jd.slice(0, 320);
  let roleScore = 0;
  let roleDetail = "Add a target role title in Profile to check alignment.";
  if (roleText) {
    if (resumeHasKeyword(jd, roleText)) {
      roleScore = 100;
      roleDetail = `Your title "${roleText}" directly matches the job posting.`;
    } else if (roleTokens.length > 0) {
      const matchedRoleTokens = roleTokens.filter(
        (t) => resumeHasKeyword(jdHead, t) || resumeHasKeyword(jd, t)
      );
      const ratio = matchedRoleTokens.length / roleTokens.length;
      roleScore = Math.round(Math.min(100, ratio * 85 + (matchedRoleTokens.length > 0 ? 15 : 0)));
      roleDetail =
        matchedRoleTokens.length > 0
          ? `Partial match with your title "${roleText}" (${matchedRoleTokens.length}/${roleTokens.length} title terms).`
          : `Your title "${roleText}" is not mentioned verbatim in this job description.`;
    } else {
      roleScore = 30;
      roleDetail = `Consider sharpening your title "${roleText}" to mirror the role.`;
    }
  }

  // 2. Core Skills Coverage
  const skillsText = `${input.skills || ""} ${input.certifications || ""}`;
  const keywords = [...keywordAnalysis.matched, ...keywordAnalysis.missing];
  const skillsMatchedCount = keywords.filter((kw) => resumeHasKeyword(skillsText, kw)).length;
  const totalKeywords = keywordAnalysis.total;
  const skillsCoveragePct =
    totalKeywords > 0
      ? Math.round((keywordAnalysis.matched.length / totalKeywords) * 100)
      : 0;
  const skillsDetail =
    totalKeywords > 0
      ? `${keywordAnalysis.matched.length}/${totalKeywords} job terms covered (${skillsMatchedCount} listed in Skills).`
      : "Paste a more detailed job description to extract core skills.";

  // 3. Experience Relevance
  const experienceCorpus = [input.summary, input.experience, input.projects, input.achievements]
    .filter(Boolean)
    .join(" ");
  const expMatchedCount = keywords.filter((kw) => resumeHasKeyword(experienceCorpus, kw)).length;
  const expHasBullets = /[•▪◦‣]|^\s*[-*]\s+/m.test(input.experience || "");
  const expBasePct = totalKeywords > 0 ? Math.round((expMatchedCount / totalKeywords) * 100) : 0;
  const expScore = Math.min(100, expBasePct + (expHasBullets && expMatchedCount > 0 ? 10 : 0));
  const expDetail =
    totalKeywords > 0
      ? `${expMatchedCount}/${totalKeywords} target terms appear in your summary, experience, or projects.`
      : "Add bullet points describing relevant work and tools.";

  const fitBreakdown: RequirementFitRow[] = [
    {
      id: "role",
      label: "Title / Role Alignment",
      score: roleScore,
      grade: gradeRequirement(roleScore),
      detail: roleDetail,
    },
    {
      id: "skills",
      label: "Core Skills Coverage",
      score: skillsCoveragePct,
      grade: gradeRequirement(skillsCoveragePct),
      detail: skillsDetail,
    },
    {
      id: "experience",
      label: "Experience Relevance",
      score: expScore,
      grade: gradeRequirement(expScore),
      detail: expDetail,
    },
  ];

  return {
    hasJobDesc: true,
    keywordAnalysis,
    fitBreakdown,
    overallMatchPct: keywordAnalysis.matchPct,
  };
}

export const SAMPLE_JOB_DESCRIPTION = `Data Analyst — Growth & Operations
We are looking for a skilled Data Analyst with 2+ years of experience. You will build KPI Reporting dashboards in Power BI, Excel, and Google Sheets, write SQL queries, and automate Python ETL pipelines. Strong Data Visualization, Tableau, Project Management, and Stakeholder Management are key to turning raw data into clear decisions across teams.`;

export function getSampleJobDescription(role?: string): string {
  const lower = (role || "").toLowerCase();
  if (/engineer|developer|software|frontend|backend|full.?stack|embedded|electrical/i.test(lower)) {
    return `Software & Systems Engineer
We are looking for a skilled engineer with 2+ years of experience building scalable applications with TypeScript, React, Next.js, Node.js, and PostgreSQL. Responsibilities include REST API design, CI/CD automation, Docker deployments, Automated Testing, Cloud Architecture, and Project Management in Agile Scrum teams.`;
  }
  if (/market|growth|brand|content|social|sales/i.test(lower)) {
    return `Digital Marketing & Growth Specialist
We are looking for a skilled marketer with 2+ years of experience driving Digital Marketing, Content Strategy, SEO, Email Marketing, and Google Analytics reporting. You will manage CRM campaigns, A/B Testing, KPI Dashboards in Google Sheets and Looker Studio, and Stakeholder Management.`;
  }
  return SAMPLE_JOB_DESCRIPTION;
}
