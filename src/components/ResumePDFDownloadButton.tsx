"use client";

import React, { useState, useEffect } from "react";
import { ResumeData } from "@/lib/types";
import { RESUME_TEMPLATES } from "@/lib/html-templates";
import { getContactOverrides } from "@/lib/contact-overrides";
import { LINK_SEP } from "@/lib/html-templates/types";
import { saveAs } from "file-saver";
import { Download, Loader2, LayoutTemplate } from "lucide-react";

interface Props {
  resume: ResumeData;
  companyName?: string;
}

/** Merges contact overrides from settings into resume data */
function applyContactOverrides(resume: ResumeData): ResumeData {
  const overrides = getContactOverrides();
  const merged = { ...resume, contact: { ...resume.contact } };

  if (overrides.full_name) merged.contact.full_name = overrides.full_name;
  if (overrides.email) merged.contact.email = overrides.email;
  if (overrides.phone) merged.contact.phone = overrides.phone;
  if (overrides.location) merged.contact.location = overrides.location;

  // When custom links are configured, clear ALL original link fields so they don't bleed through
  const links = overrides.links.filter((l) => l.text.trim() || l.url.trim());
  if (overrides.links.length > 0) {
    merged.contact.linkedin = undefined;
    merged.contact.github = undefined;
    merged.contact.portfolio = undefined;
    merged.contact.website = undefined;
  }
  const encodeLink = (l: { text: string; url: string }) => {
    const t = l.text.trim();
    const u = l.url.trim();
    return t && u && t !== u ? `${t}${LINK_SEP}${u}` : u || t;
  };
  if (links.length > 0) merged.contact.linkedin = encodeLink(links[0]);
  if (links.length > 1) merged.contact.github = encodeLink(links[1]);
  if (links.length > 2) merged.contact.website = encodeLink(links[2]);

  return merged;
}

export default function ResumePDFDownloadButton({ resume, companyName }: Props) {
  const [downloading, setDownloading] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState("classic-professional");

  // Load selected template from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("resumeforge-template");
    if (saved && RESUME_TEMPLATES.some((t) => t.id === saved)) {
      setSelectedTemplate(saved);
    }
  }, []);

  const mergedResume = applyContactOverrides(resume);
  const namePart = mergedResume.contact?.full_name?.replace(/\s+/g, "_") || "Resume";
  const companyPart = companyName?.trim().replace(/\s+/g, "_") || "";
  const baseName = companyPart ? `${namePart}-${companyPart}` : namePart;
  const templateName = RESUME_TEMPLATES.find((t) => t.id === selectedTemplate)?.name || "Template";

  async function handlePdf() {
    setDownloading(true);
    try {
      const res = await fetch("/api/convert-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: selectedTemplate,
          resumeData: mergedResume,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "PDF conversion failed");
      }

      const pdfBlob = await res.blob();
      saveAs(pdfBlob, `${baseName}_Resume.pdf`);
    } catch (err) {
      console.error("PDF download failed:", err);
      alert(err instanceof Error ? err.message : "PDF conversion failed");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "100%" }}>
      {/* Template selector */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "8px 12px",
          background: "var(--color-surface)",
          borderRadius: "var(--radius-sm)",
          border: "1px solid var(--color-border)",
          fontSize: "12px",
        }}
      >
        <LayoutTemplate className="w-4 h-4" style={{ color: "var(--color-primary)", flexShrink: 0 }} />
        <select
          value={selectedTemplate}
          onChange={(e) => {
            setSelectedTemplate(e.target.value);
            localStorage.setItem("resumeforge-template", e.target.value);
          }}
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            color: "var(--color-text)",
            fontSize: "12px",
            fontFamily: "var(--font-sans)",
            outline: "none",
            cursor: "pointer",
          }}
        >
          {RESUME_TEMPLATES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* Download button */}
      <button
        className="btn btn-primary"
        onClick={handlePdf}
        disabled={downloading}
        style={{ width: "100%" }}
        title={`Download PDF using "${templateName}" template`}
      >
        {downloading ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Generating PDF...</>
        ) : (
          <><Download className="w-4 h-4" /> Download PDF</>
        )}
      </button>
    </div>
  );
}
