import { NextRequest, NextResponse } from "next/server";
import mammoth from "mammoth";
import puppeteer from "puppeteer";
import { renderResumeHtml } from "@/lib/html-templates";

export const maxDuration = 30; // allow up to 30s for conversion

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";

    let fullHtml: string;

    if (contentType.includes("application/json")) {
      // ── New path: HTML template rendering ──
      const { templateId, resumeData } = await req.json();

      if (!templateId || !resumeData) {
        return NextResponse.json(
          { error: "templateId and resumeData are required" },
          { status: 400 }
        );
      }

      fullHtml = renderResumeHtml(templateId, resumeData);
    } else {
      // ── Legacy path: DOCX file upload → mammoth → HTML ──
      const formData = await req.formData();
      const file = formData.get("file") as File | null;

      if (!file) {
        return NextResponse.json({ error: "No file provided" }, { status: 400 });
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const { value: rawHtml } = await mammoth.convertToHtml({ buffer });

      fullHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 210mm; height: 297mm; overflow: hidden;
    font-family: "Segoe UI", Calibri, Arial, sans-serif;
    font-size: 10pt; line-height: 1.4; color: #1f2937;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  body { padding: 12mm 14mm; }
  h1 { font-size: 22pt; font-weight: 700; margin-bottom: 2pt; color: #111827; }
  h2 { font-size: 12pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5pt; border-bottom: 1.5pt solid #374151; padding-bottom: 2pt; margin-top: 10pt; margin-bottom: 6pt; color: #111827; }
  p { margin-bottom: 3pt; line-height: 1.35; }
  ul { padding-left: 16pt; margin-bottom: 4pt; }
  li { margin-bottom: 2pt; line-height: 1.3; }
  strong { font-weight: 700; }
  em { font-style: italic; color: #4b5563; }
  table { width: 100%; border-collapse: collapse; }
  td { vertical-align: top; padding: 1pt 2pt; }
</style>
</head>
<body>${rawHtml}</body>
</html>`;
    }

    // Convert HTML → PDF with Puppeteer
    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();
    await page.setContent(fullHtml, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });

    await browser.close();

    return new NextResponse(Buffer.from(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "attachment; filename=resume.pdf",
      },
    });
  } catch (err) {
    console.error("PDF conversion error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Conversion failed" },
      { status: 500 }
    );
  }
}
