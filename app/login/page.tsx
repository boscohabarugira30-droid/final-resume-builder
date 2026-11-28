"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  ArrowLeft,
  Mail,
  Lock,
  User,
  CheckCircle,
  AlertCircle,
  Loader,
  LogOut,
  Briefcase,
} from "lucide-react";
import {
  isSupabaseConfigured,
  signInWithEmail,
  signUpWithEmail,
  sendPasswordReset,
  getGoogleSignInUrl,
  fetchSupabaseUser,
  signOutSupabase,
  saveLocalSession,
  loadLocalSession,
  clearLocalSession,
  type AuthSession,
} from "@/lib/supabase-rest";

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);

  const configured = isSupabaseConfigured();

  // Handle Google OAuth redirect (#access_token=...) and existing session
  useEffect(() => {
    const handleAuth = async () => {
      if (typeof window !== "undefined" && window.location.hash.includes("access_token=")) {
        const hashParams = new URLSearchParams(window.location.hash.slice(1));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token") || undefined;
        if (accessToken) {
          setLoading(true);
          const user = await fetchSupabaseUser(accessToken);
          if (user) {
            const nextSession: AuthSession = { accessToken, refreshToken, user };
            saveLocalSession(nextSession);
            setSession(nextSession);
            setMessage("Signed in successfully with Google.");
          }
          window.history.replaceState(null, "", window.location.pathname);
          setLoading(false);
          return;
        }
      }
      const existing = loadLocalSession();
      if (existing) setSession(existing);
    };
    handleAuth();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (mode === "signin") {
        const s = await signInWithEmail(email.trim(), password);
        saveLocalSession(s);
        setSession(s);
      } else if (mode === "signup") {
        const res = await signUpWithEmail(email.trim(), password, fullName.trim());
        if (res.access_token && res.user) {
          const s: AuthSession = {
            accessToken: res.access_token,
            refreshToken: res.refresh_token,
            user: { id: res.user.id, email: res.user.email, fullName: fullName.trim() },
          };
          saveLocalSession(s);
          setSession(s);
        } else {
          setMessage("Account created! Check your email inbox to confirm your address, then sign in.");
          setMode("signin");
        }
      } else {
        await sendPasswordReset(email.trim(), `${window.location.origin}/login`);
        setMessage("Password reset link sent. Check your email inbox.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    if (!configured) {
      setError("Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel first.");
      return;
    }
    const url = getGoogleSignInUrl(`${window.location.origin}/login`);
    if (url) window.location.href = url;
  };

  const handleSignOut = async () => {
    if (session?.accessToken) {
      await signOutSupabase(session.accessToken);
    }
    clearLocalSession();
    setSession(null);
    setMessage("Signed out.");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-black text-base sm:text-lg tracking-tight">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <FileText size={16} />
            </div>
            <span>
              Bosco<span className="text-blue-600">Resume</span>
            </span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600">
            <ArrowLeft size={14} /> Back to Resume Builder
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-6">
          {session ? (
            <div className="space-y-5 text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle size={28} />
              </div>
              <div>
                <h1 className="text-xl font-black">Welcome back{session.user.fullName ? `, ${session.user.fullName}` : ""}</h1>
                <p className="text-xs text-slate-500 mt-1">{session.user.email}</p>
              </div>
              <div className="space-y-2.5 pt-2">
                <Link
                  href="/"
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2"
                >
                  <FileText size={14} /> Open Resume Builder
                </Link>
                <Link
                  href="/jobs"
                  className="w-full py-3 rounded-xl border border-slate-200 hover:border-blue-500 text-slate-700 text-xs font-bold flex items-center justify-center gap-2"
                >
                  <Briefcase size={14} /> Browse Rwanda &amp; Global Jobs
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-red-600 flex items-center justify-center gap-1.5"
                >
                  <LogOut size={13} /> Sign Out
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center space-y-1.5">
                <h1 className="text-2xl font-black tracking-tight">
                  {mode === "signin" ? "Sign in to Bosco Resume" : mode === "signup" ? "Create your free account" : "Reset your password"}
                </h1>
                <p className="text-xs text-slate-500">
                  Save your career progress, join the job-landing waitlist, and access your account anywhere.
                </p>
              </div>

              {!configured && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <AlertCircle size={14} /> Supabase Setup Needed
                  </p>
                  <p>Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in Vercel Environment Variables to activate live login.</p>
                </div>
              )}

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {message && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-start gap-2">
                  <CheckCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{message}</span>
                </div>
              )}

              {mode !== "reset" && (
                <>
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    className="w-full py-3 px-4 rounded-xl border border-slate-300 hover:border-slate-400 bg-white text-slate-800 text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 transition-colors"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                      <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z" />
                      <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z" />
                      <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
                    </svg>
                    Continue with Google
                  </button>

                  <div className="relative flex items-center justify-center">
                    <div className="border-t border-slate-200 w-full" />
                    <span className="bg-white px-3 text-[11px] font-semibold text-slate-400 shrink-0">or with email</span>
                    <div className="border-t border-slate-200 w-full" />
                  </div>
                </>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === "signup" && (
                  <div>
                    <label className="block text-xs font-bold mb-1 text-slate-700">Full Name</label>
                    <div className="relative">
                      <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold mb-1 text-slate-700">Email Address</label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                  </div>
                </div>

                {mode !== "reset" && (
                  <div>
                    <label className="block text-xs font-bold mb-1 text-slate-700">Password</label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2"
                >
                  {loading && <Loader size={15} className="animate-spin" />}
                  {mode === "signin" ? "Sign In" : mode === "signup" ? "Create Account" : "Send Reset Link"}
                </button>
              </form>

              <div className="text-center text-xs text-slate-500 space-y-2 pt-1">
                {mode === "signin" && (
                  <>
                    <button type="button" onClick={() => { setMode("reset"); setError(null); setMessage(null); }} className="text-blue-600 font-semibold hover:underline">
                      Forgot your password?
                    </button>
                    <p>
                      New here?{" "}
                      <button type="button" onClick={() => { setMode("signup"); setError(null); setMessage(null); }} className="text-blue-600 font-bold hover:underline">
                        Create an account
                      </button>
                    </p>
                  </>
                )}
                {mode !== "signin" && (
                  <p>
                    Already have an account?{" "}
                    <button type="button" onClick={() => { setMode("signin"); setError(null); setMessage(null); }} className="text-blue-600 font-bold hover:underline">
                      Sign in
                    </button>
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
