"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  Link2,
  Lock,
  Mail,
  MessageCircle,
  RefreshCw,
  Share2,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  buildShareChannels,
  buildShareUrl,
  generateShareId,
  getOrCreateActiveShareId,
  getStoredShareRecord,
  isPhotoSafeForUrl,
  setStoredShareActive,
  writeShareRecord,
  type ShareCustomSection,
  type SharePageSizeId,
  type ShareResumeData,
  type SharedResumeSnapshot,
} from "@/lib/share-resume";

interface ShareResumeModalProps {
  open: boolean;
  dark: boolean;
  onClose: () => void;
  onNotify?: (msg: string) => void;
  data: ShareResumeData;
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
}

function LinkedInIcon({ size = 15 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
    </svg>
  );
}

export default function ShareResumeModal({
  open,
  dark,
  onClose,
  onNotify,
  data,
  templateId,
  themeColor,
  fontId,
  densityId,
  pageSizeId,
  sectionOrder,
  sectionLabels,
  customSections,
  showPhoto,
  photo,
}: ShareResumeModalProps) {
  const [shareId, setShareId] = useState<string>(() => getOrCreateActiveShareId(data.name));
  const [isActive, setIsActive] = useState<boolean>(() => {
    const existing = getStoredShareRecord(getOrCreateActiveShareId(data.name));
    return existing ? existing.active : true;
  });
  const [copied, setCopied] = useState(false);

  const buildCurrentSnapshot = useCallback(
    (idToUse: string): SharedResumeSnapshot => ({
      v: 1,
      id: idToUse,
      updatedAt: new Date().toISOString(),
      templateId,
      themeColor,
      fontId,
      densityId,
      pageSizeId,
      sectionOrder: [...sectionOrder],
      sectionLabels: { ...sectionLabels },
      customSections: customSections.map((s) => ({ ...s })),
      showPhoto,
      photo,
      data: {
        name: data.name,
        role: data.role,
        email: data.email,
        phone: data.phone,
        linkedin: data.linkedin,
        website: data.website,
        location: data.location,
        summary: data.summary,
        experience: data.experience,
        projects: data.projects,
        education: data.education,
        skills: data.skills,
        certifications: data.certifications,
        achievements: data.achievements,
        languages: data.languages,
      },
    }),
    [
      templateId,
      themeColor,
      fontId,
      densityId,
      pageSizeId,
      sectionOrder,
      sectionLabels,
      customSections,
      showPhoto,
      photo,
      data,
    ]
  );

  const snapshot = useMemo(() => buildCurrentSnapshot(shareId), [buildCurrentSnapshot, shareId]);

  // Persist fresh snapshot to localStorage whenever modal is open or resume changes
  useEffect(() => {
    if (!open) return;
    writeShareRecord({
      id: shareId,
      active: isActive,
      updatedAt: snapshot.updatedAt,
      snapshot,
    });
  }, [open, shareId, isActive, snapshot]);

  // Escape key + body scroll lock while open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const origin = typeof window !== "undefined" ? window.location.origin : "https://boscoresume.app";
  const shareUrl = useMemo(
    () => buildShareUrl(origin, shareId, snapshot),
    [origin, shareId, snapshot]
  );
  const channels = useMemo(
    () => buildShareChannels(shareUrl, data.name, data.role),
    [shareUrl, data.name, data.role]
  );

  const hasLocalOnlyPhoto = Boolean(showPhoto && photo && !isPhotoSafeForUrl(photo));

  const handleToggleActive = () => {
    const next = !isActive;
    setIsActive(next);
    setStoredShareActive(shareId, next);
    onNotify?.(next ? "Public resume link activated" : "Resume link set to private");
  };

  const handleRegenerateId = () => {
    const nextId = generateShareId(data.name);
    setShareId(nextId);
    setIsActive(true);
    const nextSnapshot = buildCurrentSnapshot(nextId);
    writeShareRecord({
      id: nextId,
      active: true,
      updatedAt: nextSnapshot.updatedAt,
      snapshot: nextSnapshot,
    });
    setCopied(false);
    onNotify?.("Generated a fresh share link");
  };

  const handleCopy = async () => {
    if (!isActive) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = shareUrl;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    onNotify?.("Copied shareable resume link!");
    window.setTimeout(() => setCopied(false), 2400);
  };

  if (!open || typeof document === "undefined") return null;

  const headingColor = dark ? "text-white" : "text-[#1e2532]";
  const bodyColor = dark ? "text-slate-300" : "text-[#515c70]";
  const surfaceCls = dark
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 text-[#1e2532]";

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-resume-modal-title"
      data-testid="share-resume-modal"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl ${surfaceCls}`}
      >
        {/* Top Modal Header */}
        <div
          className={`px-6 py-4 border-b flex items-center justify-between gap-3 ${
            dark ? "border-slate-800 bg-slate-950/60" : "border-slate-200 bg-[#eff2f9]/80"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#1a91f0] text-white flex items-center justify-center shadow-xs">
              <Share2 size={15} />
            </span>
            <div>
              <h2 id="share-resume-modal-title" className={`text-base font-extrabold ${headingColor}`}>
                Share Online Resume
              </h2>
              <p className={`text-[11px] font-medium ${bodyColor}`}>
                Send recruiters a clean, distraction-free web view
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Public Link Toggle Card */}
          <div
            className={`rounded-2xl border p-4 flex items-center justify-between gap-4 ${
              isActive
                ? dark
                  ? "bg-emerald-950/25 border-emerald-500/35"
                  : "bg-emerald-50/70 border-emerald-200"
                : dark
                ? "bg-slate-950/70 border-slate-800"
                : "bg-[#eff2f9]/70 border-slate-200"
            }`}
          >
            <div className="flex items-start gap-3 min-w-0">
              <span
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isActive
                    ? "bg-emerald-500 text-white"
                    : dark
                    ? "bg-slate-800 text-slate-400"
                    : "bg-white text-slate-500 border border-slate-200"
                }`}
              >
                {isActive ? <Globe size={16} /> : <Lock size={16} />}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className={`text-sm font-extrabold ${headingColor}`}>Public Link</p>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      isActive
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                        : dark
                        ? "bg-slate-800 text-slate-400"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {isActive ? "Link active" : "Private"}
                  </span>
                </div>
                <p className={`text-xs mt-0.5 ${bodyColor}`}>
                  {isActive
                    ? "Recruiters can view and print your latest resume snapshot."
                    : "Link is paused. Turn this on to share with employers."}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              aria-label={isActive ? "Set resume link to private" : "Activate public resume link"}
              onClick={handleToggleActive}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                isActive ? "bg-[#1a91f0]" : dark ? "bg-slate-700" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                  isActive ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* Share URL Input + Copy Button */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="shareable-resume-url"
                className={`text-xs font-bold flex items-center gap-1.5 ${headingColor}`}
              >
                <Link2 size={13} className="text-[#1a91f0]" /> Your Shareable Link
              </label>
              <button
                type="button"
                onClick={handleRegenerateId}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1a91f0] hover:underline cursor-pointer"
                title="Create a new link slug"
              >
                <RefreshCw size={11} /> New slug
              </button>
            </div>

            <div className="flex gap-2">
              <input
                id="shareable-resume-url"
                type="text"
                readOnly
                value={isActive ? shareUrl : `${origin}/r/${shareId} (Private)`}
                onFocus={(e) => e.currentTarget.select()}
                className={`flex-1 min-w-0 px-3 py-2.5 rounded-xl border text-xs font-mono truncate focus:outline-none focus:ring-2 focus:ring-[#1a91f0]/30 ${
                  dark
                    ? "bg-slate-950 border-slate-700 text-slate-200"
                    : "bg-[#eff2f9]/70 border-slate-200 text-[#1e2532]"
                } ${!isActive ? "opacity-60" : ""}`}
              />
              <button
                type="button"
                onClick={handleCopy}
                disabled={!isActive}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors shrink-0 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer ${
                  copied
                    ? "bg-emerald-500 text-white"
                    : "bg-[#1a91f0] hover:bg-[#117dd3] text-white shadow-xs"
                }`}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? "✓ Copied!" : "Copy Link"}</span>
              </button>
            </div>
          </div>

          {/* Quick Share Actions */}
          <div className="space-y-2.5">
            <p className={`text-[11px] font-black uppercase tracking-wider ${bodyColor}`}>
              Quick Share
            </p>
            <div className="grid grid-cols-3 gap-2">
              <a
                href={isActive ? channels.whatsapp : undefined}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={!isActive}
                onClick={(e) => {
                  if (!isActive) e.preventDefault();
                }}
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                  !isActive
                    ? "opacity-45 pointer-events-none"
                    : dark
                    ? "bg-slate-950 border-slate-800 text-emerald-300 hover:border-emerald-500/60 hover:bg-emerald-950/30"
                    : "bg-white border-slate-200 text-emerald-700 hover:border-emerald-400 hover:bg-emerald-50/70"
                }`}
              >
                <MessageCircle size={14} /> WhatsApp
              </a>

              <a
                href={isActive ? channels.linkedin : undefined}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={!isActive}
                onClick={(e) => {
                  if (!isActive) e.preventDefault();
                }}
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                  !isActive
                    ? "opacity-45 pointer-events-none"
                    : dark
                    ? "bg-slate-950 border-slate-800 text-[#7ac5ff] hover:border-[#1a91f0] hover:bg-[#1a91f0]/15"
                    : "bg-white border-slate-200 text-[#0a66c2] hover:border-[#0a66c2] hover:bg-blue-50/70"
                }`}
              >
                <LinkedInIcon size={14} /> LinkedIn
              </a>

              <a
                href={isActive ? channels.email : undefined}
                aria-disabled={!isActive}
                onClick={(e) => {
                  if (!isActive) e.preventDefault();
                }}
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                  !isActive
                    ? "opacity-45 pointer-events-none"
                    : dark
                    ? "bg-slate-950 border-slate-800 text-slate-200 hover:border-[#1a91f0]"
                    : "bg-white border-slate-200 text-[#1e2532] hover:border-[#1a91f0]"
                }`}
              >
                <Mail size={14} className="text-[#1a91f0]" /> Email
              </a>
            </div>

            <a
              href={isActive ? shareUrl : undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={!isActive}
              onClick={(e) => {
                if (!isActive) e.preventDefault();
              }}
              className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold transition-colors ${
                !isActive
                  ? "opacity-45 pointer-events-none bg-slate-200 dark:bg-slate-800 text-slate-500"
                  : "bg-[#1a91f0]/12 hover:bg-[#1a91f0] text-[#117dd3] dark:text-[#7ac5ff] hover:text-white border border-[#1a91f0]/35"
              }`}
            >
              Open Live Preview <ExternalLink size={13} />
            </a>
          </div>

          {/* Privacy Notice */}
          <div
            className={`rounded-xl border px-3.5 py-2.5 flex items-start gap-2 text-[11px] leading-relaxed ${
              dark
                ? "bg-slate-950/60 border-slate-800 text-slate-300"
                : "bg-[#eff2f9]/60 border-slate-200/80 text-[#515c70]"
            }`}
          >
            <ShieldCheck size={14} className="text-[#1a91f0] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p>Anyone with this link can view this resume snapshot.</p>
              {hasLocalOnlyPhoto && (
                <p className="text-[10.5px] opacity-80">
                  Note: Custom uploaded photos preview in this browser only to keep your share URL compact and fast.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
