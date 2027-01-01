import { extractJobKeywords } from "@/lib/keyword-match";

export type ExperienceLevel = "Entry" | "Mid" | "Senior";
export type InterviewType = "Behavioral" | "Technical" | "Mixed";
export type QuestionCategory =
  | "Behavioral"
  | "Technical"
  | "Role-Specific"
  | "Culture & Motivation";

export interface StarFramework {
  situation: string;
  task: string;
  action: string;
  result: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  category: QuestionCategory;
  whatInterviewersLookFor: string;
  star: StarFramework;
}

export interface InterviewPreset {
  id: string;
  label: string;
  role: string;
  level: ExperienceLevel;
  type: InterviewType;
  jobDescription: string;
}

export interface InterviewDeckResult {
  questions: InterviewQuestion[];
  questionsToAsk: string[];
  source: "ai" | "built-in";
  extractedKeywords: string[];
}

export const INTERVIEW_PRESETS: InterviewPreset[] = [
  {
    id: "data-analyst",
    label: "Data Analyst",
    role: "Data Analyst",
    level: "Mid",
    type: "Mixed",
    jobDescription:
      "Seeking a Data Analyst to build weekly KPI dashboards in Power BI and Google Sheets, clean and validate SQL datasets, and present actionable insights to operations leadership.",
  },
  {
    id: "solar-electrical",
    label: "Solar / Electrical Engineer",
    role: "Solar / Electrical Engineer",
    level: "Mid",
    type: "Mixed",
    jobDescription:
      "Looking for an Electrical & Solar Engineer to perform PV and battery sizing, commission hybrid inverter installations, diagnose wiring faults, and maintain IoT energy monitoring systems.",
  },
  {
    id: "software-developer",
    label: "Software Developer",
    role: "Software Developer",
    level: "Mid",
    type: "Technical",
    jobDescription:
      "Hiring a Software Developer experienced in TypeScript, React, Next.js, REST APIs, database modeling, and automated testing to ship reliable user-facing web applications.",
  },
  {
    id: "project-coordinator",
    label: "Project Coordinator",
    role: "Project Coordinator",
    level: "Entry",
    type: "Behavioral",
    jobDescription:
      "Seeking a Project Coordinator to manage timelines, coordinate partner organizations, maintain SOP trackers, organize stakeholder workshops, and compile donor-ready progress reports.",
  },
];

type RoleDomain = "data" | "solar" | "software" | "project" | "general";

function matchDomainText(text: string): RoleDomain | null {
  const lower = text.toLowerCase();
  if (
    /(data\b.*analyst|analyst\b.*data|\bkpi\b|power bi|tableau|\bsql\b|analytics|reporting analyst|business intelligence|data scientist)/.test(
      lower
    )
  ) {
    return "data";
  }
  if (
    /(\bsolar\b|\belectrical\b|\binverter\b|\bpv\b|\biot\b|\bembedded\b|\bwiring\b|\bmicrocontroller\b|\bpower grid\b|\bmicrogrid\b|\benergy engineer\b)/.test(
      lower
    )
  ) {
    return "solar";
  }
  if (
    /(\bsoftware\b|\bdeveloper\b|\bfrontend\b|\bbackend\b|full[- ]?stack|\breact\b|next\.?js|\btypescript\b|\bpython\b|\bengineer\b.*\bweb\b)/.test(
      lower
    )
  ) {
    return "software";
  }
  if (
    /(\bproject\b|\boperations\b|\bcoordinator\b|\bprogram\b|\bngo\b|m&e|\blogistics\b|\bstakeholder\b|\bgrant\b|\bevent\b)/.test(
      lower
    )
  ) {
    return "project";
  }
  return null;
}

function detectRoleDomain(role: string, jd: string): RoleDomain {
  return matchDomainText(role) ?? matchDomainText(jd) ?? "general";
}

function levelFraming(level: ExperienceLevel): string {
  if (level === "Entry") {
    return "Draw from internships, academic projects, volunteering, or hands-on coursework — emphasize how quickly you learn and verify your work.";
  }
  if (level === "Senior") {
    return "Highlight ownership, trade-offs, cross-team alignment, mentoring others, and measurable organizational impact.";
  }
  return "Emphasize independent execution, collaboration across teams, and concrete outcomes backed by real numbers.";
}

