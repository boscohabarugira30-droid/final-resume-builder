"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  FileText,
  Link2Off,
  Lock,
  Moon,
  Sparkles,
  Sun,
} from "lucide-react";
import SharedResumeSheet from "@/components/SharedResumeSheet";
import {
  resolveSharedResume,
  SHARE_REGISTRY_KEY,
  type ResolvedShareResult,
} from "@/lib/share-resume";
import { useThemeMode } from "@/lib/theme";

const SHEET_PX_WIDTH: Record<"a4" | "letter", number> = {
  a4: 794, // 210mm at 96dpi
  letter: 816, // 215.9mm at 96dpi
};

function subscribeClientMount(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === SHARE_REGISTRY_KEY || e.key === null) cb();
  };
  window.addEventListener("hashchange", cb);
  window.addEventListener("popstate", cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("hashchange", cb);
    window.removeEventListener("popstate", cb);
    window.removeEventListener("storage", onStorage);
  };
}

function getClientSignature(): string {
  if (typeof window === "undefined") return "ssr";
  const regLen = (() => {
    try {
      return (window.localStorage.getItem(SHARE_REGISTRY_KEY) || "").length;
    } catch {
      return 0;
    }
  })();
  return `client|${window.location.hash}|${window.location.search}|${regLen}`;
}

function getServerSignature(): string {
  return "ssr";
}

