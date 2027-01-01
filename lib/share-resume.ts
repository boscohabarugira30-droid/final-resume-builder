export type SharePageSizeId = "a4" | "letter";

export interface ShareCustomSection {
  id: string;
  title: string;
  content: string;
}

export interface ShareResumeData {
  name: string;
  role: string;
  email: string;
  phone: string;
  linkedin: string;
  website: string;
  location: string;
  summary: string;
  experience: string;
  projects: string;
  education: string;
  skills: string;
  certifications: string;
  achievements: string;
  languages: string;
}

export interface SharedResumeSnapshot {
  v: 1;
  id: string;
  updatedAt: string;
  templateId: string;
  themeColor: string;
  fontId: string;
  densityId: string;
  pageSizeId: SharePageSizeId;
  sectionOrder: string[];
  sectionLabels: Record<string, string>;
  customSections: ShareCustomSection[];
  showPhoto: boolean;
  photo: string | null;
  data: ShareResumeData;
}

export interface StoredShareRecord {
  id: string;
  active: boolean;
  updatedAt: string;
  snapshot: SharedResumeSnapshot;
}

export type ResolvedShareResult =
  | { status: "found"; snapshot: SharedResumeSnapshot; source: "local" | "url" }
  | { status: "private"; id: string }
  | { status: "not_found"; id: string };

export const SHARE_REGISTRY_KEY = "bosco_shared_resumes_v1";
export const ACTIVE_SHARE_ID_KEY = "bosco_active_share_id_v1";

export const SHARE_DEFAULT_SECTION_ORDER: string[] = [
  "summary",
  "experience",
  "projects",
  "skills",
  "achievements",
  "education",
  "certifications",
  "languages",
];

export const SHARE_DEFAULT_LABELS: Record<string, string> = {
  summary: "Professional Summary",
  experience: "Work Experience",
  projects: "Projects",
  achievements: "Key Achievements",
  skills: "Skills",
  education: "Education",
  certifications: "Certifications",
  languages: "Languages",
};

