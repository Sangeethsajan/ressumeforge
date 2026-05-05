import { ResumeData } from "../types";
import { TemplateRenderer, esc, makeLink, skillsText, pageShell } from "./types";

const CSS = `
body { font-family: 'Garamond', 'Georgia', 'Times New Roman', serif; color: #1a1a1a; padding: 28px 40px; line-height: 1.3; font-size: 10pt; }
.name { font-size: 22pt; font-weight: 700; text-align: center; letter-spacing: 1px; margin-bottom: 2px; }
.contact-line { text-align: center; font-size: 8.5pt; color: #555; margin-bottom: 1px; }
a { color: inherit; text-decoration: none; }
hr.main { border: none; border-top: 1.5px solid #1a1a1a; margin: 8px 0 6px; }
h2 { font-size: 10pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; border-bottom: 1px solid #999; padding-bottom: 2px; margin: 10px 0 5px; color: #1a1a1a; }
.entry-header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1px; }
.entry-title { font-weight: 700; font-size: 10pt; }
.entry-sub { font-style: italic; color: #333; font-size: 9.5pt; }
.entry-date { font-size: 8.5pt; color: #555; white-space: nowrap; }
ul { padding-left: 16px; margin: 1px 0 6px; }
li { margin-bottom: 1px; font-size: 9.5pt; line-height: 1.25; }
.summary { font-size: 9.5pt; color: #333; margin-bottom: 2px; line-height: 1.35; }
.skills-block { font-size: 9pt; line-height: 1.4; }
`;

export const classicProfessional: TemplateRenderer = (r: ResumeData) => {
  const c = r.contact;
  const plainParts = [c.email, c.phone, c.location].filter(Boolean).map(p => esc(p));
  const linkedParts = [c.linkedin, c.github, c.portfolio, c.website].filter(Boolean).map(p => makeLink(p));
  const contactParts = [...plainParts, ...linkedParts];

  let body = `<div class="name">${esc(c.full_name)}</div>`;
  body += `<div class="contact-line">${contactParts.join(" &nbsp;|&nbsp; ")}</div>`;
  body += `<hr class="main"/>`;

  if (r.summary) {
    body += `<h2>Professional Summary</h2><p class="summary">${esc(r.summary)}</p>`;
  }

  if (r.experience?.length) {
    body += `<h2>Experience</h2>`;
    for (const exp of r.experience) {
      body += `<div class="entry-header"><div><span class="entry-title">${esc(exp.title)}</span> — <span class="entry-sub">${esc(exp.company)}${exp.location ? `, ${esc(exp.location)}` : ""}</span></div><span class="entry-date">${esc(exp.start_date)} – ${esc(exp.end_date)}</span></div>`;
      if (exp.bullets?.length) {
        body += `<ul>${exp.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>`;
      }
    }
  }

  if (r.education?.length) {
    body += `<h2>Education</h2>`;
    for (const edu of r.education) {
      body += `<div class="entry-header"><div><span class="entry-title">${esc(edu.degree)}</span> — <span class="entry-sub">${esc(edu.institution)}${edu.location ? `, ${esc(edu.location)}` : ""}</span></div><span class="entry-date">${esc(edu.graduation_date)}</span></div>`;
      if (edu.gpa) body += `<p style="font-size:9.5pt;color:#555;margin-bottom:6px">GPA: ${esc(edu.gpa)}</p>`;
      if (edu.highlights?.length) {
        body += `<ul>${edu.highlights.map(h => `<li>${esc(h)}</li>`).join("")}</ul>`;
      }
    }
  }

  if (r.skills && Object.keys(r.skills).length) {
    body += `<h2>Skills</h2><div class="skills-block">${skillsText(r.skills)}</div>`;
  }

  if (r.certifications?.length) {
    body += `<h2>Certifications</h2><ul>`;
    for (const cert of r.certifications) {
      body += `<li><strong>${esc(cert.name)}</strong> — ${esc(cert.issuer)}${cert.date ? ` (${esc(cert.date)})` : ""}</li>`;
    }
    body += `</ul>`;
  }

  if (r.projects?.length) {
    body += `<h2>Projects</h2>`;
    for (const p of r.projects) {
      body += `<div style="margin-bottom:6px"><strong>${p.url ? makeLink(p.url, p.name) : esc(p.name)}</strong>${p.technologies?.length ? ` <span style="color:#555;font-size:9pt">[${p.technologies.map(t => esc(t)).join(", ")}]</span>` : ""}<br/><span style="font-size:9.5pt">${esc(p.description)}</span></div>`;
    }
  }

  return pageShell(body, CSS, "https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,700;1,400&display=swap");
};
