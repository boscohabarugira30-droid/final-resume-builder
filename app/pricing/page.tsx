"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Check,
  Crown,
  Sparkles,
  Shield,
  Loader,
  AlertCircle,
  Tag,
  CreditCard,
  Smartphone,
  X,
  Clock,
} from "lucide-react";
import {
  loadLocalSession,
  getUserProfile,
  type AuthSession,
  type UserProfile,
} from "@/lib/supabase-rest";
import { PLAN_CONFIG, type PlanId } from "@/lib/plans";
import SiteNavbar from "@/components/SiteNavbar";

// Configure your Rwanda Mobile Money details via Vercel Env Vars (or defaults below)
const MOMO_CODE = process.env.NEXT_PUBLIC_MOMO_PAY_CODE || "Update NEXT_PUBLIC_MOMO_PAY_CODE in Vercel";
const MOMO_NAME = process.env.NEXT_PUBLIC_MOMO_ACCOUNT_NAME || "Bosco Habarugira";
const CARD_PLUS_URL = process.env.NEXT_PUBLIC_CARD_PLUS_URL || "";
const CARD_PRO_URL = process.env.NEXT_PUBLIC_CARD_PRO_URL || "";

export default function PricingPage() {
  const [currency, setCurrency] = useState<"RWF" | "USD">("RWF");
  const [promoCode, setPromoCode] = useState("");
  const [session, setSession] = useState<AuthSession | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // MoMo Modal state
  const [momoPlan, setMomoPlan] = useState<"plus" | "pro" | null>(null);
  const [momoProvider, setMomoProvider] = useState<"mtn" | "airtel">("mtn");
  const [momoPhone, setMomoPhone] = useState("");
  const [momoTxId, setMomoTxId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const s = loadLocalSession();
    if (s) {
      setSession(s);
      getUserProfile(s.accessToken, s.user.id)
        .then((p) => {
          if (p) setProfile(p);
        })
        .catch(() => {});
    }
  }, []);

  const handleSelectPlan = (plan: "plus" | "pro") => {
    setError(null);
    setSuccessMsg(null);

    if (!session) {
      window.location.href = "/login";
      return;
    }

    if (currency === "RWF") {
      setMomoPlan(plan);
      return;
    }

    // International USD Card Checkout (Paddle / hosted card link)
    const cardUrl = plan === "pro" ? CARD_PRO_URL : CARD_PLUS_URL;
    if (!cardUrl) {
      setError(
        "International card checkout is being finalized. Switch to RWF (MTN MoMo / Airtel Money) or contact boscohabarugira30@gmail.com."
      );
      return;
    }
    const separator = cardUrl.includes("?") ? "&" : "?";
    window.location.href = `${cardUrl}${separator}email=${encodeURIComponent(session.user.email)}`;
  };

  const handleMomoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !momoPlan) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/momo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          plan: momoPlan,
          provider: momoProvider,
          phone: momoPhone.trim(),
          transactionId: momoTxId.trim(),
          promoCode: promoCode.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit payment.");

      setSuccessMsg(
        `Submitted (${data.txRef})! Your ${PLAN_CONFIG[momoPlan].name} upgrade is pending verification and will be activated once we confirm your MoMo SMS.`
      );
      setMomoPlan(null);
      setMomoPhone("");
      setMomoTxId("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const currentPlan = profile?.plan || "free";
  const displayName = profile?.full_name || session?.user.fullName || session?.user.email?.split("@")[0];

  const tiers: {
    id: PlanId;
    badge?: string;
    desc: string;
    features: string[];
    highlight?: boolean;
  }[] = [
    {
      id: "free",
      desc: "Everything you need to build a clean, ATS-ready resume and start applying.",
      features: [
        "1 Free ATS-friendly template (Pure Minimal ATS) — preview all 10 freely",
        "Up to 2 cloud-synced resumes",
        "3 daily AI Coach credits",
        "PDF, DOCX, TXT & JSON exports on Free template",
        "Cover Letter Studio & Live Job Board",
      ],
    },
    {
      id: "plus",
      badge: "Most Popular",
      highlight: true,
      desc: "Monthly plan unlocking all 10 templates, deeper AI assistance, and more tailored resume versions.",
      features: [
        "All 10 premium & executive templates (1 Free + 9 Plus)",
        "Up to 15 cloud-synced resumes",
        "25 daily AI Coach & tailoring credits",
        "Advanced ATS keyword & formatting checks",
        "Priority Job-Landing Waitlist review",
      ],
    },
    {
      id: "pro",
      badge: "Full Career Suite",
      desc: "Monthly plan built for serious job seekers, freelancers, and international applicants.",
      features: [
        "Everything in Bosco Plus",
        "Up to 50 cloud-synced resumes",
        "100 daily AI Coach credits",
        "Portfolio Studio & LinkedIn Studio access",
        "Interview prep & application tracking",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <SiteNavbar session={session} displayName={displayName} planName={PLAN_CONFIG[currentPlan as PlanId]?.name || "Free"} />

      {/* Rwanda Mobile Money Modal */}
      {momoPlan && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300">
                  Rwanda Mobile Money · Monthly Plan
                </span>
                <h3 className="text-lg font-black mt-1.5">
                  Upgrade to {PLAN_CONFIG[momoPlan].name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMomoPlan(null)}
                aria-label="Close Mobile Money modal"
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-2 text-xs">
              <p className="font-bold text-slate-700 dark:text-slate-200">Step 1: Send payment on your phone</p>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400">Monthly Amount:</span>
                <span className="font-black text-slate-900 dark:text-white text-right">
                  {PLAN_CONFIG[momoPlan].priceRwfMonthly.toLocaleString()} RWF / month
                  {promoCode ? ` (Promo ${promoCode} applied on server)` : ""}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400">MoMo Code / Number:</span>
                <span className="font-black text-blue-700 dark:text-blue-400 select-all">{MOMO_CODE}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400">Account Name:</span>
                <span className="font-bold text-slate-900 dark:text-white">{MOMO_NAME}</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-700">
                Activates 30 days of {PLAN_CONFIG[momoPlan].name} access upon SMS verification. No auto-debit.
              </p>
            </div>

            <form onSubmit={handleMomoSubmit} className="space-y-3.5">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Step 2: Enter your confirmation details</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMomoProvider("mtn")}
                  className={`py-2 rounded-xl border text-xs font-bold ${
                    momoProvider === "mtn"
                      ? "bg-amber-400 text-slate-950 border-amber-500"
                      : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  MTN MoMo
                </button>
                <button
                  type="button"
                  onClick={() => setMomoProvider("airtel")}
                  className={`py-2 rounded-xl border text-xs font-bold ${
                    momoProvider === "airtel"
                      ? "bg-red-600 text-white border-red-600"
                      : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  Airtel Money
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Phone Number Used to Pay</label>
                <input
                  required
                  value={momoPhone}
                  onChange={(e) => setMomoPhone(e.target.value)}
                  placeholder="e.g. 0788 123 456"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Transaction ID (from MoMo SMS)</label>
                <input
                  required
                  value={momoTxId}
                  onChange={(e) => setMomoTxId(e.target.value)}
                  placeholder="e.g. 1234567890"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2"
              >
                {submitting ? <><Loader size={14} className="animate-spin" /> Submitting...</> : "Submit for Verification"}
              </button>
            </form>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-12 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-200 border border-blue-200 dark:border-blue-700/80 text-xs font-bold">
            <Sparkles size={13} /> Simple, Transparent Monthly Pricing
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
            Upgrade your career toolkit
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Pay locally in Rwanda with <strong>MTN Mobile Money</strong> or <strong>Airtel Money</strong>, or internationally with <strong>Visa / Mastercard</strong>.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <div className="inline-flex p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs">
              <button
                type="button"
                onClick={() => setCurrency("RWF")}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  currency === "RWF"
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                RWF (Rwanda MoMo)
              </button>
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  currency === "USD"
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                USD (International Card)
              </button>
            </div>

            <div className="relative">
              <Tag size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                placeholder="Promo code (e.g. LAUNCH20)"
                className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-xs font-bold w-56 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="max-w-xl mx-auto rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 p-4 text-xs font-semibold text-red-700 dark:text-red-300 flex items-start gap-2">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="max-w-xl mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-start gap-2">
            <Clock size={15} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
            <div className="space-y-1">
              <p>{successMsg}</p>
              <Link href="/login" className="underline text-emerald-900 dark:text-emerald-100">
                Go to My Account →
              </Link>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6 items-stretch">
          {tiers.map((tier) => {
            const cfg = PLAN_CONFIG[tier.id];
            const isCurrent = Boolean(session && currentPlan === tier.id);
            const priceLabel =
              tier.id === "free"
                ? currency === "RWF"
                  ? "0 RWF"
                  : "$0"
                : currency === "RWF"
                ? `${cfg.priceRwfMonthly.toLocaleString()} RWF`
                : `$${cfg.priceUsdMonthly}`;

            return (
              <div
                key={tier.id}
                className={`rounded-3xl border p-6 sm:p-7 flex flex-col justify-between gap-6 ${
                  tier.highlight
                    ? "bg-slate-900 dark:bg-slate-900 text-white border-slate-900 dark:border-blue-500/60 shadow-xl ring-2 ring-blue-500/40"
                    : "bg-white dark:bg-slate-900/70 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800 shadow-sm"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-black flex items-center gap-1.5">
                      {tier.id !== "free" && <Crown size={16} className="text-amber-400" />}
                      {cfg.name}
                    </h2>
                    {tier.badge && (
                      <span
                        className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                          tier.highlight
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        {tier.badge}
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-3xl sm:text-4xl font-black tracking-tight">
                      {priceLabel}
                      <span className={`text-xs font-semibold ${tier.highlight ? "text-slate-300" : "text-slate-500 dark:text-slate-400"}`}>
                        {" "}
                        / month
                      </span>
                    </p>
                    <p className={`text-xs mt-2 leading-relaxed ${tier.highlight ? "text-slate-300" : "text-slate-600 dark:text-slate-300"}`}>
                      {tier.desc}
                    </p>
                  </div>

                  <ul className="space-y-2.5 pt-2 border-t border-slate-200/30 dark:border-slate-700/60">
                    {tier.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs">
                        <Check
                          size={14}
                          className={`shrink-0 mt-0.5 ${tier.highlight ? "text-blue-400" : "text-emerald-600 dark:text-emerald-400"}`}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {tier.id === "free" ? (
                  <Link
                    href={session ? "/?view=editor" : "/login"}
                    className="w-full py-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-slate-800 dark:text-slate-100 text-xs font-bold text-center transition-colors"
                  >
                    {isCurrent ? "Current Plan" : "Start Free"}
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={isCurrent}
                    onClick={() => handleSelectPlan(tier.id as "plus" | "pro")}
                    className={`w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60 ${
                      tier.highlight
                        ? "bg-blue-600 hover:bg-blue-500 text-white"
                        : "bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white border border-transparent dark:border-slate-700"
                    }`}
                  >
                    {isCurrent
                      ? "Current Active Plan"
                      : session
                      ? currency === "RWF"
                        ? `Pay with MoMo (${cfg.name})`
                        : `Pay by Card (${cfg.name})`
                      : "Sign In to Upgrade"}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Smartphone size={15} className="text-amber-600 dark:text-amber-400" /> MTN MoMo &amp; Airtel Money (Rwanda)
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <CreditCard size={15} className="text-blue-600 dark:text-blue-400" /> Visa &amp; Mastercard (International)
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Shield size={15} className="text-emerald-600 dark:text-emerald-400" /> Every payment is verified before activation
          </span>
        </div>
      </main>
    </div>
  );
}
