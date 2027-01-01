export type BulletCategoryId =
  | "data-analyst"
  | "electrical-solar-iot"
  | "software-developer"
  | "operations-project"
  | "sales-marketing"
  | "finance-admin-ngo";

export interface BulletPhraseCategory {
  id: BulletCategoryId;
  label: string;
  shortLabel: string;
  roleKeywords: string[];
  phrases: {
    id: string;
    text: string;
    tags: string[];
  }[];
}

export const BULLET_PHRASE_CATEGORIES: BulletPhraseCategory[] = [
  {
    id: "data-analyst",
    label: "Data Analyst",
    shortLabel: "Data Analyst",
    roleKeywords: [
      "data",
      "analyst",
      "analytics",
      "bi",
      "power bi",
      "tableau",
      "sql",
      "business intelligence",
      "reporting",
      "statistics",
      "research",
    ],
    phrases: [
      {
        id: "da-1",
        text: "Built automated [tool] KPI dashboards tracking [N]+ operational metrics, cutting weekly manual reporting time by [X]%.",
        tags: ["KPI", "Dashboard", "Reporting"],
      },
      {
        id: "da-2",
        text: "Cleaned and validated a [N]-row [dataset/CRM] database using [tool], eliminating duplicate records and improving data accuracy to [X]%.",
        tags: ["Data Cleaning", "Validation", "SQL"],
      },
      {
        id: "da-3",
        text: "Analyzed [N] months of customer and sales trends in [tool] to surface [N] high-impact recommendations adopted by leadership.",
        tags: ["Analysis", "Insights", "Excel"],
      },
      {
        id: "da-4",
        text: "Wrote reusable SQL queries and [tool] templates to standardize monthly performance reporting across [N] departments.",
        tags: ["SQL", "Automation", "Standardization"],
      },
      {
        id: "da-5",
        text: "Consolidated scattered spreadsheet trackers into a single source of truth in [tool], giving [N] stakeholders real-time visibility.",
        tags: ["Google Sheets", "Excel", "Reporting"],
      },
      {
        id: "da-6",
        text: "Designed survey and intake validation rules that reduced incomplete submissions by [X]% across [N] partner organizations.",
        tags: ["Data Quality", "Forms", "Operations"],
      },
      {
        id: "da-7",
        text: "Presented clear quarterly performance briefings with visual charts to [N]+ decision-makers, guiding budget allocation.",
        tags: ["Presentation", "Stakeholders", "Visualization"],
      },
    ],
  },
  {
    id: "electrical-solar-iot",
    label: "Electrical & Solar / IoT Engineer",
    shortLabel: "Electrical & IoT",
    roleKeywords: [
      "electrical",
      "solar",
      "iot",
      "embedded",
      "energy",
      "power",
      "technician",
      "hardware",
      "inverter",
      "electronics",
      "microcontroller",
      "engineer",
      "maintenance",
    ],
    phrases: [
      {
        id: "es-1",
        text: "Installed, tested, and commissioned [N]+ solar PV and inverter systems ([X] kW capacity) in compliance with safety and grid codes.",
        tags: ["Solar PV", "Commissioning", "Safety"],
      },
      {
        id: "es-2",
        text: "Diagnosed electrical wiring faults and load imbalances across [N] commercial sites, cutting unplanned downtime by [X]%.",
        tags: ["Troubleshooting", "Diagnostics", "Maintenance"],
      },
      {
        id: "es-3",
        text: "Prototyped IoT sensor monitoring nodes using [tool/microcontroller] to log real-time voltage, temperature, and uptime telemetry.",
        tags: ["IoT", "Embedded", "Sensors"],
      },
      {
        id: "es-4",
        text: "Authored clear wiring schematics, preventative maintenance checklists, and fault logs used by a team of [N] field technicians.",
        tags: ["Schematics", "Documentation", "QA"],
      },
      {
        id: "es-5",
        text: "Performed site energy audits and battery sizing calculations for [N] client installations, optimizing system efficiency by [X]%.",
        tags: ["Energy Audit", "Sizing", "Battery"],
      },
      {
        id: "es-6",
        text: "Maintained [X]% safety compliance across [N]+ high-voltage installations by enforcing lockout/tagout and testing protocols.",
        tags: ["Safety", "Compliance", "Inspection"],
      },
      {
        id: "es-7",
        text: "Coordinated spare-parts inventory and vendor repairs for [N] technical assets, shortening average repair turnaround by [X]%.",
        tags: ["Inventory", "Field Service", "Reliability"],
      },
    ],
  },
  {
    id: "software-developer",
    label: "Software Developer",
    shortLabel: "Software Dev",
    roleKeywords: [
      "software",
      "developer",
      "frontend",
      "backend",
      "full-stack",
      "fullstack",
      "web",
      "react",
      "next",
      "typescript",
      "python",
      "mobile",
      "devops",
      "programmer",
    ],
    phrases: [
      {
        id: "sd-1",
        text: "Built and shipped [N]+ responsive web features using [tool/framework], improving page load speed by [X]% across mobile and desktop.",
        tags: ["Frontend", "Performance", "Web"],
      },
      {
        id: "sd-2",
        text: "Designed RESTful APIs and database schemas in [tool], reliably serving [N]+ daily requests with clean error handling.",
        tags: ["Backend", "API", "Database"],
      },
      {
        id: "sd-3",
        text: "Automated build, lint, and regression checks with [tool], reducing post-release bugs by [X]% across [N] deployments.",
        tags: ["Testing", "CI/CD", "Quality"],
      },
      {
        id: "sd-4",
        text: "Refactored legacy components into modular TypeScript modules, cutting duplicate code by [X]% and speeding up onboarding.",
        tags: ["TypeScript", "Refactoring", "Architecture"],
      },
      {
        id: "sd-5",
        text: "Integrated [payment/auth/CRM] third-party APIs with webhook verification to automate end-to-end customer workflows.",
        tags: ["Integrations", "Webhooks", "APIs"],
      },
      {
        id: "sd-6",
        text: "Collaborated with product designers and [N] engineers through code reviews and sprint planning to deliver milestones on schedule.",
        tags: ["Agile", "Code Review", "Teamwork"],
      },
      {
        id: "sd-7",
        text: "Resolved [N]+ high-priority production issues by profiling logs, writing unit tests, and documenting root-cause fixes.",
        tags: ["Debugging", "Reliability", "Unit Tests"],
      },
    ],
  },
  {
    id: "operations-project",
    label: "Operations & Project Coordinator",
    shortLabel: "Operations & PM",
    roleKeywords: [
      "operations",
      "project",
      "coordinator",
      "program",
      "manager",
      "logistics",
      "supply",
      "event",
      "admin",
      "assistant",
      "delivery",
      "scrum",
    ],
    phrases: [
      {
        id: "op-1",
        text: "Coordinated end-to-end logistics, timelines, and vendor deliverables for [N]+ programs with [X]% on-time completion.",
        tags: ["Logistics", "Scheduling", "Delivery"],
      },
      {
        id: "op-2",
        text: "Standardized SOP checklists and handoff trackers in [tool], reducing recurring workflow bottlenecks by [X]%.",
        tags: ["SOPs", "Process", "Workflow"],
      },
      {
        id: "op-3",
        text: "Managed stakeholder communication across [N] partner organizations, keeping weekly action items and risks clearly documented.",
        tags: ["Stakeholders", "Communication", "Tracking"],
      },
      {
        id: "op-4",
        text: "Organized [N]+ workshops, forums, or client events for [N]+ attendees, overseeing registration, venue setup, and post-event reports.",
        tags: ["Events", "Coordination", "Reporting"],
      },
      {
        id: "op-5",
        text: "Audited procurement and inventory records across [N] categories, identifying [X]% in cost savings without delaying delivery.",
        tags: ["Procurement", "Cost Control", "Audit"],
      },
      {
        id: "op-6",
        text: "Tracked milestone budgets and resource utilization in [tool], flagging schedule risks early for project leads.",
        tags: ["Budgeting", "Milestones", "Risk"],
      },
      {
        id: "op-7",
        text: "Streamlined onboarding documentation and shared folders for [N] new team members, cutting ramp-up time by [X]%.",
        tags: ["Onboarding", "Documentation", "Organization"],
      },
    ],
  },
  {
    id: "sales-marketing",
    label: "Sales, Marketing & Growth",
    shortLabel: "Sales & Marketing",
    roleKeywords: [
      "sales",
      "marketing",
      "growth",
      "digital",
      "social",
      "content",
      "seo",
      "brand",
      "business development",
      "account",
      "outreach",
      "customer",
      "communications",
    ],
    phrases: [
      {
        id: "sm-1",
        text: "Launched targeted [email/social/search] campaigns across [N] channels, increasing qualified leads by [X]% over [N] months.",
        tags: ["Campaigns", "Lead Gen", "Growth"],
      },
      {
        id: "sm-2",
        text: "Managed a pipeline of [N]+ prospective accounts in [CRM/tool], achieving [X]% of quarterly revenue or outreach targets.",
        tags: ["CRM", "Pipeline", "Sales"],
      },
      {
        id: "sm-3",
        text: "Wrote high-converting landing pages, newsletters, and social posts that boosted audience engagement by [X]%.",
        tags: ["Copywriting", "Content", "Engagement"],
      },
      {
        id: "sm-4",
        text: "Segmented [N]+ contacts in [tool] and A/B tested subject lines, raising email open and click-through rates by [X]%.",
        tags: ["Email Marketing", "A/B Testing", "Mailchimp"],
      },
      {
        id: "sm-5",
        text: "Conducted customer interviews and competitor benchmarking across [N] market segments to sharpen messaging and pricing.",
        tags: ["Market Research", "Positioning", "Strategy"],
      },
      {
        id: "sm-6",
        text: "Maintained [X]% customer satisfaction by resolving [N]+ client inquiries weekly and capturing product feedback.",
        tags: ["Customer Success", "Retention", "Support"],
      },
      {
        id: "sm-7",
        text: "Built weekly funnel performance dashboards in [tool] tracking conversion rate, CAC, and campaign ROI.",
        tags: ["Analytics", "Funnel", "ROI"],
      },
    ],
  },
  {
    id: "finance-admin-ngo",
    label: "Finance, Admin & NGO / M&E",
    shortLabel: "Finance & NGO/M&E",
    roleKeywords: [
      "finance",
      "accountant",
      "accounting",
      "audit",
      "bookkeeping",
      "ngo",
      "m&e",
      "monitoring",
      "evaluation",
      "grant",
      "hr",
      "human resources",
      "compliance",
      "donor",
      "health",
      "officer",
    ],
    phrases: [
      {
        id: "fa-1",
        text: "Reconciled [N]+ monthly ledger entries, invoices, and bank statements in [tool] with [X]% accuracy ahead of close deadlines.",
        tags: ["Reconciliation", "Accounting", "Accuracy"],
      },
      {
        id: "fa-2",
        text: "Monitored program indicators across [N] field sites using [tool], compiling clear donor-ready M&E impact reports.",
        tags: ["M&E", "Donor Reporting", "Impact"],
      },
      {
        id: "fa-3",
        text: "Prepared quarterly budget-vs-actual variance analyses covering [amount/N] line items to support transparent grant spending.",
        tags: ["Budgeting", "Variance", "Grants"],
      },
      {
        id: "fa-4",
        text: "Digitized [N]+ vendor contracts, receipts, and compliance files into an indexed archive, cutting audit prep time by [X]%.",
        tags: ["Compliance", "Audit", "Administration"],
      },
      {
        id: "fa-5",
        text: "Trained [N] field enumerators on mobile data collection ([KoboToolbox/ODK/tool]), improving survey completeness to [X]%.",
        tags: ["Field Data", "Training", "KoboToolbox"],
      },
      {
        id: "fa-6",
        text: "Processed payroll, tax filings, and expense approvals for [N]+ staff members in line with local regulatory schedules.",
        tags: ["Payroll", "Tax", "HR Admin"],
      },
      {
        id: "fa-7",
        text: "Coordinated beneficiary intake and feedback logs for [N]+ community participants, escalating service gaps promptly.",
        tags: ["Community", "NGO", "Documentation"],
      },
    ],
  },
];

