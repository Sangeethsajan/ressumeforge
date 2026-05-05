import { ResumeData } from "../types";
import { TemplateInfo, TemplateRenderer } from "./types";
import { classicProfessional } from "./classic-professional";
import { modernMinimal } from "./modern-minimal";
import { boldExecutive } from "./bold-executive";
import { twoColumnCreative } from "./two-column-creative";
import { atsOptimized } from "./ats-optimized";

export type { TemplateInfo } from "./types";

export const RESUME_TEMPLATES: TemplateInfo[] = [
  {
    id: "classic-professional",
    name: "Classic Professional",
    description: "Traditional serif layout with clean horizontal rules. Perfect for law, finance, and corporate roles.",
    gradient: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
  },
  {
    id: "modern-minimal",
    name: "Modern Minimal",
    description: "Sleek sans-serif design with generous whitespace and accent color. Great for tech and design roles.",
    gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  },
  {
    id: "bold-executive",
    name: "Bold Executive",
    description: "Dark header band with strong typography. Ideal for senior leadership and management positions.",
    gradient: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)",
  },
  {
    id: "two-column-creative",
    name: "Two-Column Creative",
    description: "Sidebar with skills and contact info, main body for experience. Perfect for creative and tech roles.",
    gradient: "linear-gradient(135deg, #1e293b 0%, #818cf8 100%)",
  },
  {
    id: "ats-optimized",
    name: "ATS Optimized",
    description: "Maximum readability with zero graphics. Designed to pass Applicant Tracking Systems with flying colors.",
    gradient: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 50%, #cbd5e1 100%)",
  },
];

const RENDERERS: Record<string, TemplateRenderer> = {
  "classic-professional": classicProfessional,
  "modern-minimal": modernMinimal,
  "bold-executive": boldExecutive,
  "two-column-creative": twoColumnCreative,
  "ats-optimized": atsOptimized,
};

/**
 * Render a complete, self-contained HTML document for the given template and resume data.
 * The returned HTML is ready to be fed to Puppeteer for PDF generation.
 */
export function renderResumeHtml(templateId: string, resume: ResumeData): string {
  const renderer = RENDERERS[templateId];
  if (!renderer) {
    throw new Error(`Unknown template: ${templateId}. Available: ${Object.keys(RENDERERS).join(", ")}`);
  }
  return renderer(resume);
}
