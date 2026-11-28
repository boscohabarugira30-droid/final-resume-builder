import { NextRequest, NextResponse } from "next/server";

export interface NormalizedJob {
  id: string;
  title: string;
  company: string;
  category: string;
  location: string;
  region: "rwanda" | "remote";
  source: string;
  jobType: string;
  salary: string;
  publishedAt: string;
  url: string;
  tags: string[];
  snippet: string;
}

function stripHtml(html: string): string {
  return html
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match ? stripHtml(match[1]) : "";
}

// 1. Live Rwanda Jobs via ReliefWeb Rwanda RSS (UN, NGOs, Tech, Data & Ops in Rwanda)
async function fetchRwandaReliefWebJobs(): Promise<NormalizedJob[]> {
  const res = await fetch("https://reliefweb.int/jobs/rss.xml?country=198", {
    next: { revalidate: 3600 },
    headers: { Accept: "application/rss+xml, application/xml, text/xml" },
  });
  if (!res.ok) return [];
  const xml = await res.text();
  const items = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];

  return items.slice(0, 25).map((item, idx) => {
    const rawTitle = extractTag(item, "title");
    const link = extractTag(item, "link");
    const pubDate = extractTag(item, "pubDate") || new Date().toISOString();
    const desc = extractTag(item, "description");
    const author = extractTag(item, "author") || extractTag(item, "dc:creator");

    // ReliefWeb titles often look like "Rwanda: Job Title - Organization"
    const cleanedTitle = rawTitle.replace(/^Rwanda:\s*/i, "");
    const parts = cleanedTitle.split(" - ");
    const title = parts.length > 1 ? parts.slice(0, -1).join(" - ").trim() : cleanedTitle;
    const company = author || (parts.length > 1 ? parts[parts.length - 1].trim() : "Organization in Rwanda");

    return {
      id: `rw-relief-${idx}-${link.slice(-10)}`,
      title,
      company,
      category: "Rwanda Opening",
      location: "Rwanda",
      region: "rwanda" as const,
      source: "ReliefWeb Rwanda",
      jobType: "Full-time / Contract",
      salary: "See posting",
      publishedAt: new Date(pubDate).toISOString(),
      url: link,
      tags: ["Rwanda", "Live Feed"],
      snippet: desc.slice(0, 210) + (desc.length > 210 ? "..." : ""),
    };
  });
}

// 2. Your own custom Rwanda Jobs stored in Supabase (table: rwanda_jobs)
async function fetchSupabaseRwandaJobs(): Promise<NormalizedJob[]> {
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  if (!supabaseUrl || !supabaseKey) return [];

  const res = await fetch(
    `${supabaseUrl}/rest/v1/rwanda_jobs?select=*&order=created_at.desc&limit=30`,
    {
      next: { revalidate: 300 },
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    }
  );
  if (!res.ok) return [];
  const rows = (await res.json()) as Array<{
    id: string;
    title: string;
    company: string;
    category?: string;
    location?: string;
    job_type?: string;
    salary?: string;
    apply_url: string;
    summary?: string;
    created_at: string;
  }>;

  return rows.map((row) => ({
    id: `rw-custom-${row.id}`,
    title: row.title,
    company: row.company,
    category: row.category || "Rwanda Local",
    location: row.location || "Kigali, Rwanda",
    region: "rwanda" as const,
    source: "Bosco Rwanda Board",
    jobType: row.job_type || "Full-time",
    salary: row.salary || "Not listed",
    publishedAt: row.created_at,
    url: row.apply_url,
    tags: ["Rwanda", row.location || "Kigali"],
    snippet: (row.summary || "Local opportunity in Rwanda.").slice(0, 210),
  }));
}