export function matchRoleToPhraseCategory(targetRole: string): BulletCategoryId {
  const norm = (targetRole || "").toLowerCase();
  if (!norm.trim()) return "data-analyst";

  let bestId: BulletCategoryId = "data-analyst";
  let bestScore = 0;

  for (const cat of BULLET_PHRASE_CATEGORIES) {
    let score = 0;
    for (const kw of cat.roleKeywords) {
      if (norm.includes(kw)) {
        score += kw.includes(" ") ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = cat.id;
    }
  }

  return bestId;
}

// ─── Work Experience Entry Parsing & Insertion ────────────────────────────────

export interface ParsedExperienceEntry {
  index: number;
  label: string;
  startChar: number;
  endChar: number;
}

export function parseExperienceEntries(experienceText: string): ParsedExperienceEntry[] {
  const text = experienceText || "";
  if (!text.trim()) return [];

  const blocks = text.split(/\n\s*\n/);
  const entries: ParsedExperienceEntry[] = [];
  let cursor = 0;

  blocks.forEach((block, idx) => {
    const startChar = text.indexOf(block, cursor);
    const endChar = startChar + block.length;
    cursor = endChar;
    const firstLine = (block.split("\n").find((l) => l.trim().length > 0) || "").trim();
    const cleanedLabel = firstLine.replace(/^[•\-*]\s*/, "").slice(0, 48);
    if (cleanedLabel) {
      entries.push({
        index: idx,
        label: cleanedLabel,
        startChar,
        endChar,
      });
    }
  });

  return entries;
}

export function appendBulletToExperience(
  experienceText: string,
  phrase: string,
  targetEntryIndex = 0
): string {
  const cleanPhrase = phrase.trim().replace(/^[•\-*]\s*/, "");
  if (!cleanPhrase) return experienceText;
  const bulletLine = `• ${cleanPhrase}`;

  const raw = experienceText || "";
  if (!raw.trim()) {
    return `Organization Name | Role Title | YYYY – Present\n${bulletLine}`;
  }

  const entries = parseExperienceEntries(raw);
  if (entries.length === 0) {
    return `${raw.trimEnd()}\n${bulletLine}`;
  }

  const target = entries[Math.min(Math.max(0, targetEntryIndex), entries.length - 1)];
  const before = raw.slice(0, target.endChar).trimEnd();
  const after = raw.slice(target.endChar);
  return `${before}\n${bulletLine}${after}`;
}

// ─── Real-Time Weak-Word Checker (Zero API Cost) ──────────────────────────────

export interface WeakPhraseRule {
  phrase: string;
  pattern: RegExp;
  suggestions: string[];
  reason: string;
}

export const WEAK_PHRASE_RULES: WeakPhraseRule[] = [
  {
    phrase: "responsible for",
    pattern: /\bresponsible for\b/gi,
    suggestions: ["Led", "Managed", "Delivered"],
    reason: "Passive duty phrasing — open with an ownership verb",
  },
  {
    phrase: "helped with",
    pattern: /\bhelped with\b/gi,
    suggestions: ["Supported", "Coordinated", "Contributed to"],
    reason: "Soft phrasing — clarify your concrete contribution",
  },
  {
    phrase: "worked on",
    pattern: /\bworked on\b/gi,
    suggestions: ["Built", "Developed", "Delivered"],
    reason: "Vague phrasing — name what you built or delivered",
  },
  {
    phrase: "duties included",
    pattern: /\bduties included\b/gi,
    suggestions: ["Executed", "Managed", "Oversaw"],
    reason: "Reads like a job description instead of achievements",
  },
  {
    phrase: "assisted with",
    pattern: /\bassisted with\b/gi,
    suggestions: ["Supported", "Facilitated", "Coordinated"],
    reason: "Passive phrasing — use a stronger action verb",
  },
  {
    phrase: "tasked with",
    pattern: /\btasked with\b/gi,
    suggestions: ["Led", "Executed", "Delivered"],
    reason: "Passive phrasing — focus on the action you took",
  },
  {
    phrase: "in charge of",
    pattern: /\bin charge of\b/gi,
    suggestions: ["Directed", "Managed", "Oversaw"],
    reason: "Wordy phrasing — swap for a crisp leadership verb",
  },
  {
    phrase: "dealt with",
    pattern: /\bdealt with\b/gi,
    suggestions: ["Resolved", "Managed", "Handled"],
    reason: "Informal phrasing — use a precise business verb",
  },
  {
    phrase: "various",
    pattern: /\bvarious\b/gi,
    suggestions: ["multiple", "cross-functional", "key"],
    reason: "Vague filler — be specific or quantify when possible",
  },
  {
    phrase: "things",
    pattern: /\bthings\b/gi,
    suggestions: ["initiatives", "deliverables", "workflows"],
    reason: "Informal filler word — name the actual output",
  },
  {
    phrase: "very",
    pattern: /\bvery\b/gi,
    suggestions: ["highly", "consistently", "measurably"],
    reason: "Weak intensifier — replace or back with a real metric",
  },
];

export interface WeakPhraseMatch {
  id: string;
  lineNumber: number;
  linePreview: string;
  matchedText: string;
  rulePhrase: string;
  suggestions: string[];
  reason: string;
  startOffset: number;
  endOffset: number;
}

const GERUND_PREFIX_RULES = new Set([
  "responsible for",
  "in charge of",
  "tasked with",
  "duties included",
]);

const GERUND_TO_PAST_VERB: Record<string, string> = {
  managing: "Managed",
  leading: "Led",
  coordinating: "Coordinated",
  building: "Built",
  developing: "Developed",
  analyzing: "Analyzed",
  creating: "Created",
  maintaining: "Maintained",
  organizing: "Organized",
  tracking: "Tracked",
  supporting: "Supported",
  delivering: "Delivered",
  designing: "Designed",
  preparing: "Prepared",
  cleaning: "Cleaned",
  collecting: "Collected",
  running: "Ran",
  writing: "Wrote",
  installing: "Installed",
  testing: "Tested",
  monitoring: "Monitored",
  reviewing: "Reviewed",
  overseeing: "Oversaw",
  directing: "Directed",
  executing: "Executed",
  processing: "Processed",
  reconciling: "Reconciled",
  auditing: "Audited",
  training: "Trained",
  conducting: "Conducted",
  implementing: "Implemented",
  automating: "Automated",
  standardizing: "Standardized",
  resolving: "Resolved",
  handling: "Handled",
  facilitating: "Facilitated",
  launching: "Launched",
  presenting: "Presented",
  improving: "Improved",
  optimizing: "Optimized",
  documenting: "Documented",
  updating: "Updated",
  evaluating: "Evaluated",
  supervising: "Supervised",
  assisting: "Supported",
  helping: "Supported",
};

const PAST_TO_GERUND: Record<string, string> = Object.fromEntries(
  Object.entries(GERUND_TO_PAST_VERB).map(([g, p]) => [p.toLowerCase(), g])
);

export function detectWeakPhrasesInExperience(
  experienceText: string,
  maxMatches = 8
): WeakPhraseMatch[] {
  const text = experienceText || "";
  if (!text.trim()) return [];

  const matches: WeakPhraseMatch[] = [];
  const lines = text.split("\n");
  let charCursor = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    const isHeaderLine =
      !trimmed.startsWith("•") &&
      !trimmed.startsWith("-") &&
      !trimmed.startsWith("*") &&
      trimmed.includes("|");

    if (trimmed.length > 0 && !isHeaderLine) {
      for (const rule of WEAK_PHRASE_RULES) {
        const re = new RegExp(rule.pattern.source, "gi");
        let m: RegExpExecArray | null;
        while ((m = re.exec(line)) !== null) {
          const startOffset = charCursor + m.index;
          let matchedText = m[0];
          let endOffset = startOffset + matchedText.length;
          let suggestions = [...rule.suggestions];

          // Handle gerunds after "responsible for" / "in charge of" / "tasked with" / "duties included"
          // e.g. "responsible for managing teams" -> replace "responsible for managing" with "Managed" / "Led" / "Oversaw"
          if (GERUND_PREFIX_RULES.has(rule.phrase)) {
            const afterMatch = line.slice(m.index + m[0].length);
            const gerundMatch = afterMatch.match(/^(\s+)([a-z]+ing)\b/i);
            if (gerundMatch) {
              const gerundLower = gerundMatch[2].toLowerCase();
              const convertedVerb = GERUND_TO_PAST_VERB[gerundLower];
              if (convertedVerb) {
                matchedText = m[0] + gerundMatch[0];
                endOffset = startOffset + matchedText.length;
                const deduped = [
                  convertedVerb,
                  ...rule.suggestions.filter(
                    (s) => s.toLowerCase() !== convertedVerb.toLowerCase()
                  ),
                ];
                suggestions = deduped.slice(0, 3);
              }
            }
          }

          matches.push({
            id: `${startOffset}-${rule.phrase}`,
            lineNumber: i + 1,
            linePreview: trimmed.replace(/^[•\-*]\s*/, "").slice(0, 68),
            matchedText,
            rulePhrase: rule.phrase,
            suggestions,
            reason: rule.reason,
            startOffset,
            endOffset,
          });
          if (matches.length >= maxMatches) return matches;
        }
      }
    }

    charCursor += line.length + 1; // +1 for newline
  }

  return matches;
}

