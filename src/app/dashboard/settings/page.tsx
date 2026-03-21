"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { BaseResumeRow, ProfileRow } from "@/lib/types";
import { FileText, FolderOpen } from "lucide-react";

export default function SettingsPage() {
  const supabase = createClient();
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [baseResume, setBaseResume] = useState<BaseResumeRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingName, setSavingName] = useState(false);
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const [profileRes, resumeRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("base_resumes").select("*").eq("user_id", user.id).single(),
    ]);

    if (profileRes.data) {
      setProfile(profileRes.data as unknown as ProfileRow);
      setFullName((profileRes.data as unknown as ProfileRow).full_name || "");
    }
    if (resumeRes.data) {
      setBaseResume(resumeRes.data as unknown as BaseResumeRow);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleUpdateName(e: React.FormEvent) {
    e.preventDefault();
    setSavingName(true);
    setError("");
    setSuccess("");

    const { error: err } = await supabase
      .from("profiles")
      .update({ full_name: fullName, updated_at: new Date().toISOString() })
      .eq("id", profile?.id);

    if (err) {
      setError("Failed to update name");
    } else {
      setSuccess("Name updated!");
      setTimeout(() => setSuccess(""), 3000);
    }
    setSavingName(false);
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    setSuccess("");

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

      setSuccess("Resume uploaded and parsed successfully!");
      setTimeout(() => setSuccess(""), 3000);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteResume() {
    if (!confirm("Delete your base resume? This cannot be undone.")) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("base_resumes").delete().eq("user_id", user.id);
    setBaseResume(null);
    setSuccess("Resume deleted");
    setTimeout(() => setSuccess(""), 3000);
  }

  async function handleDeleteAccount() {
    if (
      !confirm(
        "Delete your account and all data? This cannot be undone."
      )
    )
      return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Delete user data
    await supabase.from("job_applications").delete().eq("user_id", user.id);
    await supabase.from("base_resumes").delete().eq("user_id", user.id);
    await supabase.from("profiles").delete().eq("id", user.id);
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
        <div className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  return (
    <div style={{ padding: "24px", maxWidth: "640px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "32px" }}>
        Settings
      </h1>

      {/* Messages */}
      {error && (
        <div
          className="animate-fade-in"
          style={{
            padding: "10px 14px",
            borderRadius: "var(--radius-sm)",
            background: "var(--color-danger-dim)",
            color: "var(--color-danger)",
            fontSize: "13px",
            marginBottom: "20px",
          }}
        >
          {error}
        </div>
      )}
      {success && (
        <div
          className="animate-fade-in"
          style={{
            padding: "10px 14px",
            borderRadius: "var(--radius-sm)",
            background: "var(--color-success-dim)",
            color: "var(--color-success)",
            fontSize: "13px",
            marginBottom: "20px",
          }}
        >
          {success}
        </div>
      )}

      {/* Profile */}
      <div className="card" style={{ marginBottom: "24px" }}>
        <h2 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "16px" }}>
          Profile
        </h2>
        <form onSubmit={handleUpdateName}>
          <div style={{ marginBottom: "12px" }}>
            <label
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 500,
                color: "var(--color-text-muted)",
                marginBottom: "6px",
              }}
            >
              Email
            </label>
            <input
              className="input"
              value={profile?.email || ""}
              disabled
              style={{ opacity: 0.5 }}
            />
          </div>
          <div style={{ marginBottom: "16px" }}>
            <label
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 500,
                color: "var(--color-text-muted)",
                marginBottom: "6px",
              }}
            >
              Full Name
            </label>
            <input
              className="input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={savingName}
          >
            {savingName ? "Saving..." : "Save"}
          </button>
        </form>
      </div>

      {/* Base Resume */}
      <div className="card" style={{ marginBottom: "24px" }}>
        <h2 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "16px" }}>
          Base Resume
        </h2>

        {baseResume ? (
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "16px",
                padding: "12px 16px",
                background: "var(--color-bg)",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--color-border)",
              }}
            >
              <FileText className="w-6 h-6 text-primary" />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "14px", fontWeight: 500 }}>
                  {baseResume.original_file_name || "resume"}
                </div>
                <div style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>
                  {baseResume.original_file_type?.toUpperCase()} •{" "}
                  {new Date(baseResume.updated_at).toLocaleDateString()}
                </div>
              </div>
              <span
                className={`badge ${
                  baseResume.original_file_type === "docx"
                    ? "badge-success"
                    : "badge-primary"
                }`}
              >
                {baseResume.original_file_type === "docx"
                  ? "DOCX — exact match"
                  : "PDF — close match"}
              </span>
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <label
                htmlFor="resume-reupload"
                className="btn btn-secondary"
                style={{ cursor: "pointer", display: "flex", alignItems: "center" }}
              >
                {uploading ? "Uploading..." : <><FolderOpen className="w-4 h-4 mr-2 inline" /> Re-upload</>}
                <input
                  id="resume-reupload"
                  type="file"
                  accept=".pdf,.docx,.doc"
                  onChange={handleUpload}
                  disabled={uploading}
                  style={{ display: "none" }}
                />
              </label>
              <button
                onClick={handleDeleteResume}
                className="btn btn-ghost"
                style={{ color: "var(--color-danger)" }}
              >
                Delete Resume
              </button>
            </div>
          </div>
        ) : (
          <div>
            <p
              style={{
                color: "var(--color-text-muted)",
                fontSize: "14px",
                marginBottom: "16px",
              }}
            >
              No base resume uploaded yet. Upload a PDF or DOCX to get started.
            </p>
            <label
              htmlFor="resume-first-upload"
              className="btn btn-primary"
              style={{ cursor: "pointer", display: "flex", alignItems: "center" }}
            >
              {uploading ? "Parsing..." : <><FolderOpen className="w-4 h-4 mr-2 inline" /> Upload Resume</>}
              <input
                id="resume-first-upload"
                type="file"
                accept=".pdf,.docx,.doc"
                onChange={handleUpload}
                disabled={uploading}
                style={{ display: "none" }}
              />
            </label>
          </div>
        )}
      </div>

      {/* Danger Zone */}
      <div
        className="card"
        style={{
          borderColor: "rgba(255, 68, 102, 0.3)",
        }}
      >
        <h2
          style={{
            fontSize: "16px",
            fontWeight: 600,
            color: "var(--color-danger)",
            marginBottom: "8px",
          }}
        >
          Danger Zone
        </h2>
        <p
          style={{
            fontSize: "13px",
            color: "var(--color-text-muted)",
            marginBottom: "16px",
          }}
        >
          Permanently delete your account and all associated data.
        </p>
        <button onClick={handleDeleteAccount} className="btn btn-danger">
          Delete Account & All Data
        </button>
      </div>
    </div>
  );
}
