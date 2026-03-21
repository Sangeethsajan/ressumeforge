"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Hammer } from "lucide-react";

type Stage = "email" | "sending" | "otp" | "verifying" | "error";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [stage, setStage] = useState<Stage>("email");
  const [error, setError] = useState("");

  const supabase = createClient();

  async function handleSendOTP(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setStage("sending");

    try {
      // Check allowlist first
      const { data: allowed } = await supabase
        .from("allowed_users")
        .select("id")
        .eq("email", email.toLowerCase().trim())
        .single();

      if (!allowed) {
        setError("You don't have access. Contact the admin.");
        setStage("error");
        return;
      }

      // Send OTP
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: email.toLowerCase().trim(),
        options: {
          shouldCreateUser: true,
        },
      });

      if (authError) {
        setError(authError.message);
        setStage("error");
        return;
      }

      setStage("otp");
    } catch {
      setError("Something went wrong. Please try again.");
      setStage("error");
    }
  }

  async function handleVerifyOTP(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setStage("verifying");

    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: email.toLowerCase().trim(),
        token: otp,
        type: "email",
      });

      if (verifyError) {
        setError(verifyError.message);
        setStage("otp");
        return;
      }

      // Redirect to dashboard
      window.location.href = "/dashboard";
    } catch {
      setError("Verification failed. Please try again.");
      setStage("otp");
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        background:
          "radial-gradient(ellipse at 50% 0%, rgba(124,92,252,0.08) 0%, transparent 60%), var(--color-bg)",
      }}
    >
      <div
        className="animate-fade-in"
        style={{
          width: "100%",
          maxWidth: "420px",
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "8px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "var(--radius-sm)",
                background:
                  "linear-gradient(135deg, var(--color-primary), var(--color-accent))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
              }}
            >
              <Hammer className="w-5 h-5" />
            </div>
            <h1
              style={{
                fontSize: "24px",
                fontWeight: 700,
                letterSpacing: "-0.5px",
              }}
            >
              Resume<span className="gradient-text">Forge</span>
            </h1>
          </div>
          <p
            style={{
              color: "var(--color-text-muted)",
              fontSize: "14px",
            }}
          >
            AI-powered resume tailoring
          </p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: "32px" }}>
          {stage === "email" || stage === "sending" || stage === "error" ? (
            <form onSubmit={handleSendOTP}>
              <h2
                style={{
                  fontSize: "18px",
                  fontWeight: 600,
                  marginBottom: "8px",
                }}
              >
                Sign in
              </h2>
              <p
                style={{
                  color: "var(--color-text-muted)",
                  fontSize: "14px",
                  marginBottom: "24px",
                }}
              >
                Enter your email to receive a verification code
              </p>

              <div style={{ marginBottom: "16px" }}>
                <label
                  htmlFor="email"
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: 500,
                    color: "var(--color-text-muted)",
                    marginBottom: "6px",
                  }}
                >
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  className="input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (stage === "error") setStage("email");
                  }}
                  required
                  autoFocus
                  disabled={stage === "sending"}
                />
              </div>

              {error && (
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
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={stage === "sending" || !email}
                style={{ width: "100%" }}
              >
                {stage === "sending" ? (
                  <>
                    <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                    Sending code...
                  </>
                ) : (
                  "Continue with Email"
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP}>
              <h2
                style={{
                  fontSize: "18px",
                  fontWeight: 600,
                  marginBottom: "8px",
                }}
              >
                Check your email
              </h2>
              <p
                style={{
                  color: "var(--color-text-muted)",
                  fontSize: "14px",
                  marginBottom: "24px",
                }}
              >
                We sent a code to{" "}
                <span style={{ color: "var(--color-text)" }}>{email}</span>
              </p>

              <div style={{ marginBottom: "16px" }}>
                <label
                  htmlFor="otp"
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: 500,
                    color: "var(--color-text-muted)",
                    marginBottom: "6px",
                  }}
                >
                  Verification code
                </label>
                <input
                  id="otp"
                  type="text"
                  className="input"
                  placeholder="Enter 8-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  autoFocus
                  maxLength={8}
                  disabled={stage === "verifying"}
                  style={{
                    letterSpacing: "4px",
                    textAlign: "center",
                    fontSize: "20px",
                    fontFamily: "var(--font-mono)",
                  }}
                />
              </div>

              {error && (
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
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={stage === "verifying" || otp.length < 8}
                style={{ width: "100%", marginBottom: "12px" }}
              >
                {stage === "verifying" ? (
                  <>
                    <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                    Verifying...
                  </>
                ) : (
                  "Verify & Sign In"
                )}
              </button>

              <button
                type="button"
                className="btn btn-ghost"
                style={{ width: "100%", fontSize: "13px" }}
                onClick={() => {
                  setStage("email");
                  setOtp("");
                  setError("");
                }}
              >
                ← Use a different email
              </button>
            </form>
          )}
        </div>

        <p
          style={{
            textAlign: "center",
            marginTop: "20px",
            fontSize: "12px",
            color: "var(--color-text-dim)",
          }}
        >
          Only pre-approved accounts can sign in
        </p>
      </div>
    </div>
  );
}