export function generateShareId(name: string): string {
  const base = (name || "resume")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 26);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${base || "resume"}-${rand}`;
}

export function getOrCreateActiveShareId(name: string): string {
  if (typeof window === "undefined") return generateShareId(name);
  try {
    const existing = window.localStorage.getItem(ACTIVE_SHARE_ID_KEY);
    if (existing && /^[a-z0-9-]{4,48}$/i.test(existing)) {
      return existing;
    }
    const created = generateShareId(name);
    window.localStorage.setItem(ACTIVE_SHARE_ID_KEY, created);
    return created;
  } catch {
    return generateShareId(name);
  }
}

export function readShareRegistry(): Record<string, StoredShareRecord> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(SHARE_REGISTRY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as Record<string, StoredShareRecord>;
  } catch {
    return {};
  }
}

export function writeShareRecord(record: StoredShareRecord): void {
  if (typeof window === "undefined") return;
  try {
    const registry = readShareRegistry();
    registry[record.id] = record;
    // Keep at most 15 recent share records in browser storage
    const entries = Object.values(registry).sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt)
    );
    const trimmed: Record<string, StoredShareRecord> = {};
    for (const entry of entries.slice(0, 15)) {
      trimmed[entry.id] = entry;
    }
    window.localStorage.setItem(SHARE_REGISTRY_KEY, JSON.stringify(trimmed));
    window.localStorage.setItem(ACTIVE_SHARE_ID_KEY, record.id);
  } catch {
    // Ignore storage quota errors
  }
}

export function getStoredShareRecord(id: string): StoredShareRecord | null {
  if (!id) return null;
  const registry = readShareRegistry();
  return registry[id] || null;
}

export function setStoredShareActive(id: string, active: boolean): void {
  const existing = getStoredShareRecord(id);
  if (!existing) return;
  writeShareRecord({
    ...existing,
    active,
    updatedAt: new Date().toISOString(),
  });
}

// ─── Compact UTF-8 URL-Safe Snapshot Codec (Zero DB Migration Required) ───────

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(str: string): Uint8Array {
  const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = base64.length % 4 === 0 ? "" : "=".repeat(4 - (base64.length % 4));
  const binary = atob(base64 + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

interface CompactPayload {
  v: 1;
  u?: string;
  t?: string;
  c?: string;
  f?: string;
  d?: string;
  ps?: SharePageSizeId;
  so?: string[];
  sl?: Record<string, string>;
  cs?: ShareCustomSection[];
  sp?: 0 | 1;
  ph?: string;
  // Resume fields
  n?: string;
  r?: string;
  e?: string;
  p?: string;
  l?: string;
  w?: string;
  lo?: string;
  su?: string;
  ex?: string;
  pr?: string;
  ed?: string;
  sk?: string;
  ce?: string;
  ac?: string;
  la?: string;
}

export function isPhotoSafeForUrl(photo: string | null | undefined): boolean {
  if (!photo) return false;
  if (photo.startsWith("data:")) return false;
  return photo.length <= 320 && (photo.startsWith("https://") || photo.startsWith("/"));
}

export function encodeShareSnapshot(snapshot: SharedResumeSnapshot): string {
  const compact: CompactPayload = { v: 1 };
  if (snapshot.updatedAt) compact.u = snapshot.updatedAt;
  if (snapshot.templateId && snapshot.templateId !== "minimal-ats") compact.t = snapshot.templateId;
  if (snapshot.themeColor && snapshot.themeColor !== "#18181b") compact.c = snapshot.themeColor;
  if (snapshot.fontId && snapshot.fontId !== "sans") compact.f = snapshot.fontId;
  if (snapshot.densityId && snapshot.densityId !== "balanced") compact.d = snapshot.densityId;
  if (snapshot.pageSizeId && snapshot.pageSizeId !== "a4") compact.ps = snapshot.pageSizeId;

  const isDefaultOrder =
    snapshot.sectionOrder.length === SHARE_DEFAULT_SECTION_ORDER.length &&
    snapshot.sectionOrder.every((k, i) => k === SHARE_DEFAULT_SECTION_ORDER[i]);
  if (!isDefaultOrder) compact.so = snapshot.sectionOrder;

  const customLabels: Record<string, string> = {};
  for (const [k, v] of Object.entries(snapshot.sectionLabels || {})) {
    if (v && v !== SHARE_DEFAULT_LABELS[k]) {
      customLabels[k] = v;
    }
  }
  if (Object.keys(customLabels).length > 0) compact.sl = customLabels;

  if (snapshot.customSections && snapshot.customSections.length > 0) {
    compact.cs = snapshot.customSections;
  }

  if (snapshot.showPhoto && isPhotoSafeForUrl(snapshot.photo)) {
    compact.sp = 1;
    compact.ph = snapshot.photo as string;
  } else {
    compact.sp = 0;
  }

  const d = snapshot.data;
  if (d.name) compact.n = d.name;
  if (d.role) compact.r = d.role;
  if (d.email) compact.e = d.email;
  if (d.phone) compact.p = d.phone;
  if (d.linkedin) compact.l = d.linkedin;
  if (d.website) compact.w = d.website;
  if (d.location) compact.lo = d.location;
  if (d.summary) compact.su = d.summary;
  if (d.experience) compact.ex = d.experience;
  if (d.projects) compact.pr = d.projects;
  if (d.education) compact.ed = d.education;
  if (d.skills) compact.sk = d.skills;
  if (d.certifications) compact.ce = d.certifications;
  if (d.achievements) compact.ac = d.achievements;
  if (d.languages) compact.la = d.languages;

  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function decodeShareSnapshot(
  encoded: string,
  fallbackId = "shared-resume"
): SharedResumeSnapshot | null {
  if (!encoded || encoded.length > 48000) return null;
  try {
    const bytes = base64UrlToBytes(encoded.trim());
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<CompactPayload>;
    if (!parsed || parsed.v !== 1) return null;

    const str = (v: unknown) => (typeof v === "string" ? v : "");

    const data: ShareResumeData = {
      name: str(parsed.n),
      role: str(parsed.r),
      email: str(parsed.e),
      phone: str(parsed.p),
      linkedin: str(parsed.l),
      website: str(parsed.w),
      location: str(parsed.lo),
      summary: str(parsed.su),
      experience: str(parsed.ex),
      projects: str(parsed.pr),
      education: str(parsed.ed),
      skills: str(parsed.sk),
      certifications: str(parsed.ce),
      achievements: str(parsed.ac),
      languages: str(parsed.la),
    };

    const hasAnyContent = Boolean(
      data.name.trim() ||
        data.role.trim() ||
        data.summary.trim() ||
        data.experience.trim() ||
        data.skills.trim()
    );
    if (!hasAnyContent) return null;

    const sectionOrder =
      Array.isArray(parsed.so) && parsed.so.every((x) => typeof x === "string")
        ? parsed.so
        : [...SHARE_DEFAULT_SECTION_ORDER];

    const sectionLabels: Record<string, string> = {
      ...SHARE_DEFAULT_LABELS,
      ...(parsed.sl && typeof parsed.sl === "object" ? parsed.sl : {}),
    };

    const customSections: ShareCustomSection[] = Array.isArray(parsed.cs)
      ? parsed.cs
          .filter(
            (s): s is ShareCustomSection =>
              Boolean(s) &&
              typeof s.id === "string" &&
              typeof s.title === "string" &&
              typeof s.content === "string"
          )
          .slice(0, 12)
      : [];

    const safeColor =
      typeof parsed.c === "string" && /^#[0-9a-fA-F]{3,8}$/.test(parsed.c)
        ? parsed.c
        : "#18181b";

    const safePhoto =
      parsed.sp === 1 && isPhotoSafeForUrl(parsed.ph) ? (parsed.ph as string) : null;

    return {
      v: 1,
      id: fallbackId,
      updatedAt: str(parsed.u) || new Date().toISOString(),
      templateId: str(parsed.t) || "minimal-ats",
      themeColor: safeColor,
      fontId: str(parsed.f) || "sans",
      densityId: str(parsed.d) || "balanced",
      pageSizeId: parsed.ps === "letter" ? "letter" : "a4",
      sectionOrder,
      sectionLabels,
      customSections,
      showPhoto: Boolean(safePhoto),
      photo: safePhoto,
      data,
    };
  } catch {
    return null;
  }
}

export function buildShareUrl(
  origin: string,
  id: string,
  snapshot: SharedResumeSnapshot
): string {
  const cleanOrigin = origin.replace(/\/$/, "");
  const encoded = encodeShareSnapshot(snapshot);
  return `${cleanOrigin}/r/${encodeURIComponent(id)}#s=${encoded}`;
}

