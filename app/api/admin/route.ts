import { NextRequest, NextResponse } from "next/server";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

function serviceHeaders(extra?: Record<string, string>) {
  return {
    apikey: SUPABASE_SERVICE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

async function verifyAdmin(request: NextRequest) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    return { error: "SUPABASE_SERVICE_ROLE_KEY is not configured in Vercel.", status: 503 };
  }

  const authHeader = request.headers.get("authorization") || "";
  const accessToken = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!accessToken) {
    return { error: "Unauthorized. Please sign in.", status: 401 };
  }

  // 1. Verify JWT with Supabase Auth
  const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!userRes.ok) {
    return { error: "Session expired. Please sign in again.", status: 401 };
  }
  const user = await userRes.json();

  // 2. Check role = 'admin' in profiles table
  const profRes = await fetch(
    `${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=id,email,role&limit=1`,
    { headers: serviceHeaders() }
  );
  if (!profRes.ok) {
    return { error: "Could not verify admin role.", status: 500 };
  }
  const rows = await profRes.json();
  if (!rows[0] || rows[0].role !== "admin") {
    return { error: "Access denied. Admin role required.", status: 403 };
  }

  return { admin: rows[0], error: null, status: 200 };
}

export async function GET(request: NextRequest) {
  const check = await verifyAdmin(request);
  if (check.error) {
    return NextResponse.json({ error: check.error }, { status: check.status });
  }

  const headers = serviceHeaders();
  const [profilesRes, paymentsRes, waitlistRes, jobsRes, promosRes, aiRes] = await Promise.all([
    fetch(`${SUPABASE_URL}/rest/v1/profiles?select=*&order=created_at.desc&limit=100`, { headers }),
    fetch(`${SUPABASE_URL}/rest/v1/payments?select=*&order=created_at.desc&limit=100`, { headers }),
    fetch(`${SUPABASE_URL}/rest/v1/job_waitlist?select=*&order=created_at.desc&limit=100`, { headers }),
    fetch(`${SUPABASE_URL}/rest/v1/rwanda_jobs?select=*&order=created_at.desc&limit=100`, { headers }),
    fetch(`${SUPABASE_URL}/rest/v1/promo_codes?select=*&order=created_at.desc&limit=50`, { headers }),
    fetch(`${SUPABASE_URL}/rest/v1/ai_usage_logs?select=id,feature,tokens_estimated,created_at&order=created_at.desc&limit=200`, { headers }),
  ]);

  const [profiles, payments, waitlist, jobs, promos, aiLogs] = await Promise.all([
    profilesRes.ok ? profilesRes.json() : [],
    paymentsRes.ok ? paymentsRes.json() : [],
    waitlistRes.ok ? waitlistRes.json() : [],
    jobsRes.ok ? jobsRes.json() : [],
    promosRes.ok ? promosRes.json() : [],
    aiRes.ok ? aiRes.json() : [],
  ]);

  return NextResponse.json({ profiles, payments, waitlist, jobs, promos, aiLogs });
}

export async function POST(request: NextRequest) {
  const check = await verifyAdmin(request);
  if (check.error) {
    return NextResponse.json({ error: check.error }, { status: check.status });
  }

  try {
    const body = await request.json();
    const action = body.action as string;
    const headers = serviceHeaders({ Prefer: "return=minimal" });

    if (action === "approve_payment") {
      const { paymentId, userId, plan } = body;
      const now = new Date();
      const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

      await fetch(`${SUPABASE_URL}/rest/v1/payments?id=eq.${encodeURIComponent(paymentId)}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ status: "successful", verified_at: now.toISOString() }),
      });

      await fetch(`${SUPABASE_URL}/rest/v1/subscriptions?on_conflict=user_id`, {
        method: "POST",
        headers: serviceHeaders({ Prefer: "resolution=merge-duplicates,return=minimal" }),
        body: JSON.stringify({
          user_id: userId,
          plan,
          status: "active",
          current_period_start: now.toISOString(),
          current_period_end: nextMonth.toISOString(),
          cancel_at_period_end: false,
          updated_at: now.toISOString(),
        }),
      });

      await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ plan, plan_status: "active", updated_at: now.toISOString() }),
      });

      return NextResponse.json({ ok: true });
    }

    if (action === "reject_payment") {
      await fetch(`${SUPABASE_URL}/rest/v1/payments?id=eq.${encodeURIComponent(body.paymentId)}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ status: "failed" }),
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "update_user_plan") {
      await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(body.userId)}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ plan: body.plan, updated_at: new Date().toISOString() }),
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "create_job") {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/rwanda_jobs`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          title: body.title,
          company: body.company,
          category: body.category || "Rwanda Local",
          location: body.location || "Kigali, Rwanda",
          job_type: body.jobType || "Full-time",
          salary: body.salary || "Negotiable",
          apply_url: body.applyUrl,
          summary: body.summary || "",
        }),
      });
      if (!res.ok) return NextResponse.json({ error: "Failed to create job." }, { status: 500 });
      return NextResponse.json({ ok: true });
    }

    if (action === "delete_job") {
      await fetch(`${SUPABASE_URL}/rest/v1/rwanda_jobs?id=eq.${encodeURIComponent(body.jobId)}`, {
        method: "DELETE",
        headers,
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "create_promo") {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/promo_codes`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          code: String(body.code || "").trim().toUpperCase(),
          discount_percent: Number(body.discountPercent || 10),
          active: true,
        }),
      });
      if (!res.ok) return NextResponse.json({ error: "Could not create promo code (may already exist)." }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    if (action === "toggle_promo") {
      await fetch(`${SUPABASE_URL}/rest/v1/promo_codes?code=eq.${encodeURIComponent(body.code)}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ active: Boolean(body.active) }),
      });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid admin request." }, { status: 400 });
  }
}
