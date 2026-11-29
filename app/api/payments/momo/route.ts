import { NextRequest, NextResponse } from "next/server";
import { PLAN_CONFIG, type PlanId } from "@/lib/plans";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export async function POST(request: NextRequest) {
  try {
    if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
      return NextResponse.json(
        { error: "Server payment configuration is missing SUPABASE_SERVICE_ROLE_KEY in Vercel." },
        { status: 503 }
      );
    }

    const authHeader = request.headers.get("authorization") || "";
    const accessToken = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!accessToken) {
      return NextResponse.json({ error: "Please sign in before submitting a payment." }, { status: 401 });
    }

    // 1. Verify user identity with Supabase
    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!userRes.ok) {
      return NextResponse.json({ error: "Session expired. Please sign in again." }, { status: 401 });
    }
    const user = await userRes.json();

    const body = await request.json();
    const plan = body.plan as PlanId;
    const provider = body.provider === "airtel" ? "Airtel Money" : "MTN MoMo";
    const phone = String(body.phone || "").trim();
    const transactionId = String(body.transactionId || "").trim();
    const promoCode = String(body.promoCode || "").trim().toUpperCase();

    if (plan !== "plus" && plan !== "pro") {
      return NextResponse.json({ error: "Invalid plan selected." }, { status: 400 });
    }
    if (phone.length < 9 || transactionId.length < 4) {
      return NextResponse.json(
        { error: "Please enter a valid MoMo phone number and Transaction ID from your SMS." },
        { status: 400 }
      );
    }

    // 2. Calculate server-side price + validate promo code if provided
    let amount = PLAN_CONFIG[plan].priceRwfMonthly;
    let appliedPromo: string | null = null;

    if (promoCode) {
      const promoRes = await fetch(
        `${SUPABASE_URL}/rest/v1/promo_codes?code=eq.${encodeURIComponent(promoCode)}&active=eq.true&limit=1`,
        {
          headers: {
            apikey: SUPABASE_SERVICE_KEY,
            Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
          },
        }
      );
      if (promoRes.ok) {
        const rows = await promoRes.json();
        const promo = rows[0];
        if (promo && (!promo.expires_at || new Date(promo.expires_at) > new Date())) {
          if (!promo.max_uses || promo.times_used < promo.max_uses) {
            amount = Math.max(100, Math.round(amount * (1 - promo.discount_percent / 100)));
            appliedPromo = promo.code;
          }
        }
      }
    }

    // 3. Save as PENDING (never auto-approved)
    const txRef = `MOMO-${plan.toUpperCase()}-${user.id.slice(0, 6)}-${Date.now()}`;
    const insertRes = await fetch(`${SUPABASE_URL}/rest/v1/payments`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        user_id: user.id,
        tx_ref: txRef,
        flw_transaction_id: transactionId,
        plan,
        amount,
        currency: "RWF",
        payment_method: `${provider} (${phone})`,
        promo_code: appliedPromo,
        status: "pending",
      }),
    });

    if (!insertRes.ok) {
      const errText = await insertRes.text();
      if (errText.includes("duplicate key")) {
        return NextResponse.json(
          { error: "This Transaction ID has already been submitted." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: "Could not submit payment right now. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      txRef,
      amount,
      appliedPromo,
      message: "Payment submitted! We will verify your MoMo SMS and activate your plan shortly.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