function buildDomainTechnicalQuestions(
  domain: RoleDomain,
  roleLabel: string,
  level: ExperienceLevel,
  topSkills: string[]
): InterviewQuestion[] {
  const primarySkill = topSkills[0] || "[primary tool or skill]";
  const secondarySkill = topSkills[1] || "[secondary tool]";

  if (domain === "data") {
    return [
      {
        id: "tech-data-1",
        question:
          level === "Senior"
            ? "Walk me through how you design an executive KPI dashboard from raw, messy multi-department data."
            : "How do you clean, validate, and double-check a messy dataset before sharing numbers with a manager?",
        category: "Technical",
        whatInterviewersLookFor:
          "A repeatable data-quality workflow (checking nulls, duplicates, date formats, and reconciling totals) rather than rushing straight to charts.",
        star: {
          situation: "Describe a real messy spreadsheet or database from [team/project name].",
          task: "State the reporting goal and who relied on accurate numbers.",
          action: "Explain the exact validation steps you ran using [tool you used, e.g. SQL / Excel / Google Sheets].",
          result: "Share the real improvement (e.g., removed [your metric] duplicates or cut reporting errors).",
        },
      },
      {
        id: "tech-data-2",
        question: "Explain a time your analysis uncovered an unexpected trend or discrepancy. How did you communicate it to non-technical stakeholders?",
        category: "Role-Specific",
        whatInterviewersLookFor:
          "Business judgment and storytelling clarity — translating numbers into a clear takeaway and next step without drowning listeners in jargon.",
        star: {
          situation: "Set the context around [report/dashboard name] and what people originally assumed.",
          task: "Explain the question you were investigating.",
          action: "Describe how you verified the finding in [tool you used] and framed it visually.",
          result: "State what decision or change followed (using [your real outcome]).",
        },
      },
      {
        id: "tech-data-3",
        question: `When would you choose SQL versus spreadsheets or BI tools like ${primarySkill !== "[primary tool or skill]" ? primarySkill : "Power BI"} for a recurring reporting task?`,
        category: "Technical",
        whatInterviewersLookFor:
          "Practical tool trade-offs: row scale, repeatability, auditability, stakeholder access, and maintenance effort.",
        star: {
          situation: "Reference a real recurring report you maintained for [team/client].",
          task: "Mention the volume of data and how often stakeholders needed updates.",
          action: "Explain why you selected [tool you used] and how you structured the pipeline.",
          result: "Note the time saved or reliability gained ([your metric] hours saved per week).",
        },
      },
    ];
  }

  if (domain === "solar") {
    return [
      {
        id: "tech-solar-1",
        question:
          "Walk through your step-by-step process for diagnosing a sudden voltage drop or inverter fault on a live commercial or solar site.",
        category: "Technical",
        whatInterviewersLookFor:
          "Safety-first discipline (isolation/lockout-tagout), structured root-cause isolation from source to load, and clear fault documentation.",
        star: {
          situation: "Describe a real electrical, inverter, or power issue at [site/facility name].",
          task: "State the safety constraints and uptime goal.",
          action: "Walk through the tests you performed with [instrument/tool you used] and the repair.",
          result: "Share the safe restoration time or downtime prevented ([your metric]).",
        },
      },
      {
        id: "tech-solar-2",
        question: "How do you approach load assessment, solar PV array sizing, and battery autonomy calculations for a client installation?",
        category: "Role-Specific",
        whatInterviewersLookFor:
          "Accuracy with peak vs. average load, derating factors, inverter headroom, and honest communication of trade-offs to clients.",
        star: {
          situation: "Mention a real sizing project or academic/field installation for [client/site].",
          task: "Note the target daily energy demand and budget or backup constraints.",
          action: "Detail how you audited loads, calculated panel/battery capacity in [tool you used], and verified specs.",
          result: "Share the final system performance or reliability achieved ([your real outcome]).",
        },
      },
      {
        id: "tech-solar-3",
        question: "Tell me about a time you documented wiring schematics, preventative maintenance logs, or sensor telemetry so another technician could maintain the system.",
        category: "Technical",
        whatInterviewersLookFor:
          "Maintainability, neat documentation habits, and teamwork across field handoffs.",
        star: {
          situation: "Describe a system or IoT prototype that lacked clear documentation.",
          task: "Explain why clear schematics or checklists were needed.",
          action: "Describe what you produced using [tool you used] and how you verified it on site.",
          result: "State how it helped your team troubleshoot faster ([your metric] or real feedback).",
        },
      },
    ];
  }

  if (domain === "software") {
    return [
      {
        id: "tech-sw-1",
        question:
          level === "Senior"
            ? "Describe a challenging architecture or performance bottleneck you diagnosed and resolved end-to-end."
            : "Walk me through a tricky bug you tracked down in a web app or API. How did you isolate the root cause?",
        category: "Technical",
        whatInterviewersLookFor:
          "Calm, hypothesis-driven debugging (reproducing consistently, inspecting logs/network/state, and adding safeguards against regressions).",
        star: {
          situation: "Name the feature or service in [project/app name] where the issue occurred.",
          task: "Explain the user impact and urgency.",
          action: "Detail the debugging tools ([tool you used]) and exact fix you implemented.",
          result: "Share the measurable result (e.g., resolved for [your metric] users or prevented repeat failures).",
        },
      },
      {
        id: "tech-sw-2",
        question: `How do you structure a new feature using ${primarySkill !== "[primary tool or skill]" ? primarySkill : "React / TypeScript"} and ${secondarySkill !== "[secondary tool]" ? secondarySkill : "APIs"} so it stays easy to test and maintain?`,
        category: "Role-Specific",
        whatInterviewersLookFor:
          "Clean separation of concerns, strict typing, accessible UI states (loading, empty, error), and pragmatic trade-offs.",
        star: {
          situation: "Reference a real feature you built for [project/team].",
          task: "Explain the functional and performance requirements.",
          action: "Walk through your component/API design, edge cases handled, and verification steps.",
          result: "Highlight adoption, speed improvement, or cleaner maintenance ([your real outcome]).",
        },
      },
      {
        id: "tech-sw-3",
        question: "Tell me about a code review where you received tough feedback — or gave constructive feedback that improved a release.",
        category: "Technical",
        whatInterviewersLookFor:
          "Low-ego collaboration, openness to learning, and focus on code quality rather than personal preferences.",
        star: {
          situation: "Describe the pull request and what was being shipped in [project name].",
          task: "Explain the concern raised during review.",
          action: "Describe how you discussed trade-offs respectfully and updated the implementation.",
          result: "Note how the final release improved ([your real outcome]).",
        },
      },
    ];
  }

  if (domain === "project") {
    return [
      {
        id: "tech-pm-1",
        question: "How do you track deliverables, dependencies, and deadlines when coordinating multiple partners or departments at once?",
        category: "Role-Specific",
        whatInterviewersLookFor:
          "Concrete organization habits (single source of truth tracker, clear owners, early risk flags) rather than relying on memory.",
        star: {
          situation: "Describe a multi-stakeholder program or event at [organization name].",
          task: "State the number of moving parts, partners, or deadlines involved.",
          action: "Explain the tracker or SOP you built in [tool you used] and your check-in rhythm.",
          result: "Share the delivery outcome (e.g., [your metric] milestones hit on time).",
        },
      },
      {
        id: "tech-pm-2",
        question: "Walk me through how you prepare a clear progress or donor/management report when raw updates arrive late or incomplete.",
        category: "Technical",
        whatInterviewersLookFor:
          "Proactive follow-up, data verification, and transparent status reporting without guessing or hiding gaps.",
        star: {
          situation: "Set the scene around a real reporting cycle at [organization/program].",
          task: "Explain what metrics or updates were required by the deadline.",
          action: "Describe how you followed up with contributors and standardized inputs in [tool you used].",
          result: "State the quality or timeliness achieved ([your real outcome]).",
        },
      },
      {
        id: "tech-pm-3",
        question: "Tell me about a time a timeline slipped or a vendor/partner dropped the ball right before a key milestone. How did you recover?",
        category: "Role-Specific",
        whatInterviewersLookFor:
          "Composure under pressure, transparent escalation, creative contingency planning, and post-mortem prevention.",
        star: {
          situation: "Explain the unexpected blocker on [project/event name].",
          task: "State what was at risk if the deadline was missed.",
          action: "Outline the contingency plan you proposed and coordinated with stakeholders.",
          result: "Share how the event/project succeeded and what checklist you added afterward ([your real outcome]).",
        },
      },
    ];
  }

  // General role-adaptive questions using targetRole & extracted JD skills
  return [
    {
      id: "tech-gen-1",
      question: `Walk me through a recent project where you applied ${primarySkill} in a ${roleLabel} context. What decisions did you make?`,
      category: "Technical",
      whatInterviewersLookFor:
        `Hands-on command of ${primarySkill}, clear reasoning behind your approach, and honest reflection on what worked. ${levelFraming(level)}`,
      star: {
        situation: `Describe a real project or assignment relevant to ${roleLabel} at [organization/school].`,
        task: "Explain the exact objective and constraints you faced.",
        action: `Walk through the steps you executed using ${primarySkill} and [supporting tool].`,
        result: "Share the tangible outcome or feedback received ([your metric or real result]).",
      },
    },
    {
      id: "tech-gen-2",
      question: `How do you ensure accuracy and quality in your day-to-day ${roleLabel} deliverables when working under tight deadlines?`,
      category: "Role-Specific",
      whatInterviewersLookFor:
        "Practical checklists, peer reviews, prioritization habits, and reliability under time pressure.",
      star: {
        situation: "Pick a busy week or high-stakes deadline from [team/project name].",
        task: "Clarify what had to be delivered accurately on time.",
        action: "Describe the quality checks and workflow you used in [tool you used].",
        result: "Share the result (e.g., delivered on schedule with [your real outcome]).",
      },
    },
    {
      id: "tech-gen-3",
      question: `If you joined our team as a ${roleLabel} and had to get up to speed on ${secondarySkill} quickly, what would your first 30 days look like?`,
      category: "Role-Specific",
      whatInterviewersLookFor:
        "Structured onboarding mindset: listening to stakeholders, reviewing existing docs/workflows, delivering a quick win, and asking sharp questions.",
      star: {
        situation: "Reference a previous time you ramped up quickly in a new role or project.",
        task: "Explain what you needed to learn to become productive.",
        action: "Describe your learning plan, who you shadowed, and how you documented notes.",
        result: "Highlight your first meaningful contribution ([your real outcome]).",
      },
    },
  ];
}

