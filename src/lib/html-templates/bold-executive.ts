import { ResumeData } from "../types";
import { TemplateRenderer, esc, makeLink, pageShell } from "./types";

const CSS = `
body { font-family: 'Outfit', 'Helvetica Neue', sans-serif; color: #1e293b; font-size: 9.5pt; line-height: 1.3; margin: 0; padding: 0; }
.header { background: #0f172a; color: #f8fafc; padding: 24px 42px 20px; }
.header .name { font-size: 24pt; font-weight: 700; letter-spacing: -0.5px; margin-bottom: 2px; }
.header .title { font-size: 10pt; font-weight: 300; color: #94a3b8; margin-bottom: 8px; }
.header .contact { display: flex; flex-wrap: wrap; gap: 14px; font-size: 8.5pt; color: #cbd5e1; }
a { color: inherit; text-decoration: none; }
.header .contact span::before { content: "●"; margin-right: 5px; color: #818cf8; font-size: 5pt; vertical-align: middle; }
.main { padding: 18px 42px 28px; }
h2 { font-size: 9pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #0f172a; margin: 12px 0 6px; padding-bottom: 3px; border-bottom: 2px solid #818cf8; }
.entry { margin-bottom: 7px; }
.entry-top { display: flex; justify-content: space-between; align-items: baseline; }
.role { font-weight: 700; font-size: 10pt; }
.co { color: #475569; font-size: 9.5pt; }
.date { font-size: 8pt; color: #94a3b8; font-weight: 500; }
ul { padding-left: 14px; margin: 1px 0 0; }
li { font-size: 9pt; color: #334155; margin-bottom: 1px; line-height: 1.25; }
.summary { font-size: 9.5pt; color: #475569; line-height: 1.35; }
.skill-row { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 3px; }
.skill-cat { font-weight: 600; font-size: 9pt; min-width: 110px; color: #0f172a; }
.skill-val { font-size: 9pt; color: #475569; }
`;

export const boldExecutive: TemplateRenderer = (r: ResumeData) => {
  const c = r.contact;
  const latestTitle = r.experience?.[0]?.title || "";
  const plainParts = [c.email, c.phone, c.location].filter(Boolean).map(p => `<span>${esc(p)}</span>`);
  const linkedParts = [c.linkedin, c.github, c.portfolio, c.website].filter(Boolean).map(p => `<span>${makeLink(p)}</span>`);
  const parts = [...plainParts, ...linkedParts];

  let header = `<div class="header"><div class="name">${esc(c.full_name)}</div>`;
  if (latestTitle) header += `<div class="title">${esc(latestTitle)}</div>`;
  header += `<div class="contact">${parts.join("")}</div></div>`;

  let main = `<div class="main">`;
  if (r.summary) main += `<p class="summary">${esc(r.summary)}</p>`;

  if (r.experience?.length) {
    main += `<h2>Professional Experience</h2>`;
    for (const exp of r.experience) {
      main += `<div class="entry"><div class="entry-top"><div><span class="role">${esc(exp.title)}</span> <span class="co">— ${esc(exp.company)}${exp.location ? `, ${esc(exp.location)}` : ""}</span></div><span class="date">${esc(exp.start_date)} – ${esc(exp.end_date)}</span></div>`;
      if (exp.bullets?.length) main += `<ul>${exp.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>`;
      main += `</div>`;
    }
  }

  if (r.education?.length) {
    main += `<h2>Education</h2>`;
    for (const edu of r.education) {
      main += `<div class="entry"><div class="entry-top"><div><span class="role">${esc(edu.degree)}</span> <span class="co">— ${esc(edu.institution)}</span></div><span class="date">${esc(edu.graduation_date)}</span></div>`;
      if (edu.gpa) main += `<p style="font-size:9pt;color:#94a3b8">GPA: ${esc(edu.gpa)}</p>`;
      main += `</div>`;
    }
  }

  if (r.skills && Object.keys(r.skills).length) {
    main += `<h2>Technical Skills</h2>`;
    for (const [cat, vals] of Object.entries(r.skills)) {
      main += `<div class="skill-row"><span class="skill-cat">${esc(cat)}</span><span class="skill-val">${vals.map(v => esc(v)).join(", ")}</span></div>`;
    }
  }

  if (r.certifications?.length) {
    main += `<h2>Certifications</h2><ul>`;
    for (const cert of r.certifications) main += `<li><strong>${esc(cert.name)}</strong> — ${esc(cert.issuer)}${cert.date ? ` (${esc(cert.date)})` : ""}</li>`;
    main += `</ul>`;
  }

  if (r.projects?.length) {
    main += `<h2>Projects</h2>`;
    for (const p of r.projects) {
      main += `<div class="entry"><span class="role">${p.url ? makeLink(p.url, p.name) : esc(p.name)}</span>${p.technologies?.length ? ` <span style="font-size:8.5pt;color:#94a3b8">[${p.technologies.map(t => esc(t)).join(", ")}]</span>` : ""}<br/><span style="font-size:9.5pt;color:#475569">${esc(p.description)}</span></div>`;
    }
  }

  main += `</div>`;
  return pageShell(header + main, CSS, "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap");
};
