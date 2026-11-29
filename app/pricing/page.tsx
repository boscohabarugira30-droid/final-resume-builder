"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FileText,
  ArrowLeft,
  Check,
  Crown,
  Sparkles,
  Shield,
  Loader,
  CheckCircle,
  AlertCircle,
  Tag,
  CreditCard,
  Smartphone,
} from "lucide-react";
import {
  loadLocalSession,
  getUserProfile,
  type AuthSession,
  type UserProfile,
} from "@/lib/supabase-rest";
import { PLAN_CONFIG, type PlanId } from "@/lib/plans";

function PricingContent() {
  const searchParams = useSearchParams();
  const [currency, setCurrency] = useState<"RWF" | "USD">("RWF");
  const [promoCode, setPromoCode] = useState("");
  const [session, setSession] = useState<AuthSession | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingPlan, setLoadingPlan] = useState<PlanId | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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

  // Automatically verify payment server-side when returning from Flutterwave
  useEffect(() => {
    const shouldVerify = searchParams.get("verify");
    const transactionId = searchParams.get("transaction_id");
    const status = searchParams.get("status");

    if (shouldVerify && transactionId) {
      if (status === "cancelled") {
        setError("Payment was cancelled. No charge was made.");
        return;
      }

      setVerifying(true);
      setError(null);
      fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId }),
      })
        .then(async (res) => {
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not verify payment.");
          setSuccessMsg(
            `Payment verified! Your account has been upgraded to the Bosco ${
              data.plan === "pro" ? "Pro" : "Plus"
            } plan.`
          );
          const s = loadLocalSession();
          if (s) {
            const updated = await getUserProfile(s.accessToken, s.user.id);
            if (updated) setProfile(updated);
          }
        })
        .catch((err) => {
          setError(err instanceof Error ? err.message : "Payment verification failed.");
        })
        .finally(() => {
          setVerifying(false);
          if (typeof window !== "undefined") {
            window.history.replaceState(null, "", "/pricing");
          }
        });
    }
  }, [searchParams]);

  const handleCheckout = async (plan: "plus" | "pro") => {
    setError(null);
    setSuccessMsg(null);

    if (!session) {
      window.location.href = "/login";
      return;
    }

    setLoadingPlan(plan);
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          plan,
          currency,
          promoCode: promoCode.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.checkoutUrl) {
        throw new Error(data.error || "Could not start checkout.");
      }
      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setLoadingPlan(null);
    }
  };

  const currentPlan = profile?.plan || "free";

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
        "4 core ATS-friendly resume templates",
        "Up to 2 cloud-synced resumes",
        "3 daily AI Coach credits",
        "PDF, DOCX, TXT & JSON exports",
        "Cover Letter Studio & Live Job Board",
      ],
    },
    {
      id: "plus",
      badge: "Most Popular",
      highlight: true,
      desc: "Unlock all 10 templates, deeper AI assistance, and more tailored resume versions.",
      features: [
        "All 10 premium & executive templates",
        "Up to 15 cloud-synced resumes",
        "25 daily AI Coach & tailoring credits",
        "Advanced ATS keyword & formatting checks",
        "Priority Job-Landing Waitlist review",
      ],
    },
    {
      id: "pro",
      badge: "Full Career Suite",
      desc: "Built for serious job seekers, freelancers, and international applicants.",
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
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-black text-base sm:text-lg tracking-tight">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <FileText size={16} />
            </div>
            <span>
              Bosco<span className="text-blue-600">Resume</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-xs font-bold text-slate-600 hover:text-blue-600">
              {session ? "My Account" : "Sign In"}
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-blue-500 text-xs font-bold"
            >
              <ArrowLeft size={13} /> Editor
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-12 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
            <Sparkles size={13} /> Simple, Transparent Pricing
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Upgrade your career toolkit
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Pay locally in Rwanda with <strong>MTN Mobile Money</strong> or <strong>Airtel Money</strong>, or internationally with <strong>Visa / Mastercard</strong>.
          </p>

          {/* Currency Switcher + Promo Code */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200 shadow-xs">
              <button
                type="button"
                onClick={() => setCurrency("RWF")}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  currency === "RWF" ? "bg-blue-600 text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                RWF (Rwanda)
              </button>
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  currency === "USD" ? "bg-blue-600 text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                USD (International)
              </button>
            </div>

            <div className="relative">
              <Tag size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                placeholder="Promo code (e.g. LAUNCH20)"
                className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold w-56 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
          </div>
        </div>

        {verifying && (
          <div className="max-w-xl mx-auto rounded-2xl bg-blue-50 border border-blue-200 p-4 text-xs font-bold text-blue-800 flex items-center justify-center gap-2">
            <Loader size={15} className="animate-spin" /> Verifying your payment with Flutterwave...
          </div>
        )}

        {error && (
          <div className="max-w-xl mx-auto rounded-2xl bg-red-50 border border-red-200 p-4 text-xs font-semibold text-red-700 flex items-start gap-2">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="max-w-xl mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-bold text-emerald-800 flex items-start gap-2">
            <CheckCircle size={15} className="shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p>{successMsg}</p>
              <Link href="/login" className="underline text-emerald-900">
                View your upgraded Account Dashboard →
              </Link>
            </div>
          </div>
        )}

        {/* Pricing Cards */}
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
                    ? "bg-slate-900 text-white border-slate-900 shadow-xl ring-2 ring-blue-500/40"
                    : "bg-white text-slate-900 border-slate-200 shadow-sm"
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
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {tier.badge}
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-3xl sm:text-4xl font-black tracking-tight">
                      {priceLabel}
                      <span className={`text-xs font-semibold ${tier.highlight ? "text-slate-400" : "text-slate-500"}`}>
                        {" "}
                        / month
                      </span>
                    </p>
                    <p className={`text-xs mt-2 leading-relaxed ${tier.highlight ? "text-slate-300" : "text-slate-500"}`}>
                      {tier.desc}
                    </p>
                  </div>

                  <ul className="space-y-2.5 pt-2 border-t border-slate-200/20">
                    {tier.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs">
                        <Check
                          size={14}
                          className={`shrink-0 mt-0.5 ${tier.highlight ? "text-blue-400" : "text-emerald-600"}`}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {tier.id === "free" ? (
                  <Link
                    href={session ? "/" : "/login"}
                    className="w-full py-3 rounded-xl border border-slate-300 hover:border-blue-500 text-slate-800 text-xs font-bold text-center"
                  >
                    {isCurrent ? "Current Plan" : "Start Free"}
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={isCurrent || loadingPlan !== null}
                    onClick={() => handleCheckout(tier.id as "plus" | "pro")}
                    className={`w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60 ${
                      tier.highlight
                        ? "bg-blue-600 hover:bg-blue-500 text-white"
                        : "bg-slate-900 hover:bg-slate-800 text-white"
                    }`}
                  >
                    {loadingPlan === tier.id ? (
                      <>
                        <Loader size={14} className="animate-spin" /> Opening Checkout...
                      </>
                    ) : isCurrent ? (
                      "Current Active Plan"
                    ) : session ? (
                      `Upgrade to ${cfg.name}`
                    ) : (
                      `Sign In to Upgrade`
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Security & Payment Methods Strip */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Smartphone size={15} className="text-amber-600" /> MTN Mobile Money &amp; Airtel Money
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <CreditCard size={15} className="text-blue-600" /> Visa &amp; Mastercard
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Shield size={15} className="text-emerald-600" /> Server-verified transactions via Flutterwave
          </span>
        </div>
      </main>
    </div>
  );
}

export default function PricingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-slate-500">
          Loading pricing...
        </div>
      }
    >
      <PricingContent />
    </Suspense>
  );
}
