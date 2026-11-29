import { NextRequest, NextResponse } from "next/server";

const FLW_WEBHOOK_HASH = process.env.FLUTTERWAVE_WEBHOOK_HASH || "";

export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get("verif-hash");
    if (!FLW_WEBHOOK_HASH || signature !== FLW_WEBHOOK_HASH) {
      return NextResponse.json({ error: "Unauthorized webhook." }, { status: 401 });
    }

    const payload = await request.json();
    if (payload.event === "charge.completed" && payload.data?.status === "successful" && payload.data?.id) {
      const origin = request.nextUrl.origin;
      await fetch(`${origin}/api/payments/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId: payload.data.id }),
      });
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Webhook error." }, { status: 400 });
  }
}