function buildCoreBehavioralAndCultureQuestions(
  roleLabel: string,
  level: ExperienceLevel,
  topSkills: string[]
): InterviewQuestion[] {
  const skillHighlight =
    topSkills.length >= 2
      ? `${topSkills[0]} and ${topSkills[1]}`
      : topSkills[0] || "your core technical and operational strengths";

  return [
    {
      id: "beh-1",
      question: `Tell me about yourself and what draws you to this ${roleLabel} opportunity.`,
      category: "Culture & Motivation",
      whatInterviewersLookFor:
        "A crisp 60–90 second Present → Past → Future pitch connecting your verified background directly to this role (not reciting your resume word-for-word).",
      star: {
        situation: "Present: Summarize [your current role or training] and main focus area in 1 sentence.",
        task: `Past: Highlight [1–2 real projects] showing ${skillHighlight}.`,
        action: "Connect those verified strengths directly to [key responsibility from this posting].",
        result: `Future: Share [your real impact/metric] and why you want to contribute as a ${roleLabel} here.`,
      },
    },
    {
      id: "beh-2",
      question: "Tell me about a time you faced a difficult problem with incomplete information. How did you move forward?",
      category: "Behavioral",
      whatInterviewersLookFor:
        `Resourcefulness, structured thinking, and knowing when to ask clarifying questions vs. making a documented assumption. ${levelFraming(level)}`,
      star: {
        situation: "Describe a real ambiguous task at [company/project name].",
        task: "State what decision or deliverable was blocked.",
        action: "Explain how you gathered facts, tested options using [tool you used], and aligned with your lead.",
        result: "Share the concrete outcome ([your metric or real result]).",
      },
    },
    {
      id: "beh-3",
      question: "Describe a time you had to juggle competing priorities or an unexpected urgent request. How did you decide what came first?",
      category: "Behavioral",
      whatInterviewersLookFor:
        "Calm prioritization based on business impact and deadlines, plus proactive communication before anything slips.",
      star: {
        situation: "Outline the 2–3 competing tasks you faced during [specific period].",
        task: "Explain the deadlines and stakeholder expectations.",
        action: "Walk through how you triaged tasks, communicated trade-offs, and protected quality.",
        result: "Share how both urgent and planned work were completed ([your real outcome]).",
      },
    },
    {
      id: "beh-4",
      question: "Tell me about a time you spotted an inefficient process and took initiative to improve it without being asked.",
      category: "Behavioral",
      whatInterviewersLookFor:
        "Ownership mindset and practical improvement — even small checklists, templates, or scripts that save a team recurring hours stand out.",
      star: {
        situation: "Describe the repetitive or error-prone task at [team/organization].",
        task: "State why the old way slowed the team down.",
        action: "Explain the cleaner workflow or template you created in [tool you used].",
        result: "Quantify the real benefit if known (e.g., saved [your metric] minutes/hours per week).",
      },
    },
    {
      id: "beh-5",
      question: "Tell me about a disagreement or miscommunication with a teammate or stakeholder. How did you resolve it?",
      category: "Culture & Motivation",
      whatInterviewersLookFor:
        "Emotional maturity, active listening, focusing on shared goals instead of blame, and leaving the working relationship stronger.",
      star: {
        situation: "Briefly explain the context of the misunderstanding on [project name].",
        task: "Clarify the shared goal you both needed to achieve.",
        action: "Describe how you listened to their perspective, shared facts calmly, and proposed a path forward.",
        result: "Note the resolution and what you learned for future collaboration ([your real outcome]).",
      },
    },
  ];
}

