import { NextRequest, NextResponse } from "next/server";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const FLW_SECRET_KEY = process.env.FLUTTERWAVE_SECRET_KEY || "";

async function activatePlanInSupabase(params: {
  userId: string;
  plan: "plus" | "pro";
  txRef: string;
  flwId: string;
  amount: number;
  currency: string;
  paymentType: string;
}) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is missing in Vercel.");
  }

  const headers = {
    apikey: SUPABASE_SERVICE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
    "Content-Type": "application/json",
    Prefer: "return=minimal",
  };

  const now = new Date();
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  // 1. Upsert verified payment record
  await fetch(`${SUPABASE_URL}/rest/v1/payments?on_conflict=tx_ref`, {
    method: "POST",
    headers: { ...headers, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      user_id: params.userId,
      tx_ref: params.txRef,
      flw_transaction_id: params.flwId,
      plan: params.plan,
      amount: params.amount,
      currency: params.currency,
      payment_method: params.paymentType,
      status: "successful",
      verified_at: now.toISOString(),
    }),
  });

  // 2. Upsert active 30-day subscription
  await fetch(`${SUPABASE_URL}/rest/v1/subscriptions?on_conflict=user_id`, {
    method: "POST",
    headers: { ...headers, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      user_id: params.userId,
      plan: params.plan,
      status: "active",
      current_period_start: now.toISOString(),
      current_period_end: nextMonth.toISOString(),
      cancel_at_period_end: false,
      updated_at: now.toISOString(),
    }),
  });

  // 3. Upgrade user's profile plan
  await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(params.userId)}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({
      plan: params.plan,
      plan_status: "active",
      updated_at: now.toISOString(),
    }),
  });
}

export async function POST(request: NextRequest) {
  try {
    if (!FLW_SECRET_KEY) {
      return NextResponse.json({ error: "FLUTTERWAVE_SECRET_KEY is not set." }, { status: 503 });
    }

    const { transactionId } = await request.json();
    if (!transactionId) {
      return NextResponse.json({ error: "Missing transactionId." }, { status: 400 });
    }

    // Verify transaction directly with Flutterwave server-side
    const verifyRes = await fetch(
      `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(String(transactionId))}/verify`,
      {
        headers: { Authorization: `Bearer ${FLW_SECRET_KEY}` },
      }
    );
    const flwData = await verifyRes.json();

    if (!verifyRes.ok || flwData.status !== "success" || flwData.data?.status !== "successful") {
      return NextResponse.json(
        { error: "Payment was not completed or could not be verified." },
        { status: 402 }
      );
    }

    const tx = flwData.data;
    const userId = tx.meta?.user_id;
    const plan = tx.meta?.plan === "pro" ? "pro" : "plus";

    if (!userId) {
      return NextResponse.json({ error: "Missing user metadata on transaction." }, { status: 400 });
    }

    await activatePlanInSupabase({
      userId,
      plan,
      txRef: tx.tx_ref,
      flwId: String(tx.id),
      amount: Number(tx.amount),
      currency: tx.currency,
      paymentType: tx.payment_type || "flutterwave",
    });

    return NextResponse.json({ ok: true, plan, txRef: tx.tx_ref });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification failed." },
      { status: 500 }
    );
  }
}
