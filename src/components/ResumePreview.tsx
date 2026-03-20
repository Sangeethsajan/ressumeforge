"use client";

import type { ResumeData } from "@/lib/types";

export default function ResumePreview({
  resume,
  compact = false,
}: {
  resume: ResumeData;
  compact?: boolean;
}) {
  const { contact, summary, experience, education, skills, certifications, projects } = resume;

  return (
    <div
      className="animate-fade-in"
      style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: compact ? "12px" : "13px",
        lineHeight: 1.6,
        color: "var(--color-text)",
      }}
    >
      {/* Header / Contact */}
      <div style={{ marginBottom: compact ? "16px" : "24px", textAlign: "center" }}>
        <h2
          style={{
            fontSize: compact ? "18px" : "22px",
            fontWeight: 700,
            letterSpacing: "-0.5px",
            marginBottom: "4px",
          }}
        >
          {contact.full_name}
        </h2>
        <div
          style={{
            color: "var(--color-text-muted)",
            fontSize: compact ? "11px" : "12px",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "8px",
          }}
        >
          {contact.email && <span>{contact.email}</span>}
          {contact.phone && (
            <>
              <span style={{ color: "var(--color-border)" }}>•</span>
              <span>{contact.phone}</span>
            </>
          )}
          {contact.location && (
            <>
              <span style={{ color: "var(--color-border)" }}>•</span>
              <span>{contact.location}</span>
            </>
          )}
          {contact.linkedin && (
            <>
              <span style={{ color: "var(--color-border)" }}>•</span>
              <span style={{ color: "var(--color-primary)" }}>{contact.linkedin}</span>
            </>
          )}
          {contact.github && (
            <>
              <span style={{ color: "var(--color-border)" }}>•</span>
              <span style={{ color: "var(--color-primary)" }}>{contact.github}</span>
            </>
          )}
        </div>
      </div>

      {/* Summary */}
      {summary && (
        <Section title="Professional Summary" compact={compact}>
          <p style={{ color: "var(--color-text-muted)" }}>{summary}</p>
        </Section>
      )}

      {/* Experience */}
      {experience?.length > 0 && (
        <Section title="Experience" compact={compact}>
          {experience.map((exp, i) => (
            <div key={i} style={{ marginBottom: compact ? "12px" : "16px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  flexWrap: "wrap",
                  gap: "4px",
                }}
              >
                <div>
                  <span style={{ fontWeight: 600 }}>{exp.title}</span>
                  <span style={{ color: "var(--color-text-muted)" }}>
                    {" "}
                    at {exp.company}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: "12px",
                    color: "var(--color-text-dim)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {exp.start_date} – {exp.end_date}
                </span>
              </div>
              {exp.location && (
                <div style={{ fontSize: "12px", color: "var(--color-text-dim)" }}>
                  {exp.location}
                </div>
              )}
              <ul
                style={{
                  paddingLeft: "18px",
                  marginTop: "6px",
                  color: "var(--color-text-muted)",
                }}
              >
                {exp.bullets.map((bullet, j) => (
                  <li key={j} style={{ marginBottom: "3px" }}>
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Section>
      )}

      {/* Education */}
      {education?.length > 0 && (
        <Section title="Education" compact={compact}>
          {education.map((edu, i) => (
            <div key={i} style={{ marginBottom: compact ? "8px" : "12px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  flexWrap: "wrap",
                  gap: "4px",
                }}
              >
                <div>
                  <span style={{ fontWeight: 600 }}>{edu.degree}</span>
                  <span style={{ color: "var(--color-text-muted)" }}>
                    {" "}
                    — {edu.institution}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: "12px",
                    color: "var(--color-text-dim)",
                  }}
                >
                  {edu.graduation_date}
                </span>
              </div>
              {edu.gpa && (
                <div style={{ fontSize: "12px", color: "var(--color-text-dim)" }}>
                  GPA: {edu.gpa}
                </div>
              )}
              {edu.highlights && edu.highlights.length > 0 && (
                <ul
                  style={{
                    paddingLeft: "18px",
                    marginTop: "4px",
                    color: "var(--color-text-muted)",
                    fontSize: "12px",
                  }}
                >
                  {edu.highlights.map((h, j) => (
                    <li key={j}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* Skills */}
      {skills && Object.keys(skills).length > 0 && (
        <Section title="Skills" compact={compact}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {Object.entries(skills).map(([category, items]) => (
              <div key={category}>
                <span style={{ fontWeight: 500, fontSize: "12px" }}>{category}: </span>
                <span style={{ color: "var(--color-text-muted)", fontSize: "12px" }}>
                  {items.join(", ")}
                </span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Projects */}
      {projects && projects.length > 0 && (
        <Section title="Projects" compact={compact}>
          {projects.map((proj, i) => (
            <div key={i} style={{ marginBottom: compact ? "8px" : "12px" }}>
              <div style={{ fontWeight: 600 }}>
                {proj.name}
                {proj.url && (
                  <span
                    style={{
                      fontWeight: 400,
                      fontSize: "12px",
                      color: "var(--color-primary)",
                      marginLeft: "8px",
                    }}
                  >
                    {proj.url}
                  </span>
                )}
              </div>
              <p style={{ color: "var(--color-text-muted)", fontSize: "12px" }}>
                {proj.description}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginTop: "4px" }}>
                {proj.technologies.map((t) => (
                  <span key={t} className="badge badge-primary" style={{ fontSize: "10px" }}>
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </Section>
      )}

      {/* Certifications */}
      {certifications && certifications.length > 0 && (
        <Section title="Certifications" compact={compact}>
          {certifications.map((cert, i) => (
            <div key={i} style={{ marginBottom: "4px" }}>
              <span style={{ fontWeight: 500 }}>{cert.name}</span>
              <span style={{ color: "var(--color-text-muted)" }}> — {cert.issuer}</span>
              {cert.date && (
                <span style={{ color: "var(--color-text-dim)", fontSize: "12px" }}>
                  {" "}
                  ({cert.date})
                </span>
              )}
            </div>
          ))}
        </Section>
      )}
    </div>
  );
}

function Section({
  title,
  compact,
  children,
}: {
  title: string;
  compact?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: compact ? "14px" : "20px" }}>
      <h3
        style={{
          fontSize: compact ? "12px" : "13px",
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "1px",
          color: "var(--color-primary)",
          borderBottom: "1px solid var(--color-border)",
          paddingBottom: "4px",
          marginBottom: compact ? "8px" : "12px",
        }}
      >
        {title}
      </h3>
      {children}
    </div>
  );
}
