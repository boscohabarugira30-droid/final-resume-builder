"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  X,
  Crown,
  Smartphone,
  CreditCard,
  Loader,
  CheckCircle,
  AlertCircle,
  Shield,
  Lock,
} from "lucide-react";
import { PLAN_CONFIG } from "@/lib/plans";
import type { AuthSession } from "@/lib/supabase-rest";

const MOMO_CODE = process.env.NEXT_PUBLIC_MOMO_PAY_CODE || "Update NEXT_PUBLIC_MOMO_PAY_CODE in Vercel";
const MOMO_NAME = process.env.NEXT_PUBLIC_MOMO_ACCOUNT_NAME || "Bosco Habarugira";
const CARD_PLUS_URL = process.env.NEXT_PUBLIC_CARD_PLUS_URL || "";

export default function UpgradeModal({
  open,
  onClose,
  templateName,
  session,
}: {
  open: boolean;
  onClose: () => void;
  templateName: string;
  session: AuthSession | null;
}) {
  const [method, setMethod] = useState<"momo" | "card">("momo");
  const [momoProvider, setMomoProvider] = useState<"mtn" | "airtel">("mtn");
  const [phone, setPhone] = useState("");
  const [txId, setTxId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!open) return null;

  const plusPlan = PLAN_CONFIG.plus;

  const markPendingUpgrade = () => {
    try {
      localStorage.setItem("bosco_pending_upgrade", "1");
    } catch {}
  };

  const handleMomoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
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
          plan: "plus",
          provider: momoProvider,
          phone: phone.trim(),
          transactionId: txId.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit payment.");
      setSuccess(
        `Payment submitted (${data.txRef})! Once we verify your MoMo SMS, your account will unlock all 10 templates.`
      );
      setPhone("");
      setTxId("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCardCheckout = () => {
    setError(null);
    if (!CARD_PLUS_URL) {
      setError(
        "International Visa/Mastercard checkout is being finalized. Please use MTN MoMo / Airtel Money for now."
      );
      return;
    }
    const sep = CARD_PLUS_URL.includes("?") ? "&" : "?";
    const emailParam = session?.user.email ? `${sep}email=${encodeURIComponent(session.user.email)}` : "";
    window.location.href = `${CARD_PLUS_URL}${emailParam}`;
  };

  return (
    <div className="fixed inset-0 z-[120] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 no-print">
      <div className="w-full max-w-md bg-white text-slate-900 rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
              <Crown size={11} /> Unlock Download · {plusPlan.priceRwfMonthly.toLocaleString()} RWF / ${plusPlan.priceUsdMonthly} USD
            </span>
            <h2 className="text-lg font-black mt-1.5">Download &ldquo;{templateName}&rdquo;</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Upgrade to <strong>Bosco Plus</strong> ({plusPlan.priceRwfMonthly.toLocaleString()} RWF or ${plusPlan.priceUsdMonthly} USD/mo) to download all 10 templates in PDF, DOCX &amp; TXT.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>

        {/* Two Payment Method Buttons (RWF & USD) */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setMethod("momo");
              setError(null);
            }}
            className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
              method === "momo"
                ? "bg-amber-400 text-slate-950 border-amber-500 shadow-xs"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300"
            }`}
          >
            <Smartphone size={14} /> MoMo ({plusPlan.priceRwfMonthly.toLocaleString()} RWF)
          </button>
          <button
            type="button"
            onClick={() => {
              setMethod("card");
              setError(null);
            }}
            className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
              method === "card"
                ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300"
            }`}
          >
            <CreditCard size={14} /> Visa / Card (${plusPlan.priceUsdMonthly} USD)
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-start gap-2">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-800 space-y-2">
            <p className="font-bold flex items-center gap-1.5">
              <CheckCircle size={15} className="text-emerald-600" /> Submitted for Verification
            </p>
            <p>{success}</p>
            <button
              type="button"
              onClick={onClose}
              className="w-full mt-2 py-2.5 rounded-xl bg-emerald-600 text-white font-bold"
            >
              Back to Editor
            </button>
          </div>
        ) : !session ? (
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-center space-y-3">
            <Lock size={22} className="mx-auto text-blue-600" />
            <p className="text-xs font-bold text-slate-800">Sign in first to link your payment to your account</p>
            <p className="text-[11px] text-slate-500">
              Your draft is saved automatically—right after signing in, you will return straight to this payment screen.
            </p>
            <Link
              href="/login"
              onClick={markPendingUpgrade}
              className="inline-block w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
            >
              Sign In / Create Free Account
            </Link>
          </div>
        ) : method === "momo" ? (
          <form onSubmit={handleMomoSubmit} className="space-y-3.5">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Amount:</span>
                <span className="font-black">
                  {plusPlan.priceRwfMonthly.toLocaleString()} RWF (~${plusPlan.priceUsdMonthly} USD)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">MoMo Code / Number:</span>
                <span className="font-black text-blue-700 select-all">{MOMO_CODE}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Account Name:</span>
                <span className="font-bold">{MOMO_NAME}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMomoProvider("mtn")}
                className={`py-1.5 rounded-xl border text-xs font-bold ${
                  momoProvider === "mtn" ? "bg-amber-400 text-slate-950 border-amber-500" : "border-slate-200 text-slate-600"
                }`}
              >
                MTN MoMo
              </button>
              <button
                type="button"
                onClick={() => setMomoProvider("airtel")}
                className={`py-1.5 rounded-xl border text-xs font-bold ${
                  momoProvider === "airtel" ? "bg-red-600 text-white border-red-600" : "border-slate-200 text-slate-600"
                }`}
              >
                Airtel Money
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Phone Number Used to Pay</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 0788 123 456"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Transaction ID (from MoMo SMS)</label>
              <input
                required
                value={txId}
                onChange={(e) => setTxId(e.target.value)}
                placeholder="e.g. 1234567890"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2"
            >
              {submitting ? <><Loader size={14} className="animate-spin" /> Submitting...</> : "Submit MoMo Payment"}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
              <p className="font-bold text-slate-800 flex items-center gap-1.5">
                <Shield size={14} className="text-emerald-600" /> Encrypted International Card Checkout
              </p>
              <p className="text-slate-600 leading-relaxed">
                Pay <strong>${plusPlan.priceUsdMonthly} USD/month</strong> ({plusPlan.priceRwfMonthly.toLocaleString()} RWF) securely with Visa, Mastercard, or Apple Pay.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCardCheckout}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2"
            >
              <CreditCard size={14} /> Continue to Secure Card Payment
            </button>
          </div>
        )}

        <div className="text-center pt-1">
          <Link href="/pricing" className="text-[11px] font-semibold text-slate-500 hover:text-blue-600 underline">
            Compare Free, Bosco Plus &amp; Bosco Pro plans
          </Link>
        </div>
      </div>
    </div>
  );
}
