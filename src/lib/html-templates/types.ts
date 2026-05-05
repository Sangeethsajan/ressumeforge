import { ResumeData } from "../types";

export interface TemplateInfo {
  id: string;
  name: string;
  description: string;
  gradient: string; // CSS gradient for thumbnail card
}

export type TemplateRenderer = (resume: ResumeData) => string;

// Shared HTML helpers
export function esc(s: string | undefined | null): string {
  if (!s) return "";
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Separator used to encode "display\x01url" in a single contact field string
export const LINK_SEP = "\x01";

export function makeLink(href: string | undefined | null, display?: string): string {
  if (!href) return "";

  let actualHref = href;
  let actualDisplay = display || href;

  if (href.includes(LINK_SEP)) {
    const idx = href.indexOf(LINK_SEP);
    actualDisplay = display || href.slice(0, idx);
    actualHref = href.slice(idx + 1);
  }

  // Only linkify if it looks like a URL or domain (e.g. "LinkedIn" or "Personal Website" stay as plain text)
  const looksLikeUrl = /^https?:\/\//i.test(actualHref) || /^[a-zA-Z0-9]([a-zA-Z0-9-]*\.)+[a-zA-Z]{2,}/.test(actualHref);
  if (!looksLikeUrl) return esc(actualDisplay);

  const url = /^https?:\/\//i.test(actualHref) ? actualHref : `https://${actualHref}`;
  return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(actualDisplay)}</a>`;
}

export function skillsText(skills: Record<string, string[]>): string {
  return Object.entries(skills || {})
    .map(([cat, vals]) => `<span style="font-weight:600">${esc(cat)}:</span> ${vals.map(v => esc(v)).join(", ")}`)
    .join("<br/>");
}

export function pageShell(bodyHtml: string, css: string, fonts?: string): string {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8">
${fonts ? `<style>@import url('${fonts}');</style>` : ""}
<style>
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 210mm; min-height: 297mm; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
${css}
</style></head><body>${bodyHtml}</body></html>`;
}
