"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Plus,
  Search,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import {
  appendBulletToExperience,
  applyWeakPhraseReplacement,
  BULLET_PHRASE_CATEGORIES,
  detectWeakPhrasesInExperience,
  matchRoleToPhraseCategory,
  parseExperienceEntries,
  type BulletCategoryId,
  type WeakPhraseMatch,
} from "@/lib/bullet-phrases";
import VoiceInputButton, { formatSpokenSegment } from "@/components/VoiceInputButton";

interface ExperiencePhraseControlsProps {
  experience: string;
  targetRole: string;
  dark: boolean;
  onChangeExperience: (nextValue: string) => void;
  onNotify?: (msg: string) => void;
}

function renderPhraseWithPlaceholders(text: string, dark: boolean): React.ReactNode {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith("[") && part.endsWith("]")) {
      return (
        <span
          key={idx}
          className={`px-0.5 rounded-[3px] font-bold ${
            dark
              ? "bg-[#1a91f0]/25 text-[#7ac5ff]"
              : "bg-[#1a91f0]/15 text-[#117dd3]"
          }`}
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * Top trigger bar + expandable Pre-Written Bullet Phrases drawer for Work Experience.
 */
export function ExperiencePhraseDrawer({
  experience,
  targetRole,
  dark,
  onChangeExperience,
  onNotify,
}: ExperiencePhraseControlsProps) {
  const autoCategory = useMemo(() => matchRoleToPhraseCategory(targetRole), [targetRole]);
  const [open, setOpen] = useState(false);
  const [manualCategory, setManualCategory] = useState<BulletCategoryId | null>(null);
  const [search, setSearch] = useState("");
  const [selectedEntryIdx, setSelectedEntryIdx] = useState(0);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const activeCategoryId = manualCategory ?? autoCategory;
  const entries = useMemo(() => parseExperienceEntries(experience), [experience]);
  const safeEntryIdx = Math.min(selectedEntryIdx, Math.max(0, entries.length - 1));
  const weakMatches = useMemo(() => detectWeakPhrasesInExperience(experience), [experience]);
  const hasBullets = experience.includes("•") || experience.includes("- ");

  const visiblePhrases = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q) {
      return BULLET_PHRASE_CATEGORIES.flatMap((cat) =>
        cat.phrases
          .filter(
            (p) =>
              p.text.toLowerCase().includes(q) ||
              p.tags.some((t) => t.toLowerCase().includes(q)) ||
              cat.label.toLowerCase().includes(q)
          )
          .map((p) => ({ ...p, categoryLabel: cat.shortLabel }))
      );
    }
    const activeCat =
      BULLET_PHRASE_CATEGORIES.find((c) => c.id === activeCategoryId) ||
      BULLET_PHRASE_CATEGORIES[0];
    return activeCat.phrases.map((p) => ({ ...p, categoryLabel: activeCat.shortLabel }));
  }, [activeCategoryId, search]);

  const handleInsertPhrase = (phraseId: string, text: string) => {
    const updated = appendBulletToExperience(experience, text, safeEntryIdx);
    onChangeExperience(updated);
    setJustAddedId(phraseId);
    onNotify?.("Added bullet phrase — replace [placeholders] with your real numbers");
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === phraseId ? null : curr));
    }, 1500);
  };

  const handleVoiceBullet = (rawTranscript: string) => {
    const formatted = formatSpokenSegment(rawTranscript, "bullets");
    if (!formatted) return;
    const lines = formatted.split("\n").filter(Boolean);
    let nextExp = experience;
    for (const line of lines) {
      nextExp = appendBulletToExperience(nextExp, line, safeEntryIdx);
    }
    onChangeExperience(nextExp);
  };

  return (
    <div className="space-y-2">
      {/* Compact Trigger, Voice Dictation & Live Weak-Word Status Row */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-start gap-1.5">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            data-testid="prewritten-phrases-btn"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
              open
                ? "bg-[#1a91f0] border-[#1a91f0] text-white shadow-2xs"
                : dark
                ? "bg-[#1a91f0]/15 border-[#1a91f0]/40 text-[#7ac5ff] hover:bg-[#1a91f0] hover:text-white"
                : "bg-[#1a91f0]/10 border-[#1a91f0]/30 text-[#117dd3] hover:bg-[#1a91f0] hover:text-white"
            }`}
          >
            <Sparkles size={12} />
            <span>{open ? "Hide Phrases" : "+ Pre-written Phrases"}</span>
          </button>

          <VoiceInputButton
            mode="bullets"
            dark={dark}
            label="Dictate"
            testId="voice-experience-btn"
            onFinalTranscript={handleVoiceBullet}
            onNotify={onNotify}
          />
        </div>

        {weakMatches.length > 0 ? (
          <span
            data-testid="weak-phrase-count-badge"
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10.5px] font-bold ${
              dark
                ? "bg-amber-950/50 border-amber-500/40 text-amber-300"
                : "bg-amber-50 border-amber-300 text-amber-800"
            }`}
          >
            <AlertTriangle size={11} />
            {weakMatches.length} weak {weakMatches.length === 1 ? "phrase" : "phrases"}
          </span>
        ) : hasBullets ? (
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10.5px] font-bold ${
              dark
                ? "bg-emerald-950/40 border-emerald-500/35 text-emerald-300"
                : "bg-emerald-50 border-emerald-200 text-emerald-700"
            }`}
          >
            <CheckCircle2 size={11} />
            Strong action verbs
          </span>
        ) : null}
      </div>

      {/* Expandable Pre-Written Bullet Phrase Drawer */}
      {open && (
        <div
          data-testid="prewritten-phrases-drawer"
          className={`rounded-2xl border p-3 space-y-2.5 shadow-sm ${
            dark
              ? "bg-slate-950/90 border-slate-700 text-slate-100"
              : "bg-[#eff2f9]/80 border-[#cddaf0] text-[#1e2532]"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-extrabold flex items-center gap-1.5">
                <Wand2 size={12} className="text-[#1a91f0] shrink-0" />
                Pre-written Bullet Phrases
              </p>
              <p className={`text-[10.5px] ${dark ? "text-slate-400" : "text-[#515c70]"}`}>
                Click <strong>+ Add</strong> to insert, then replace bracketed placeholders with your real figures.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close pre-written phrases"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>

          {/* Target Entry Selector (when multiple jobs exist) */}
          {entries.length > 1 && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="phrase-target-entry"
                className={`text-[10.5px] font-bold shrink-0 ${
                  dark ? "text-slate-300" : "text-[#515c70]"
                }`}
              >
                Insert into:
              </label>
              <select
                id="phrase-target-entry"
                value={safeEntryIdx}
                onChange={(e) => setSelectedEntryIdx(Number(e.target.value))}
                className={`flex-1 min-w-0 px-2 py-1 rounded-lg border text-[11px] font-semibold focus:outline-none focus:border-[#1a91f0] ${
                  dark
                    ? "bg-slate-900 border-slate-700 text-slate-100"
                    : "bg-white border-slate-200 text-[#1e2532]"
                }`}
              >
                {entries.map((entry) => (
                  <option key={entry.index} value={entry.index}>
                    {entry.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Search Input */}
          <div className="relative">
            <Search
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#1a91f0]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search phrases (e.g. dashboard, solar, API, budget)..."
              aria-label="Search pre-written bullet phrases"
              className={`w-full pl-8 pr-7 py-1.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#1a91f0]/25 focus:border-[#1a91f0] ${
                dark
                  ? "bg-slate-900 border-slate-700 text-slate-100 placeholder:text-slate-400"
                  : "bg-white border-slate-200 text-[#1e2532] placeholder:text-slate-400"
              }`}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* Role Category Pills (auto-matched to Target Role) */}
          <div className="flex flex-wrap gap-1.5">
            {BULLET_PHRASE_CATEGORIES.map((cat) => {
              const selected = !search.trim() && activeCategoryId === cat.id;
              const isAuto = cat.id === autoCategory;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setManualCategory(cat.id);
                  }}
                  className={`px-2.5 py-1 rounded-full border text-[10.5px] font-bold transition-colors cursor-pointer ${
                    selected
                      ? "bg-[#1a91f0] border-[#1a91f0] text-white"
                      : dark
                      ? "bg-slate-900 border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                      : "bg-white border-slate-200 text-[#1e2532] hover:border-[#1a91f0]"
                  }`}
                >
                  {cat.shortLabel}
                  {isAuto && !selected ? " ★" : ""}
                </button>
              );
            })}
          </div>

          {/* Phrase List */}
          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-0.5">
            {visiblePhrases.length === 0 ? (
              <div
                className={`rounded-xl border border-dashed p-3 text-center text-xs ${
                  dark
                    ? "border-slate-700 text-slate-400"
                    : "border-slate-300 text-slate-500"
                }`}
              >
                No matching phrases. Try a broader keyword or pick a role pill above.
              </div>
            ) : (
              visiblePhrases.map((phrase) => {
                const added = justAddedId === phrase.id;
                return (
                  <div
                    key={phrase.id}
                    className={`rounded-xl border p-2.5 flex items-start justify-between gap-2.5 transition-colors ${
                      dark
                        ? "bg-slate-900 border-slate-800 hover:border-[#1a91f0]/60"
                        : "bg-white border-slate-200/90 hover:border-[#1a91f0]/60"
                    }`}
                  >
                    <p
                      className={`text-[11.5px] leading-snug ${
                        dark ? "text-slate-200" : "text-[#1e2532]"
                      }`}
                    >
                      {renderPhraseWithPlaceholders(phrase.text, dark)}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleInsertPhrase(phrase.id, phrase.text)}
                      className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        added
                          ? "bg-emerald-500 text-white"
                          : "bg-[#1a91f0] hover:bg-[#117dd3] text-white"
                      }`}
                    >
                      {added ? (
                        <>
                          <Check size={11} /> Added
                        </>
                      ) : (
                        <>
                          <Plus size={11} /> Add
                        </>
                      )}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Real-Time Weak-Word Checker hints rendered cleanly below the Work Experience textarea.
 */
export function WeakWordHintsPanel({
  experience,
  dark,
  onChangeExperience,
  onNotify,
}: Omit<ExperiencePhraseControlsProps, "targetRole">) {
  const matches = useMemo(() => detectWeakPhrasesInExperience(experience, 6), [experience]);

  if (matches.length === 0) return null;

  const handleSwap = (match: WeakPhraseMatch, replacement: string) => {
    const next = applyWeakPhraseReplacement(experience, match, replacement);
    if (next !== experience) {
      onChangeExperience(next);
      onNotify?.(`Replaced "${match.matchedText}" with "${replacement}"`);
    }
  };

  return (
    <div
      data-testid="weak-word-hints"
      aria-live="polite"
      className={`rounded-xl border p-2.5 space-y-2 ${
        dark
          ? "bg-amber-950/30 border-amber-500/40 text-amber-100"
          : "bg-amber-50/90 border-amber-200 text-amber-950"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold">
          <AlertTriangle
            size={12}
            className={dark ? "text-amber-400 shrink-0" : "text-amber-600 shrink-0"}
          />
          Weak-Word Check ({matches.length})
        </span>
        <span className={`text-[10px] font-medium ${dark ? "text-amber-200/80" : "text-amber-800"}`}>
          Click a stronger verb to swap in place
        </span>
      </div>

      <div className="space-y-1.5">
        {matches.map((match) => (
          <div
            key={match.id}
            className={`rounded-lg border px-2.5 py-2 space-y-1.5 ${
              dark
                ? "bg-slate-900/90 border-amber-500/30"
                : "bg-white border-amber-200/90"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
              <span className="font-bold">
                Weak phrase:{" "}
                <span
                  className={`px-1.5 py-0.5 rounded font-extrabold ${
                    dark
                      ? "bg-amber-500/20 text-amber-300"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  &ldquo;{match.matchedText}&rdquo;
                </span>
              </span>
              <span
                className={`text-[10px] font-semibold ${
                  dark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Line {match.lineNumber}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`text-[10.5px] font-semibold ${
                  dark ? "text-slate-300" : "text-slate-600"
                }`}
              >
                → try:
              </span>
              {match.suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => handleSwap(match, suggestion)}
                  className={`px-2 py-0.5 rounded-md border text-[11px] font-bold transition-colors cursor-pointer ${
                    dark
                      ? "bg-amber-500/15 border-amber-400/40 text-amber-200 hover:bg-[#1a91f0] hover:border-[#1a91f0] hover:text-white"
                      : "bg-amber-50 border-amber-300 text-amber-900 hover:bg-[#1a91f0] hover:border-[#1a91f0] hover:text-white"
                  }`}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
