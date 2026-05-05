"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { RESUME_TEMPLATES, renderResumeHtml } from "@/lib/html-templates";
import type { TemplateInfo } from "@/lib/html-templates";
import type { ResumeData } from "@/lib/types";
import { Check, Eye, X, Download, Loader2 } from "lucide-react";
import { saveAs } from "file-saver";

const SAMPLE_RESUME: ResumeData = {
  contact: {
    full_name: "Alex Johnson",
    email: "alex.johnson@email.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
    linkedin: "linkedin.com/in/alexjohnson",
    github: "github.com/alexjohnson",
  },
  summary:
    "Senior Software Engineer with 8+ years of experience building scalable web applications. Expertise in React, Node.js, and cloud architecture. Passionate about clean code, developer experience, and mentoring junior engineers.",
  experience: [
    {
      company: "TechCorp Inc.",
      title: "Senior Software Engineer",
      location: "San Francisco, CA",
      start_date: "Jan 2021",
      end_date: "Present",
      bullets: [
        "Led the migration of a monolithic application to microservices, reducing deployment time by 75%",
        "Designed and implemented a real-time data pipeline processing 2M+ events daily",
        "Mentored a team of 5 junior developers, conducting weekly code reviews and pair programming sessions",
      ],
    },
    {
      company: "StartupXYZ",
      title: "Full Stack Developer",
      location: "Remote",
      start_date: "Mar 2018",
      end_date: "Dec 2020",
      bullets: [
        "Built a customer-facing dashboard using React and TypeScript, serving 50K+ monthly active users",
        "Implemented CI/CD pipelines with GitHub Actions, reducing release cycles from weekly to daily",
      ],
    },
  ],
  education: [
    {
      institution: "University of California, Berkeley",
      degree: "B.S. Computer Science",
      graduation_date: "May 2017",
      gpa: "3.8",
    },
  ],
  skills: {
    Languages: ["TypeScript", "Python", "Go", "SQL"],
    Frontend: ["React", "Next.js", "Tailwind CSS"],
    Backend: ["Node.js", "PostgreSQL", "Redis", "GraphQL"],
    Cloud: ["AWS", "Docker", "Kubernetes", "Terraform"],
  },
  certifications: [
    { name: "AWS Solutions Architect", issuer: "Amazon Web Services", date: "2023" },
  ],
  projects: [
    {
      name: "OpenTracker",
      description: "Open-source project management tool with real-time collaboration features.",
      technologies: ["React", "Socket.io", "PostgreSQL"],
      url: "github.com/alexjohnson/opentracker",
    },
  ],
};

