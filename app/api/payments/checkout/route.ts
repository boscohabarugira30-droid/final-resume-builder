import { NextRequest, NextResponse } from "next/server";
import { PLAN_CONFIG, type PlanId } from "@/lib/plans";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const FLW_SECRET_KEY = process.env.FLUTTERWAVE_SECRET_KEY || "";

export async function POST(request: NextRequest) {
  try {
    if (!FLW_SECRET_KEY) {
      return NextResponse.json(
        { error: "Payment gateway is not configured yet. Add FLUTTERWAVE_SECRET_KEY in Vercel." },
        { status: 503 }
      );
    }

    const authHeader = request.headers.get("authorization") || "";
    const accessToken = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!accessToken) {
      return NextResponse.json({ error: "Please sign in before upgrading." }, { status: 401 });
    }

    // Verify user identity directly with Supabase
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
    const currency = body.currency === "USD" ? "USD" : "RWF";
    const promoCode = String(body.promoCode || "").trim().toUpperCase();

    if (plan !== "plus" && plan !== "pro") {
      return NextResponse.json({ error: "Invalid plan selected." }, { status: 400 });
    }

    const planInfo = PLAN_CONFIG[plan];
    let amount = currency === "USD" ? planInfo.priceUsdMonthly : planInfo.priceRwfMonthly;
    let appliedPromo: string | null = null;

    // Validate promo code server-side if provided
    if (promoCode && SUPABASE_URL && (SUPABASE_SERVICE_KEY || SUPABASE_ANON_KEY)) {
      const promoRes = await fetch(
        `${SUPABASE_URL}/rest/v1/promo_codes?code=eq.${encodeURIComponent(promoCode)}&active=eq.true&limit=1`,
        {
          headers: {
            apikey: SUPABASE_SERVICE_KEY || SUPABASE_ANON_KEY,
            ...(SUPABASE_SERVICE_KEY ? { Authorization: `Bearer ${SUPABASE_SERVICE_KEY}` } : {}),
          },
        }
      );
      if (promoRes.ok) {
        const rows = await promoRes.json();
        const promo = rows[0];
        if (promo && (!promo.expires_at || new Date(promo.expires_at) > new Date())) {
          if (!promo.max_uses || promo.times_used < promo.max_uses) {
            amount = Math.max(1, Math.round(amount * (1 - promo.discount_percent / 100)));
            appliedPromo = promo.code;
          }
        }
      }
    }

    const txRef = `BOSCO-${plan.toUpperCase()}-${user.id.slice(0, 8)}-${Date.now()}`;
    const origin = request.headers.get("origin") || "https://final-resume-builder-ex6e.vercel.app";

    // Record pending payment in Supabase if service key is configured
    if (SUPABASE_SERVICE_KEY) {
      await fetch(`${SUPABASE_URL}/rest/v1/payments`, {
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
          plan,
          amount,
          currency,
          promo_code: appliedPromo,
          status: "pending",
        }),
      });
    }

    // Initialize Flutterwave Hosted Checkout (supports MTN MoMo, Airtel Money & Cards)
    const flwRes = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${FLW_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tx_ref: txRef,
        amount,
        currency,
        redirect_url: `${origin}/pricing?verify=1`,
        payment_options: currency === "RWF" ? "mobilemoneyrwanda,card" : "card,mobilemoneyrwanda",
        customer: {
          email: user.email,
          name: user.user_metadata?.full_name || user.email,
        },
        meta: {
          user_id: user.id,
          plan,
          promo_code: appliedPromo || "",
        },
        customizations: {
          title: `Bosco Resume — ${planInfo.name}`,
          description: `Monthly subscription to ${planInfo.name} plan`,
        },
      }),
    });

    const flwData = await flwRes.json();
    if (!flwRes.ok || flwData.status !== "success" || !flwData.data?.link) {
      return NextResponse.json(
        { error: flwData.message || "Could not start payment checkout." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      checkoutUrl: flwData.data.link,
      txRef,
      amount,
      currency,
      appliedPromo,
    });
  } catch {
    return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 });
  }
}
