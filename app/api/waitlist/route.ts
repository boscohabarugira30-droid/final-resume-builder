import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const location = String(body.location || "Rwanda").trim();
    const targetRole = String(body.targetRole || "").trim();
    const experienceLevel = String(body.experienceLevel || "Entry-Level / Graduate").trim();
    const helpNeeded = String(body.helpNeeded || "Job Matching & Resume Review").trim();
    const notes = String(body.notes || "").trim();

    if (!fullName || !email || !targetRole) {
      return NextResponse.json(
        { error: "Please fill in your name, email, and target job role." },
        { status: 400 }
      );
    }

    const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

    if (supabaseUrl && supabaseKey) {
      const res = await fetch(`${supabaseUrl}/rest/v1/job_waitlist`, {
        method: "POST",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone,
          location,
          target_role: targetRole,
          experience_level: experienceLevel,
          help_needed: helpNeeded,
          notes,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        return NextResponse.json(
          { error: `Could not save to database yet. Make sure the job_waitlist table is created in Supabase. (${errText.slice(0, 120)})` },
          { status: 500 }
        );
      }

      return NextResponse.json({ ok: true, savedTo: "supabase" });
    }

    // Graceful fallback before Supabase env vars are added
    return NextResponse.json({ ok: true, savedTo: "local_only" });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