export function extractEncodedPayloadFromLocation(
  hash: string,
  search: string
): string | null {
  if (hash) {
    const cleanHash = hash.replace(/^#/, "");
    const hashParams = new URLSearchParams(cleanHash);
    const fromHash = hashParams.get("s") || hashParams.get("d");
    if (fromHash) return fromHash;
  }
  if (search) {
    const searchParams = new URLSearchParams(search);
    const fromSearch = searchParams.get("s") || searchParams.get("d");
    if (fromSearch) return fromSearch;
  }
  return null;
}

export function resolveSharedResume(
  id: string,
  hash: string,
  search: string
): ResolvedShareResult {
  const stored = getStoredShareRecord(id);
  if (stored) {
    if (!stored.active) {
      return { status: "private", id };
    }
    return { status: "found", snapshot: stored.snapshot, source: "local" };
  }

  const encoded = extractEncodedPayloadFromLocation(hash, search);
  if (encoded) {
    const decoded = decodeShareSnapshot(encoded, id);
    if (decoded) {
      return { status: "found", snapshot: decoded, source: "url" };
    }
  }

  return { status: "not_found", id };
}

export function buildShareChannels(
  shareUrl: string,
  candidateName: string,
  roleTitle: string
) {
  const displayName = candidateName.trim() || "My";
  const roleSuffix = roleTitle.trim() ? ` (${roleTitle.trim()})` : "";
  const message = `Hi! Here is ${displayName}'s resume${roleSuffix}: ${shareUrl}`;
  const emailSubject = `${displayName} — Resume${roleSuffix}`;
  const emailBody = `Hello,\n\nPlease find my online resume here:\n${shareUrl}\n\nBest regards,\n${displayName}`;

  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(message)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
    email: `mailto:?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`,
  };
}
