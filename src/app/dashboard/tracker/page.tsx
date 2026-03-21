"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import ResumePreview from "@/components/ResumePreview";
import KeywordAnalysisCard from "@/components/KeywordAnalysis";
import type {
  JobApplicationRow,
  ApplicationStatus,
  ResumeData,
  KeywordAnalysis,
} from "@/lib/types";
import { ClipboardList, Link as LinkIcon, Trash2 } from "lucide-react";

const STATUS_OPTIONS: ApplicationStatus[] = [
  "draft",
  "generated",
  "applied",
  "interviewing",
  "offer",
  "rejected",
  "withdrawn",
];

export default function TrackerPage() {
  const supabase = createClient();
  const [applications, setApplications] = useState<JobApplicationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<ApplicationStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadApplications = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    let query = supabase
      .from("job_applications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (filter !== "all") {
      query = query.eq("status", filter);
    }

    const { data } = await query;
    setApplications((data || []) as unknown as JobApplicationRow[]);
    setLoading(false);
  }, [supabase, filter]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  async function updateStatus(id: string, status: ApplicationStatus) {
    await supabase
      .from("job_applications")
      .update({
        status,
        applied_date: status === "applied" ? new Date().toISOString().split("T")[0] : undefined,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status } : app))
    );
  }

  async function deleteApplication(id: string) {
    if (!confirm("Delete this application?")) return;
    await supabase.from("job_applications").delete().eq("id", id);
    setApplications((prev) => prev.filter((app) => app.id !== id));
    if (expandedId === id) setExpandedId(null);
  }

  const filtered = applications.filter((app) => {
    if (search) {
      const q = search.toLowerCase();
      return (
        app.company_name.toLowerCase().includes(q) ||
        app.job_title.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Stats
  const stats = applications.reduce(
    (acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1;
      acc.total++;
      return acc;
    },
    { total: 0 } as Record<string, number>
  );

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
        <div className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  return (
    <div style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "24px" }}>
        Application Tracker
      </h1>

      {/* Stats */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "24px",
        }}
      >
        {[
          { label: "Total", value: stats.total, color: "var(--color-text)" },
          { label: "Applied", value: stats.applied || 0, color: "var(--color-warning)" },
          { label: "Interviewing", value: stats.interviewing || 0, color: "#3399ff" },
          { label: "Offers", value: stats.offer || 0, color: "var(--color-success)" },
          { label: "Rejected", value: stats.rejected || 0, color: "var(--color-danger)" },
        ].map((s) => (
          <div
            key={s.label}
            className="card"
            style={{ padding: "12px 20px", minWidth: "100px", textAlign: "center" }}
          >
            <div style={{ fontSize: "22px", fontWeight: 700, color: s.color }}>
              {s.value}
            </div>
            <div style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div
        style={{
          display: "flex",
          gap: "12px",
          marginBottom: "20px",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <select
          className="input"
          value={filter}
          onChange={(e) => setFilter(e.target.value as ApplicationStatus | "all")}
          style={{ width: "auto", minWidth: "140px" }}
        >
          <option value="all">All Status</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>

        <input
          className="input"
          placeholder="Search company or title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, maxWidth: "300px" }}
        />
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div
          className="card"
          style={{
            padding: "48px",
            textAlign: "center",
            color: "var(--color-text-muted)",
          }}
        >
          <ClipboardList className="w-10 h-10 mx-auto text-muted mb-3" />
          <p>No applications yet. Generate a tailored resume from the Workspace to get started!</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {filtered.map((app) => (
            <div key={app.id}>
              {/* Row */}
              <div
                className="card card-hover"
                onClick={() =>
                  setExpandedId(expandedId === app.id ? null : app.id)
                }
                style={{
                  padding: "16px 20px",
                  cursor: "pointer",
                  display: "grid",
                  gridTemplateColumns: "1fr auto auto auto",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: "14px" }}>
                    {app.company_name}
                  </div>
                  <div style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
                    {app.job_title}
                  </div>
                </div>

                {app.ats_score !== null && (
                  <span
                    style={{
                      fontWeight: 600,
                      fontSize: "14px",
                      color:
                        app.ats_score >= 80
                          ? "var(--color-success)"
                          : app.ats_score >= 60
                          ? "var(--color-warning)"
                          : "var(--color-danger)",
                    }}
                  >
                    {app.ats_score}%
                  </span>
                )}

                <span className={`badge status-${app.status}`}>
                  {app.status}
                </span>

                <span style={{ fontSize: "12px", color: "var(--color-text-dim)" }}>
                  {new Date(app.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>

              {/* Expanded */}
              {expandedId === app.id && (
                <div
                  className="card animate-fade-in"
                  style={{
                    padding: "20px",
                    marginTop: "-1px",
                    borderTop: "none",
                    borderTopLeftRadius: 0,
                    borderTopRightRadius: 0,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      marginBottom: "16px",
                      flexWrap: "wrap",
                    }}
                  >
                    <select
                      className="input"
                      value={app.status}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        updateStatus(app.id, e.target.value as ApplicationStatus)
                      }
                      style={{ width: "auto", minWidth: "140px" }}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </option>
                      ))}
                    </select>

                    {app.job_url && (
                      <a
                        href={app.job_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                        style={{ fontSize: "12px", display: "flex", alignItems: "center" }}
                      >
                        <LinkIcon className="w-4 h-4 mr-2 inline" /> Job Post
                      </a>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteApplication(app.id);
                      }}
                      className="btn btn-danger"
                      style={{ fontSize: "12px", marginLeft: "auto", display: "flex", alignItems: "center" }}
                    >
                      <Trash2 className="w-4 h-4 mr-2 inline" /> Delete
                    </button>
                  </div>

                  {/* Preview */}
                  {app.tailored_resume && (
                    <div style={{ marginBottom: "16px" }}>
                      <h4
                        style={{
                          fontSize: "13px",
                          fontWeight: 600,
                          marginBottom: "12px",
                          color: "var(--color-primary)",
                        }}
                      >
                        Tailored Resume
                      </h4>
                      <ResumePreview
                        resume={app.tailored_resume as unknown as ResumeData}
                        compact
                      />
                    </div>
                  )}

                  {/* Keyword Analysis */}
                  {app.keyword_analysis && (
                    <div className="card" style={{ padding: "16px", marginBottom: "16px" }}>
                      <KeywordAnalysisCard
                        analysis={app.keyword_analysis as unknown as KeywordAnalysis}
                      />
                    </div>
                  )}

                  {/* Cover Letter */}
                  {app.cover_letter && (
                    <div style={{ marginBottom: "16px" }}>
                      <h4 style={{ fontSize: "13px", fontWeight: 600, marginBottom: "8px" }}>
                        Cover Letter
                      </h4>
                      <div
                        style={{
                          fontSize: "13px",
                          lineHeight: 1.7,
                          color: "var(--color-text-muted)",
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {app.cover_letter}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
