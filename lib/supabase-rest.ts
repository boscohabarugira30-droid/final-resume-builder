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
