import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://final-resume-builder-b9j7.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Bosco Resume | ATS-Friendly Resume & Cover Letter Builder",
    template: "%s | Bosco Resume",
  },
  description:
    "Create ATS-friendly resumes and tailored cover letters, analyze job descriptions, and prepare for interviews with truthful, experience-based guidance.",
  keywords: [
    "resume builder",
    "ATS resume templates",
    "cover letter builder",
    "resume examples",
    "job description analyzer",
    "interview preparation",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Bosco Resume",
    title: "Bosco Resume | ATS-Friendly Resume & Cover Letter Builder",
    description:
      "Build clean resumes, personalize cover letters, match job descriptions, and practice interviews—without fabricating experience.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bosco Resume | Career & Resume Platform",
    description:
      "ATS-friendly resumes, tailored cover letters, job matching, and career resources.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2563eb",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Bosco Resume",
    url: SITE_URL,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description:
      "ATS-friendly resume builder, cover letter studio, job application analyzer, and interview preparation platform.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  const themeInitScript = `
    (function () {
      try {
        var t = localStorage.getItem('bosco_theme_v1') || localStorage.getItem('bosco_theme');
        if (t === 'dark') {
          document.documentElement.classList.add('dark');
        } else if (t === 'light') {
          document.documentElement.classList.remove('dark');
        }
        var l = localStorage.getItem('bosco_lang_v1');
        if (l === 'fr' || l === 'en') {
          document.documentElement.lang = l;
        }
      } catch (e) {}
    })();
  `;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 antialiased selection:bg-blue-100">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
