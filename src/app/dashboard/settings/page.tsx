"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { BaseResumeRow, ProfileRow } from "@/lib/types";
import { ContactOverrides, ContactLink } from "@/lib/contact-overrides";
import { FileText, FolderOpen, Plus, Trash2, Save, Link, User, Mail, Phone, MapPin } from "lucide-react";

export default function SettingsPage() {
  const supabase = createClient();
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [baseResume, setBaseResume] = useState<BaseResumeRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Contact overrides
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactLocation, setContactLocation] = useState("");
  const [contactLinks, setContactLinks] = useState<ContactLink[]>([]);
  const [savingContact, setSavingContact] = useState(false);

  const loadData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const [profileRes, resumeRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("base_resumes").select("*").eq("user_id", user.id).single(),
    ]);

    if (profileRes.data) {
      setProfile(profileRes.data as unknown as ProfileRow);
    }
    if (resumeRes.data) {
      setBaseResume(resumeRes.data as unknown as BaseResumeRow);
    }

    // Load contact overrides from DB
    const overrides = (profileRes.data?.contact_overrides ?? {}) as Partial<ContactOverrides>;
    setContactName(overrides.full_name ?? "");
    setContactEmail(overrides.email ?? "");
    setContactPhone(overrides.phone ?? "");
    setContactLocation(overrides.location ?? "");
    setContactLinks(overrides.links?.length ? overrides.links : []);

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSaveContact(e: React.FormEvent) {
    e.preventDefault();
    setSavingContact(true);
    setError("");
    setSuccess("");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSavingContact(false); return; }

    const overrides: ContactOverrides = {
      full_name: contactName,
      email: contactEmail,
      phone: contactPhone,
      location: contactLocation,
      links: contactLinks.filter((l) => l.text.trim() || l.url.trim()),
    };

    const { error: saveError } = await supabase
      .from("profiles")
      .update({ contact_overrides: overrides, updated_at: new Date().toISOString() })
      .eq("id", user.id);

    if (saveError) {
      setError("Failed to save contact info.");
    } else {
      setSuccess("Contact info saved!");
      setTimeout(() => setSuccess(""), 3000);
    }
    setSavingContact(false);
  }

  function addLink() {
    if (contactLinks.length >= 3) return;
    setContactLinks([...contactLinks, { text: "", url: "" }]);
  }

  function updateLink(index: number, field: "text" | "url", value: string) {
    const updated = [...contactLinks];
    updated[index] = { ...updated[index], [field]: value };
    setContactLinks(updated);
  }

  function removeLink(index: number) {
    setContactLinks(contactLinks.filter((_, i) => i !== index));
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
    if (!confirm("Delete your account and all data? This cannot be undone.")) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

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

  const labelStyle = {
    display: "block" as const,
    fontSize: "13px",
    fontWeight: 500 as const,
    color: "var(--color-text-muted)",
    marginBottom: "6px",
  };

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

      {/* Resume Contact Info */}
      <div className="card" style={{ marginBottom: "24px" }}>
        <h2 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "4px" }}>
          Resume Contact Info
        </h2>
        <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginBottom: "16px" }}>
          This information will appear in the header of your downloaded resumes.
        </p>
        <form onSubmit={handleSaveContact}>
          {/* Name */}
          <div style={{ marginBottom: "12px" }}>
            <label style={labelStyle}>
              <User className="w-3.5 h-3.5 inline mr-1" style={{ verticalAlign: "-2px" }} />
              Full Name
            </label>
            <input
              className="input"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="e.g. Alex Johnson"
            />
          </div>

          {/* Email */}
          <div style={{ marginBottom: "12px" }}>
            <label style={labelStyle}>
              <Mail className="w-3.5 h-3.5 inline mr-1" style={{ verticalAlign: "-2px" }} />
              Email
            </label>
            <input
              className="input"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="e.g. alex@example.com"
            />
          </div>

          {/* Phone */}
          <div style={{ marginBottom: "12px" }}>
            <label style={labelStyle}>
              <Phone className="w-3.5 h-3.5 inline mr-1" style={{ verticalAlign: "-2px" }} />
              Phone
            </label>
            <input
              className="input"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="e.g. +1 (555) 123-4567"
            />
          </div>

          {/* Location */}
          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>
              <MapPin className="w-3.5 h-3.5 inline mr-1" style={{ verticalAlign: "-2px" }} />
              Location
            </label>
            <input
              className="input"
              value={contactLocation}
              onChange={(e) => setContactLocation(e.target.value)}
              placeholder="e.g. San Francisco, CA"
            />
          </div>

          {/* Custom Links */}
          <div style={{ marginBottom: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <label style={{ ...labelStyle, marginBottom: 0 }}>
                <Link className="w-3.5 h-3.5 inline mr-1" style={{ verticalAlign: "-2px" }} />
                Custom Links (max 3)
              </label>
              {contactLinks.length < 3 && (
                <button
                  type="button"
                  onClick={addLink}
                  className="btn btn-ghost"
                  style={{ padding: "4px 8px", fontSize: "12px" }}
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              )}
            </div>
            <p style={{ fontSize: "11px", color: "var(--color-text-dim)", marginBottom: "8px" }}>
              Add links like LinkedIn, GitHub, Portfolio — the text you enter is what appears on the resume.
            </p>
            {contactLinks.map((link, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: "8px",
                  marginBottom: "8px",
                  alignItems: "center",
                }}
              >
                <input
                  className="input"
                  value={link.text}
                  onChange={(e) => updateLink(i, "text", e.target.value)}
                  placeholder="Display text (e.g. linkedin.com/in/alex)"
                  style={{ flex: 1 }}
                />
                <input
                  className="input"
                  value={link.url}
                  onChange={(e) => updateLink(i, "url", e.target.value)}
                  placeholder="URL (e.g. https://linkedin.com/in/alex)"
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  onClick={() => removeLink(i)}
                  className="btn btn-ghost"
                  style={{ padding: "8px", color: "var(--color-danger)", flexShrink: 0 }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={savingContact}
            style={{ width: "100%" }}
          >
            <Save className="w-4 h-4" />
            {savingContact ? "Saving..." : "Save Contact Info"}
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
          Delete Account &amp; All Data
        </button>
      </div>
    </div>
  );
}
