"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  HardDrive,
  Kanban,
  MapPin,
  MessageSquare,
  Plus,
  Sparkles,
  StickyNote,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import {
  computeTrackerStats,
  EXTERNAL_JOB_SOURCES,
  TRACKER_COLUMNS,
  type ApplicationStatus,
  type TrackedJob,
} from "@/lib/job-tracker";

interface JobTrackerBoardProps {
  items: TrackedJob[];
  dark: boolean;
  onAddManual: (job: Omit<TrackedJob, "id" | "dateAdded">) => void;
  onUpdateStatus: (id: string, nextStatus: ApplicationStatus) => void;
  onUpdateNotes: (id: string, nextNotes: string) => void;
  onDelete: (id: string) => void;
  onLoadSamples: () => void;
  onBrowseJobs: () => void;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Today";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function JobTrackerBoard({
  items,
  dark,
  onAddManual,
  onUpdateStatus,
  onUpdateNotes,
  onDelete,
  onLoadSamples,
  onBrowseJobs,
}: JobTrackerBoardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("Kigali, Rwanda");
  const [source, setSource] = useState<string>(EXTERNAL_JOB_SOURCES[0]);
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<ApplicationStatus>("saved");
  const [notes, setNotes] = useState("");
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [modalOpen]);

  const stats = useMemo(() => computeTrackerStats(items), [items]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !company.trim()) return;
    onAddManual({
      title: title.trim(),
      company: company.trim(),
      location: location.trim() || "Rwanda / Remote",
      source,
      url: url.trim() || undefined,
      status,
      notes: notes.trim(),
    });
    setTitle("");
    setCompany("");
    setLocation("Kigali, Rwanda");
    setSource(EXTERNAL_JOB_SOURCES[0]);
    setUrl("");
    setStatus("saved");
    setNotes("");
    setModalOpen(false);
  };

  const headingColor = dark ? "text-white" : "text-[#1e2532]";
  const bodyColor = dark ? "text-slate-300" : "text-[#515c70]";
  const mutedColor = dark ? "text-slate-300" : "text-slate-500";
  const panelSurface = dark
    ? "bg-slate-900 border-slate-800"
    : "bg-white border-slate-200/90";
  const columnBg = dark
    ? "bg-slate-900/75 border-slate-800"
    : "bg-[#eff2f9]/80 border-[#dce5f4]";
  const inputCls = dark
    ? "bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-400 focus:border-[#1a91f0]"
    : "bg-white border-slate-200 text-[#1e2532] placeholder:text-slate-400 focus:border-[#1a91f0]";

  return (
    <div className="space-y-6">
      {/* Top Toolbar: Stat Pills + Browser Storage Notice + Add Manually */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${panelSurface}`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* 5 Summary Stat Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              {
                label: "Total",
                value: stats.total,
                cls: dark
                  ? "bg-slate-800 border-slate-700 text-white"
                  : "bg-[#1e2532] border-[#1e2532] text-white",
              },
              {
                label: "Saved",
                value: stats.saved,
                cls: dark
                  ? "bg-slate-800/80 border-slate-700 text-slate-200"
                  : "bg-[#eff2f9] border-slate-200 text-[#1e2532]",
              },
              {
                label: "Applied",
                value: stats.applied,
                cls: dark
                  ? "bg-[#1a91f0]/20 border-[#1a91f0]/40 text-[#7ac5ff]"
                  : "bg-[#1a91f0]/10 border-[#1a91f0]/30 text-[#117dd3]",
              },
              {
                label: "Interview",
                value: stats.interview,
                cls: dark
                  ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                  : "bg-amber-50 border-amber-200 text-amber-800",
              },
              {
                label: "Offer",
                value: stats.offer,
                cls: dark
                  ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                  : "bg-emerald-50 border-emerald-200 text-emerald-700",
              },
            ].map((pill) => (
              <span
                key={pill.label}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold ${pill.cls}`}
              >
                <span>{pill.label}</span>
                <span className="font-black tabular-nums">{pill.value}</span>
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={modalOpen}
              data-testid="add-job-manually-btn"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Plus size={15} strokeWidth={2.5} /> Add Job Manually
            </button>
          </div>
        </div>

        {/* Local Storage Notice */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 pt-3 border-t text-[11px] font-medium ${
            dark ? "border-slate-800 text-slate-300" : "border-slate-100 text-[#515c70]"
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <HardDrive size={13} className="text-[#1a91f0] shrink-0" />
            Saved automatically in this browser — no login required.
          </span>
          {items.length > 0 && (
            <button
              type="button"
              onClick={onBrowseJobs}
              className="text-[#1a91f0] hover:underline font-bold cursor-pointer"
            >
              + Save more from Browse Jobs
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {items.length === 0 ? (
        <div
          className={`rounded-3xl border p-8 sm:p-14 text-center space-y-5 ${columnBg}`}
        >
          <div className="w-14 h-14 rounded-2xl bg-[#1a91f0]/15 text-[#1a91f0] flex items-center justify-center mx-auto">
            <Kanban size={26} />
          </div>
          <div className="space-y-2 max-w-lg mx-auto">
            <h2 className={`text-xl sm:text-2xl font-extrabold tracking-tight ${headingColor}`}>
              Organize every job application in one board
            </h2>
            <p className={`text-sm leading-relaxed ${bodyColor}`}>
              Save openings straight from <strong>Browse Jobs</strong> or add roles you found on LinkedIn, Job in Rwanda, New Times Jobs, ReliefWeb, or MIFOTRA. Move cards across <strong>Saved → Applied → Interview → Offer</strong> as you progress.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={modalOpen}
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Plus size={15} strokeWidth={2.5} /> Add Job Manually
            </button>
            <button
              type="button"
              onClick={onLoadSamples}
              className={`inline-flex items-center gap-1.5 px-5 py-3 rounded-[5px] text-sm font-bold border transition-colors ${
                dark
                  ? "bg-[#1a91f0]/15 border-[#1a91f0]/40 text-[#7ac5ff] hover:bg-[#1a91f0]/25"
                  : "bg-[#1a91f0]/10 border-[#1a91f0]/30 text-[#117dd3] hover:bg-[#1a91f0]/18"
              }`}
            >
              <Sparkles size={15} /> Try Sample Applications
            </button>
            <button
              type="button"
              onClick={onBrowseJobs}
              className={`inline-flex items-center gap-1.5 px-5 py-3 rounded-[5px] text-sm font-bold border transition-colors ${
                dark
                  ? "bg-slate-900 border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                  : "bg-white border-slate-300 text-[#1e2532] hover:border-[#1a91f0]"
              }`}
            >
              <Briefcase size={15} /> Browse Live Jobs
            </button>
          </div>
        </div>
      ) : (
        /* 4-Column Kanban Board */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {TRACKER_COLUMNS.map((col) => {
            const colItems = items.filter((item) => item.status === col.id);
            return (
              <section
                key={col.id}
                aria-label={`${col.label} applications`}
                className={`rounded-2xl border border-t-4 p-3.5 space-y-3 min-h-[260px] ${columnBg} ${col.borderTop}`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${col.accentDot}`} />
                    <h3 className={`text-sm font-extrabold tracking-tight ${headingColor}`}>
                      {col.label}
                    </h3>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-black tabular-nums ${
                      dark
                        ? "bg-slate-800 text-slate-200"
                        : "bg-white text-[#1e2532] border border-slate-200/80"
                    }`}
                  >
                    {colItems.length}
                  </span>
                </div>

                {/* Column Cards */}
                {colItems.length === 0 ? (
                  <div
                    className={`rounded-xl border border-dashed p-4 text-center text-xs leading-relaxed ${
                      dark
                        ? "border-slate-700 bg-slate-950/40 text-slate-300"
                        : "border-slate-300/80 bg-white/60 text-slate-600"
                    }`}
                  >
                    {col.emptyHint}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {colItems.map((job) => (
                      <article
                        key={job.id}
                        className={`rounded-xl border p-3.5 space-y-3 shadow-xs transition-all hover:shadow-md ${panelSurface}`}
                      >
                        {/* Title + Delete */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4
                              className={`text-sm font-extrabold leading-snug break-words ${headingColor}`}
                            >
                              {job.title}
                            </h4>
                            <p
                              className={`text-xs font-semibold mt-0.5 flex items-center gap-1.5 ${bodyColor}`}
                            >
                              <Building2 size={12} className="text-[#1a91f0] shrink-0" />
                              <span className="truncate">{job.company}</span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDelete(job.id)}
                            aria-label={`Remove ${job.title} from tracker`}
                            title="Delete from tracker"
                            className={`p-1.5 rounded-lg transition-colors shrink-0 ${
                              dark
                                ? "text-slate-300 hover:text-rose-400 hover:bg-rose-950/60"
                                : "text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                            }`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        {/* Location, Source & Date */}
                        <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] ${mutedColor}`}>
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={11} className="shrink-0" />
                            <span className="truncate max-w-[140px]">{job.location}</span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar size={11} className="shrink-0" />
                            {formatShortDate(job.dateAdded)}
                          </span>
                          {job.source && (
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                dark
                                  ? "bg-slate-800 text-slate-300"
                                  : "bg-[#eff2f9] text-[#515c70]"
                              }`}
                            >
                              {job.source}
                            </span>
                          )}
                        </div>

                        {/* Status Selector Dropdown */}
                        <div>
                          <label
                            htmlFor={`status-${job.id}`}
                            className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${mutedColor}`}
                          >
                            Stage
                          </label>
                          <select
                            id={`status-${job.id}`}
                            aria-label={`Application status for ${job.title}`}
                            value={job.status}
                            onChange={(e) =>
                              onUpdateStatus(job.id, e.target.value as ApplicationStatus)
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#1a91f0]/25 ${inputCls}`}
                          >
                            <option value="saved">Saved</option>
                            <option value="applied">Applied</option>
                            <option value="interview">Interview</option>
                            <option value="offer">Offer</option>
                          </select>
                        </div>

                        {/* Quick Notes */}
                        <div>
                          <label
                            htmlFor={`notes-${job.id}`}
                            className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider mb-1 ${mutedColor}`}
                          >
                            <StickyNote size={10} /> Quick Notes
                          </label>
                          <textarea
                            id={`notes-${job.id}`}
                            rows={2}
                            value={job.notes}
                            onChange={(e) => onUpdateNotes(job.id, e.target.value)}
                            placeholder="Interview date, recruiter contact, or follow-up reminder..."
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-[11px] leading-snug resize-y focus:outline-none focus:ring-2 focus:ring-[#1a91f0]/20 ${inputCls}`}
                          />
                        </div>

                        {/* Card Footer: Job Link + Prep Interview + Tailor CV */}
                        <div
                          className={`pt-2.5 border-t space-y-2 ${
                            dark ? "border-slate-800" : "border-slate-100"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            {job.url ? (
                              <a
                                href={job.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1a91f0] hover:underline truncate"
                              >
                                Posting <ExternalLink size={11} className="shrink-0" />
                              </a>
                            ) : (
                              <span className={`text-[10px] ${mutedColor}`}>Manual entry</span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Link
                              href={`/interview-prep?role=${encodeURIComponent(
                                job.title
                              )}&company=${encodeURIComponent(job.company)}`}
                              className={`flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-[5px] text-[11px] font-bold transition-colors whitespace-nowrap ${
                                dark
                                  ? "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500 hover:text-white"
                                  : "bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                              }`}
                            >
                              <MessageSquare size={11} className="shrink-0" /> Prep Interview
                            </Link>
                            <Link
                              href="/"
                              className={`flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-[5px] text-[11px] font-bold transition-colors whitespace-nowrap ${
                                dark
                                  ? "bg-[#1a91f0]/20 text-[#7ac5ff] hover:bg-[#1a91f0] hover:text-white"
                                  : "bg-[#eff2f9] text-[#117dd3] hover:bg-[#1a91f0] hover:text-white"
                              }`}
                            >
                              <Wand2 size={11} className="shrink-0" /> Tailor CV
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* + Add Job Manually Modal */}
      {modalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setModalOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-job-modal-title"
            data-testid="add-job-modal"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border p-6 shadow-2xl space-y-4 ${panelSurface}`}
            >
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <h3 id="add-job-modal-title" className={`text-lg font-extrabold ${headingColor}`}>
                    Add Job Application
                  </h3>
                  <p className={`text-xs ${mutedColor}`}>
                    Track roles from Manual entries, LinkedIn, Job in Rwanda, New Times Jobs, ReliefWeb, or MIFOTRA.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close modal"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleManualSubmit} className="space-y-3.5">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="manual-job-title"
                      className={`block text-xs font-bold mb-1 ${headingColor}`}
                    >
                      Role Title *
                    </label>
                    <input
                      id="manual-job-title"
                      ref={titleInputRef}
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Data Analyst"
                      className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none ${inputCls}`}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="manual-job-company"
                      className={`block text-xs font-bold mb-1 ${headingColor}`}
                    >
                      Company / Organization *
                    </label>
                    <input
                      id="manual-job-company"
                      required
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. CleanGrid Africa"
                      className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none ${inputCls}`}
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="manual-job-location"
                      className={`block text-xs font-bold mb-1 ${headingColor}`}
                    >
                      Location
                    </label>
                    <input
                      id="manual-job-location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Kigali, Rwanda or Remote"
                      className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none ${inputCls}`}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="manual-job-source"
                      className={`block text-xs font-bold mb-1 ${headingColor}`}
                    >
                      Source
                    </label>
                    <select
                      id="manual-job-source"
                      value={source}
                      onChange={(e) => setSource(e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg border text-sm font-medium focus:outline-none ${inputCls}`}
                    >
                      {EXTERNAL_JOB_SOURCES.map((src) => (
                        <option key={src} value={src}>
                          {src}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="manual-job-url"
                      className={`block text-xs font-bold mb-1 ${headingColor}`}
                    >
                      Job Posting URL (optional)
                    </label>
                    <input
                      id="manual-job-url"
                      type="url"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://..."
                      className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none ${inputCls}`}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="manual-job-status"
                      className={`block text-xs font-bold mb-1 ${headingColor}`}
                    >
                      Initial Stage
                    </label>
                    <select
                      id="manual-job-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                      className={`w-full px-3 py-2 rounded-lg border text-sm font-semibold focus:outline-none ${inputCls}`}
                    >
                      <option value="saved">Saved</option>
                      <option value="applied">Applied</option>
                      <option value="interview">Interview</option>
                      <option value="offer">Offer</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="manual-job-notes"
                    className={`block text-xs font-bold mb-1 ${headingColor}`}
                  >
                    Quick Notes (optional)
                  </label>
                  <textarea
                    id="manual-job-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Deadline, recruiter contact, salary range, or tailored CV notes..."
                    className={`w-full p-2.5 rounded-lg border text-sm resize-y focus:outline-none ${inputCls}`}
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className={`px-4 py-2 rounded-[5px] border text-xs font-bold cursor-pointer ${
                      dark
                        ? "border-slate-700 text-slate-200 hover:border-slate-500"
                        : "border-slate-300 text-[#1e2532] hover:border-slate-400"
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <Plus size={14} /> Add to Tracker
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
