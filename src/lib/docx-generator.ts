import { Document, Packer, Paragraph, TextRun, HeadingLevel, BorderStyle, AlignmentType, TabStopType, TabStopPosition, IRunOptions } from "docx";
import { ResumeData, TemplateProfile } from "@/lib/types";

export async function generateDocx(resume: ResumeData, templateProfile?: TemplateProfile): Promise<Blob> {
  const sections: Paragraph[] = [];

  const fontFamily = templateProfile?.font_family || "Calibri";
  const bodySize = (templateProfile?.font_size_body || 11) * 2; // docx uses half-points
  const headerSize = (templateProfile?.font_size_header || 14) * 2;
  const nameSize = (templateProfile?.font_size_name || 24) * 2;
  const sectionOrder = templateProfile?.section_order || ["contact", "summary", "experience", "education", "skills", "projects"];

  // Helper for text runs to consistently apply font
  const createTextRun = (options: IRunOptions) => {
    return new TextRun({
      font: fontFamily,
      ...options,
    });
  };

  // Helper for section headers
  const createSectionHeader = (title: string) => {
    return new Paragraph({
      heading: HeadingLevel.HEADING_2,
      children: [
        createTextRun({
          text: title.toUpperCase(),
          bold: true,
          size: headerSize,
        }),
      ],
      border: {
        bottom: {
          color: "auto",
          space: 1,
          style: BorderStyle.SINGLE,
          size: 6,
        },
      },
      spacing: { before: 200, after: 100 },
    });
  };

  for (let sectionName of sectionOrder) {
    sectionName = sectionName.toLowerCase();

    if (sectionName.includes("contact") || sectionName.includes("header") || sectionName.includes("name")) {
      // 1. Header (Contact Info)
      sections.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            createTextRun({
              text: resume.contact.full_name,
              bold: true,
              size: nameSize,
            }),
          ],
          spacing: { after: 100 },
        })
      );

      const contactItems = [
        resume.contact.email,
        resume.contact.phone,
        resume.contact.location,
        resume.contact.linkedin,
        resume.contact.portfolio,
      ].filter(Boolean) as string[];

      sections.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            createTextRun({
              text: contactItems.join(" | "),
              size: bodySize,
            }),
          ],
          spacing: { after: 300 },
        })
      );
    }

    if (sectionName.includes("summary") && resume.summary) {
      // 2. Summary
      sections.push(createSectionHeader("Professional Summary"));
      sections.push(
        new Paragraph({
          children: [createTextRun({ text: resume.summary, size: bodySize })],
          spacing: { after: 200 },
        })
      );
    }

    if (sectionName.includes("experience") && resume.experience && resume.experience.length > 0) {
      // 3. Experience
      sections.push(createSectionHeader("Experience"));
      for (const exp of resume.experience) {
        // Company & Date Line
        sections.push(
          new Paragraph({
            tabStops: [
              {
                type: TabStopType.RIGHT,
                position: TabStopPosition.MAX,
              },
            ],
            children: [
              createTextRun({
                text: exp.company,
                bold: true,
                size: bodySize,
              }),
              createTextRun({
                text: `\t${exp.start_date} - ${exp.end_date}`,
                bold: true,
                size: bodySize,
              }),
            ],
            spacing: { before: 100 },
          })
        );

        // Title & Location Line
        sections.push(
          new Paragraph({
            tabStops: [
              {
                type: TabStopType.RIGHT,
                position: TabStopPosition.MAX,
              },
            ],
            children: [
              createTextRun({
                text: exp.title,
                italics: true,
                size: bodySize,
              }),
              createTextRun({
                text: exp.location ? `\t${exp.location}` : "",
                italics: true,
                size: bodySize,
              }),
            ],
            spacing: { after: 100 },
          })
        );

        // Bullets
        for (const bullet of exp.bullets) {
          sections.push(
            new Paragraph({
              children: [createTextRun({ text: bullet, size: bodySize })],
              bullet: { level: 0 },
              style: "ListParagraph",
              spacing: { after: 50 },
            })
          );
        }
        sections.push(new Paragraph({ spacing: { after: 100 } })); // extra spacing between items
      }
    }

    if (sectionName.includes("education") && resume.education && resume.education.length > 0) {
      // 4. Education
      sections.push(createSectionHeader("Education"));
      for (const edu of resume.education) {
        sections.push(
          new Paragraph({
            tabStops: [
              {
                type: TabStopType.RIGHT,
                position: TabStopPosition.MAX,
              },
            ],
            children: [
              createTextRun({
                text: edu.institution,
                bold: true,
                size: bodySize,
              }),
              createTextRun({
                text: `\t${edu.graduation_date}`,
                bold: true,
                size: bodySize,
              }),
            ],
            spacing: { before: 100 },
          })
        );

        sections.push(
          new Paragraph({
            tabStops: [
              {
                type: TabStopType.RIGHT,
                position: TabStopPosition.MAX,
              },
            ],
            children: [
              createTextRun({
                text: `${edu.degree}${edu.gpa ? ` (GPA: ${edu.gpa})` : ""}`,
                italics: true,
                size: bodySize,
              }),
              createTextRun({
                text: edu.location ? `\t${edu.location}` : "",
                italics: true,
                size: bodySize,
              }),
            ],
            spacing: { after: 100 },
          })
        );

        if (edu.highlights) {
          for (const highlight of edu.highlights) {
            sections.push(
              new Paragraph({
                children: [createTextRun({ text: highlight, size: bodySize })],
                bullet: { level: 0 },
                style: "ListParagraph",
                spacing: { after: 50 },
              })
            );
          }
        }
        sections.push(new Paragraph({ spacing: { after: 100 } }));
      }
    }

    if (sectionName.includes("skills") && resume.skills && Object.keys(resume.skills).length > 0) {
      // 5. Skills
      sections.push(createSectionHeader("Skills"));
      for (const [category, skillsArray] of Object.entries(resume.skills)) {
        sections.push(
          new Paragraph({
            children: [
              createTextRun({
                text: `${category}: `,
                bold: true,
                size: bodySize,
              }),
              createTextRun({
                text: skillsArray.join(", "),
                size: bodySize,
              }),
            ],
            spacing: { after: 100 },
          })
        );
      }
    }

    if (sectionName.includes("project") && resume.projects && resume.projects.length > 0) {
      // 6. Projects
      sections.push(createSectionHeader("Projects"));
      for (const proj of resume.projects) {
        sections.push(
          new Paragraph({
            tabStops: [
              {
                type: TabStopType.RIGHT,
                position: TabStopPosition.MAX,
              },
            ],
            children: [
              createTextRun({
                text: proj.name,
                bold: true,
                size: bodySize,
              }),
              createTextRun({
                text: proj.url ? `\t${proj.url}` : "",
                size: bodySize - 4,
                color: "555555",
              }),
            ],
            spacing: { before: 100 },
          })
        );

        sections.push(
          new Paragraph({
            children: [
              createTextRun({
                text: `Technologies: ${proj.technologies.join(", ")}`,
                italics: true,
                size: bodySize - 4,
              }),
            ],
            spacing: { after: 50 },
          })
        );

        sections.push(
          new Paragraph({
            children: [createTextRun({ text: proj.description, size: bodySize })],
            bullet: { level: 0 },
            style: "ListParagraph",
            spacing: { after: 150 },
          })
        );
      }
    }
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: fontFamily,
          },
          paragraph: {
            spacing: { line: Math.round((templateProfile?.line_spacing || 1.15) * 240) }
          }
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720,    // ~0.5 inch (TWIPs)
              right: 720,
              bottom: 720,
              left: 720,
            },
          },
        },
        children: sections,
      },
    ],
  });

  return await Packer.toBlob(doc);
}
