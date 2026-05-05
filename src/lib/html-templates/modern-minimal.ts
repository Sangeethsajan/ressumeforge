import { ResumeData } from "../types";
import { TemplateRenderer, esc, makeLink, skillsText, pageShell } from "./types";

const CSS = `
body { font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif; color: #1e293b; padding: 28px 42px; line-height: 1.3; font-size: 9.5pt; }
.name { font-size: 24pt; font-weight: 300; letter-spacing: -0.5px; color: #0f172a; margin-bottom: 3px; }
.contact-row { display: flex; flex-wrap: wrap; gap: 12px; font-size: 8.5pt; color: #64748b; margin-bottom: 10px; }
a { color: inherit; text-decoration: none; }
.contact-row span { display: inline-flex; align-items: center; gap: 4px; }
.divider { width: 36px; height: 2px; background: #6366f1; border-radius: 1px; margin-bottom: 10px; }
h2 { font-size: 8.5pt; font-weight: 600; text-transform: uppercase; letter-spacing: 2px; color: #6366f1; margin: 12px 0 6px; }
.entry { margin-bottom: 8px; }
.entry-top { display: flex; justify-content: space-between; align-items: baseline; }
.entry-role { font-weight: 600; font-size: 10pt; color: #0f172a; }
.entry-co { font-size: 9.5pt; color: #475569; }
.entry-date { font-size: 8pt; color: #94a3b8; }
ul { padding-left: 14px; margin: 2px 0 0; }
li { font-size: 9pt; color: #334155; line-height: 1.3; margin-bottom: 1px; }
.summary { font-size: 9.5pt; color: #475569; line-height: 1.4; margin-bottom: 2px; }
.skills-block { font-size: 9pt; line-height: 1.4; color: #334155; }
.pill { display: inline-block; padding: 1px 7px; background: #f1f5f9; border-radius: 4px; font-size: 8pt; color: #475569; margin: 1px 2px 1px 0; }
`;

export const modernMinimal: TemplateRenderer = (r: ResumeData) => {
  const c = r.contact;
  const plainParts = [c.email, c.phone, c.location].filter(Boolean).map(p => `<span>${esc(p)}</span>`);
  const linkedParts = [c.linkedin, c.github, c.portfolio, c.website].filter(Boolean).map(p => `<span>${makeLink(p)}</span>`);
  const parts = [...plainParts, ...linkedParts];

  let body = `<div class="name">${esc(c.full_name)}</div>`;
  body += `<div class="contact-row">${parts.join("")}</div>`;
  body += `<div class="divider"></div>`;

  if (r.summary) {
    body += `<p class="summary">${esc(r.summary)}</p>`;
  }

  if (r.experience?.length) {
    body += `<h2>Experience</h2>`;
    for (const exp of r.experience) {
      body += `<div class="entry"><div class="entry-top"><div><span class="entry-role">${esc(exp.title)}</span> <span class="entry-co">at ${esc(exp.company)}${exp.location ? `, ${esc(exp.location)}` : ""}</span></div><span class="entry-date">${esc(exp.start_date)} – ${esc(exp.end_date)}</span></div>`;
      if (exp.bullets?.length) body += `<ul>${exp.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>`;
      body += `</div>`;
    }
  }

  if (r.education?.length) {
    body += `<h2>Education</h2>`;
    for (const edu of r.education) {
      body += `<div class="entry"><div class="entry-top"><div><span class="entry-role">${esc(edu.degree)}</span> <span class="entry-co">— ${esc(edu.institution)}</span></div><span class="entry-date">${esc(edu.graduation_date)}</span></div>`;
      if (edu.gpa) body += `<p style="font-size:9pt;color:#94a3b8;margin-top:2px">GPA: ${esc(edu.gpa)}</p>`;
      body += `</div>`;
    }
  }

  if (r.skills && Object.keys(r.skills).length) {
    body += `<h2>Skills</h2><div>`;
    for (const [cat, vals] of Object.entries(r.skills)) {
      body += `<div style="margin-bottom:6px"><span style="font-weight:600;font-size:9pt;color:#0f172a">${esc(cat)}</span><br/>${vals.map(v => `<span class="pill">${esc(v)}</span>`).join("")}</div>`;
    }
    body += `</div>`;
  }

  if (r.projects?.length) {
    body += `<h2>Projects</h2>`;
    for (const p of r.projects) {
      body += `<div class="entry"><span class="entry-role">${p.url ? makeLink(p.url, p.name) : esc(p.name)}</span>${p.technologies?.length ? ` <span style="font-size:8.5pt;color:#94a3b8">${p.technologies.map(t => esc(t)).join(" · ")}</span>` : ""}<br/><span style="font-size:9.5pt;color:#475569">${esc(p.description)}</span></div>`;
    }
  }

  if (r.certifications?.length) {
    body += `<h2>Certifications</h2><ul>`;
    for (const cert of r.certifications) body += `<li><strong>${esc(cert.name)}</strong> — ${esc(cert.issuer)}</li>`;
    body += `</ul>`;
  }

  return pageShell(body, CSS, "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap");
};
