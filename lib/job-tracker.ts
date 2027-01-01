export type ApplicationStatus = "saved" | "applied" | "interview" | "offer";

export interface TrackedJob {
  id: string;
  sourceJobId?: string;
  title: string;
  company: string;
  location: string;
  url?: string;
  source?: string;
  status: ApplicationStatus;
  notes: string;
  dateAdded: string;
}

export interface TrackerColumnDef {
  id: ApplicationStatus;
  label: string;
  accentDot: string;
  borderTop: string;
  emptyHint: string;
}

export const TRACKER_COLUMNS: readonly TrackerColumnDef[] = [
  {
    id: "saved",
    label: "Saved",
    accentDot: "bg-slate-400",
    borderTop: "border-t-slate-400",
    emptyHint: "Save roles from Browse Jobs or add one manually.",
  },
  {
    id: "applied",
    label: "Applied",
    accentDot: "bg-[#1a91f0]",
    borderTop: "border-t-[#1a91f0]",
    emptyHint: "Move roles here once you submit your tailored CV.",
  },
  {
    id: "interview",
    label: "Interview",
    accentDot: "bg-amber-500",
    borderTop: "border-t-amber-500",
    emptyHint: "Track upcoming screening calls & panel dates here.",
  },
  {
    id: "offer",
    label: "Offer",
    accentDot: "bg-emerald-500",
    borderTop: "border-t-emerald-500",
    emptyHint: "Compare offers, start dates, and compensation.",
  },
] as const;

export const EXTERNAL_JOB_SOURCES: readonly string[] = [
  "Manual",
  "LinkedIn",
  "Job in Rwanda",
  "New Times Jobs",
  "ReliefWeb",
  "MIFOTRA",
  "Kora Job Portal",
  "Company Website",
  "Other",
] as const;

export const TRACKER_STORAGE_KEY = "bosco_job_tracker_v1";
const TRACKER_CHANGE_EVENT = "bosco-job-tracker-change";

const EMPTY_LIST: TrackedJob[] = [];
let cachedRaw: string | null = null;
let cachedParsed: TrackedJob[] = EMPTY_LIST;

function isValidStatus(value: unknown): value is ApplicationStatus {
  return value === "saved" || value === "applied" || value === "interview" || value === "offer";
}

function normalizeTrackedList(raw: string | null): TrackedJob[] {
  if (!raw) return EMPTY_LIST;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_LIST;
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
      .map((item, idx) => ({
        id: typeof item.id === "string" && item.id ? item.id : `job-${idx}`,
        sourceJobId: typeof item.sourceJobId === "string" ? item.sourceJobId : undefined,
        title: typeof item.title === "string" ? item.title : "Untitled Role",
        company: typeof item.company === "string" ? item.company : "Organization",
        location: typeof item.location === "string" ? item.location : "Rwanda / Remote",
        url: typeof item.url === "string" && item.url.trim() ? item.url.trim() : undefined,
        source: typeof item.source === "string" ? item.source : undefined,
        status: isValidStatus(item.status) ? item.status : "saved",
        notes: typeof item.notes === "string" ? item.notes : "",
        dateAdded:
          typeof item.dateAdded === "string" && item.dateAdded
            ? item.dateAdded
            : new Date().toISOString(),
      }));
  } catch {
    return EMPTY_LIST;
  }
}

export function subscribeTracker(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === TRACKER_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(TRACKER_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(TRACKER_CHANGE_EVENT, callback);
  };
}

export function getTrackerSnapshot(): TrackedJob[] {
  if (typeof window === "undefined") return EMPTY_LIST;
  try {
    const raw = window.localStorage.getItem(TRACKER_STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    cachedParsed = normalizeTrackedList(raw);
    return cachedParsed;
  } catch {
    return EMPTY_LIST;
  }
}

export function getServerTrackerSnapshot(): TrackedJob[] {
  return EMPTY_LIST;
}

export function saveTrackerItems(items: TrackedJob[]): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(items);
    window.localStorage.setItem(TRACKER_STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedParsed = items;
    window.dispatchEvent(new Event(TRACKER_CHANGE_EVENT));
  } catch {}
}

export function isJobAlreadySaved(
  items: TrackedJob[],
  candidate: { id?: string; title: string; company: string; url?: string }
): boolean {
  const normTitle = candidate.title.trim().toLowerCase();
  const normCompany = candidate.company.trim().toLowerCase();
  const normUrl = (candidate.url || "").trim().toLowerCase();

  return items.some((item) => {
    if (candidate.id && item.sourceJobId && item.sourceJobId === candidate.id) return true;
    if (normUrl && item.url && item.url.trim().toLowerCase() === normUrl) return true;
    return (
      item.title.trim().toLowerCase() === normTitle &&
      item.company.trim().toLowerCase() === normCompany
    );
  });
}

export function computeTrackerStats(items: TrackedJob[]): {
  total: number;
  saved: number;
  applied: number;
  interview: number;
  offer: number;
} {
  let saved = 0;
  let applied = 0;
  let interview = 0;
  let offer = 0;
  for (const item of items) {
    if (item.status === "saved") saved += 1;
    else if (item.status === "applied") applied += 1;
    else if (item.status === "interview") interview += 1;
    else if (item.status === "offer") offer += 1;
  }
  return { total: items.length, saved, applied, interview, offer };
}

export function createSampleTrackedJobs(): TrackedJob[] {
  const now = Date.now();
  const day = 86_400_000;
  return [
    {
      id: `sample-saved-${now}`,
      title: "Data & KPI Reporting Analyst",
      company: "CleanGrid Africa",
      location: "Kigali, Rwanda (Hybrid)",
      url: "https://www.jobinrwanda.com/",
      source: "Job in Rwanda",
      status: "saved",
      notes: "Tailor skills to emphasize Power BI, SQL, and weekly executive dashboards.",
      dateAdded: new Date(now - day).toISOString(),
    },
    {
      id: `sample-applied-${now + 1}`,
      title: "Monitoring & Evaluation (M&E) Officer",
      company: "East Africa Development Initiative",
      location: "Kigali, Rwanda",
      url: "https://reliefweb.int/",
      source: "ReliefWeb",
      status: "applied",
      notes: "Submitted ATS-checked PDF + cover letter. Follow up next week.",
      dateAdded: new Date(now - 3 * day).toISOString(),
    },
    {
      id: `sample-interview-${now + 2}`,
      title: "Full-Stack TypeScript Developer",
      company: "Remote SaaS Partner",
      location: "Worldwide Remote",
      url: "https://www.linkedin.com/jobs/",
      source: "LinkedIn",
      status: "interview",
      notes: "Technical interview scheduled Thursday 2:00 PM CAT — review Next.js & SQL projects.",
      dateAdded: new Date(now - 6 * day).toISOString(),
    },
    {
      id: `sample-offer-${now + 3}`,
      title: "Operations & Programs Coordinator",
      company: "Kigali Innovation Hub",
      location: "Kigali, Rwanda",
      source: "New Times Jobs",
      status: "offer",
      notes: "Review start date and hybrid schedule before confirming.",
      dateAdded: new Date(now - 10 * day).toISOString(),
    },
  ];
}
