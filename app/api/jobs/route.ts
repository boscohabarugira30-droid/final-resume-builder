import { NextRequest, NextResponse } from "next/server";

interface RemotiveJob {
  id: number;
  url: string;
  title: string;
  company_name: string;
  company_logo?: string;
  category: string;
  tags?: string[];
  job_type?: string;
  publication_date: string;
  candidate_required_location: string;
  salary?: string;
  description: string;
}

export interface NormalizedJob {
  id: string;
  title: string;
  company: string;
  category: string;
  location: string;
  jobType: string;
  salary: string;
  publishedAt: string;
  url: string;
  tags: string[];
  snippet: string;
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("search") || "").trim();
  const category = (searchParams.get("category") || "").trim();

  const endpoint = new URL("https://remotive.com/api/remote-jobs");
  endpoint.searchParams.set("limit", "30");
  if (query) endpoint.searchParams.set("search", query);
  if (category && category !== "all") endpoint.searchParams.set("category", category);

  try {
    const res = await fetch(endpoint.toString(), {
      next: { revalidate: 1800 }, // Auto-refreshes every 30 minutes
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      return NextResponse.json(
        { jobs: [], error: "Live job feed is temporarily unavailable." },
        { status: 502 }
      );
    }

    const payload = (await res.json()) as { jobs?: RemotiveJob[] };
    const jobs: NormalizedJob[] = (payload.jobs || []).map((job) => ({
      id: String(job.id),
      title: job.title,
      company: job.company_name,
      category: job.category || "General",
      location: job.candidate_required_location || "Worldwide / Remote",
      jobType: (job.job_type || "full_time").replace(/_/g, " "),
      salary: job.salary || "Not listed",
      publishedAt: job.publication_date,
      url: job.url,
      tags: (job.tags || []).slice(0, 5),
      snippet: stripHtml(job.description || "").slice(0, 220) + "...",
    }));

    return NextResponse.json({
      jobs,
      total: jobs.length,
      source: "Remotive Live Feed",
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { jobs: [], error: "Could not reach the live job feed right now." },
      { status: 500 }
    );
  }
}