export function generateLocalInterviewDeck(params: {
  targetRole: string;
  level: ExperienceLevel;
  interviewType: InterviewType;
  jobDescription: string;
}): InterviewDeckResult {
  const roleLabel = params.targetRole.trim() || "Target Role";
  const extractedKeywords = params.jobDescription.trim()
    ? extractJobKeywords(params.jobDescription, 8)
    : [];
  const domain = detectRoleDomain(roleLabel, params.jobDescription);

  const techAndRole = buildDomainTechnicalQuestions(
    domain,
    roleLabel,
    params.level,
    extractedKeywords
  );
  const behavioralAndCulture = buildCoreBehavioralAndCultureQuestions(
    roleLabel,
    params.level,
    extractedKeywords
  );

  let ordered: InterviewQuestion[];
  if (params.interviewType === "Technical") {
    const extraTech: InterviewQuestion = {
      id: "tech-extra-jd",
      question:
        extractedKeywords.length > 0
          ? `This role highlights ${extractedKeywords.slice(0, 3).join(", ")}. Which of these is your strongest hands-on area, and what real example proves it?`
          : `What technical skill or tool has had the biggest impact on your effectiveness as a ${roleLabel}, and how do you keep it sharp?`,
      category: "Technical",
      whatInterviewersLookFor:
        "Honest self-awareness about strengths vs. areas still growing, backed by specific hands-on work rather than buzzwords.",
      star: {
        situation: "Choose a real project where you used [tool you used] end-to-end.",
        task: "State the concrete problem you solved.",
        action: "Detail the exact workflow, configuration, or analysis you handled personally.",
        result: "Share the verifiable outcome ([your metric or real feedback]).",
      },
    };
    ordered = [
      ...techAndRole,
      extraTech,
      behavioralAndCulture[1],
      behavioralAndCulture[3],
      behavioralAndCulture[0],
    ];
  } else if (params.interviewType === "Behavioral") {
    const extraBeh: InterviewQuestion = {
      id: "beh-extra-mistake",
      question: "Tell me about a mistake or setback you experienced in a project. What did you change afterward?",
      category: "Behavioral",
      whatInterviewersLookFor:
        "Accountability without excuses, fast corrective action, and a concrete habit or checklist you adopted afterward.",
      star: {
        situation: "Briefly explain what went wrong on [project/task name].",
        task: "State what needed to be fixed and who was affected.",
        action: "Explain how you owned the issue, communicated early, and fixed the root cause.",
        result: "Share the recovery outcome and the safeguard you use today ([your real outcome]).",
      },
    };
    ordered = [
      behavioralAndCulture[0],
      behavioralAndCulture[1],
      behavioralAndCulture[2],
      behavioralAndCulture[3],
      extraBeh,
      behavioralAndCulture[4],
      techAndRole[1],
    ];
  } else {
    // Mixed: balanced 8-question deck across all 4 categories
    ordered = [
      behavioralAndCulture[0],
      techAndRole[0],
      behavioralAndCulture[1],
      techAndRole[1],
      behavioralAndCulture[2],
      techAndRole[2],
      behavioralAndCulture[3],
      behavioralAndCulture[4],
    ];
  }

  const questionsToAsk = [
    `What does success look like in the first 90 days for a ${roleLabel} on this team?`,
    "What is the biggest bottleneck or priority the team is hoping this hire will help tackle first?",
    "How does this role collaborate with neighboring teams or stakeholders week to week?",
    "What tools, review rhythms, or growth opportunities help top performers thrive here?",
  ];

  return {
    questions: ordered,
    questionsToAsk,
    source: "built-in",
    extractedKeywords,
  };
}

