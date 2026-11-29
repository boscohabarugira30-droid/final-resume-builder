"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Shield,
  ArrowLeft,
  Users,
  CreditCard,
  Briefcase,
  Tag,
  Sparkles,
  CheckCircle,
  XCircle,
  Loader,
  RefreshCw,
  Plus,
  Trash2,
  ClipboardList,
  AlertCircle,
} from "lucide-react";
import { loadLocalSession, type AuthSession } from "@/lib/supabase-rest";

export default function AdminDashboardPage() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [tab, setTab] = useState<"payments" | "users" | "jobs" | "waitlist" | "promos">("payments");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [profiles, setProfiles] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [waitlist, setWaitlist] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [promos, setPromos] = useState<any[]>([]);
  const [aiLogs, setAiLogs] = useState<any[]>([]);

  // New Job form
  const [jobTitle, setJobTitle] = useState("");
  const [jobCompany, setJobCompany] = useState("");
  const [jobLocation, setJobLocation] = useState("Kigali, Rwanda");
  const [jobSalary, setJobSalary] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [jobSummary, setJobSummary] = useState("");

  // New Promo form
  const [promoCode, setPromoCode] = useState("");
  const [promoPct, setPromoPct] = useState("20");

  const fetchDashboard = useCallback(async (activeSession: AuthSession) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin", {
        headers: { Authorization: `Bearer ${activeSession.accessToken}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load admin dashboard.");
      setProfiles(data.profiles || []);
      setPayments(data.payments || []);
      setWaitlist(data.waitlist || []);
      setJobs(data.jobs || []);
      setPromos(data.promos || []);
      setAiLogs(data.aiLogs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const s = loadLocalSession();
    setSession(s);
    if (s) {
      fetchDashboard(s);
    } else {
      setLoading(false);
    }
  }, [fetchDashboard]);

  const runAction = async (payload: Record<string, unknown>, idKey?: string) => {
    if (!session) return;
    if (idKey) setBusyId(idKey);
    setError(null);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed.");
      await fetchDashboard(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    await runAction(
      {
        action: "create_job",
        title: jobTitle,
        company: jobCompany,
        location: jobLocation,
        salary: jobSalary,
        applyUrl: jobUrl,
        summary: jobSummary,
      },
      "create_job"
    );
    setJobTitle("");
    setJobCompany("");
    setJobSalary("");
    setJobUrl("");
    setJobSummary("");
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    await runAction(
      {
        action: "create_promo",
        code: promoCode,
        discountPercent: Number(promoPct),
      },
      "create_promo"
    );
    setPromoCode("");
  };

  const pendingPayments = payments.filter((p) => p.status === "pending");
  const totalRwf = payments
    .filter((p) => p.status === "successful" && p.currency === "RWF")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const totalUsd = payments
    .filter((p) => p.status === "successful" && p.currency === "USD")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-4 shadow-sm">
          <Shield size={32} className="mx-auto text-blue-600" />
          <h1 className="text-xl font-black">Admin Sign In Required</h1>
          <p className="text-xs text-slate-500">Sign in with your administrator account to access the Bosco Resume business dashboard.</p>
          <Link href="/login" className="inline-block w-full py-3 rounded-xl bg-blue-600 text-white text-xs font-bold">
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-base">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
              <Shield size={16} />
            </div>
            <span>
              Bosco<span className="text-blue-600">Admin</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchDashboard(session)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 hover:border-blue-500 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
            <Link href="/" className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1.5">
              <ArrowLeft size={13} /> Site
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        {error && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs font-semibold text-red-700 flex items-start gap-2">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
            <p className="text-[10px] font-black uppercase text-slate-400">Pending MoMo</p>
            <p className="text-2xl font-black text-amber-600">{pendingPayments.length}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
            <p className="text-[10px] font-black uppercase text-slate-400">Verified Revenue</p>
            <p className="text-lg sm:text-xl font-black text-emerald-600">
              {totalRwf.toLocaleString()} RWF {totalUsd > 0 ? `+ $${totalUsd}` : ""}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
            <p className="text-[10px] font-black uppercase text-slate-400">Total Users</p>
            <p className="text-2xl font-black">{profiles.length}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
            <p className="text-[10px] font-black uppercase text-slate-400">Waitlist Leads</p>
            <p className="text-2xl font-black text-blue-600">{waitlist.length}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
            <p className="text-[10px] font-black uppercase text-slate-400">AI Calls Logged</p>
            <p className="text-2xl font-black text-indigo-600">{aiLogs.length}</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: "payments", label: `Payments (${pendingPayments.length} pending)`, icon: <CreditCard size={14} /> },
            { id: "users", label: `Users (${profiles.length})`, icon: <Users size={14} /> },
            { id: "jobs", label: `Rwanda Jobs (${jobs.length})`, icon: <Briefcase size={14} /> },
            { id: "waitlist", label: `Waitlist (${waitlist.length})`, icon: <ClipboardList size={14} /> },
            { id: "promos", label: `Promo Codes (${promos.length})`, icon: <Tag size={14} /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                tab === t.id ? "bg-blue-600 text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-blue-400"
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-16 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
            <Loader size={16} className="animate-spin" /> Loading business data...
          </div>
        ) : (
          <>
            {/* 1. PAYMENTS TAB */}
            {tab === "payments" && (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-500">
                    <tr>
                      <th className="p-3.5">Date</th>
                      <th className="p-3.5">Method / Phone</th>
                      <th className="p-3.5">Transaction ID</th>
                      <th className="p-3.5">Plan &amp; Amount</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {payments.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-400">No payments submitted yet.</td>
                      </tr>
                    )}
                    {payments.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3.5 whitespace-nowrap">{new Date(p.created_at).toLocaleDateString()}</td>
                        <td className="p-3.5 font-semibold">{p.payment_method || "—"}</td>
                        <td className="p-3.5 font-mono text-[11px]">{p.flw_transaction_id || p.tx_ref}</td>
                        <td className="p-3.5 font-bold uppercase">
                          {p.plan} · {Number(p.amount).toLocaleString()} {p.currency}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                              p.status === "successful"
                                ? "bg-emerald-50 text-emerald-700"
                                : p.status === "pending"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                          {p.status === "pending" && (
                            <>
                              <button
                                type="button"
                                disabled={busyId === p.id}
                                onClick={() =>
                                  runAction(
                                    { action: "approve_payment", paymentId: p.id, userId: p.user_id, plan: p.plan },
                                    p.id
                                  )
                                }
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1"
                              >
                                <CheckCircle size={12} /> Approve
                              </button>
                              <button
                                type="button"
                                disabled={busyId === p.id}
                                onClick={() => runAction({ action: "reject_payment", paymentId: p.id }, p.id)}
                                className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold inline-flex items-center gap-1"
                              >
                                <XCircle size={12} /> Reject
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 2. USERS TAB */}
            {tab === "users" && (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-500">
                    <tr>
                      <th className="p-3.5">Name</th>
                      <th className="p-3.5">Email</th>
                      <th className="p-3.5">Role</th>
                      <th className="p-3.5">Plan</th>
                      <th className="p-3.5 text-right">Change Plan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {profiles.map((u) => (
                      <tr key={u.id}>
                        <td className="p-3.5 font-bold">{u.full_name || "—"}</td>
                        <td className="p-3.5">{u.email}</td>
                        <td className="p-3.5 uppercase text-[10px] font-black">{u.role}</td>
                        <td className="p-3.5 uppercase font-bold text-blue-600">{u.plan}</td>
                        <td className="p-3.5 text-right">
                          <select
                            value={u.plan}
                            disabled={busyId === u.id}
                            onChange={(e) => runAction({ action: "update_user_plan", userId: u.id, plan: e.target.value }, u.id)}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-bold"
                          >
                            <option value="free">Free</option>
                            <option value="plus">Bosco Plus</option>
                            <option value="pro">Bosco Pro</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 3. RWANDA JOBS TAB */}
            {tab === "jobs" && (
              <div className="grid lg:grid-cols-12 gap-6">
                <form onSubmit={handleCreateJob} className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit">
                  <h2 className="text-sm font-black flex items-center gap-1.5">
                    <Plus size={15} className="text-blue-600" /> Post Rwanda Job
                  </h2>
                  <input required value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Job Title (e.g. Data Analyst)" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                  <input required value={jobCompany} onChange={(e) => setJobCompany(e.target.value)} placeholder="Company / Organization" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                  <div className="grid grid-cols-2 gap-2">
                    <input value={jobLocation} onChange={(e) => setJobLocation(e.target.value)} placeholder="Location" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                    <input value={jobSalary} onChange={(e) => setJobSalary(e.target.value)} placeholder="Salary (optional)" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                  </div>
                  <input required type="url" value={jobUrl} onChange={(e) => setJobUrl(e.target.value)} placeholder="Application URL (https://...)" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                  <textarea rows={3} value={jobSummary} onChange={(e) => setJobSummary(e.target.value)} placeholder="Short description..." className="w-full p-3 rounded-xl border border-slate-200 text-xs" />
                  <button type="submit" disabled={busyId === "create_job"} className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold">
                    Publish to /jobs
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-2.5">
                  {jobs.length === 0 && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
                      No custom Rwanda jobs posted yet.
                    </div>
                  )}
                  {jobs.map((j) => (
                    <div key={j.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="text-sm font-black">{j.title}</p>
                        <p className="text-xs text-slate-500">{j.company} · {j.location}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => runAction({ action: "delete_job", jobId: j.id }, j.id)}
                        className="p-2 text-slate-400 hover:text-red-600"
                        aria-label="Delete job"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. WAITLIST TAB */}
            {tab === "waitlist" && (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-500">
                    <tr>
                      <th className="p-3.5">Name</th>
                      <th className="p-3.5">Email / Phone</th>
                      <th className="p-3.5">Target Role</th>
                      <th className="p-3.5">Help Needed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {waitlist.length === 0 && (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-slate-400">No waitlist signups yet.</td>
                      </tr>
                    )}
                    {waitlist.map((w) => (
                      <tr key={w.id}>
                        <td className="p-3.5 font-bold">{w.full_name}</td>
                        <td className="p-3.5">{w.email} {w.phone ? `· ${w.phone}` : ""}</td>
                        <td className="p-3.5 font-semibold">{w.target_role}</td>
                        <td className="p-3.5 text-slate-500">{w.help_needed}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 5. PROMO CODES TAB */}
            {tab === "promos" && (
              <div className="grid lg:grid-cols-12 gap-6">
                <form onSubmit={handleCreatePromo} className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit">
                  <h2 className="text-sm font-black">Create Promo Code</h2>
                  <input required value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())} placeholder="Code (e.g. KIGALI30)" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold uppercase" />
                  <input required type="number" min={5} max={90} value={promoPct} onChange={(e) => setPromoPct(e.target.value)} placeholder="Discount %" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                  <button type="submit" disabled={busyId === "create_promo"} className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold">
                    Create Code
                  </button>
                </form>

                <div className="lg:col-span-8 space-y-2.5">
                  {promos.map((pr) => (
                    <div key={pr.code} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-black">{pr.code} — {pr.discount_percent}% OFF</p>
                        <p className="text-[11px] text-slate-400">Used {pr.times_used} times</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => runAction({ action: "toggle_promo", code: pr.code, active: !pr.active }, pr.code)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                          pr.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {pr.active ? "Active" : "Disabled"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