export default function PublicSharedResumePage() {
  const params = useParams();
  const rawId = typeof params?.id === "string" ? params.id : Array.isArray(params?.id) ? params.id[0] : "";
  const id = decodeURIComponent(rawId || "");

  const { dark, toggleDark } = useThemeMode();
  const clientSig = useSyncExternalStore(
    subscribeClientMount,
    getClientSignature,
    getServerSignature
  );

  const [copied, setCopied] = useState(false);
  const [scale, setScale] = useState(1);
  const [sheetHeight, setSheetHeight] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetMeasureRef = useRef<HTMLDivElement>(null);

  const isHydrated = clientSig !== "ssr";

  const resolved: ResolvedShareResult | null = useMemo(() => {
    if (!isHydrated) return null;
    return resolveSharedResume(id, window.location.hash, window.location.search);
  }, [isHydrated, id]);

  const snapshot = resolved?.status === "found" ? resolved.snapshot : null;
  const baseWidthPx = snapshot ? SHEET_PX_WIDTH[snapshot.pageSizeId] : SHEET_PX_WIDTH.a4;

  // Update browser tab title cleanly when snapshot loads
  useEffect(() => {
    if (!snapshot) return;
    const name = snapshot.data.name.trim();
    const role = snapshot.data.role.trim();
    document.title = name
      ? `${name}${role ? ` — ${role}` : ""} | Bosco Resume`
      : "Shared Resume | Bosco Resume";
  }, [snapshot]);

  // Responsive auto-scale so the white paper fits mobile & tablet cleanly while printing 100%
  useEffect(() => {
    if (!snapshot) return;
    const updateScale = () => {
      const container = containerRef.current;
      const sheetEl = sheetMeasureRef.current;
      if (!container) return;
      const available = Math.max(280, container.clientWidth - 16);
      const nextScale = Math.min(1, available / baseWidthPx);
      setScale(nextScale);
      if (sheetEl) {
        setSheetHeight(sheetEl.offsetHeight);
      }
    };
    updateScale();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateScale) : null;
    if (ro && containerRef.current) ro.observe(containerRef.current);
    if (ro && sheetMeasureRef.current) ro.observe(sheetMeasureRef.current);
    window.addEventListener("resize", updateScale);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateScale);
    };
  }, [snapshot, baseWidthPx]);

  const handleCopyLink = useCallback(async () => {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }, []);

  const handlePrintPdf = useCallback(() => {
    if (!snapshot) return;
    const styleId = "bosco-share-page-size";
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@media print { @page { size: ${
      snapshot.pageSizeId === "letter" ? "letter portrait" : "A4 portrait"
    }; margin: 0; } }`;
    window.print();
  }, [snapshot]);

  const pageBg = dark ? "bg-slate-950 text-slate-100" : "bg-[#eff2f9] text-[#1e2532]";
  const barSurface = dark
    ? "bg-slate-900/95 border-slate-800 text-slate-100"
    : "bg-white/95 border-slate-200/90 text-[#1e2532]";

  return (
    <div className={`min-h-screen flex flex-col transition-colors ${pageBg}`}>
      {/* Compact Sticky Top Action Bar (hidden in print) */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-md no-print ${barSurface}`}>
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Left: Subtle Built with BoscoResume badge + Candidate label */}
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-xs font-extrabold tracking-tight transition-colors shrink-0 ${
                dark
                  ? "bg-slate-800/90 border-slate-700 text-slate-100 hover:border-[#1a91f0]"
                  : "bg-[#eff2f9] border-slate-200/90 text-[#1e2532] hover:border-[#1a91f0]"
              }`}
              title="Built with BoscoResume"
            >
              <span className="w-5 h-5 rounded bg-[#1a91f0] text-white flex items-center justify-center shrink-0">
                <FileText size={11} />
              </span>
              <span className="hidden sm:inline">Built with</span>
              <span>
                Bosco<span className="text-[#1a91f0]">Resume</span>
              </span>
            </Link>

            {snapshot && (snapshot.data.name || snapshot.data.role) && (
              <div className="hidden md:flex items-center gap-2 min-w-0 text-xs">
                <span className={dark ? "text-slate-600" : "text-slate-300"}>·</span>
                <span className="font-bold truncate max-w-[200px]">
                  {snapshot.data.name || "Shared Resume"}
                </span>
                {snapshot.data.role && (
                  <span
                    className={`truncate max-w-[180px] ${
                      dark ? "text-slate-400" : "text-[#515c70]"
                    }`}
                  >
                    {snapshot.data.role}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Right: Theme Toggle + Copy Link + Download / Print PDF */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleDark}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
              className={`p-2 rounded-[6px] border transition-colors cursor-pointer ${
                dark
                  ? "border-slate-700 text-amber-400 hover:border-[#1a91f0]"
                  : "border-slate-200 text-slate-600 hover:border-[#1a91f0]"
              }`}
            >
              {dark ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            {snapshot && (
              <>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] border text-xs font-bold transition-colors cursor-pointer ${
                    copied
                      ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-600 dark:text-emerald-300"
                      : dark
                      ? "bg-slate-800 border-slate-700 text-slate-100 hover:border-[#1a91f0]"
                      : "bg-white border-slate-200 text-[#1e2532] hover:border-[#1a91f0]"
                  }`}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? "Copied!" : "Copy Link"}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <Download size={13} />
                  <span className="hidden sm:inline">Download / Print PDF</span>
                  <span className="sm:hidden">PDF</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="print-reset-wrapper flex-1 flex flex-col items-center px-2 sm:px-6 py-6 sm:py-10">
        {!isHydrated ? (
          /* Loading Skeleton while resolving URL/localStorage snapshot */
          <div className="w-full max-w-[794px] rounded-2xl bg-white/80 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-10 space-y-4 animate-pulse shadow-sm">
            <div className="h-8 w-56 rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-px bg-slate-200 dark:bg-slate-800 my-4" />
            <div className="space-y-2.5">
              <div className="h-3.5 w-full rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3.5 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3.5 w-4/6 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        ) : snapshot ? (
          /* Distraction-Free Centered Crisp White Resume Sheet */
          <div ref={containerRef} className="print-reset-wrapper w-full max-w-[860px] flex flex-col items-center">
            <div
              className="print-reset-wrapper relative flex justify-center w-full"
              style={
                scale < 1 && sheetHeight
                  ? { height: `${Math.ceil(sheetHeight * scale)}px` }
                  : undefined
              }
            >
              <div
                ref={sheetMeasureRef}
                className="print-scale-reset origin-top rounded-sm shadow-2xl ring-1 ring-slate-900/10 dark:ring-white/10 overflow-hidden bg-white print:shadow-none print:ring-0"
                style={scale < 1 ? { transform: `scale(${scale})` } : undefined}
              >
                <SharedResumeSheet snapshot={snapshot} idAttr="resume-document" />
              </div>
            </div>

            {/* Subtle Footer Bar (hidden in print) */}
            <div className="no-print mt-8 flex flex-wrap items-center justify-center gap-3 text-xs">
              <span className={dark ? "text-slate-400" : "text-[#515c70]"}>
                Built with{" "}
                <Link href="/" className="font-bold text-[#1a91f0] hover:underline">
                  BoscoResume
                </Link>
              </span>
              <span className={dark ? "text-slate-700" : "text-slate-300"}>·</span>
              <Link
                href="/"
                className="inline-flex items-center gap-1 font-bold text-[#1a91f0] hover:underline"
              >
                Create your own ATS-ready resume <ArrowRight size={12} />
              </Link>
            </div>
          </div>
        ) : (
          /* Friendly Private or Not Found / Expired State */
          <div className="w-full max-w-lg my-auto">
            <div
              className={`rounded-3xl border p-8 sm:p-10 text-center space-y-5 shadow-lg ${
                dark
                  ? "bg-slate-900 border-slate-800 text-slate-100"
                  : "bg-white border-slate-200/90 text-[#1e2532]"
              }`}
            >
              <div
                className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center ${
                  resolved?.status === "private"
                    ? "bg-amber-500/15 text-amber-500"
                    : "bg-[#1a91f0]/15 text-[#1a91f0]"
                }`}
              >
                {resolved?.status === "private" ? <Lock size={26} /> : <Link2Off size={26} />}
              </div>

              <div className="space-y-2">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  {resolved?.status === "private"
                    ? "This resume link is currently private"
                    : "Resume link not found or expired"}
                </h1>
                <p
                  className={`text-sm leading-relaxed ${
                    dark ? "text-slate-300" : "text-[#515c70]"
                  }`}
                >
                  {resolved?.status === "private"
                    ? "The owner has paused public sharing for this resume. Ask them to turn the public link back on, or build your own resume below."
                    : "This online resume link may be incomplete, mistyped, or no longer shared. Double-check that the full link was copied, or open the builder to create yours."}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-[5px] bg-[#1a91f0] hover:bg-[#117dd3] text-white text-sm font-bold shadow-xs transition-colors"
                >
                  Open Resume Builder <ArrowRight size={15} />
                </Link>
                <Link
                  href="/resume-checker"
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[5px] border text-sm font-bold transition-colors ${
                    dark
                      ? "border-slate-700 text-slate-200 hover:border-[#1a91f0]"
                      : "bg-[#eff2f9] border-slate-200 text-[#1e2532] hover:border-[#1a91f0]"
                  }`}
                >
                  <Sparkles size={14} className="text-[#1a91f0]" /> Free ATS Checker
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
