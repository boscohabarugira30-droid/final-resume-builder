import type { PlanId } from "./plans";

export interface AuthUser {
  id: string;
  email: string;
  fullName?: string;
}

export interface AuthSession {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: "user" | "admin";
  plan: PlanId;
  plan_status: "active" | "past_due" | "canceled";
}

export interface CloudResumeRecord {
  id: string;
  user_id: string;
  title: string;
  template_id: string;
  theme_color: string;
  resume_json: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function authHeaders(accessToken?: string): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    "Content-Type": "application/json",
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  return headers;
}

// ─── Authentication ───────────────────────────────────────────────────────────

export async function signUpWithEmail(email: string, password: string, fullName: string) {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not connected yet. Add your Supabase keys in Vercel first.");
  }
  const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      email,
      password,
      data: { full_name: fullName },
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.msg || data.error_description || data.message || "Could not create account.");
  }
  return data;
}

export async function signInWithEmail(email: string, password: string): Promise<AuthSession> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not connected yet. Add your Supabase keys in Vercel first.");
  }
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error_description || data.msg || "Invalid email or password.");
  }
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    user: {
      id: data.user.id,
      email: data.user.email,
      fullName: data.user.user_metadata?.full_name || data.user.user_metadata?.name || "",
    },
  };
}

export async function sendPasswordReset(email: string, redirectTo: string) {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not connected yet.");
  }
  const res = await fetch(`${SUPABASE_URL}/auth/v1/recover`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ email, redirect_to: redirectTo }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.msg || data.message || "Could not send password reset email.");
  }
}

export async function updateSupabasePassword(accessToken: string, newPassword: string) {
  if (!isSupabaseConfigured() || !accessToken) {
    throw new Error("Your password reset link has expired. Please request a new one.");
  }
  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: "PUT",
    headers: authHeaders(accessToken),
    body: JSON.stringify({ password: newPassword }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.msg || data.message || data.error_description || "Could not update password.");
  }
  return data;
}

export function getGoogleSignInUrl(redirectTo: string): string {
  if (!isSupabaseConfigured()) return "";
  return `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}`;
}

export async function fetchSupabaseUser(accessToken: string): Promise<AuthUser | null> {
  if (!isSupabaseConfigured() || !accessToken) return null;
  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: authHeaders(accessToken),
  });
  if (!res.ok) return null;
  const user = await res.json();
  return {
    id: user.id,
    email: user.email,
    fullName: user.user_metadata?.full_name || user.user_metadata?.name || "",
  };
}

export async function signOutSupabase(accessToken: string) {
  if (!isSupabaseConfigured() || !accessToken) return;
  await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
    method: "POST",
    headers: authHeaders(accessToken),
  }).catch(() => {});
}

export function saveLocalSession(session: AuthSession) {
  try {
    localStorage.setItem("bosco_auth_session", JSON.stringify(session));
  } catch {}
}

export function loadLocalSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem("bosco_auth_session");
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

export function clearLocalSession() {
  try {
    localStorage.removeItem("bosco_auth_session");
  } catch {}
}

// ─── Profiles & Entitlements ──────────────────────────────────────────────────

export async function getUserProfile(accessToken: string, userId: string): Promise<UserProfile | null> {
  if (!isSupabaseConfigured() || !accessToken || !userId) return null;
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=*&limit=1`,
    { headers: authHeaders(accessToken) }
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as UserProfile[];
  return rows[0] || null;
}

// ─── Cloud Resumes CRUD ───────────────────────────────────────────────────────

export async function listCloudResumes(accessToken: string, userId: string): Promise<CloudResumeRecord[]> {
  if (!isSupabaseConfigured() || !accessToken || !userId) return [];
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/resumes?user_id=eq.${encodeURIComponent(userId)}&select=*&order=updated_at.desc`,
    { headers: authHeaders(accessToken) }
  );
  if (!res.ok) return [];
  return (await res.json()) as CloudResumeRecord[];
}

export async function saveCloudResume(
  accessToken: string,
  payload: {
    id?: string;
    userId: string;
    title: string;
    templateId: string;
    themeColor: string;
    resumeJson: Record<string, unknown>;
  }
): Promise<CloudResumeRecord> {
  if (!isSupabaseConfigured() || !accessToken) {
    throw new Error("Sign in to save resumes to the cloud.");
  }

  const body = {
    user_id: payload.userId,
    title: payload.title,
    template_id: payload.templateId,
    theme_color: payload.themeColor,
    resume_json: payload.resumeJson,
    updated_at: new Date().toISOString(),
  };

  if (payload.id) {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/resumes?id=eq.${encodeURIComponent(payload.id)}`,
      {
        method: "PATCH",
        headers: { ...authHeaders(accessToken), Prefer: "return=representation" },
        body: JSON.stringify(body),
      }
    );
    if (!res.ok) throw new Error("Failed to update cloud resume.");
    const rows = (await res.json()) as CloudResumeRecord[];
    return rows[0];
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/resumes`, {
    method: "POST",
    headers: { ...authHeaders(accessToken), Prefer: "return=representation" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Failed to save cloud resume.");
  const rows = (await res.json()) as CloudResumeRecord[];
  return rows[0];
}

export async function deleteCloudResume(accessToken: string, resumeId: string): Promise<void> {
  if (!isSupabaseConfigured() || !accessToken) return;
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/resumes?id=eq.${encodeURIComponent(resumeId)}`,
    {
      method: "DELETE",
      headers: authHeaders(accessToken),
    }
  );
  if (!res.ok) throw new Error("Failed to delete cloud resume.");
}

// ─── Daily AI Credit Tracking ─────────────────────────────────────────────────

export async function getTodayAiUsageCount(accessToken: string, userId: string): Promise<number> {
  if (!isSupabaseConfigured() || !accessToken || !userId) return 0;
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);

  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/ai_usage_logs?user_id=eq.${encodeURIComponent(userId)}&created_at=gte.${encodeURIComponent(startOfDay.toISOString())}&select=id`,
    { headers: authHeaders(accessToken) }
  );
  if (!res.ok) return 0;
  const rows = (await res.json()) as Array<{ id: string }>;
  return rows.length;
}

export async function logAiUsage(
  accessToken: string,
  userId: string,
  feature: string,
  tokensEstimated = 350
): Promise<void> {
  if (!isSupabaseConfigured() || !accessToken || !userId) return;
  await fetch(`${SUPABASE_URL}/rest/v1/ai_usage_logs`, {
    method: "POST",
    headers: { ...authHeaders(accessToken), Prefer: "return=minimal" },
    body: JSON.stringify({
      user_id: userId,
      feature,
      tokens_estimated: tokensEstimated,
    }),
  }).catch(() => {});
}
