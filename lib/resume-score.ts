export interface ResumeScoreInput {
  name?: string;
  role?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  website?: string;
  summary?: string;
  experience?: string;
  education?: string;
  skills?: string;
  certifications?: string;
  projects?: string;
  languages?: string;
}

export type ScoreTargetStep = "profile" | "content";

export type ScoreTargetField =
  | "name"
  | "role"
  | "email"
  | "phone"
  | "location"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "languages";

export type ResumeScoreTier = "needs-work" | "good" | "strong";

export interface ResumeScoreSuggestion {
  id: string;
  category: "contact" | "summary" | "experience" | "education" | "skills" | "extras";
  boost: number;
  label: string;
  targetStep: ScoreTargetStep;
  targetField: ScoreTargetField;
}

export interface ResumeScoreCategoryBreakdown {
  id: "contact" | "summary" | "experience" | "education" | "skills" | "extras";
  label: string;
  earned: number;
  max: number;
}

export interface ResumeScoreResult {
  score: number;
  label: "Needs work" | "Good" | "Strong / Interview-ready";
  tier: ResumeScoreTier;
  suggestions: ResumeScoreSuggestion[];
  breakdown: ResumeScoreCategoryBreakdown[];
}

export type RecruiterGrade = "Needs work" | "Good" | "Excellent";

export interface RecruiterDimension {
  id: "structure" | "clarity" | "positioning";
  title: string;
  score: number;
  grade: RecruiterGrade;
  summary: string;
}

export interface EssentialCheckItem {
  id: string;
  category: "Structure" | "Content" | "Positioning";
  title: string;
  passed: boolean;
  detail: string;
}

export interface KeywordMatchAnalysis {
  hasJobDesc: boolean;
  matchPct: number | null;
  matched: string[];
  missing: string[];
  total: number;
}

export interface UploadedResumeAnalysis {
  scoreResult: ResumeScoreResult;
  structured: ResumeScoreInput;
  recruiterBreakdown: RecruiterDimension[];
  checks16: EssentialCheckItem[];
  keywordAnalysis: KeywordMatchAnalysis;
  stats: {
    wordCount: number;
    pageCount: number;
    bulletCount: number;
    skillsCount: number;
    passedChecks: number;
    totalChecks: number;
  };
}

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
  "responsibilities","requirements","qualifications","preferred","required","plus","apply","equal","opportunity",
  "seeking","based","build","support","drive","ensure","great","good","well","new","use","used","via",
]);

const ACTION_VERBS = [
  "led", "built", "designed", "managed", "developed", "launched", "created", "improved",
  "increased", "reduced", "automated", "analyzed", "coordinated", "delivered", "implemented",
  "optimized", "audited", "streamlined", "spearheaded", "architected", "mentored", "engineered",
  "resolved", "standardized", "validated", "compiled", "maintained", "executed", "directed",
];

const COMMON_TYPOS = [
  "recieve", "occured", "seperate", "definately", "accomodate", "achive", "acheive",
  "experiance", "experince", "managment", "professionaly", "recomend", "succesfull",
  "successfull", "tecnical", "developement", "colaborated", "responsibilites",
];

