import { ResumeData } from "../types";
import { TemplateRenderer, esc, makeLink, pageShell } from "./types";

const CSS = `
body { font-family: 'Inter', sans-serif; margin: 0; padding: 0; color: #1e293b; font-size: 9pt; line-height: 1.3; display: flex; min-height: 297mm; }
.sidebar { width: 190px; background: #1e293b; color: #e2e8f0; padding: 26px 18px; flex-shrink: 0; }
.sidebar .name { font-size: 16pt; font-weight: 700; color: #fff; margin-bottom: 2px; line-height: 1.15; }
.sidebar .title { font-size: 8.5pt; color: #94a3b8; margin-bottom: 14px; font-weight: 300; }
.sidebar h3 { font-size: 7.5pt; text-transform: uppercase; letter-spacing: 1.5px; color: #818cf8; margin: 12px 0 5px; font-weight: 600; }
.sidebar .info { font-size: 8pt; color: #cbd5e1; margin-bottom: 2px; word-break: break-all; line-height: 1.3; }
a { color: inherit; text-decoration: none; }
.sidebar .skill-cat { font-weight: 600; font-size: 8pt; color: #e2e8f0; margin-top: 5px; margin-bottom: 1px; }
.sidebar .skill-items { font-size: 7.5pt; color: #94a3b8; line-height: 1.35; }
.sidebar .cert { font-size: 8pt; color: #cbd5e1; margin-bottom: 4px; }
.main { flex: 1; padding: 26px 30px 28px; }
h2 { font-size: 9pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #1e293b; margin: 12px 0 6px; padding-bottom: 3px; border-bottom: 2px solid #e2e8f0; }
.entry { margin-bottom: 7px; }
.entry-top { display: flex; justify-content: space-between; align-items: baseline; }
.role { font-weight: 600; font-size: 9.5pt; color: #0f172a; }
.co { font-size: 9pt; color: #475569; }
.date { font-size: 7.5pt; color: #94a3b8; }
ul { padding-left: 13px; margin: 1px 0 0; }
li { font-size: 8.5pt; color: #334155; margin-bottom: 1px; line-height: 1.25; }
.summary { font-size: 9pt; color: #475569; line-height: 1.35; margin-bottom: 2px; }
`;

export const twoColumnCreative: TemplateRenderer = (r: ResumeData) => {
  const c = r.contact;
  const latestTitle = r.experience?.[0]?.title || "";

  // Sidebar
  let sidebar = `<div class="sidebar">`;
  sidebar += `<div class="name">${esc(c.full_name)}</div>`;
  if (latestTitle) sidebar += `<div class="title">${esc(latestTitle)}</div>`;

  sidebar += `<h3>Contact</h3>`;
  if (c.email) sidebar += `<div class="info">${esc(c.email)}</div>`;
  if (c.phone) sidebar += `<div class="info">${esc(c.phone)}</div>`;
  if (c.location) sidebar += `<div class="info">${esc(c.location)}</div>`;
  if (c.linkedin) sidebar += `<div class="info">${makeLink(c.linkedin)}</div>`;
  if (c.github) sidebar += `<div class="info">${makeLink(c.github)}</div>`;
  if (c.portfolio) sidebar += `<div class="info">${makeLink(c.portfolio)}</div>`;
  if (c.website) sidebar += `<div class="info">${makeLink(c.website)}</div>`;

  if (r.skills && Object.keys(r.skills).length) {
    sidebar += `<h3>Skills</h3>`;
    for (const [cat, vals] of Object.entries(r.skills)) {
      sidebar += `<div class="skill-cat">${esc(cat)}</div><div class="skill-items">${vals.map(v => esc(v)).join(", ")}</div>`;
    }
  }

  if (r.certifications?.length) {
    sidebar += `<h3>Certifications</h3>`;
    for (const cert of r.certifications) {
      sidebar += `<div class="cert"><strong>${esc(cert.name)}</strong><br/>${esc(cert.issuer)}</div>`;
    }
  }
  sidebar += `</div>`;

  // Main content
  let main = `<div class="main">`;
  if (r.summary) main += `<p class="summary">${esc(r.summary)}</p>`;

  if (r.experience?.length) {
    main += `<h2>Experience</h2>`;
    for (const exp of r.experience) {
      main += `<div class="entry"><div class="entry-top"><div><span class="role">${esc(exp.title)}</span><br/><span class="co">${esc(exp.company)}${exp.location ? `, ${esc(exp.location)}` : ""}</span></div><span class="date">${esc(exp.start_date)} – ${esc(exp.end_date)}</span></div>`;
      if (exp.bullets?.length) main += `<ul>${exp.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>`;
      main += `</div>`;
    }
  }

  if (r.education?.length) {
    main += `<h2>Education</h2>`;
    for (const edu of r.education) {
      main += `<div class="entry"><div class="entry-top"><div><span class="role">${esc(edu.degree)}</span><br/><span class="co">${esc(edu.institution)}</span></div><span class="date">${esc(edu.graduation_date)}</span></div>`;
      if (edu.gpa) main += `<p style="font-size:8.5pt;color:#94a3b8">GPA: ${esc(edu.gpa)}</p>`;
      main += `</div>`;
    }
  }

  if (r.projects?.length) {
    main += `<h2>Projects</h2>`;
    for (const p of r.projects) {
      main += `<div class="entry"><span class="role">${p.url ? makeLink(p.url, p.name) : esc(p.name)}</span>${p.technologies?.length ? ` <span style="font-size:8pt;color:#94a3b8">${p.technologies.map(t => esc(t)).join(" · ")}</span>` : ""}<br/><span style="font-size:9pt;color:#475569">${esc(p.description)}</span></div>`;
    }
  }
  main += `</div>`;

  return pageShell(sidebar + main, CSS, "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap");
};
