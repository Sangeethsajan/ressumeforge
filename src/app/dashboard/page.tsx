"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import ResumePreview from "@/components/ResumePreview";
import KeywordAnalysisCard from "@/components/KeywordAnalysis";
import type {
  ResumeData,
  KeywordAnalysis,
  CompanyInsights,
  BaseResumeRow,
} from "@/lib/types";
import { generateDocx } from "@/lib/docx-generator";
import { saveAs } from "file-saver";
import dynamic from "next/dynamic";
import { FileText, FolderOpen, Sparkles, FileEdit, Mic, Check, Save, ClipboardCheck, Lightbulb, Building } from "lucide-react";

const ResumePDFDownloadButton = dynamic(
  () => import("@/components/ResumePDFDownloadButton"),
  { 
    ssr: false, 
    loading: () => (
      <div style={{ flex: 1, display: "flex" }}>
        <button className="btn btn-primary" style={{ width: "100%" }} disabled>
          Loading PDF...
        </button>
      </div>
    ) 
  }
);

type GeneratingStage =
  | "idle"
  | "analyzing"
  | "researching"
  | "tailoring"
  | "scoring"
  | "done"
  | "error";

const STAGE_LABELS: Record<GeneratingStage, string> = {
  idle: "",
  analyzing: "Analyzing job description...",
  researching: "Researching company...",
  tailoring: "Tailoring resume sections...",
  scoring: "Calculating ATS score...",
  done: "Complete!",
  error: "Generation failed",
};