export default function TemplatesPage() {
  const supabase = createClient();
  const [selected, setSelected] = useState("classic-professional");
  const [previewTemplate, setPreviewTemplate] = useState<TemplateInfo | null>(null);
  const [userResume, setUserResume] = useState<ResumeData | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);

  // Load saved preference
  useEffect(() => {
    const saved = localStorage.getItem("resumeforge-template");
    if (saved && RESUME_TEMPLATES.some((t) => t.id === saved)) {
      setSelected(saved);
    }
  }, []);

  // Load user's real resume if available
  const loadResume = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("base_resumes")
      .select("resume_data")
      .eq("user_id", user.id)
      .single();
    if (data?.resume_data) setUserResume(data.resume_data as unknown as ResumeData);
  }, [supabase]);

  useEffect(() => {
    loadResume();
  }, [loadResume]);

  const previewResume = userResume || SAMPLE_RESUME;

  function handleSelect(id: string) {
    setSelected(id);
    localStorage.setItem("resumeforge-template", id);
  }

  async function handleDownloadPreview(templateId: string) {
    setDownloading(templateId);
    try {
      const res = await fetch("/api/convert-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId, resumeData: previewResume }),
      });
      if (!res.ok) throw new Error("PDF generation failed");
      const blob = await res.blob();
      const name = previewResume.contact.full_name?.replace(/\s+/g, "_") || "Resume";
      saveAs(blob, `${name}_${templateId}.pdf`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Download failed");
    } finally {
      setDownloading(null);
    }
  }

  return (
    <div style={{ padding: "32px 28px", maxWidth: "1200px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <h1
          style={{
            fontSize: "28px",
            fontWeight: 700,
            letterSpacing: "-0.5px",
            marginBottom: "8px",
          }}
        >
          Resume <span className="gradient-text">Templates</span>
        </h1>
        <p style={{ color: "var(--color-text-muted)", fontSize: "15px", maxWidth: "600px" }}>
          Choose a professionally designed template. Your selected template will be used when
          downloading PDFs from the workspace.
          {userResume && (
            <span style={{ color: "var(--color-success)", fontWeight: 500 }}>
              {" "}
              Previewing with your resume data.
            </span>
          )}
        </p>
      </div>

      {/* Template Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
          gap: "24px",
        }}
      >
        {RESUME_TEMPLATES.map((template) => {
          const isSelected = selected === template.id;
          const previewHtml = renderResumeHtml(template.id, previewResume);

          return (
            <div
              key={template.id}
              className="animate-fade-in"
              style={{
                borderRadius: "var(--radius)",
                border: `2px solid ${isSelected ? "var(--color-primary)" : "var(--color-border)"}`,
                background: "var(--color-surface)",
                overflow: "hidden",
                transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                boxShadow: isSelected
                  ? "0 0 0 3px var(--color-primary-dim), 0 8px 32px rgba(0,0,0,0.1)"
                  : "0 2px 8px rgba(0,0,0,0.04)",
                position: "relative",
              }}
            >
              {/* Selected badge */}
              {isSelected && (
                <div
                  style={{
                    position: "absolute",
                    top: "12px",
                    right: "12px",
                    zIndex: 10,
                    background: "var(--color-primary)",
                    color: "white",
                    borderRadius: "9999px",
                    width: "28px",
                    height: "28px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 2px 8px rgba(99,102,241,0.4)",
                  }}
                >
                  <Check className="w-4 h-4" />
                </div>
              )}

              {/* Preview area */}
              <div
                style={{
                  height: "320px",
                  overflow: "hidden",
                  position: "relative",
                  background: "#fff",
                  cursor: "pointer",
                }}
                onClick={() => setPreviewTemplate(template)}
              >
                <iframe
                  srcDoc={previewHtml}
                  title={template.name}
                  style={{
                    width: "210mm",
                    height: "297mm",
                    border: "none",
                    transform: "scale(0.42)",
                    transformOrigin: "top left",
                    pointerEvents: "none",
                  }}
                  sandbox=""
                />
                {/* Hover overlay */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "rgba(0,0,0,0)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "background 0.2s ease",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(0,0,0,0.35)";
                    const icon = e.currentTarget.querySelector(".hover-icon") as HTMLElement;
                    if (icon) icon.style.opacity = "1";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(0,0,0,0)";
                    const icon = e.currentTarget.querySelector(".hover-icon") as HTMLElement;
                    if (icon) icon.style.opacity = "0";
                  }}
                >
                  <div
                    className="hover-icon"
                    style={{
                      opacity: 0,
                      transition: "opacity 0.2s ease",
                      background: "white",
                      borderRadius: "var(--radius-sm)",
                      padding: "10px 20px",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "#0f172a",
                      boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
                    }}
                  >
                    <Eye className="w-4 h-4" /> Preview
                  </div>
                </div>
              </div>

              {/* Info + actions */}
              <div style={{ padding: "16px 20px 20px" }}>
                <h3 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "4px" }}>
                  {template.name}
                </h3>
                <p
                  style={{
                    fontSize: "12px",
                    color: "var(--color-text-muted)",
                    lineHeight: 1.5,
                    marginBottom: "14px",
                    minHeight: "36px",
                  }}
                >
                  {template.description}
                </p>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    className={`btn ${isSelected ? "btn-primary" : "btn-secondary"}`}
                    onClick={() => handleSelect(template.id)}
                    style={{ flex: 1, fontSize: "12px", padding: "8px 12px" }}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Selected
                      </>
                    ) : (
                      "Use This Template"
                    )}
                  </button>
                  <button
                    className="btn btn-ghost"
                    onClick={() => handleDownloadPreview(template.id)}
                    disabled={downloading === template.id}
                    title="Download a sample PDF"
                    style={{ padding: "8px 10px" }}
                  >
                    {downloading === template.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full-screen preview modal */}
      {previewTemplate && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(0,0,0,0.7)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "32px",
          }}
          onClick={() => setPreviewTemplate(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "var(--color-surface)",
              borderRadius: "var(--radius-lg)",
              overflow: "hidden",
              maxWidth: "900px",
              width: "100%",
              maxHeight: "90vh",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 32px 64px rgba(0,0,0,0.3)",
            }}
          >
            {/* Modal header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "16px 24px",
                borderBottom: "1px solid var(--color-border)",
              }}
            >
              <div>
                <h2 style={{ fontSize: "18px", fontWeight: 600 }}>{previewTemplate.name}</h2>
                <p style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>
                  {previewTemplate.description}
                </p>
              </div>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <button
                  className={`btn ${selected === previewTemplate.id ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => handleSelect(previewTemplate.id)}
                  style={{ fontSize: "12px", padding: "8px 16px" }}
                >
                  {selected === previewTemplate.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Selected
                    </>
                  ) : (
                    "Use This Template"
                  )}
                </button>
                <button
                  className="btn btn-ghost"
                  onClick={() => setPreviewTemplate(null)}
                  style={{ padding: "8px" }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            {/* Modal body — full-size preview */}
            <div
              style={{
                flex: 1,
                overflow: "auto",
                display: "flex",
                justifyContent: "center",
                padding: "24px",
                background: "var(--color-bg)",
              }}
            >
              <iframe
                srcDoc={renderResumeHtml(previewTemplate.id, previewResume)}
                title={`${previewTemplate.name} preview`}
                style={{
                  width: "210mm",
                  height: "297mm",
                  border: "1px solid var(--color-border)",
                  borderRadius: "4px",
                  boxShadow: "0 4px 24px rgba(0,0,0,0.1)",
                  background: "#fff",
                  flexShrink: 0,
                }}
                sandbox=""
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
