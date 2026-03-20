import type { ResumeData } from "./types";

// ─── Extract text from PDF ──────────────────────────────────

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  // Dynamic import to avoid bundling issues
  const pdfParse = (await import("pdf-parse")).default;
  const data = await pdfParse(buffer);
  return data.text;
}

// ─── Extract text from DOCX ─────────────────────────────────

export async function extractTextFromDOCX(buffer: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

// ─── Extract HTML from DOCX (preserves structure) ───────────

export async function extractHTMLFromDOCX(buffer: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.convertToHtml({ buffer });
  return result.value;
}

// ─── Determine file type and extract text ────────────────────

export async function extractResumeText(
  buffer: Buffer,
  fileName: string
): Promise<{ text: string; fileType: "pdf" | "docx" }> {
  const ext = fileName.toLowerCase().split(".").pop();

  if (ext === "pdf") {
    const text = await extractTextFromPDF(buffer);
    return { text, fileType: "pdf" };
  } else if (ext === "docx" || ext === "doc") {
    const text = await extractTextFromDOCX(buffer);
    return { text, fileType: "docx" };
  } else {
    throw new Error(`Unsupported file type: ${ext}. Please upload a PDF or DOCX file.`);
  }
}

// ─── Validate parsed resume data ────────────────────────────

export function validateResumeData(data: unknown): data is ResumeData {
  if (!data || typeof data !== "object") return false;
  const d = data as Record<string, unknown>;

  if (!d.contact || typeof d.contact !== "object") return false;
  const contact = d.contact as Record<string, unknown>;
  if (typeof contact.full_name !== "string" || typeof contact.email !== "string") return false;

  if (typeof d.summary !== "string") return false;

  if (!Array.isArray(d.experience)) return false;
  if (!Array.isArray(d.education)) return false;
  if (!d.skills || typeof d.skills !== "object") return false;

  return true;
}