export default function WorkspacePage() {
  const supabase = createClient();

  // Base resume state
  const [baseResume, setBaseResume] = useState<ResumeData | null>(null);
  const [baseResumeRow, setBaseResumeRow] = useState<BaseResumeRow | null>(null);
  const [loadingResume, setLoadingResume] = useState(true);
  const [uploading, setUploading] = useState(false);

  // JD input state
  const [jobUrl, setJobUrl] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");
  const [companyName, setCompanyName] = useState("");

  // Generation state
  const [stage, setStage] = useState<GeneratingStage>("idle");
  const [tailoredResume, setTailoredResume] = useState<ResumeData | null>(null);
  const [keywordAnalysis, setKeywordAnalysis] = useState<KeywordAnalysis | null>(null);
  const [companyInsights, setCompanyInsights] = useState<CompanyInsights | null>(null);
  const [changesSummary, setChangesSummary] = useState("");
  const [genError, setGenError] = useState("");

  // View toggle
  const [viewMode, setViewMode] = useState<"original" | "tailored">("original");

  // Cover letter & interview prep
  const [coverLetter, setCoverLetter] = useState<string | null>(null);
  const [loadingCover, setLoadingCover] = useState(false);
  const [interviewPrep, setInterviewPrep] = useState<Record<string, unknown> | null>(null);
  const [loadingPrep, setLoadingPrep] = useState(false);

  // Save state
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // DOCX download
  const [downloadingDocx, setDownloadingDocx] = useState(false);

  // Load base resume
  const loadBaseResume = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("base_resumes")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (data) {
      setBaseResume(data.resume_data as unknown as ResumeData);
      setBaseResumeRow(data as unknown as BaseResumeRow);
    }
    setLoadingResume(false);
  }, [supabase]);

  useEffect(() => {
    loadBaseResume();
  }, [loadBaseResume]);

  // Upload handler
  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setGenError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/parse-resume", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Upload failed");
      }

      const data = await res.json();
      setBaseResume(data.resume_data);
      await loadBaseResume();
    } catch (err) {
      setGenError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  // Generate
  async function handleGenerate() {
    if (!baseResume || !jobDescription) return;

    setGenError("");
    setTailoredResume(null);
    setKeywordAnalysis(null);
    setCompanyInsights(null);
    setCoverLetter(null);
    setInterviewPrep(null);
    setSaved(false);

    // Fake staged progress for UX
    setStage("analyzing");
    const stages: GeneratingStage[] = ["researching", "tailoring", "scoring"];
    let stageIndex = 0;
    const timer = setInterval(() => {
      if (stageIndex < stages.length) {
        setStage(stages[stageIndex]);
        stageIndex++;
      }
    }, 3000);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseResume,
          jobDescription,
          customPrompt,
          jobUrl,
        }),
      });

      clearInterval(timer);

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Generation failed");
      }

      const result = await res.json();
      setTailoredResume(result.tailored_resume);
      setKeywordAnalysis(result.keyword_analysis);
      setCompanyInsights(result.company_insights);
      setChangesSummary(result.changes_summary || "");
      setViewMode("tailored");
      setStage("done");
    } catch (err) {
      clearInterval(timer);
      setGenError(err instanceof Error ? err.message : "Generation failed");
      setStage("error");
    }
  }

  // Cover letter
  async function handleCoverLetter() {
    if (!tailoredResume) return;
    setLoadingCover(true);
    try {
      const res = await fetch("/api/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tailoredResume,
          jobDescription,
          companyName: companyName || "the company",
          jobUrl,
        }),
      });
      const data = await res.json();
      setCoverLetter(data.cover_letter);
    } catch {
      setGenError("Failed to generate cover letter");
    } finally {
      setLoadingCover(false);
    }
  }

  // Interview prep
  async function handleInterviewPrep() {
    if (!tailoredResume) return;
    setLoadingPrep(true);
    try {
      const res = await fetch("/api/interview-prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tailoredResume,
          jobDescription,
          companyName: companyName || "the company",
        }),
      });
      const data = await res.json();
      setInterviewPrep(data);
    } catch {
      setGenError("Failed to generate interview prep");
    } finally {
      setLoadingPrep(false);
    }
  }

  // Save to tracker
  async function handleSave() {
    if (!tailoredResume) return;
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase.from("job_applications").insert({
        user_id: user.id,
        company_name: companyName || "Unknown Company",
        job_title: jobDescription.substring(0, 100),
        job_url: jobUrl || null,
        job_description: jobDescription,
        custom_prompt: customPrompt || null,
        tailored_resume: tailoredResume as unknown as Record<string, unknown>,
        cover_letter: coverLetter,
        keyword_analysis: keywordAnalysis as unknown as Record<string, unknown>,
        ats_score: keywordAnalysis?.match_score || null,
        company_insights: companyInsights as unknown as Record<string, unknown>,
        status: "generated",
        template_used: baseResumeRow?.template_preference || "clean_minimal",
      });

      if (error) throw error;
      setSaved(true);
    } catch {
      setGenError("Failed to save application");
    } finally {
      setSaving(false);
    }
  }

  // Download DOCX
  async function handleDownloadDocx() {
    if (!tailoredResume) return;
    setDownloadingDocx(true);
    try {
      const blob = await generateDocx(tailoredResume);
      saveAs(blob, `${tailoredResume.contact.full_name.replace(/\s+/g, "_")}_Resume.docx`);
    } catch {
      setGenError("Failed to generate DOCX file");
    } finally {
      setDownloadingDocx(false);
    }
  }

  // ─── RENDER ─────────────────────────────────────────────────

  if (loadingResume) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
        <div className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Main split layout */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: baseResume ? "1fr 1fr" : "1fr",
          flex: 1,
          overflow: "hidden",
        }}
      >
        {/* Left Panel — Resume Preview */}
        <div
          style={{
            borderRight: baseResume ? "1px solid var(--color-border)" : "none",
            overflow: "auto",
            padding: "24px",
          }}
        >
          {!baseResume ? (
            /* Upload prompt */
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                gap: "24px",
              }}
            >
              <div
                style={{
                  width: "80px",
                  height: "80px",
                  borderRadius: "var(--radius-lg)",
                  background: "var(--color-primary-dim)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--color-primary)",
                }}
              >
                <FileText className="w-8 h-8" />
              </div>
              <div style={{ textAlign: "center" }}>
                <h2 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "8px" }}>
                  Upload your base resume
                </h2>
                <p style={{ color: "var(--color-text-muted)", fontSize: "14px", maxWidth: "360px" }}>
                  Upload a PDF or DOCX file. We&apos;ll parse it and use it as the foundation for
                  tailored resumes.
                </p>
              </div>
              <label
                htmlFor="resume-upload"
                className="btn btn-primary"
                style={{ cursor: "pointer" }}
              >
                {uploading ? (
                  <>
                    <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                    Parsing resume...
                  </>
                ) : (
                  <>
                    <FolderOpen className="w-4 h-4 mr-2 inline" /> Choose File
                  </>
                )}
                <input
                  id="resume-upload"
                  type="file"
                  accept=".pdf,.docx,.doc"
                  onChange={handleUpload}
                  disabled={uploading}
                  style={{ display: "none" }}
                />
              </label>
              {genError && (
                <div style={{ padding: "10px 14px", borderRadius: "var(--radius-sm)", background: "var(--color-danger-dim)", color: "var(--color-danger)", fontSize: "13px" }}>
                  {genError}
                </div>
              )}
            </div>
          ) : (
            /* Resume preview */
            <div>
              {/* Toggle bar */}
              {tailoredResume && (
                <div
                  style={{
                    display: "flex",
                    gap: "4px",
                    marginBottom: "20px",
                    padding: "3px",
                    background: "var(--color-bg)",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--color-border)",
                  }}
                >
                  <button
                    onClick={() => setViewMode("original")}
                    className="btn"
                    style={{
                      flex: 1,
                      padding: "6px",
                      fontSize: "12px",
                      background:
                        viewMode === "original" ? "var(--color-surface)" : "transparent",
                      color:
                        viewMode === "original"
                          ? "var(--color-text)"
                          : "var(--color-text-muted)",
                      borderRadius: "6px",
                    }}
                  >
                    Original
                  </button>
                  <button
                    onClick={() => setViewMode("tailored")}
                    className="btn"
                    style={{
                      flex: 1,
                      padding: "6px",
                      fontSize: "12px",
                      background:
                        viewMode === "tailored" ? "var(--color-surface)" : "transparent",
                      color:
                        viewMode === "tailored"
                          ? "var(--color-text)"
                          : "var(--color-text-muted)",
                      borderRadius: "6px",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: "6px"
                    }}
                  >
                    Tailored <Sparkles className="w-3 h-3" />
                  </button>
                </div>
              )}

              <ResumePreview
                resume={
                  viewMode === "tailored" && tailoredResume
                    ? tailoredResume
                    : baseResume
                }
              />
            </div>
          )}
        </div>

        {/* Right Panel — JD Input + Results */}
        {baseResume && (
          <div style={{ overflow: "auto", padding: "24px" }}>
            {/* Job URL */}
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: 500, marginBottom: "6px", color: "var(--color-text-muted)" }}>
                Job URL (optional)
              </label>
              <input
                className="input"
                placeholder="https://company.com/careers/..."
                value={jobUrl}
                onChange={(e) => setJobUrl(e.target.value)}
              />
            </div>

            {/* Company Name */}
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: 500, marginBottom: "6px", color: "var(--color-text-muted)" }}>
                Company Name
              </label>
              <input
                className="input"
                placeholder="Google, Stripe, etc."
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>

            {/* Job Description */}
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: 500, marginBottom: "6px", color: "var(--color-text-muted)" }}>
                Job Description *
              </label>
              <textarea
                className="input"
                placeholder="Paste the full job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={8}
                style={{ minHeight: "160px" }}
              />
            </div>

            {/* Custom Prompt */}
            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: 500, marginBottom: "6px", color: "var(--color-text-muted)" }}>
                Custom Instructions (optional)
              </label>
              <textarea
                className="input"
                placeholder='"Emphasize ML experience", "Keep it to 1 page", ...'
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                rows={3}
              />
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              className="btn btn-primary"
              disabled={stage !== "idle" && stage !== "done" && stage !== "error" || !jobDescription}
              style={{ width: "100%", padding: "12px", fontSize: "15px", marginBottom: "20px" }}
            >
              {stage !== "idle" && stage !== "done" && stage !== "error" ? (
                <>
                  <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                  {STAGE_LABELS[stage]}
                </>
              ) : (
                <><Sparkles className="w-4 h-4 inline mr-2" /> Generate Tailored Resume</>
              )}
            </button>

            {/* Error */}
            {genError && (
              <div
                className="animate-fade-in"
                style={{
                  padding: "10px 14px",
                  borderRadius: "var(--radius-sm)",
                  background: "var(--color-danger-dim)",
                  color: "var(--color-danger)",
                  fontSize: "13px",
                  marginBottom: "16px",
                }}
              >
                {genError}
              </div>
            )}

            {/* Results */}
            {keywordAnalysis && (
              <div className="animate-slide-up" style={{ marginBottom: "20px" }}>
                <div className="card" style={{ padding: "20px" }}>
                  <KeywordAnalysisCard analysis={keywordAnalysis} />
                </div>
              </div>
            )}

            {changesSummary && (
              <div className="card animate-slide-up" style={{ padding: "16px", marginBottom: "20px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: 500, color: "var(--color-text-muted)", marginBottom: "6px" }}>
                  <FileEdit className="w-4 h-4" /> Changes Summary
                </div>
                <p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>{changesSummary}</p>
              </div>
            )}

            {/* Action buttons */}
            {tailoredResume && (
              <div className="animate-slide-up" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <div style={{ display: "flex", gap: "8px" }}>
                  <ResumePDFDownloadButton resume={tailoredResume} />

                  <button
                    onClick={handleDownloadDocx}
                    className="btn btn-primary"
                    disabled={downloadingDocx}
                    style={{ flex: 1 }}
                  >
                    {downloadingDocx ? "Preparing..." : <><FileEdit className="w-4 h-4 inline mr-2" /> Download DOCX</>}
                  </button>
                </div>

                <button
                  onClick={handleCoverLetter}
                  className="btn btn-secondary"
                  disabled={loadingCover}
                  style={{ width: "100%" }}
                >
                  {loadingCover ? (
                    <>
                      <div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
                      Generating...
                    </>
                  ) : (
                    <><FileEdit className="w-4 h-4 inline mr-2" /> Generate Cover Letter</>
                  )}
                </button>

                <button
                  onClick={handleInterviewPrep}
                  className="btn btn-secondary"
                  disabled={loadingPrep}
                  style={{ width: "100%" }}
                >
                  {loadingPrep ? (
                    <>
                      <div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
                      Generating...
                    </>
                  ) : (
                    <><Mic className="w-4 h-4 inline mr-2" /> Interview Prep</>
                  )}
                </button>

                <button
                  onClick={handleSave}
                  className="btn btn-secondary"
                  disabled={saving || saved}
                  style={{ width: "100%" }}
                >
                  {saved ? <><Check className="w-4 h-4 inline mr-2" /> Saved to Tracker</> : saving ? "Saving..." : <><Save className="w-4 h-4 inline mr-2" /> Save to Tracker</>}
                </button>
              </div>
            )}

            {/* Cover Letter Result */}
            {coverLetter && (
              <div className="card animate-slide-up" style={{ padding: "20px", marginTop: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <h3 style={{ fontSize: "14px", fontWeight: 600 }}>Cover Letter</h3>
                  <button
                    className="btn btn-ghost"
                    onClick={() => navigator.clipboard.writeText(coverLetter)}
                    style={{ fontSize: "12px" }}
                  >
                    <ClipboardCheck className="w-3 h-3 inline mr-1" /> Copy
                  </button>
                </div>
                <div style={{ fontSize: "13px", lineHeight: 1.7, color: "var(--color-text-muted)", whiteSpace: "pre-wrap" }}>
                  {coverLetter}
                </div>
              </div>
            )}

            {/* Interview Prep Result */}
            {interviewPrep && (
              <div className="card animate-slide-up" style={{ padding: "20px", marginTop: "20px" }}>
                <h3 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "16px" }}>Interview Prep</h3>

                {/* Technical */}
                {(interviewPrep as { technical_questions?: Array<{ question: string; suggested_approach: string }> }).technical_questions && (
                  <div style={{ marginBottom: "16px" }}>
                    <h4 style={{ fontSize: "12px", fontWeight: 500, color: "var(--color-primary)", marginBottom: "8px" }}>
                      Technical Questions
                    </h4>
                    {(interviewPrep as { technical_questions: Array<{ question: string; suggested_approach: string }> }).technical_questions.map(
                      (q: { question: string; suggested_approach: string }, i: number) => (
                        <div key={i} style={{ marginBottom: "12px" }}>
                          <div style={{ fontWeight: 500, fontSize: "13px", marginBottom: "4px" }}>
                            {i + 1}. {q.question}
                          </div>
                          <div style={{ display: "flex", gap: "6px", fontSize: "12px", color: "var(--color-text-muted)", paddingLeft: "16px" }}>
                            <Lightbulb className="w-4 h-4 flex-shrink-0" /> <span>{q.suggested_approach}</span>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}

                {/* Behavioral */}
                {(interviewPrep as { behavioral_questions?: Array<{ question: string; suggested_approach: string }> }).behavioral_questions && (
                  <div style={{ marginBottom: "16px" }}>
                    <h4 style={{ fontSize: "12px", fontWeight: 500, color: "var(--color-accent)", marginBottom: "8px" }}>
                      Behavioral Questions
                    </h4>
                    {(interviewPrep as { behavioral_questions: Array<{ question: string; suggested_approach: string }> }).behavioral_questions.map(
                      (q: { question: string; suggested_approach: string }, i: number) => (
                        <div key={i} style={{ marginBottom: "12px" }}>
                          <div style={{ fontWeight: 500, fontSize: "13px", marginBottom: "4px" }}>
                            {i + 1}. {q.question}
                          </div>
                          <div style={{ display: "flex", gap: "6px", fontSize: "12px", color: "var(--color-text-muted)", paddingLeft: "16px" }}>
                            <Lightbulb className="w-4 h-4 flex-shrink-0" /> <span>{q.suggested_approach}</span>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}

                {/* Questions to Ask */}
                {(interviewPrep as { questions_to_ask?: string[] }).questions_to_ask && (
                  <div>
                    <h4 style={{ fontSize: "12px", fontWeight: 500, color: "var(--color-warning)", marginBottom: "8px" }}>
                      Questions to Ask
                    </h4>
                    <ul style={{ paddingLeft: "18px", fontSize: "13px", color: "var(--color-text-muted)" }}>
                      {(interviewPrep as { questions_to_ask: string[] }).questions_to_ask.map((q: string, i: number) => (
                        <li key={i} style={{ marginBottom: "4px" }}>
                          {q}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Company Insights Footer */}
      {companyInsights && (
        <div
          className="animate-slide-up"
          style={{
            borderTop: "1px solid var(--color-border)",
            padding: "16px 24px",
            background: "var(--color-surface)",
          }}
        >
          <h3 style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", fontWeight: 600, marginBottom: "8px" }}>
            <Building className="w-4 h-4" /> Company Insights
          </h3>
          <p style={{ fontSize: "13px", color: "var(--color-text-muted)", marginBottom: "8px" }}>
            {companyInsights.summary}
          </p>
          {companyInsights.tech_stack?.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginBottom: "4px" }}>
              <span style={{ fontSize: "12px", fontWeight: 500, color: "var(--color-text-dim)", marginRight: "4px" }}>Tech:</span>
              {companyInsights.tech_stack.map((t) => (
                <span key={t} className="badge badge-primary" style={{ fontSize: "10px" }}>
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