function matchCasing(original: string, replacement: string): string {
  if (!original || !replacement) return replacement;
  const firstChar = original.charAt(0);
  const isUpper = firstChar === firstChar.toUpperCase() && firstChar !== firstChar.toLowerCase();
  if (isUpper) {
    return replacement.charAt(0).toUpperCase() + replacement.slice(1);
  }
  return replacement.charAt(0).toLowerCase() + replacement.slice(1);
}

export function applyWeakPhraseReplacement(
  experienceText: string,
  match: WeakPhraseMatch,
  replacement: string
): string {
  const currentSlice = experienceText.slice(match.startOffset, match.endOffset);
  if (currentSlice.toLowerCase() !== match.matchedText.toLowerCase()) {
    return experienceText;
  }
  const cased = matchCasing(currentSlice, replacement);
  let tail = experienceText.slice(match.endOffset);

  // Extra safeguard: strip an immediately following duplicate gerund (e.g. "Managed managing")
  const duplicateGerund = PAST_TO_GERUND[replacement.toLowerCase()];
  if (duplicateGerund) {
    const dupRe = new RegExp(`^\\s+${duplicateGerund}\\b`, "i");
    tail = tail.replace(dupRe, "");
  }

  return experienceText.slice(0, match.startOffset) + cased + tail;
}
