import { NextRequest, NextResponse } from "next/server";
import { inflateRawSync } from "node:zlib";
import { extractText, getDocumentProxy } from "unpdf";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(parseInt(dec, 10))
    );
}

function xmlToPlainText(xml: string): string {
  const withBreaks = xml
    .replace(/<w:tab\b[^>]*\/>/gi, " ")
    .replace(/<w:(?:br|cr)\b[^>]*\/>/gi, "\n")
    .replace(/<\/w:(?:p|tr|tc)>/gi, "\n")
    .replace(/<[^>]+>/g, "");

  return decodeXmlEntities(withBreaks)
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractZipEntryText(buffer: Buffer, targetMatcher: (name: string) => boolean): string[] {
  // Locate End of Central Directory (EOCD) signature: 0x06054b50
  const minOffset = Math.max(0, buffer.length - 65557);
  let eocdOffset = -1;
  for (let i = buffer.length - 22; i >= minOffset; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error("Invalid DOCX archive structure.");
  }

  const totalEntries = buffer.readUInt16LE(eocdOffset + 10);
  const centralDirOffset = buffer.readUInt32LE(eocdOffset + 16);

  const outputs: { name: string; content: string }[] = [];
  let cursor = centralDirOffset;

  for (let i = 0; i < totalEntries; i++) {
    if (cursor + 46 > buffer.length || buffer.readUInt32LE(cursor) !== 0x02014b50) {
      break;
    }

    const compressionMethod = buffer.readUInt16LE(cursor + 10);
    const compressedSize = buffer.readUInt32LE(cursor + 20);
    const fileNameLength = buffer.readUInt16LE(cursor + 28);
    const extraLength = buffer.readUInt16LE(cursor + 30);
    const commentLength = buffer.readUInt16LE(cursor + 32);
    const localHeaderOffset = buffer.readUInt32LE(cursor + 42);

    const entryName = buffer
      .subarray(cursor + 46, cursor + 46 + fileNameLength)
      .toString("utf-8");

    cursor += 46 + fileNameLength + extraLength + commentLength;

    if (!targetMatcher(entryName)) continue;

    if (
      localHeaderOffset + 30 > buffer.length ||
      buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50
    ) {
      continue;
    }

    const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const dataEnd = dataStart + compressedSize;
    if (dataEnd > buffer.length) continue;

    const rawSlice = buffer.subarray(dataStart, dataEnd);
    let contentBuf: Buffer;
    if (compressionMethod === 0) {
      contentBuf = rawSlice;
    } else if (compressionMethod === 8) {
      contentBuf = inflateRawSync(rawSlice);
    } else {
      continue;
    }

    outputs.push({
      name: entryName,
      content: contentBuf.toString("utf-8"),
    });
  }

  // Ensure headers appear before document body, followed by footers
  outputs.sort((a, b) => {
    const rank = (n: string) =>
      n.includes("header") ? 0 : n === "word/document.xml" ? 1 : 2;
    return rank(a.name) - rank(b.name) || a.name.localeCompare(b.name);
  });

  return outputs.map((o) => xmlToPlainText(o.content)).filter(Boolean);
}

function extractTextFromDocx(buffer: Buffer): string {
  // Check for ZIP magic bytes (PK\x03\x04)
  if (buffer.length >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4b) {
    const parts = extractZipEntryText(
      buffer,
      (name) =>
        name === "word/document.xml" ||
        /^word\/header\d*\.xml$/i.test(name) ||
        /^word\/footer\d*\.xml$/i.test(name)
    );
    return parts.join("\n\n").trim();
  }

  // Fallback for HTML-based .doc files (such as Word HTML exports)
  const asUtf8 = buffer.toString("utf-8");
  if (/<html[\s>]/i.test(asUtf8) || /<body[\s>]/i.test(asUtf8)) {
    const stripped = asUtf8
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<\/(?:p|div|h1|h2|h3|h4|li|tr|br)>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " ");
    return decodeXmlEntities(stripped)
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  throw new Error("Could not read this Word document. Please upload a valid .docx, .pdf, or .txt file.");
}

async function extractTextFromPdf(buffer: Buffer): Promise<{ text: string; pageCount: number }> {
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const result = await extractText(pdf, { mergePages: true });
  const rawText = Array.isArray(result.text) ? result.text.join("\n") : String(result.text || "");
  return {
    text: rawText.replace(/\r\n/g, "\n").trim(),
    pageCount: result.totalPages || 1,
  };
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a resume file (PDF, DOCX, or TXT)." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "The uploaded file is empty. Please choose a valid resume file." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "File exceeds the 5MB limit. Please compress or export a smaller PDF, DOCX, or TXT file." },
        { status: 413 }
      );
    }

    const fileName = file.name || "resume";
    const ext = fileName.split(".").pop()?.toLowerCase() || "";
    const mime = (file.type || "").toLowerCase();

    const isPdf = ext === "pdf" || mime === "application/pdf";
    const isDocx =
      ext === "docx" ||
      ext === "doc" ||
      mime.includes("wordprocessingml") ||
      mime === "application/msword";
    const isTxt = ext === "txt" || mime === "text/plain";

    if (!isPdf && !isDocx && !isTxt) {
      return NextResponse.json(
        {
          error:
            "Unsupported file format. Please upload a PDF, DOCX, or TXT resume (max 5MB).",
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let extractedText = "";
    let pageCount = 1;
    let fileType: "pdf" | "docx" | "txt" = "txt";

    if (isPdf) {
      fileType = "pdf";
      try {
        const pdfRes = await extractTextFromPdf(buffer);
        extractedText = pdfRes.text;
        pageCount = pdfRes.pageCount;
      } catch {
        return NextResponse.json(
          {
            error:
              "We couldn't read this PDF (it may be password-protected or corrupted). Try re-exporting as a standard PDF, DOCX, or TXT.",
          },
          { status: 422 }
        );
      }

      if (extractedText.replace(/\s+/g, "").length < 30) {
        return NextResponse.json(
          {
            error:
              "This PDF looks like a scanned or image-only document with no selectable text. Export a text-based PDF, DOCX, or TXT file—or click 'Try with a sample resume' below.",
          },
          { status: 422 }
        );
      }
    } else if (isDocx) {
      fileType = "docx";
      try {
        extractedText = extractTextFromDocx(buffer);
        pageCount = Math.max(1, Math.ceil(extractedText.split(/\s+/).filter(Boolean).length / 480));
      } catch (err) {
        return NextResponse.json(
          {
            error:
              err instanceof Error
                ? err.message
                : "Could not read this DOCX file. Please re-save as .docx, .pdf, or .txt.",
          },
          { status: 422 }
        );
      }

      if (extractedText.replace(/\s+/g, "").length < 20) {
        return NextResponse.json(
          {
            error:
              "We couldn't find readable text inside this DOCX file. Make sure your resume content isn't placed only inside images.",
          },
          { status: 422 }
        );
      }
    } else {
      fileType = "txt";
      extractedText = buffer.toString("utf-8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").trim();
      pageCount = Math.max(1, Math.ceil(extractedText.split(/\s+/).filter(Boolean).length / 480));
      if (extractedText.replace(/\s+/g, "").length < 20) {
        return NextResponse.json(
          { error: "This TXT file has too little text to evaluate as a resume." },
          { status: 422 }
        );
      }
    }

    const wordCount = extractedText.split(/\s+/).filter(Boolean).length;

    return NextResponse.json({
      ok: true,
      fileName,
      fileType,
      pageCount,
      wordCount,
      text: extractedText,
    });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error while reading your file. Please try again with a PDF, DOCX, or TXT file." },
      { status: 500 }
    );
  }
}