function stripMarkdown(text: string): string {
  return (text || "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/_(.+?)_/g, "$1");
}

function countWords(text: string): number {
  const cleaned = stripMarkdown(text).trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

function hasQuantifiedMetric(text: string): boolean {
  const withoutYears = stripMarkdown(text).replace(/\b(?:19|20)\d{2}\b/g, " ");
  return /(?:[$€£¥]\s*\d|\b\d+(?:[.,]\d+)?\s*(?:%|x\b|\+|k\b|m\b|b\b|gb\b|mb\b|tb\b|hrs?\b|hours?\b|days?\b|weeks?\b|months?\b|years?\b)?)/i.test(
    withoutYears
  );
}

function formatMissingList(items: string[]): string {
  if (items.length <= 1) return items[0] || "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

export function calculateResumeScore(data: ResumeScoreInput): ResumeScoreResult {
  const suggestions: ResumeScoreSuggestion[] = [];

  // 1. Contact completeness (up to 15 pts: 3 pts each)
  const contactChecks: {
    key: Extract<ScoreTargetField, "name" | "role" | "email" | "phone" | "location">;
    label: string;
    pass: boolean;
  }[] = [
    { key: "name", label: "full name", pass: (data.name || "").trim().length >= 2 },
    { key: "role", label: "target title", pass: (data.role || "").trim().length >= 2 },
    { key: "email", label: "valid email", pass: /\S+@\S+\.\S+/.test((data.email || "").trim()) },
    { key: "phone", label: "phone number", pass: (data.phone || "").replace(/\D/g, "").length >= 6 },
    { key: "location", label: "location", pass: (data.location || "").trim().length >= 2 },
  ];
  const passedContacts = contactChecks.filter((c) => c.pass).length;
  const contactPoints = passedContacts * 3;
  const missingContacts = contactChecks.filter((c) => !c.pass);
  if (missingContacts.length > 0) {
    const missingBoost = 15 - contactPoints;
    suggestions.push({
      id: "contact-completeness",
      category: "contact",
      boost: missingBoost,
      label:
        missingContacts.length === 1
          ? `Add your ${missingContacts[0].label}`
          : `Complete contact info (${formatMissingList(missingContacts.map((c) => c.label))})`,
      targetStep: "profile",
      targetField: missingContacts[0].key,
    });
  }

  // 2. Professional Summary (up to 15 pts)
  const summaryWords = countWords(data.summary || "");
  let summaryPoints = 0;
  if (summaryWords >= 25) {
    summaryPoints = 15;
  } else if (summaryWords > 0) {
    summaryPoints = 5;
    suggestions.push({
      id: "summary-length",
      category: "summary",
      boost: 10,
      label: `Expand your summary to 25+ words (${25 - summaryWords} more)`,
      targetStep: "content",
      targetField: "summary",
    });
  } else {
    suggestions.push({
      id: "summary-missing",
      category: "summary",
      boost: 15,
      label: "Add a summary of 25+ words",
      targetStep: "content",
      targetField: "summary",
    });
  }

  // 3. Work Experience (up to 30 pts)
  const expText = (data.experience || "").trim();
  const expLines = expText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const hasExpEntry = expText.length >= 15 && expLines.length >= 1;
  const hasBullets = expLines.some((l) => /^([•\-*▪◦‣]\s+|\d+\.\s+)/.test(l));
  const hasMetrics = hasExpEntry && hasQuantifiedMetric(expText);

  const expPoints = (hasExpEntry ? 10 : 0) + (hasExpEntry && hasBullets ? 10 : 0) + (hasMetrics ? 10 : 0);

  if (!hasExpEntry) {
    suggestions.push({
      id: "experience-missing",
      category: "experience",
      boost: 20,
      label: "Add work experience with bullet points",
      targetStep: "content",
      targetField: "experience",
    });
    suggestions.push({
      id: "experience-metrics",
      category: "experience",
      boost: 10,
      label: "Add numbers/results to your experience bullets",
      targetStep: "content",
      targetField: "experience",
    });
  } else {
    if (!hasBullets) {
      suggestions.push({
        id: "experience-bullets",
        category: "experience",
        boost: 10,
        label: "Format experience using bullet points (•)",
        targetStep: "content",
        targetField: "experience",
      });
    }
    if (!hasMetrics) {
      suggestions.push({
        id: "experience-metrics",
        category: "experience",
        boost: 10,
        label: "Add numbers/results to your experience bullets",
        targetStep: "content",
        targetField: "experience",
      });
    }
  }

  // 4. Education (up to 15 pts)
  const hasEducation = (data.education || "").trim().length >= 8;
  const educationPoints = hasEducation ? 15 : 0;
  if (!hasEducation) {
    suggestions.push({
      id: "education-missing",
      category: "education",
      boost: 15,
      label: "Add at least 1 education entry",
      targetStep: "content",
      targetField: "education",
    });
  }

  // 5. Skills (up to 15 pts)
  const skillItems = (data.skills || "")
    .split(/[,;•|/\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);
  const cappedSkills = Math.min(5, skillItems.length);
  const skillsPoints = cappedSkills * 3;
  if (cappedSkills < 5) {
    const needed = 5 - cappedSkills;
    suggestions.push({
      id: "skills-count",
      category: "skills",
      boost: 15 - skillsPoints,
      label:
        cappedSkills === 0
          ? "Add at least 5 relevant skills"
          : `Add ${needed} more ${needed === 1 ? "skill" : "skills"}`,
      targetStep: "content",
      targetField: "skills",
    });
  }

  // 6. Extras (up to 10 pts)
  const extraChecks: {
    key: Extract<ScoreTargetField, "projects" | "certifications" | "languages">;
    label: string;
    pass: boolean;
  }[] = [
    { key: "projects", label: "Projects", pass: (data.projects || "").trim().length >= 5 },
    { key: "certifications", label: "Certifications", pass: (data.certifications || "").trim().length >= 3 },
    { key: "languages", label: "Languages", pass: (data.languages || "").trim().length >= 3 },
  ];
  const populatedExtras = extraChecks.filter((e) => e.pass).length;
  const extrasPoints = Math.min(10, populatedExtras * 5);
  if (extrasPoints < 10) {
    const missingExtras = extraChecks.filter((e) => !e.pass);
    const boost = 10 - extrasPoints;
    const names = missingExtras.map((e) => e.label);
    suggestions.push({
      id: "extras-missing",
      category: "extras",
      boost,
      label:
        populatedExtras === 0
          ? "Add Projects, Certifications, or Languages"
          : `Add ${names.slice(0, 2).join(" or ")} to boost strength`,
      targetStep: "content",
      targetField: missingExtras[0].key,
    });
  }

  const score = Math.min(
    100,
    Math.max(0, contactPoints + summaryPoints + expPoints + educationPoints + skillsPoints + extrasPoints)
  );

  let tier: ResumeScoreTier = "needs-work";
  let label: ResumeScoreResult["label"] = "Needs work";
  if (score >= 80) {
    tier = "strong";
    label = "Strong / Interview-ready";
  } else if (score >= 50) {
    tier = "good";
    label = "Good";
  }

  suggestions.sort((a, b) => b.boost - a.boost);

  const breakdown: ResumeScoreCategoryBreakdown[] = [
    { id: "contact", label: "Contact", earned: contactPoints, max: 15 },
    { id: "summary", label: "Summary", earned: summaryPoints, max: 15 },
    { id: "experience", label: "Experience", earned: expPoints, max: 30 },
    { id: "education", label: "Education", earned: educationPoints, max: 15 },
    { id: "skills", label: "Skills", earned: skillsPoints, max: 15 },
    { id: "extras", label: "Extras", earned: extrasPoints, max: 10 },
  ];

  return {
    score,
    label,
    tier,
    suggestions,
    breakdown,
  };
}

// ─── Raw Resume Text Parser (PDF / DOCX / TXT -> Structured Fields) ──────────
type SectionBucket =
  | "header"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "languages";

function detectSectionHeading(line: string): SectionBucket | null {
  const clean = line.replace(/[:|\-–—_•*]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  if (!clean || clean.length > 42) return null;

  if (/^(professional summary|executive summary|summary|profile|about me|career objective|objective)$/.test(clean)) {
    return "summary";
  }
  if (/^(work experience|professional experience|experience|employment history|career history|work history)$/.test(clean)) {
    return "experience";
  }
  if (/^(education|academic background|qualifications|academic qualifications)$/.test(clean)) {
    return "education";
  }
  if (/^(skills|core skills|technical skills|key skills|competencies|core competencies|skills & tools|tools & skills)$/.test(clean)) {
    return "skills";
  }
  if (/^(projects|key projects|selected projects|personal projects|portfolio projects)$/.test(clean)) {
    return "projects";
  }
  if (/^(certifications|certificates|licenses & certifications|licenses|training & certifications|courses)$/.test(clean)) {
    return "certifications";
  }
  if (/^(languages|spoken languages)$/.test(clean)) {
    return "languages";
  }
  return null;
}

export function parseResumeTextToStructured(rawText: string): ResumeScoreInput {
  const normalized = (rawText || "").replace(/\r\n/g, "\n").trim();
  const lines = normalized
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const emailMatch = normalized.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const phoneMatch = normalized.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?){2,4}\d{2,4}/);
  const linkedinMatch = normalized.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  const websiteMatch = normalized.match(/(?:https?:\/\/)?(?:www\.)?(?:github\.com\/[a-zA-Z0-9_-]+|[a-zA-Z0-9-]+\.(?:dev|io|me|portfolio|co|rw|org|com)\b[^\s|]*)/i);

  const buckets: Record<SectionBucket, string[]> = {
    header: [],
    summary: [],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
  };

  let activeBucket: SectionBucket = "header";
  for (const line of lines) {
    const detected = detectSectionHeading(line);
    if (detected) {
      activeBucket = detected;
      continue;
    }
    buckets[activeBucket].push(line);
  }

  // Extract name, target title, and location from header lines
  const headerLines = buckets.header;
  let name = "";
  let role = "";
  let location = "";

  const locationRegex = /\b(?:Kigali|Rwanda|Nairobi|Kenya|Kampala|Uganda|London|UK|Toronto|Canada|New York|USA|San Francisco|Berlin|Remote|Paris|Lagos|Accra|Johannesburg|Cape Town|Dubai|[A-Z][a-z]+,\s*[A-Z][a-zA-Z]{1,})\b/;

  for (const hl of headerLines.slice(0, 6)) {
    if (!location) {
      const locMatch = hl.match(locationRegex);
      if (locMatch) location = locMatch[0];
    }
    const isContactLine = /@|linkedin\.com|github\.com|\+?\d{3}[\s.-]\d{3}/i.test(hl);
    if (!name && !isContactLine && hl.length >= 3 && hl.length <= 48 && hl.split(/\s+/).length <= 5) {
      name = hl;
      continue;
    }
    if (name && !role && !isContactLine && hl.length >= 3 && hl.length <= 72 && !locationRegex.test(hl)) {
      role = hl;
    }
  }

  // Clean skills text into comma-separated list
  const rawSkills = buckets.skills.join(", ").replace(/[•▪◦‣|·]/g, ",");
  const cleanedSkills = rawSkills
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 48)
    .join(", ");

  const website =
    websiteMatch && (!linkedinMatch || !websiteMatch[0].toLowerCase().includes("linkedin.com"))
      ? websiteMatch[0]
      : "";

  return {
    name,
    role,
    email: emailMatch ? emailMatch[0] : "",
    phone: phoneMatch && phoneMatch[0].replace(/\D/g, "").length >= 7 ? phoneMatch[0].trim() : "",
    location,
    linkedin: linkedinMatch ? linkedinMatch[0] : "",
    website,
    summary: buckets.summary.join(" ").trim(),
    experience: buckets.experience.join("\n").trim(),
    education: buckets.education.join("\n").trim(),
    skills: cleanedSkills,
    projects: buckets.projects.join("\n").trim(),
    certifications: buckets.certifications.join("\n").trim(),
    languages: buckets.languages.join(", ").trim(),
  };
}

// ─── Keyword Overlap Analyzer ────────────────────────────────────────────────
export function analyzeJobKeywords(resumeText: string, jobDescription: string): KeywordMatchAnalysis {
  const jd = (jobDescription || "").trim();
  if (!jd) {
    return { hasJobDesc: false, matchPct: null, matched: [], missing: [], total: 0 };
  }

  const lowerResume = (resumeText || "").toLowerCase();
  const tokens = jd
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  const freq = new Map<string, number>();
  for (const w of tokens) {
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  for (let i = 0; i < tokens.length - 1; i++) {
    const bg = `${tokens[i]} ${tokens[i + 1]}`;
    if (tokens[i] !== tokens[i + 1]) {
      freq.set(bg, (freq.get(bg) || 0) + 1);
    }
  }

  const ranked = Array.from(freq.entries())
    .filter(([term, count]) => (term.includes(" ") ? count >= 2 : count >= 1))
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .map(([term]) => term);

  const keywords = Array.from(new Set(ranked)).slice(0, 14);
  const matched = keywords.filter((k) => lowerResume.includes(k));
  const missing = keywords.filter((k) => !lowerResume.includes(k));
  const matchPct = keywords.length > 0 ? Math.round((matched.length / keywords.length) * 100) : 0;

  return {
    hasJobDesc: true,
    matchPct,
    matched,
    missing,
    total: keywords.length,
  };
}

function gradeFromScore(score: number): RecruiterGrade {
  if (score >= 80) return "Excellent";
  if (score >= 55) return "Good";
  return "Needs work";
}

// ─── Full 16-Check ATS Resume Analyzer ───────────────────────────────────────
export function analyzeUploadedResume(
  rawText: string,
  options?: {
    jobDescription?: string;
    pageCount?: number;
  }
): UploadedResumeAnalysis {
  const structured = parseResumeTextToStructured(rawText);
  const scoreResult = calculateResumeScore(structured);
  const keywordAnalysis = analyzeJobKeywords(rawText, options?.jobDescription || "");

  const wordCount = countWords(rawText);
  const pageCount = options?.pageCount || Math.max(1, Math.ceil(wordCount / 480));
  const lines = rawText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const bulletCount = lines.filter((l) => /^([•\-*▪◦‣]\s+|\d+\.\s+)/.test(l)).length;
  const skillsList = (structured.skills || "")
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const lowerText = rawText.toLowerCase();
  const hasActionVerbs = ACTION_VERBS.some((v) => new RegExp(`\\b${v}\\b`, "i").test(lowerText));
  const hasPassiveCliches = /\b(responsible for|worked on|helped with|duties included)\b/i.test(lowerText);
  const foundTypos = COMMON_TYPOS.filter((t) => new RegExp(`\\b${t}\\b`, "i").test(lowerText));
  const hasDates = /\b(19|20)\d{2}\b/.test(rawText);
  const hasOnlineLink = Boolean(structured.linkedin || structured.website);

  // 16 Essential ATS Checks across Structure (6), Content (5), Positioning (5)
  const checks16: EssentialCheckItem[] = [
    // Structure & Organization (6)
    {
      id: "parseable-text",
      category: "Structure",
      title: "ATS-readable selectable text",
      passed: wordCount >= 40,
      detail: wordCount >= 40 ? `Extracted ${wordCount} readable words cleanly.` : "Very little readable text detected.",
    },
    {
      id: "page-length",
      category: "Structure",
      title: "Ideal resume length (1–2 pages)",
      passed: pageCount >= 1 && pageCount <= 2 && wordCount >= 140 && wordCount <= 1150,
      detail: `${pageCount} ${pageCount === 1 ? "page" : "pages"} · ${wordCount} words.`,
    },
    {
      id: "standard-headings",
      category: "Structure",
      title: "Standard ATS section headings",
      passed: Boolean(structured.experience && structured.education && structured.skills),
      detail: "Checks for Experience, Education, and Skills sections.",
    },
    {
      id: "bullet-points",
      category: "Structure",
      title: "Scannable bullet points",
      passed: bulletCount >= 2,
      detail: bulletCount >= 2 ? `Found ${bulletCount} structured bullet lines.` : "Use bullet points (•) so recruiters can scan quickly.",
    },
    {
      id: "employment-dates",
      category: "Structure",
      title: "Clear career timeline dates",
      passed: hasDates,
      detail: hasDates ? "Year dates detected for timeline parsing." : "Include years for roles and education.",
    },
    {
      id: "contact-complete",
      category: "Structure",
      title: "Complete contact details",
      passed: Boolean(structured.name && structured.email && structured.phone && structured.location),
      detail: "Checks name, email, phone number, and location.",
    },

    // Content & Clarity (5)
    {
      id: "summary-depth",
      category: "Content",
      title: "Focused summary (25+ words)",
      passed: countWords(structured.summary || "") >= 25,
      detail: `${countWords(structured.summary || "")} words in Professional Summary.`,
    },
    {
      id: "quantified-impact",
      category: "Content",
      title: "Quantified results & metrics",
      passed: Boolean(structured.experience && hasQuantifiedMetric(structured.experience)),
      detail:
        structured.experience && hasQuantifiedMetric(structured.experience)
          ? "Numeric results found in experience."
          : "Add honest numbers, scope, or outcomes to experience bullets.",
    },
    {
      id: "action-verbs",
      category: "Content",
      title: "Strong action verbs",
      passed: hasActionVerbs,
      detail: hasActionVerbs ? "Action-oriented language detected." : "Lead bullets with verbs like Built, Led, Audited, or Delivered.",
    },
    {
      id: "no-passive-phrases",
      category: "Content",
      title: "Avoids weak passive phrases",
      passed: !hasPassiveCliches,
      detail: hasPassiveCliches ? "Replace phrases like 'responsible for' or 'worked on'." : "No weak passive phrasing detected.",
    },
    {
      id: "spelling-clean",
      category: "Content",
      title: "No common resume typos",
      passed: foundTypos.length === 0,
      detail: foundTypos.length === 0 ? "Common spelling check passed." : `Review spelling: ${foundTypos.join(", ")}.`,
    },

    // Role Positioning (5)
    {
      id: "target-headline",
      category: "Positioning",
      title: "Clear target title / role",
      passed: Boolean(structured.role && structured.role.trim().length >= 3),
      detail: structured.role ? `Detected headline: "${structured.role}".` : "Add a clear target job title under your name.",
    },
    {
      id: "skills-depth",
      category: "Positioning",
      title: "At least 5 targeted skills",
      passed: skillsList.length >= 5,
      detail: `${skillsList.length} skills extracted.`,
    },
    {
      id: "education-present",
      category: "Positioning",
      title: "Education credentials listed",
      passed: (structured.education || "").trim().length >= 8,
      detail: structured.education ? "Education entry detected." : "Add your degree, diploma, or relevant coursework.",
    },
    {
      id: "supporting-extras",
      category: "Positioning",
      title: "Projects, Certifications, or Languages",
      passed: Boolean(structured.projects || structured.certifications || structured.languages),
      detail: "Differentiators that strengthen recruiter confidence.",
    },
    {
      id: "online-profile",
      category: "Positioning",
      title: "LinkedIn or portfolio link",
      passed: hasOnlineLink,
      detail: hasOnlineLink ? "Profile or portfolio link detected." : "Add your LinkedIn or portfolio URL in the header.",
    },
  ];

  const calcDimScore = (category: EssentialCheckItem["category"]) => {
    const subset = checks16.filter((c) => c.category === category);
    const passed = subset.filter((c) => c.passed).length;
    return Math.round((passed / subset.length) * 100);
  };

  const structureScore = calcDimScore("Structure");
  const clarityScore = calcDimScore("Content");
  let positioningScore = calcDimScore("Positioning");
  if (keywordAnalysis.hasJobDesc && keywordAnalysis.matchPct !== null) {
    positioningScore = Math.round(positioningScore * 0.65 + keywordAnalysis.matchPct * 0.35);
  }

  const recruiterBreakdown: RecruiterDimension[] = [
    {
      id: "structure",
      title: "Structure & Organization",
      score: structureScore,
      grade: gradeFromScore(structureScore),
      summary:
        structureScore >= 80
          ? "Clean ATS sections, clear timeline dates, and easy-to-scan layout."
          : "Tighten standard headings, bullet points, or contact info for cleaner ATS parsing.",
    },
    {
      id: "clarity",
      title: "Content & Clarity",
      score: clarityScore,
      grade: gradeFromScore(clarityScore),
      summary:
        clarityScore >= 80
          ? "Crisp action-oriented phrasing with concrete scope and clean spelling."
          : "Strengthen summary depth, swap passive phrases for action verbs, and add real metrics.",
    },
    {
      id: "positioning",
      title: "Role Positioning",
      score: positioningScore,
      grade: gradeFromScore(positioningScore),
      summary:
        positioningScore >= 80
          ? "Strong role focus, skill depth, and credibility signals for hiring managers."
          : "Sharpen your headline, expand core skills, or paste a job description to close keyword gaps.",
    },
  ];

  return {
    scoreResult,
    structured,
    recruiterBreakdown,
    checks16,
    keywordAnalysis,
    stats: {
      wordCount,
      pageCount,
      bulletCount,
      skillsCount: skillsList.length,
      passedChecks: checks16.filter((c) => c.passed).length,
      totalChecks: checks16.length,
    },
  };
}

export const SAMPLE_CHECKER_RESUME_TEXT = `Samuel Mugisha
Data Analyst
samuel.mugisha@example.com | +250 788 000 123 | Kigali, Rwanda | linkedin.com/in/samuelmugisha

PROFESSIONAL SUMMARY
Detail-oriented analyst with hands-on experience maintaining KPI trackers and cleaning stakeholder spreadsheets.

WORK EXPERIENCE
CleanGrid Africa | Data Analyst | 2024 – Present
• Responsible for collecting and validating weekly departmental data for KPI dashboards.
• Worked on cleaning member contact directories and automating reporting logs in Google Sheets.

Metro Operations | Technical Assistant | 2023 – 2024
• Supported event logistics, audio-visual setups, and equipment checklists across regional forums.

EDUCATION
Kigali Independent University (ULK) | Advanced Diploma in Electrical Technology | 2021 – 2025

SKILLS
Excel, Google Sheets, SQL, Data Cleaning`;

export const SAMPLE_JOB_DESCRIPTION = `We are hiring a Data Analyst in Kigali (hybrid/remote) to maintain executive KPI dashboards, perform SQL querying and data validation, automate Google Sheets workflows, and partner with operations teams.

Requirements:
- Strong proficiency in Excel, Google Sheets, SQL, and KPI Dashboards
- Experience with Data Cleaning, reporting automation, and Power BI or Looker Studio
- Ability to communicate insights clearly to cross-functional stakeholders
- Bonus: Python, Make.com automation, or CRM analytics`;
