import { ResumeData } from "../types";
import { TemplateRenderer, esc, makeLink, pageShell } from "./types";

const CSS = `
body { font-family: Arial, Helvetica, sans-serif; color: #000; padding: 28px 40px; line-height: 1.25; font-size: 10pt; }
.name { font-size: 20pt; font-weight: 700; margin-bottom: 2px; }
.contact-line { font-size: 9pt; color: #333; margin-bottom: 8px; }
a { color: inherit; text-decoration: none; }
h2 { font-size: 10pt; font-weight: 700; text-transform: uppercase; margin: 10px 0 4px; border-bottom: 1px solid #000; padding-bottom: 2px; }
.entry { margin-bottom: 6px; }
.entry-top { display: flex; justify-content: space-between; align-items: baseline; }
.role { font-weight: 700; font-size: 10pt; }
.co { font-size: 9.5pt; }
.date { font-size: 9pt; }
ul { padding-left: 16px; margin: 1px 0 0; }
li { font-size: 9.5pt; margin-bottom: 1px; line-height: 1.25; }
.summary { font-size: 9.5pt; margin-bottom: 2px; line-height: 1.3; }
.skills-line { font-size: 9.5pt; margin-bottom: 2px; }
`;

export const atsOptimized: TemplateRenderer = (r: ResumeData) => {
  const c = r.contact;
  const plainParts = [c.email, c.phone, c.location].filter(Boolean).map(p => esc(p));
  const linkedParts = [c.linkedin, c.github, c.portfolio, c.website].filter(Boolean).map(p => makeLink(p));
  const parts = [...plainParts, ...linkedParts];

  let body = `<div class="name">${esc(c.full_name)}</div>`;
  body += `<div class="contact-line">${parts.join(" | ")}</div>`;

  if (r.summary) body += `<h2>Summary</h2><p class="summary">${esc(r.summary)}</p>`;

  if (r.experience?.length) {
    body += `<h2>Professional Experience</h2>`;
    for (const exp of r.experience) {
      body += `<div class="entry"><div class="entry-top"><div><span class="role">${esc(exp.title)}</span>, <span class="co">${esc(exp.company)}${exp.location ? `, ${esc(exp.location)}` : ""}</span></div><span class="date">${esc(exp.start_date)} - ${esc(exp.end_date)}</span></div>`;
      if (exp.bullets?.length) body += `<ul>${exp.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>`;
      body += `</div>`;
    }
  }

  if (r.education?.length) {
    body += `<h2>Education</h2>`;
    for (const edu of r.education) {
      body += `<div class="entry"><div class="entry-top"><div><span class="role">${esc(edu.degree)}</span>, <span class="co">${esc(edu.institution)}${edu.location ? `, ${esc(edu.location)}` : ""}</span></div><span class="date">${esc(edu.graduation_date)}</span></div>`;
      if (edu.gpa) body += `<p style="font-size:9.5pt">GPA: ${esc(edu.gpa)}</p>`;
      body += `</div>`;
    }
  }

  if (r.skills && Object.keys(r.skills).length) {
    body += `<h2>Skills</h2>`;
    for (const [cat, vals] of Object.entries(r.skills)) {
      body += `<div class="skills-line"><strong>${esc(cat)}:</strong> ${vals.map(v => esc(v)).join(", ")}</div>`;
    }
  }

  if (r.certifications?.length) {
    body += `<h2>Certifications</h2><ul>`;
    for (const cert of r.certifications) body += `<li>${esc(cert.name)} - ${esc(cert.issuer)}${cert.date ? ` (${esc(cert.date)})` : ""}</li>`;
    body += `</ul>`;
  }

  if (r.projects?.length) {
    body += `<h2>Projects</h2>`;
    for (const p of r.projects) {
      body += `<div class="entry"><span class="role">${p.url ? makeLink(p.url, p.name) : esc(p.name)}</span>${p.technologies?.length ? ` [${p.technologies.map(t => esc(t)).join(", ")}]` : ""}<br/>${esc(p.description)}</div>`;
    }
  }

  return pageShell(body, CSS);
};
