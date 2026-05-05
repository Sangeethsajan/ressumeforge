import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import { ResumeData, ResumeExperience, ResumeEducation } from "./types";

// ── XML Helpers ──────────────────────────────────────────────

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Generate formatted OOXML paragraphs for experience entries.
 * Bold title line + indented bullet points.
 */
function buildExperienceXml(experience: ResumeExperience[]): string {
  let xml = "";

  for (let i = 0; i < experience.length; i++) {
    const exp = experience[i];
    const afterSpacing = i < experience.length - 1 ? "80" : "0";

    // ── Title line: "Title at Company, Location (Start – End)" ──
    xml += `<w:p>
      <w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>
      <w:r><w:rPr><w:b/><w:bCs/></w:rPr><w:t xml:space="preserve">${escapeXml(exp.title)}</w:t></w:r>
      <w:r><w:t xml:space="preserve"> at </w:t></w:r>
      <w:r><w:rPr><w:b/><w:bCs/></w:rPr><w:t xml:space="preserve">${escapeXml(exp.company)}</w:t></w:r>`;

    if (exp.location) {
      xml += `<w:r><w:t xml:space="preserve">, ${escapeXml(exp.location)}</w:t></w:r>`;
    }

    xml += `<w:r><w:t xml:space="preserve"> (${escapeXml(exp.start_date)} – ${escapeXml(exp.end_date)})</w:t></w:r>
    </w:p>`;

    // ── Bullet points ──
    for (let j = 0; j < exp.bullets.length; j++) {
      const isLast = j === exp.bullets.length - 1;
      xml += `<w:p>
        <w:pPr>
          <w:ind w:left="360"/>
          <w:spacing w:after="${isLast ? afterSpacing : "0"}" w:line="240" w:lineRule="auto"/>
        </w:pPr>
        <w:r><w:t xml:space="preserve">• ${escapeXml(exp.bullets[j])}</w:t></w:r>
      </w:p>`;
    }
  }

  return xml;
}

/**
 * Generate formatted OOXML paragraphs for education entries.
 * Bold degree + institution line, then details.
 */
function buildEducationXml(education: ResumeEducation[]): string {
  let xml = "";

  for (let i = 0; i < education.length; i++) {
    const edu = education[i];
    const afterSpacing = i < education.length - 1 ? "80" : "0";

    // ── Degree + Institution line ──
    xml += `<w:p>
      <w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>
      <w:r><w:rPr><w:b/><w:bCs/></w:rPr><w:t xml:space="preserve">${escapeXml(edu.degree)}</w:t></w:r>
      <w:r><w:t xml:space="preserve">, ${escapeXml(edu.institution)}</w:t></w:r>`;

    if (edu.location) {
      xml += `<w:r><w:t xml:space="preserve">, ${escapeXml(edu.location)}</w:t></w:r>`;
    }

    xml += `<w:r><w:t xml:space="preserve"> (${escapeXml(edu.graduation_date)})</w:t></w:r>`;

    if (edu.gpa) {
      xml += `<w:r><w:t xml:space="preserve"> — GPA: ${escapeXml(edu.gpa)}</w:t></w:r>`;
    }

    xml += `</w:p>`;

    // ── Highlights (if any) ──
    if (edu.highlights?.length) {
      for (let j = 0; j < edu.highlights.length; j++) {
        const isLast = j === edu.highlights.length - 1;
        xml += `<w:p>
          <w:pPr>
            <w:ind w:left="360"/>
            <w:spacing w:after="${isLast ? afterSpacing : "0"}" w:line="240" w:lineRule="auto"/>
          </w:pPr>
          <w:r><w:t xml:space="preserve">• ${escapeXml(edu.highlights[j])}</w:t></w:r>
        </w:p>`;
      }
    } else if (afterSpacing !== "0") {
      // Add spacing between entries even without highlights
      xml += `<w:p><w:pPr><w:spacing w:after="${afterSpacing}" w:line="240" w:lineRule="auto"/></w:pPr></w:p>`;
    }
  }

  return xml;
}

