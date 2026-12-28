"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  Crown,
  Briefcase,
  BookOpen,
  Sun,
  Moon,
  LogIn,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useTheme } from "@/lib/theme";
import { loadLocalSession, type AuthSession } from "@/lib/supabase-rest";

const SESSION_STORAGE_KEY = "bosco_auth_session";
let cachedSessionRaw: string | null | undefined = undefined;
let cachedSessionVal: AuthSession | null = null;

function getLocalSessionSnapshot(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw === cachedSessionRaw) return cachedSessionVal;
    cachedSessionRaw = raw;
    cachedSessionVal = loadLocalSession();
    return cachedSessionVal;
  } catch {
    return null;
  }
}

function subscribeSession(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === SESSION_STORAGE_KEY) onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

interface SiteNavbarProps {
  onOpenEditor?: () => void;
  onOpenCoverLetter?: () => void;
  onSignOut?: () => void;
  session?: AuthSession | null;
  displayName?: string;
  planName?: string;
}

export default function SiteNavbar({
  onOpenEditor,
  onOpenCoverLetter,
  onSignOut,
  session: externalSession,
  displayName: externalDisplayName,
  planName = "Free",
}: SiteNavbarProps) {
  const pathname = usePathname();
  const { dark, toggleDark } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const localSession = useSyncExternalStore(
    subscribeSession,
    getLocalSessionSnapshot,
    () => null
  );

  const session = externalSession !== undefined ? externalSession : localSession;
  const displayName =
    externalDisplayName ||
    session?.user.fullName ||
    session?.user.email?.split("@")[0] ||
    "Account";

  const isHome = pathname === "/";
  const isPricing = pathname === "/pricing";
  const isJobs = pathname === "/jobs";
  const isResumeHelp = pathname === "/resume-help";

  const navLinkCls = (active: boolean) =>
    active
      ? "text-blue-600 dark:text-blue-400 font-bold transition-colors"
      : "text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors";

  const templatesHref = isHome ? "#templates" : "/#templates";
  const coursesHref = isHome ? "#courses" : "/#courses";
  const contactHref = isHome ? "#contact" : "/#contact";

  return (
    <nav className="sticky top-0 z-50 border-b backdrop-blur-md bg-white/95 dark:bg-slate-950/95 border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="flex items-center gap-2 font-black text-base sm:text-lg tracking-tight text-slate-900 dark:text-white shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
            <FileText size={16} />
          </div>
          <span>
            Bosco<span className="text-blue-600 dark:text-blue-400">Resume</span>
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-5 text-xs font-semibold">
          {isHome ? (
            <a href={templatesHref} className={navLinkCls(false)}>
              Templates
            </a>
          ) : (
            <Link href={templatesHref} className={navLinkCls(false)}>
              Templates
            </Link>
          )}
          <Link href="/pricing" className={`${navLinkCls(isPricing)} inline-flex items-center gap-1`}>
            <Crown size={13} className="text-amber-500" /> Pricing
          </Link>
          <Link href="/resume-help" className={navLinkCls(isResumeHelp)}>
            Resume Help
          </Link>
          <Link href="/jobs" className={`${navLinkCls(isJobs)} inline-flex items-center gap-1`}>
            <Briefcase size={13} className="text-blue-600 dark:text-blue-400" /> Rwanda &amp; Global Jobs
          </Link>
          {isHome ? (
            <a href={coursesHref} className={navLinkCls(false)}>
              Courses
            </a>
          ) : (
            <Link href={coursesHref} className={navLinkCls(false)}>
              Courses
            </Link>
          )}
          {isHome ? (
            <a href={contactHref} className={navLinkCls(false)}>
              Contact Us
            </a>
          ) : (
            <Link href={contactHref} className={navLinkCls(false)}>
              Contact Us
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleDark}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-amber-400 hover:border-blue-500 dark:hover:border-blue-400 transition-colors"
          >
            {dark ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {onOpenCoverLetter ? (
            <button
              type="button"
              onClick={onOpenCoverLetter}
              className="hidden sm:inline-flex px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-blue-600 dark:hover:border-blue-400 transition-colors"
            >
              Cover Letter
            </button>
          ) : (
            <Link
              href="/?view=cover-letter"
              className="hidden sm:inline-flex px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-blue-600 dark:hover:border-blue-400 transition-colors"
            >
              Cover Letter
            </Link>
          )}

          <Link
            href="/login"
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
              session
                ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-blue-600 dark:hover:border-blue-400"
            }`}
          >
            {session ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="max-w-[100px] truncate">{displayName}</span>
              </>
            ) : (
              <>
                <LogIn size={13} /> Sign In
              </>
            )}
          </Link>

          {onOpenEditor ? (
            <button
              type="button"
              onClick={onOpenEditor}
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors"
            >
              Build My Resume
            </button>
          ) : (
            <Link
              href="/?view=editor"
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors"
            >
              Build My Resume
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
          >
            {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t px-4 py-3 space-y-1 text-sm font-bold bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100">
          <Link
            href="/login"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-blue-600 dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            {session ? (
              <>
                <Crown size={15} /> {displayName} ({planName} Plan)
              </>
            ) : (
              <>
                <LogIn size={15} /> Sign In / Create Account
              </>
            )}
          </Link>
          <Link
            href="/pricing"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            <Crown size={15} className="text-amber-500" /> Pricing (MoMo &amp; Card)
          </Link>
          <Link
            href="/jobs"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            <Briefcase size={15} className="text-blue-600 dark:text-blue-400" /> Rwanda &amp; Global Jobs + Waitlist
          </Link>
          <Link
            href="/resume-help"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            <BookOpen size={15} className="text-blue-600 dark:text-blue-400" /> Resume Help &amp; Guides
          </Link>
          {onOpenCoverLetter ? (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCoverLetter();
              }}
              className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Cover Letter Studio
            </button>
          ) : (
            <Link
              href="/?view=cover-letter"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Cover Letter Studio
            </Link>
          )}
          <Link
            href={templatesHref}
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            Templates
          </Link>
          <Link
            href={coursesHref}
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            Courses
          </Link>
          <Link
            href={contactHref}
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            Contact Us
          </Link>
          {session && onSignOut && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onSignOut();
              }}
              className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <LogOut size={15} /> Sign Out
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
