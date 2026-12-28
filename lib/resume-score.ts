export interface ResumeScoreInput {
  name?: string;
  role?: string;
  email?: string;
  phone?: string;
  location?: string;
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

function stripMarkdown(text: string): string {
  return (text || "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/_(.+?)_/g, "$1");
}

function countWords(text: string): number {
  const cleaned = stripMarkdown(text).trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

function hasQuantifiedMetric(text: string): boolean {
  // Remove standalone 4-digit years (e.g. 2021 - 2025) so employment dates do not count as quantified results
  const withoutYears = stripMarkdown(text).replace(/\b(?:19|20)\d{2}\b/g, " ");
  // Match percentages, multipliers, currency amounts, counts, or numeric measurements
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

  // 1. Contact completeness (up to 15 pts: 3 pts each for name, title, email, phone, location)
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

  // 2. Professional Summary (up to 15 pts: 5 pts if present, +10 pts if >= 25 words)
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

  // 3. Work Experience (up to 30 pts: 10 pts entries + 10 pts bullets + 10 pts quantified metrics)
  const expText = (data.experience || "").trim();
  const expLines = expText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const hasExpEntry = expText.length >= 15 && expLines.length >= 1;
  const hasBullets = expLines.some((l) => /^([•\-*]\s+|\d+\.\s+)/.test(l));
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

  // 4. Education (up to 15 pts: at least 1 entry)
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

  // 5. Skills (up to 15 pts: 3 pts per skill, up to 5 skills)
  const skillItems = (data.skills || "")
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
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

  // 6. Extras (up to 10 pts: Certifications, Projects, or Languages — 5 pts each, capped at 10 pts)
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

  // Prioritize highest point boost first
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