interface RawGeminiInterviewResponse {
  commonQuestions?: {
    question?: string;
    whatInterviewersLookFor?: string;
    answerStructure?: string;
  }[];
  technicalQuestions?: {
    question?: string;
    keyConcepts?: string;
    answerStructure?: string;
  }[];
  behavioralQuestions?: {
    question?: string;
    starGuide?: {
      situation?: string;
      task?: string;
      action?: string;
      result?: string;
    };
  }[];
  questionsToAskEmployer?: string[];
}

export function normalizeAiInterviewDeck(
  raw: unknown,
  fallback: InterviewDeckResult
): InterviewDeckResult {
  if (!raw || typeof raw !== "object") return fallback;
  const data = raw as RawGeminiInterviewResponse;
  const merged: InterviewQuestion[] = [];

  if (Array.isArray(data.commonQuestions)) {
    data.commonQuestions.slice(0, 2).forEach((item, idx) => {
      if (!item?.question?.trim()) return;
      merged.push({
        id: `ai-common-${idx}`,
        question: item.question.trim(),
        category: idx === 0 ? "Culture & Motivation" : "Role-Specific",
        whatInterviewersLookFor:
          item.whatInterviewersLookFor?.trim() ||
          "Clear motivation, concise structure, and genuine alignment with the role.",
        star: {
          situation: item.answerStructure?.trim() || "Introduce your relevant background at [organization/project].",
          task: "Connect your experience to the key responsibility in this posting.",
          action: "Walk through 1–2 concrete examples using [tool you used].",
          result: "Close with [your real outcome] and why this role fits your next step.",
        },
      });
    });
  }

  if (Array.isArray(data.technicalQuestions)) {
    data.technicalQuestions.slice(0, 3).forEach((item, idx) => {
      if (!item?.question?.trim()) return;
      merged.push({
        id: `ai-tech-${idx}`,
        question: item.question.trim(),
        category: idx === 2 ? "Role-Specific" : "Technical",
        whatInterviewersLookFor:
          item.keyConcepts?.trim() ||
          "Practical reasoning, hands-on accuracy, and honest communication of trade-offs.",
        star: {
          situation: "Anchor your answer in a real task or project from [project/team name].",
          task: "Explain the technical requirement or constraint you needed to solve.",
          action:
            item.answerStructure?.trim() ||
            "Walk through your exact approach step-by-step using [tool you used].",
          result: "Share the verifiable outcome ([your metric or real result]).",
        },
      });
    });
  }

  if (Array.isArray(data.behavioralQuestions)) {
    data.behavioralQuestions.slice(0, 3).forEach((item, idx) => {
      if (!item?.question?.trim()) return;
      merged.push({
        id: `ai-beh-${idx}`,
        question: item.question.trim(),
        category: "Behavioral",
        whatInterviewersLookFor:
          "Specific ownership, calm problem-solving, and measurable or verifiable lessons learned.",
        star: {
          situation:
            item.starGuide?.situation?.trim() ||
            "Set the scene concisely at [organization/project name].",
          task:
            item.starGuide?.task?.trim() ||
            "Clarify your exact responsibility and goal.",
          action:
            item.starGuide?.action?.trim() ||
            "Detail the steps you personally took using [tool you used].",
          result:
            item.starGuide?.result?.trim() ||
            "Share the real result ([your metric] or stakeholder feedback).",
        },
      });
    });
  }

  if (merged.length < 4) return fallback;

  // Top up to at least 6 questions using fallback if AI returned fewer
  const existingQs = new Set(merged.map((q) => q.question.toLowerCase()));
  for (const fb of fallback.questions) {
    if (merged.length >= 8) break;
    if (!existingQs.has(fb.question.toLowerCase())) {
      merged.push(fb);
    }
  }

  const questionsToAsk =
    Array.isArray(data.questionsToAskEmployer) && data.questionsToAskEmployer.length > 0
      ? data.questionsToAskEmployer.filter((s): s is string => typeof s === "string" && s.trim().length > 0).slice(0, 5)
      : fallback.questionsToAsk;

  return {
    questions: merged.slice(0, 8),
    questionsToAsk,
    source: "ai",
    extractedKeywords: fallback.extractedKeywords,
  };
}
