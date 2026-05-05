"use client";

import React, { useState } from "react";
import type { ResumeData } from "@/lib/types";

export default function EditableResumePreview({
  resume,
  onChange,
  compact = false,
}: {
  resume: ResumeData;
  onChange: (updated: ResumeData) => void;
  compact?: boolean;
}) {
  const [localResume, setLocalResume] = useState<ResumeData>(resume);

  // Helper to handle simple field changes
  const handleContactChange = (field: keyof ResumeData["contact"], value: string) => {
    const updated = {
      ...localResume,
      contact: { ...localResume.contact, [field]: value },
    };
    setLocalResume(updated);
    onChange(updated);
  };

  const handleSummaryChange = (value: string) => {
    const updated = { ...localResume, summary: value };
    setLocalResume(updated);
    onChange(updated);
  };

  // Helper handling array updates
  const handleUpdateArrayItem = <K extends keyof ResumeData>(
    arrayField: K,
    index: number,
    field: string,
    value: string | string[]
  ) => {
    const arr = [...(localResume[arrayField] as unknown as Array<Record<string, unknown>>)];
    arr[index] = { ...arr[index], [field]: value };
    const updated = { ...localResume, [arrayField]: arr as unknown as ResumeData[K] };
    setLocalResume(updated);
    onChange(updated);
  };

  const handleUpdateExperienceBullet = (expIndex: number, bulletIndex: number, value: string) => {
    const expArr = [...localResume.experience];
    const newBullets = [...expArr[expIndex].bullets];
    newBullets[bulletIndex] = value;
    expArr[expIndex] = { ...expArr[expIndex], bullets: newBullets };
    const updated = { ...localResume, experience: expArr };
    setLocalResume(updated);
    onChange(updated);
  };
  
  const handleAddExperienceBullet = (expIndex: number) => {
    const expArr = [...localResume.experience];
    const newBullets = [...expArr[expIndex].bullets, ""];
    expArr[expIndex] = { ...expArr[expIndex], bullets: newBullets };
    const updated = { ...localResume, experience: expArr };
    setLocalResume(updated);
    onChange(updated);
  };

  const handleRemoveExperienceBullet = (expIndex: number, bulletIndex: number) => {
    const expArr = [...localResume.experience];
    const newBullets = expArr[expIndex].bullets.filter((_, i) => i !== bulletIndex);
    expArr[expIndex] = { ...expArr[expIndex], bullets: newBullets };
    const updated = { ...localResume, experience: expArr };
    setLocalResume(updated);
    onChange(updated);
  };

  const handleUpdateSkills = (category: string, value: string) => {
    const items = value.split(",").map((s) => s.trim());
    const newSkills = { ...localResume.skills, [category]: items };
    const updated = { ...localResume, skills: newSkills };
    setLocalResume(updated);
    onChange(updated);
  };

  return (
    <div
      className="animate-fade-in editable-resume"
      style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: compact ? "12px" : "13px",
        lineHeight: 1.6,
        color: "var(--color-text)",
      }}
    >
      <style>{`
        .editable-resume input, .editable-resume textarea {
          background: transparent;
          border: 1px dashed transparent;
          color: inherit;
          font-family: inherit;
          font-size: inherit;
          width: 100%;
          transition: all 0.2s;
          padding: 2px 4px;
          border-radius: 4px;
          resize: none;
        }
        .editable-resume input:hover, .editable-resume textarea:hover {
          border-color: var(--color-border);
          background: var(--color-surface);
        }
        .editable-resume input:focus, .editable-resume textarea:focus {
          border-color: var(--color-primary);
          background: var(--color-bg);
          outline: none;
        }
        .editable-bullet {
          display: flex;
          align-items: flex-start;
          gap: 6px;
        }
        .delete-btn {
          opacity: 0;
          color: var(--color-danger);
          background: transparent;
          border: none;
          cursor: pointer;
          font-size: 14px;
          padding: 0 4px;
        }
        .editable-bullet:hover .delete-btn {
          opacity: 1;
        }
        .add-btn {
          font-size: 11px;
          color: var(--color-primary);
          background: transparent;
          border: 1px dashed var(--color-primary);
          border-radius: 4px;
          padding: 2px 8px;
          cursor: pointer;
          margin-top: 4px;
          display: inline-block;
        }
        .add-btn:hover {
          background: var(--color-primary-dim);
        }
      `}</style>

      {/* Header / Contact */}
      <div style={{ marginBottom: compact ? "16px" : "24px", textAlign: "center" }}>
        <input
          style={{
            fontSize: compact ? "18px" : "22px",
            fontWeight: 700,
            letterSpacing: "-0.5px",
            marginBottom: "4px",
            textAlign: "center",
          }}
          value={localResume.contact.full_name}
          onChange={(e) => handleContactChange("full_name", e.target.value)}
          placeholder="Full Name"
        />
        <div
          style={{
            color: "var(--color-text-muted)",
            fontSize: compact ? "11px" : "12px",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "4px",
            alignItems: "center"
          }}
        >
          <input
            style={{ width: "120px", textAlign: "center" }}
            value={localResume.contact.email || ""}
            onChange={(e) => handleContactChange("email", e.target.value)}
            placeholder="Email"
          />
          <span style={{ color: "var(--color-border)" }}>•</span>
          <input
            style={{ width: "100px", textAlign: "center" }}
            value={localResume.contact.phone || ""}
            onChange={(e) => handleContactChange("phone", e.target.value)}
            placeholder="Phone"
          />
          <span style={{ color: "var(--color-border)" }}>•</span>
          <input
            style={{ width: "120px", textAlign: "center" }}
            value={localResume.contact.location || ""}
            onChange={(e) => handleContactChange("location", e.target.value)}
            placeholder="Location"
          />
          <span style={{ color: "var(--color-border)" }}>•</span>
          <input
            style={{ width: "120px", textAlign: "center", color: "var(--color-primary)" }}
            value={localResume.contact.linkedin || ""}
            onChange={(e) => handleContactChange("linkedin", e.target.value)}
            placeholder="LinkedIn"
          />
          <span style={{ color: "var(--color-border)" }}>•</span>
          <input
            style={{ width: "120px", textAlign: "center", color: "var(--color-primary)" }}
            value={localResume.contact.github || ""}
            onChange={(e) => handleContactChange("github", e.target.value)}
            placeholder="GitHub"
          />
        </div>
      </div>

      {/* Summary */}
      <Section title="Professional Summary" compact={compact}>
        <textarea
          style={{ color: "var(--color-text-muted)", width: "100%", height: "80px" }}
          value={localResume.summary || ""}
          onChange={(e) => handleSummaryChange(e.target.value)}
          placeholder="Enter professional summary..."
        />
      </Section>

      {/* Experience */}
      {localResume.experience?.length > 0 && (
        <Section title="Experience" compact={compact}>
          {localResume.experience.map((exp, i) => (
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
                <div style={{ display: "flex", flex: 1, gap: "4px", alignItems: "center" }}>
                  <input
                    style={{ fontWeight: 600, width: "180px" }}
                    value={exp.title}
                    onChange={(e) => handleUpdateArrayItem("experience", i, "title", e.target.value)}
                    placeholder="Job Title"
                  />
                  <span style={{ color: "var(--color-text-muted)" }}>at</span>
                  <input
                    style={{ color: "var(--color-text-muted)", width: "140px" }}
                    value={exp.company}
                    onChange={(e) => handleUpdateArrayItem("experience", i, "company", e.target.value)}
                    placeholder="Company"
                  />
                </div>
                <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
                  <input
                    style={{
                      fontSize: "12px",
                      color: "var(--color-text-dim)",
                      textAlign: "right",
                      width: "80px"
                    }}
                    value={exp.start_date}
                    onChange={(e) => handleUpdateArrayItem("experience", i, "start_date", e.target.value)}
                    placeholder="Start"
                  />
                  <span style={{ color: "var(--color-text-dim)" }}>–</span>
                  <input
                    style={{
                      fontSize: "12px",
                      color: "var(--color-text-dim)",
                      width: "80px"
                    }}
                    value={exp.end_date}
                    onChange={(e) => handleUpdateArrayItem("experience", i, "end_date", e.target.value)}
                    placeholder="End"
                  />
                </div>
              </div>
              <input
                style={{ fontSize: "12px", color: "var(--color-text-dim)", width: "100%" }}
                value={exp.location || ""}
                onChange={(e) => handleUpdateArrayItem("experience", i, "location", e.target.value)}
                placeholder="Location"
              />
              <div
                style={{
                  paddingLeft: "18px",
                  marginTop: "6px",
                  color: "var(--color-text-muted)",
                }}
              >
                {exp.bullets.map((bullet, j) => (
                  <div key={j} className="editable-bullet" style={{ marginBottom: "3px" }}>
                    <span style={{ marginTop: "4px" }}>•</span>
                    <textarea
                      style={{ flex: 1, height: "40px" }}
                      value={bullet}
                      onChange={(e) => handleUpdateExperienceBullet(i, j, e.target.value)}
                    />
                    <button className="delete-btn" title="Remove bullet" onClick={() => handleRemoveExperienceBullet(i, j)}>×</button>
                  </div>
                ))}
                <button className="add-btn" onClick={() => handleAddExperienceBullet(i)}>+ Add Bullet</button>
              </div>
            </div>
          ))}
        </Section>
      )}

      {/* Education */}
      {localResume.education?.length > 0 && (
        <Section title="Education" compact={compact}>
          {localResume.education.map((edu, i) => (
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
                <div style={{ display: "flex", flex: 1, gap: "4px", alignItems: "center" }}>
                  <input
                    style={{ fontWeight: 600, width: "150px" }}
                    value={edu.degree}
                    onChange={(e) => handleUpdateArrayItem("education", i, "degree", e.target.value)}
                    placeholder="Degree"
                  />
                  <span style={{ color: "var(--color-text-muted)" }}>—</span>
                  <input
                    style={{ color: "var(--color-text-muted)", width: "200px" }}
                    value={edu.institution}
                    onChange={(e) => handleUpdateArrayItem("education", i, "institution", e.target.value)}
                    placeholder="Institution"
                  />
                </div>
                <input
                  style={{
                    fontSize: "12px",
                    color: "var(--color-text-dim)",
                    textAlign: "right",
                    width: "120px"
                  }}
                  value={edu.graduation_date}
                  onChange={(e) => handleUpdateArrayItem("education", i, "graduation_date", e.target.value)}
                  placeholder="Graduation Date"
                />
              </div>
              <input
                style={{ fontSize: "12px", color: "var(--color-text-dim)", width: "100%" }}
                value={edu.gpa ? `GPA: ${edu.gpa}` : ""}
                onChange={(e) => handleUpdateArrayItem("education", i, "gpa", e.target.value.replace("GPA: ", ""))}
                placeholder="GPA"
              />
            </div>
          ))}
        </Section>
      )}

      {/* Skills */}
      {localResume.skills && Object.keys(localResume.skills).length > 0 && (
        <Section title="Skills" compact={compact}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {Object.entries(localResume.skills).map(([category, items]) => (
              <div key={category} style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
                <span style={{ fontWeight: 500, fontSize: "12px", width: "120px", flexShrink: 0, marginTop: "4px" }}>
                  {category}:
                </span>
                <textarea
                  style={{ color: "var(--color-text-muted)", fontSize: "12px", flex: 1, height: "40px" }}
                  value={items.join(", ")}
                  onChange={(e) => handleUpdateSkills(category, e.target.value)}
                  placeholder="Comma separated skills"
                />
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Projects */}
      {localResume.projects && localResume.projects.length > 0 && (
        <Section title="Projects" compact={compact}>
          {localResume.projects.map((proj, i) => (
            <div key={i} style={{ marginBottom: compact ? "8px" : "12px" }}>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <input
                  style={{ fontWeight: 600, width: "150px" }}
                  value={proj.name}
                  onChange={(e) => handleUpdateArrayItem("projects", i, "name", e.target.value)}
                  placeholder="Project Name"
                />
                <input
                  style={{
                    fontWeight: 400,
                    fontSize: "12px",
                    color: "var(--color-primary)",
                    flex: 1
                  }}
                  value={proj.url || ""}
                  onChange={(e) => handleUpdateArrayItem("projects", i, "url", e.target.value)}
                  placeholder="Project URL"
                />
              </div>
              <textarea
                style={{ color: "var(--color-text-muted)", fontSize: "12px", width: "100%", height: "40px" }}
                value={proj.description}
                onChange={(e) => handleUpdateArrayItem("projects", i, "description", e.target.value)}
                placeholder="Project Description"
              />
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "4px" }}>
                 <span style={{fontSize: "12px", color: "var(--color-text-dim)"}}>Tech:</span>
                 <input
                  style={{ fontSize: "12px", flex: 1 }}
                  value={proj.technologies.join(", ")}
                  onChange={(e) => handleUpdateArrayItem("projects", i, "technologies", e.target.value.split(",").map(t => t.trim()))}
                  placeholder="Comma separated technologies"
                />
              </div>
            </div>
          ))}
        </Section>
      )}

      {/* Certifications */}
      {localResume.certifications && localResume.certifications.length > 0 && (
        <Section title="Certifications" compact={compact}>
          {localResume.certifications.map((cert, i) => (
             <div key={i} style={{ display: "flex", gap: "6px", alignItems: "center", marginBottom: "4px" }}>
               <input
                  style={{ fontWeight: 500, width: "180px" }}
                  value={cert.name}
                  onChange={(e) => handleUpdateArrayItem("certifications", i, "name", e.target.value)}
                  placeholder="Certification Name"
               />
               <span style={{ color: "var(--color-text-muted)" }}>—</span>
               <input
                  style={{ color: "var(--color-text-muted)", width: "150px" }}
                  value={cert.issuer}
                  onChange={(e) => handleUpdateArrayItem("certifications", i, "issuer", e.target.value)}
                  placeholder="Issuer"
               />
               <input
                   style={{ color: "var(--color-text-dim)", fontSize: "12px", width: "100px" }}
                   value={cert.date || ""}
                   onChange={(e) => handleUpdateArrayItem("certifications", i, "date", e.target.value)}
                   placeholder="Date"
               />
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