// 3. Global Remote Feed #1: Remotive (6-hour cache to stay well under rate limits)
async function fetchRemotiveJobs(search: string, category: string): Promise<NormalizedJob[]> {
  const endpoint = new URL("https://remotive.com/api/remote-jobs");
  endpoint.searchParams.set("limit", "20");
  if (search) endpoint.searchParams.set("search", search);
  if (category && category !== "all") endpoint.searchParams.set("category", category);

  const res = await fetch(endpoint.toString(), {
    next: { revalidate: 21600 },
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return [];
  const payload = (await res.json()) as {
    jobs?: Array<{
      id: number;
      url: string;
      title: string;
      company_name: string;
      category: string;
      tags?: string[];
      job_type?: string;
      publication_date: string;
      candidate_required_location: string;
      salary?: string;
      description: string;
    }>;
  };

  return (payload.jobs || []).map((job) => ({
    id: `remotive-${job.id}`,
    title: job.title,
    company: job.company_name,
    category: job.category || "Remote",
    location: job.candidate_required_location || "Worldwide / Remote",
    region: "remote" as const,
    source: "Remotive",
    jobType: (job.job_type || "full_time").replace(/_/g, " "),
    salary: job.salary || "Not listed",
    publishedAt: job.publication_date,
    url: job.url,
    tags: (job.tags || []).slice(0, 4),
    snippet: stripHtml(job.description || "").slice(0, 200) + "...",
  }));
}

// 4. Global Remote Feed #2: Jobicy Public API (No API key required)
async function fetchJobicyJobs(search: string): Promise<NormalizedJob[]> {
  const endpoint = new URL("https://jobicy.com/api/v2/remote-jobs");
  endpoint.searchParams.set("count", "20");
  if (search.length >= 3) endpoint.searchParams.set("tag", search.slice(0, 40));

  const res = await fetch(endpoint.toString(), {
    next: { revalidate: 7200 },
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return [];
  const payload = (await res.json()) as {
    jobs?: Array<{
      id: number;
      url: string;
      jobTitle: string;
      companyName: string;
      jobIndustry?: string[];
      jobType?: string[];
      jobGeo?: string;
      jobExcerpt?: string;
      pubDate: string;
      salaryMin?: number;
      salaryMax?: number;
      salaryCurrency?: string;
    }>;
  };

  return (payload.jobs || []).map((job) => {
    const salary =
      job.salaryMin && job.salaryMax
        ? `${job.salaryCurrency || "USD"} ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}`
        : "Not listed";
    return {
      id: `jobicy-${job.id}`,
      title: stripHtml(job.jobTitle),
      company: stripHtml(job.companyName),
      category: stripHtml(job.jobIndustry?.[0] || "Remote"),
      location: job.jobGeo || "Anywhere",
      region: "remote" as const,
      source: "Jobicy",
      jobType: job.jobType?.[0] || "Full-time",
      salary,
      publishedAt: job.pubDate,
      url: job.url,
      tags: (job.jobIndustry || []).map(stripHtml).slice(0, 3),
      snippet: stripHtml(job.jobExcerpt || "").slice(0, 200) + "...",
    };
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("search") || "").trim();
  const category = (searchParams.get("category") || "all").trim();
  const region = (searchParams.get("region") || "all").trim(); // "all" | "rwanda" | "remote"

  const results = await Promise.allSettled([
    region !== "remote" ? fetchSupabaseRwandaJobs() : Promise.resolve([]),
    region !== "remote" ? fetchRwandaReliefWebJobs() : Promise.resolve([]),
    region !== "rwanda" ? fetchRemotiveJobs(query, category) : Promise.resolve([]),
    region !== "rwanda" ? fetchJobicyJobs(query) : Promise.resolve([]),
  ]);

  const combined: NormalizedJob[] = results.flatMap((r) =>
    r.status === "fulfilled" ? r.value : []
  );

  // Deduplicate by title + company
  const seen = new Set<string>();
  const unique = combined.filter((job) => {
    const key = `${job.title.toLowerCase()}|${job.company.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Apply keyword filter across Rwanda + Remote jobs
  const q = query.toLowerCase();
  const filtered = q
    ? unique.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.snippet.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          j.tags.some((t) => t.toLowerCase().includes(q))
      )
    : unique;

  // Put Rwanda jobs first when viewing "all", then sort newest first
  filtered.sort((a, b) => {
    if (region === "all" && a.region !== b.region) {
      return a.region === "rwanda" ? -1 : 1;
    }
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });

  return NextResponse.json({
    jobs: filtered,
    counts: {
      total: filtered.length,
      rwanda: filtered.filter((j) => j.region === "rwanda").length,
      remote: filtered.filter((j) => j.region === "remote").length,
    },
    updatedAt: new Date().toISOString(),
  });
}
