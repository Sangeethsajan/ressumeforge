import { Document, Packer, Paragraph, TextRun, HeadingLevel, BorderStyle, AlignmentType, TabStopType, TabStopPosition } from "docx";
import { ResumeData } from "@/lib/types";

export async function generateDocx(resume: ResumeData): Promise<Blob> {
  const sections: Paragraph[] = [];

  // 1. Header (Contact Info)
  sections.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      heading: HeadingLevel.HEADING_1,
      children: [
        new TextRun({
          text: resume.contact.full_name,
          bold: true,
          size: 48, // 24pt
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
        new TextRun({
          text: contactItems.join(" | "),
          size: 20, // 10pt
        }),
      ],
      spacing: { after: 300 },
    })
  );

  // Helper for section headers
  const createSectionHeader = (title: string) => {
    return new Paragraph({
      heading: HeadingLevel.HEADING_2,
      children: [
        new TextRun({
          text: title.toUpperCase(),
          bold: true,
          size: 24, // 12pt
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

  // 2. Summary
  if (resume.summary) {
    sections.push(createSectionHeader("Professional Summary"));
    sections.push(
      new Paragraph({
        children: [new TextRun({ text: resume.summary, size: 20 })],
        spacing: { after: 200 },
      })
    );
  }

  // 3. Experience
  if (resume.experience && resume.experience.length > 0) {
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
            new TextRun({
              text: exp.company,
              bold: true,
              size: 22,
            }),
            new TextRun({
              text: `\t${exp.start_date} - ${exp.end_date}`,
              bold: true,
              size: 20,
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
            new TextRun({
              text: exp.title,
              italics: true,
              size: 20,
            }),
            new TextRun({
              text: exp.location ? `\t${exp.location}` : "",
              italics: true,
              size: 20,
            }),
          ],
          spacing: { after: 100 },
        })
      );

      // Bullets
      for (const bullet of exp.bullets) {
        sections.push(
          new Paragraph({
            text: bullet,
            bullet: { level: 0 },
            style: "ListParagraph",
            spacing: { after: 50 },
          })
        );
      }
      sections.push(new Paragraph({ spacing: { after: 100 } })); // extra spacing between items
    }
  }

  // 4. Education
  if (resume.education && resume.education.length > 0) {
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
            new TextRun({
              text: edu.institution,
              bold: true,
              size: 22,
            }),
            new TextRun({
              text: `\t${edu.graduation_date}`,
              bold: true,
              size: 20,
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
            new TextRun({
              text: `${edu.degree}${edu.gpa ? ` (GPA: ${edu.gpa})` : ""}`,
              italics: true,
              size: 20,
            }),
            new TextRun({
              text: edu.location ? `\t${edu.location}` : "",
              italics: true,
              size: 20,
            }),
          ],
          spacing: { after: 100 },
        })
      );

      if (edu.highlights) {
        for (const highlight of edu.highlights) {
          sections.push(
            new Paragraph({
              text: highlight,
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

  // 5. Skills
  if (resume.skills && Object.keys(resume.skills).length > 0) {
    sections.push(createSectionHeader("Skills"));
    for (const [category, skillsArray] of Object.entries(resume.skills)) {
      sections.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${category}: `,
              bold: true,
              size: 20,
            }),
            new TextRun({
              text: skillsArray.join(", "),
              size: 20,
            }),
          ],
          spacing: { after: 100 },
        })
      );
    }
  }

  // 6. Projects
  if (resume.projects && resume.projects.length > 0) {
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
            new TextRun({
              text: proj.name,
              bold: true,
              size: 22,
            }),
            new TextRun({
              text: proj.url ? `\t${proj.url}` : "",
              size: 18,
              color: "555555",
            }),
          ],
          spacing: { before: 100 },
        })
      );

      sections.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `Technologies: ${proj.technologies.join(", ")}`,
              italics: true,
              size: 18,
            }),
          ],
          spacing: { after: 50 },
        })
      );

      sections.push(
        new Paragraph({
          text: proj.description,
          bullet: { level: 0 },
          style: "ListParagraph",
          spacing: { after: 150 },
        })
      );
    }
  }

  const doc = new Document({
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