// ── Unique markers ──────────────────────────────────────────

const EXP_MARKER = "___EXP_BLOCK___";
const EDU_MARKER = "___EDU_BLOCK___";

// ── Main Export ─────────────────────────────────────────────

/**
 * Hydrates a .docx template with tailored resume data.
 *
 * Simple tags: {full_name}, {email}, {phone}, {location}, {linkedin},
 *              {github}, {portfolio}, {summary}, {about_section},
 *              {job_title}, {skills}
 *
 * Formatted block tags: {experience}, {education}
 *   → Injected as proper bold headings + bullet points.
 *
 * Loop tags (advanced):
 *   {#experience_list} ... {/experience_list}
 *   {#education_list}  ... {/education_list}
 *   {#skill_list}      ... {/skill_list}
 */
export async function generateDocxFromTemplate(
  templateBuffer: ArrayBuffer,
  resume: ResumeData
): Promise<Blob> {
  const zip = new PizZip(templateBuffer);

  const doc = new Docxtemplater(zip, {
    paragraphLoop: true,
    linebreaks: true,
  });

  // ── Skills as flat text ────────────────────────────────────
  const skillsText = Object.entries(resume.skills || {})
    .map(([cat, vals]) => `${cat}: ${vals.join(", ")}`)
    .join("\n");

  const skillsList = Object.entries(resume.skills || {}).map(
    ([category, values]) => ({
      category,
      values: values.join(", "),
    })
  );

  const latestTitle = resume.experience?.[0]?.title || "";

  // ── Render simple fields + markers for formatted blocks ────
  const data = {
    // Loop arrays (use {#experience_list}...{/experience_list})
    contact: resume.contact,
    experience_list: resume.experience,
    education_list: resume.education,
    project_list: resume.projects,
    certification_list: resume.certifications,
    skill_list: skillsList,

    // Flat contact fields
    full_name: resume.contact.full_name,
    email: resume.contact.email,
    phone: resume.contact.phone || "",
    location: resume.contact.location || "",
    linkedin: resume.contact.linkedin || "",
    github: resume.contact.github || "",
    portfolio: resume.contact.portfolio || "",

    // Summary
    summary: resume.summary,
    about_section: resume.summary,
    job_title: latestTitle,

    // Skills as flat text
    skills: skillsText,
    skills_text: skillsText,

    // Markers — will be replaced with formatted OOXML below
    experience: EXP_MARKER,
    education: EDU_MARKER,
  };

  doc.render(data);

  // ── Post-process: replace markers with formatted XML ───────
  const outZip = doc.getZip();
  let docXml = outZip.file("word/document.xml")!.asText();

  // Build formatted OOXML blocks
  const expXml = buildExperienceXml(resume.experience || []);
  const eduXml = buildEducationXml(resume.education || []);

  // Replace the entire <w:p> that contains the marker with the formatted blocks.
  // The marker sits inside <w:t>___EXP_BLOCK___</w:t> within a <w:p>.
  // We use a regex that captures the full paragraph element.
  const expRegex = new RegExp(
    `<w:p\\b[^>]*>(?:(?!<\\/w:p>)[\\s\\S])*${EXP_MARKER}(?:(?!<\\/w:p>)[\\s\\S])*<\\/w:p>`
  );
  const eduRegex = new RegExp(
    `<w:p\\b[^>]*>(?:(?!<\\/w:p>)[\\s\\S])*${EDU_MARKER}(?:(?!<\\/w:p>)[\\s\\S])*<\\/w:p>`
  );

  docXml = docXml.replace(expRegex, expXml);
  docXml = docXml.replace(eduRegex, eduXml);

  outZip.file("word/document.xml", docXml);

  return outZip.generate({
    type: "blob",
    mimeType:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}
