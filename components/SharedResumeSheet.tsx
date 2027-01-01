"use client";

import React from "react";
import { ExternalLink, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import type { SharePageSizeId, SharedResumeSnapshot } from "@/lib/share-resume";

const FONT_STACKS: Record<string, string> = {
  sans: "Inter, ui-sans-serif, system-ui, sans-serif",
  serif: "Georgia, Cambria, 'Times New Roman', serif",
  humanist: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
};

const DENSITY_MAP: Record<string, { pad: string; gap: string; text: string }> = {
  compact: { pad: "p-8", gap: "space-y-4", text: "text-[10.5px]" },
  balanced: { pad: "p-11", gap: "space-y-5", text: "text-[11px]" },
  spacious: { pad: "p-14", gap: "space-y-7", text: "text-[11.5px]" },
};

const PAGE_DIMS: Record<SharePageSizeId, { widthMm: number; minHeightMm: number }> = {
  a4: { widthMm: 210, minHeightMm: 297 },
  letter: { widthMm: 215.9, minHeightMm: 279.4 },
};

function renderFormattedText(text: string): React.ReactNode {
  const lines = (text || "").split("\n");
  return (
    <>
      {lines.map((line, li) => {
        const parseInline = (str: string) => {
          const nodes: React.ReactNode[] = [];
          const regex = /(\*\*(.+?)\*\*|_(.+?)_)/g;
          let last = 0;
          let m: RegExpExecArray | null;
          while ((m = regex.exec(str)) !== null) {
            if (m.index > last) nodes.push(str.slice(last, m.index));
            if (m[0].startsWith("**")) {
              nodes.push(<strong key={`b${m.index}`}>{m[2]}</strong>);
            } else {
              nodes.push(<em key={`i${m.index}`}>{m[3]}</em>);
            }
            last = m.index + m[0].length;
          }
          if (last < str.length) nodes.push(str.slice(last));
          return nodes;
        };
        const trimmed = line.trim();
        const isBullet = trimmed.startsWith("• ") || trimmed.startsWith("- ");
        const content = isBullet ? trimmed.slice(2) : line;
        const parsed = parseInline(content);
        if (isBullet) {
          return (
            <div key={li} className="flex gap-1.5 items-start mt-0.5">
              <span className="shrink-0 mt-[0.05em]">•</span>
              <span>{parsed}</span>
            </div>
          );
        }
        return (
          <span key={li} className="block">
            {parsed.length ? parsed : <>&nbsp;</>}
          </span>
        );
      })}
    </>
  );
}

interface SharedResumeSheetProps {
  snapshot: SharedResumeSnapshot;
  idAttr?: string;
}

export default function SharedResumeSheet({
  snapshot,
  idAttr = "resume-document",
}: SharedResumeSheetProps) {
  const {
    data,
    templateId,
    themeColor,
    fontId,
    densityId,
    pageSizeId,
    sectionOrder,
    sectionLabels,
    customSections,
    showPhoto,
    photo,
  } = snapshot;

  const dens = DENSITY_MAP[densityId] || DENSITY_MAP.balanced;
  const ps = PAGE_DIMS[pageSizeId] || PAGE_DIMS.a4;
  const fontStack = FONT_STACKS[fontId] || FONT_STACKS.sans;
  const activePhoto = showPhoto ? photo : null;
  const skillList = (data.skills || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const sheetStyle: React.CSSProperties = {
    fontFamily: templateId === "editorial-serif" ? "Georgia, Cambria, serif" : fontStack,
    width: `${ps.widthMm}mm`,
    minHeight: `${ps.minHeightMm}mm`,
  };

  const contactItems = [
    data.email ? { icon: <Mail size={10} />, text: data.email } : null,
    data.phone ? { icon: <Phone size={10} />, text: data.phone } : null,
    data.location ? { icon: <MapPin size={10} />, text: data.location } : null,
    data.linkedin ? { icon: <Linkedin size={10} />, text: data.linkedin } : null,
    data.website ? { icon: <ExternalLink size={10} />, text: data.website } : null,
  ].filter(Boolean) as { icon: React.ReactNode; text: string }[];

  const dataRecord = data as unknown as Record<string, string>;
  const resolvedSections = sectionOrder
    .map((key) => {
      if (key.startsWith("custom:")) {
        const sec = customSections.find((s) => s.id === key.slice(7));
        if (!sec || (!sec.title.trim() && !sec.content.trim())) return null;
        return {
          key,
          title: sec.title || "Additional Section",
          content: sec.content,
          isSkills: false,
        };
      }
      const val = dataRecord[key];
      if (!val || !val.trim()) return null;
      return {
        key,
        title: sectionLabels[key] || key,
        content: val,
        isSkills: key === "skills",
      };
    })
    .filter(Boolean) as { key: string; title: string; content: string; isSkills: boolean }[];

  const renderSectionBody = (
    sec: { key: string; title: string; content: string; isSkills: boolean },
    pillStyle: "soft" | "outline" | "plain" = "soft"
  ) => {
    if (sec.isSkills && skillList.length > 0) {
      if (pillStyle === "plain") {
        return (
          <p className={`${dens.text} text-slate-700 leading-relaxed`}>
            {skillList.join(" · ")}
          </p>
        );
      }
      return (
        <div className="flex flex-wrap gap-1.5">
          {skillList.map((s, i) => (
            <span
              key={i}
              className="text-[9.5px] font-semibold px-2 py-0.5 rounded"
              style={
                pillStyle === "outline"
                  ? { border: `1px solid ${themeColor}55`, color: themeColor }
                  : { backgroundColor: `${themeColor}14`, color: themeColor }
              }
            >
              {s}
            </span>
          ))}
        </div>
      );
    }
    return (
      <div className={`${dens.text} text-slate-800 leading-relaxed`}>
        {renderFormattedText(sec.content)}
      </div>
    );
  };

  if (templateId === "left-sidebar" || templateId === "right-sidebar") {
    const isRight = templateId === "right-sidebar";
    const sidebar = (
      <div
        className="w-[64mm] min-w-[64mm] p-7 text-white space-y-6 shrink-0 flex flex-col"
        style={{ backgroundColor: themeColor }}
      >
        {activePhoto && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={activePhoto}
            alt={data.name}
            className="w-24 h-24 rounded-full border-4 border-white/25 mx-auto object-cover shadow-md"
          />
        )}
        <div className="text-center">
          <h1 className="text-xl font-black uppercase tracking-tight text-white leading-tight break-words">
            {data.name}
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80 mt-1.5">
            {data.role}
          </p>
        </div>
        <section className="space-y-2.5 border-t border-white/20 pt-5">
          <h3 className="text-[9.5px] font-black uppercase tracking-[0.2em] text-white/70">
            Contact
          </h3>
          <div className="text-[9.5px] space-y-2 text-white/95">
            {contactItems.map((c, i) => (
              <p key={i} className="flex items-start gap-2 break-all">
                <span className="mt-0.5 shrink-0">{c.icon}</span>
                <span>{c.text}</span>
              </p>
            ))}
          </div>
        </section>
      </div>
    );
    const main = (
      <div className={`flex-1 bg-white p-10 ${dens.gap}`}>
        {resolvedSections.map((sec) => (
          <section key={sec.key}>
            <h2
              className="text-[10.5px] font-black uppercase tracking-[0.22em] border-b border-slate-200 pb-1 mb-2"
              style={{ color: themeColor }}
            >
              {sec.title}
            </h2>
            {renderSectionBody(sec, "soft")}
          </section>
        ))}
      </div>
    );
    return (
      <div id={idAttr} style={sheetStyle} className="bg-white flex text-slate-900">
        {isRight ? (
          <>
            {main}
            {sidebar}
          </>
        ) : (
          <>
            {sidebar}
            {main}
          </>
        )}
      </div>
    );
  }

  if (templateId === "split-banner") {
    return (
      <div id={idAttr} style={sheetStyle} className="bg-white flex flex-col text-slate-900">
        <div
          className="px-11 py-8 text-white flex items-center justify-between gap-5"
          style={{ backgroundColor: themeColor }}
        >
          <div className="min-w-0">
            <h1 className="text-3xl font-black uppercase tracking-tight leading-tight text-white break-words">
              {data.name}
            </h1>
            <p className="text-sm font-semibold text-white/85 mt-1">{data.role}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-white/85 mt-3">
              {contactItems.map((c, i) => (
                <span key={i} className="inline-flex items-center gap-1">
                  {c.icon}
                  {c.text}
                </span>
              ))}
            </div>
          </div>
          {activePhoto && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={activePhoto}
              alt={data.name}
              className="w-24 h-24 rounded-2xl border-4 border-white/25 object-cover shrink-0"
            />
          )}
        </div>
        <div className={`flex-1 px-11 py-8 ${dens.gap}`}>
          {resolvedSections.map((sec) => (
            <section
              key={sec.key}
              className="border-l-2 pl-4"
              style={{ borderColor: `${themeColor}35` }}
            >
              <h2
                className="text-[11px] font-black uppercase tracking-widest mb-1.5"
                style={{ color: themeColor }}
              >
                {sec.title}
              </h2>
              {renderSectionBody(sec, "soft")}
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (templateId === "corporate-classic") {
    return (
      <div id={idAttr} style={sheetStyle} className={`bg-white text-slate-900 ${dens.pad}`}>
        <div
          className="text-center border-b-4 border-double pb-5 mb-6 space-y-2"
          style={{ borderColor: themeColor }}
        >
          {activePhoto && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={activePhoto}
              alt={data.name}
              className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-slate-200"
            />
          )}
          <h1 className="text-3xl font-black uppercase tracking-wide">{data.name}</h1>
          <p
            className="text-xs font-bold uppercase tracking-[0.25em]"
            style={{ color: themeColor }}
          >
            {data.role}
          </p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[10px] text-slate-600 pt-1">
            {contactItems.map((c, i) => (
              <span key={i} className="inline-flex items-center gap-1">
                {c.icon}
                {c.text}
              </span>
            ))}
          </div>
        </div>
        <div className={dens.gap}>
          {resolvedSections.map((sec) => (
            <section key={sec.key}>
              <h2
                className="text-[11px] font-black uppercase tracking-widest border-b pb-1 mb-2"
                style={{ borderColor: themeColor, color: themeColor }}
              >
                {sec.title}
              </h2>
              {renderSectionBody(sec, "outline")}
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (templateId === "editorial-serif") {
    return (
      <div id={idAttr} style={sheetStyle} className={`bg-white text-slate-900 ${dens.pad}`}>
        <div className="text-center mb-7">
          {activePhoto && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={activePhoto}
              alt={data.name}
              className="w-20 h-20 rounded-full mx-auto mb-3 object-cover border border-slate-300"
            />
          )}
          <h1 className="text-4xl font-normal tracking-[0.14em] uppercase">{data.name}</h1>
          <p className="text-xs tracking-[0.3em] uppercase mt-2" style={{ color: themeColor }}>
            {data.role}
          </p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[10px] text-slate-500 border-y border-slate-200 py-2 mt-4">
            {contactItems.map((c, i) => (
              <span key={i} className="inline-flex items-center gap-1">
                {c.icon}
                {c.text}
              </span>
            ))}
          </div>
        </div>
        <div className={dens.gap}>
          {resolvedSections.map((sec) => (
            <section key={sec.key}>
              <h2
                className="text-center text-[11px] font-bold uppercase tracking-[0.28em] mb-2.5"
                style={{ color: themeColor }}
              >
                {sec.title}
              </h2>
              {renderSectionBody(sec, "plain")}
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (templateId === "two-col-grid") {
    return (
      <div id={idAttr} style={sheetStyle} className={`bg-white text-slate-900 ${dens.pad}`}>
        <div
          className="flex items-center justify-between gap-4 border-b-2 pb-4 mb-6"
          style={{ borderColor: themeColor }}
        >
          <div className="flex items-center gap-4 min-w-0">
            {activePhoto && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={activePhoto}
                alt={data.name}
                className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
              />
            )}
            <div className="min-w-0">
              <h1 className="text-2xl font-black uppercase tracking-tight">{data.name}</h1>
              <p className="text-xs font-bold mt-0.5" style={{ color: themeColor }}>
                {data.role}
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[9.5px] text-slate-600 mt-1.5">
                {contactItems.map((c, i) => (
                  <span key={i} className="inline-flex items-center gap-1">
                    {c.icon}
                    {c.text}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6">
          {resolvedSections.map((sec) => (
            <section
              key={sec.key}
              className={sec.key === "experience" || sec.key === "summary" ? "col-span-2" : ""}
            >
              <h2
                className="text-[10.5px] font-black uppercase tracking-widest border-b pb-1 mb-2"
                style={{ borderColor: `${themeColor}40`, color: themeColor }}
              >
                {sec.title}
              </h2>
              {renderSectionBody(sec, "soft")}
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (templateId === "timeline-rail") {
    return (
      <div id={idAttr} style={sheetStyle} className={`bg-white text-slate-900 ${dens.pad}`}>
        <div className="flex items-center justify-between gap-4 mb-7">
          <div className="flex items-center gap-4">
            {activePhoto && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={activePhoto}
                alt={data.name}
                className="w-20 h-20 rounded-2xl object-cover border-2 shrink-0"
                style={{ borderColor: themeColor }}
              />
            )}
            <div>
              <h1 className="text-3xl font-black tracking-tight">{data.name}</h1>
              <p
                className="text-xs font-bold uppercase tracking-widest mt-1"
                style={{ color: themeColor }}
              >
                {data.role}
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-600 mt-2">
                {contactItems.map((c, i) => (
                  <span key={i} className="inline-flex items-center gap-1">
                    {c.icon}
                    {c.text}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div
          className="relative pl-6 border-l-2 space-y-6"
          style={{ borderColor: `${themeColor}35` }}
        >
          {resolvedSections.map((sec) => (
            <section key={sec.key} className="relative">
              <span
                className="absolute -left-[31px] top-1 w-3 h-3 rounded-full border-2 border-white"
                style={{ backgroundColor: themeColor }}
              />
              <h2
                className="text-[11px] font-black uppercase tracking-widest mb-1.5"
                style={{ color: themeColor }}
              >
                {sec.title}
              </h2>
              {renderSectionBody(sec, "soft")}
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (templateId === "card-modern") {
    return (
      <div id={idAttr} style={sheetStyle} className="bg-slate-100 text-slate-900 p-8 space-y-4">
        <div
          className="rounded-2xl p-6 text-white flex items-center justify-between gap-4 shadow-sm"
          style={{ backgroundColor: themeColor }}
        >
          <div className="flex items-center gap-4 min-w-0">
            {activePhoto && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={activePhoto}
                alt={data.name}
                className="w-20 h-20 rounded-2xl border-2 border-white/30 object-cover shrink-0"
              />
            )}
            <div className="min-w-0">
              <h1 className="text-2xl font-black uppercase tracking-tight">{data.name}</h1>
              <p className="text-xs font-semibold text-white/85 mt-0.5">{data.role}</p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[9.5px] text-white/85 mt-2">
                {contactItems.map((c, i) => (
                  <span key={i} className="inline-flex items-center gap-1">
                    {c.icon}
                    {c.text}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-3.5">
          {resolvedSections.map((sec) => (
            <section
              key={sec.key}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs"
            >
              <h2
                className="text-[10.5px] font-black uppercase tracking-widest mb-2"
                style={{ color: themeColor }}
              >
                {sec.title}
              </h2>
              {renderSectionBody(sec, "soft")}
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (templateId === "bold-stripe") {
    return (
      <div id={idAttr} style={sheetStyle} className="bg-white text-slate-900 flex">
        <div className="w-4 shrink-0" style={{ backgroundColor: themeColor }} />
        <div className={`flex-1 ${dens.pad}`}>
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5 mb-6">
            <div className="flex items-center gap-4">
              {activePhoto && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={activePhoto}
                  alt={data.name}
                  className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                />
              )}
              <div>
                <h1 className="text-3xl font-black uppercase tracking-tighter">{data.name}</h1>
                <p
                  className="text-xs font-black uppercase tracking-widest mt-1"
                  style={{ color: themeColor }}
                >
                  {data.role}
                </p>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-600 mt-2">
                  {contactItems.map((c, i) => (
                    <span key={i} className="inline-flex items-center gap-1">
                      {c.icon}
                      {c.text}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className={dens.gap}>
            {resolvedSections.map((sec) => (
              <section key={sec.key}>
                <div
                  className="inline-block px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-widest text-white mb-2"
                  style={{ backgroundColor: themeColor }}
                >
                  {sec.title}
                </div>
                {renderSectionBody(sec, "outline")}
              </section>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Default: Pure Minimal ATS
  return (
    <div id={idAttr} style={sheetStyle} className={`bg-white text-slate-900 ${dens.pad}`}>
      <div
        className="flex items-start justify-between gap-5 border-b-2 pb-5 mb-6"
        style={{ borderColor: themeColor }}
      >
        <div className="flex items-center gap-4 min-w-0">
          {activePhoto && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={activePhoto}
              alt={data.name}
              className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
            />
          )}
          <div className="min-w-0">
            <h1 className="text-3xl font-black tracking-tight text-slate-900 break-words">
              {data.name}
            </h1>
            <p className="text-sm font-semibold mt-0.5" style={{ color: themeColor }}>
              {data.role}
            </p>
            <div className="flex flex-wrap gap-x-3.5 gap-y-1 text-[10px] text-slate-600 mt-2">
              {contactItems.map((c, i) => (
                <span key={i} className="inline-flex items-center gap-1">
                  {c.icon}
                  {c.text}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className={dens.gap}>
        {resolvedSections.map((sec) => (
          <section key={sec.key}>
            <h2
              className="text-[11px] font-black uppercase tracking-widest border-b border-slate-200 pb-1 mb-2"
              style={{ color: themeColor }}
            >
              {sec.title}
            </h2>
            {renderSectionBody(sec, "soft")}
          </section>
        ))}
      </div>
    </div>
  );
}
