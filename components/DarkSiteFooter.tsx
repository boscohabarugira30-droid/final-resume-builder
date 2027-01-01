"use client";

import React from "react";
import Link from "next/link";
import { FileText, Heart, Mail } from "lucide-react";

interface DarkSiteFooterProps {
  brandPrefix?: string;
  brandHighlight?: string;
  brandName?: string;
  contactEmail?: string;
  linkedinUrl?: string;
  onOpenEditor?: () => void;
  onOpenCoverLetter?: () => void;
  onOpenContact?: () => void;
}

export default function DarkSiteFooter({
  brandPrefix = "Bosco",
  brandHighlight = "Resume",
  brandName = "Bosco Resume",
  contactEmail = "boscohabarugira30@gmail.com",
  linkedinUrl = "https://linkedin.com/in/bosco-habarugira",
  onOpenEditor,
  onOpenCoverLetter,
  onOpenContact,
}: DarkSiteFooterProps) {
  return (
    <footer
      id="contact"
      className="bg-[#0f141e] text-slate-300 pt-14 pb-10 px-4 sm:px-8 border-t border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8">
          {/* Col 1: Brand */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-1 space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-extrabold text-base tracking-tight text-white"
            >
              <span className="w-7 h-7 rounded-[5px] bg-[#1a91f0] text-white flex items-center justify-center">
                <FileText size={14} />
              </span>
              <span>
                {brandPrefix}
                <span className="text-[#1a91f0]">{brandHighlight}</span>
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
              Honest AI resume builder, 16-point ATS checker, and live Rwanda &amp; global job hub built to help candidates stand out.
            </p>
          </div>

          {/* Col 2: RESUME */}
          <div className="space-y-3">
            <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              RESUME
            </p>
            <ul className="space-y-2 text-xs font-semibold">
              <li>
                {onOpenEditor ? (
                  <button
                    type="button"
                    onClick={onOpenEditor}
                    className="hover:text-[#1a91f0] transition-colors"
                  >
                    Resume Builder
                  </button>
                ) : (
                  <Link href="/" className="hover:text-[#1a91f0] transition-colors">
                    Resume Builder
                  </Link>
                )}
              </li>
              <li>
                <Link href="/#templates" className="hover:text-[#1a91f0] transition-colors">
                  ATS Templates
                </Link>
              </li>
              <li>
                <Link href="/resume-checker" className="hover:text-[#1a91f0] transition-colors">
                  AI Resume Checker
                </Link>
              </li>
              <li>
                {onOpenCoverLetter ? (
                  <button
                    type="button"
                    onClick={onOpenCoverLetter}
                    className="hover:text-[#1a91f0] transition-colors"
                  >
                    Cover Letter Studio
                  </button>
                ) : (
                  <Link href="/" className="hover:text-[#1a91f0] transition-colors">
                    Cover Letter Studio
                  </Link>
                )}
              </li>
            </ul>
          </div>

          {/* Col 3: JOB SEEKERS & RESOURCES */}
          <div className="space-y-3">
            <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              JOB SEEKERS &amp; RESOURCES
            </p>
            <ul className="space-y-2 text-xs font-semibold">
              <li>
                <Link href="/jobs" className="hover:text-[#1a91f0] transition-colors">
                  Rwanda &amp; Global Jobs
                </Link>
              </li>
              <li>
                <Link href="/jobs?tab=tracker" className="hover:text-[#1a91f0] transition-colors">
                  Job Application Tracker
                </Link>
              </li>
              <li>
                <Link href="/interview-prep" className="hover:text-[#1a91f0] transition-colors">
                  AI Interview Prep
                </Link>
              </li>
              <li>
                <Link href="/resume-examples" className="hover:text-[#1a91f0] transition-colors">
                  Resume Examples
                </Link>
              </li>
              <li>
                <Link href="/resume-help" className="hover:text-[#1a91f0] transition-colors">
                  Resume Help &amp; Guides
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-[#1a91f0] transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: PLANS */}
          <div className="space-y-3">
            <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              PLANS
            </p>
            <ul className="space-y-2 text-xs font-semibold">
              <li>
                <Link href="/pricing" className="hover:text-[#1a91f0] transition-colors">
                  Pricing (Free &amp; Plus)
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-[#1a91f0] transition-colors">
                  MTN MoMo &amp; Card
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#1a91f0] transition-colors">
                  Free Cloud Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: SUPPORT */}
          <div className="space-y-3">
            <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              SUPPORT
            </p>
            <ul className="space-y-2 text-xs font-semibold">
              <li>
                {onOpenContact ? (
                  <button
                    type="button"
                    onClick={onOpenContact}
                    className="hover:text-[#1a91f0] transition-colors"
                  >
                    Contact Us
                  </button>
                ) : (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="hover:text-[#1a91f0] transition-colors"
                  >
                    Contact Us
                  </a>
                )}
              </li>
              <li>
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center gap-1.5 hover:text-[#1a91f0] transition-colors break-all"
                >
                  <Mail size={12} className="shrink-0" /> {contactEmail}
                </a>
              </li>
              <li>
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1a91f0] transition-colors"
                >
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>
            © {new Date().getFullYear()} {brandName}. All rights reserved.
          </span>
          <span className="inline-flex items-center gap-1">
            Built with <Heart size={12} className="text-rose-500 fill-rose-500" /> by{" "}
            <strong className="text-white">Bosco Habarugira</strong>
          </span>
        </div>
      </div>
    </footer>
  );
}
