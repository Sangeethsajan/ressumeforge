"use client";

import type { KeywordAnalysis } from "@/lib/types";
import { Check, X, Lightbulb } from "lucide-react";

export default function KeywordAnalysisCard({
  analysis,
}: {
  analysis: KeywordAnalysis;
}) {
  const { match_score, matched_keywords, missing_keywords, added_keywords, suggestions } =
    analysis;

  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Score */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "8px",
          }}
        >
          <span style={{ fontSize: "13px", fontWeight: 500 }}>ATS Match Score</span>
          <span
            style={{
              fontSize: "20px",
              fontWeight: 700,
              color:
                match_score >= 80
                  ? "var(--color-success)"
                  : match_score >= 60
                  ? "var(--color-warning)"
                  : "var(--color-danger)",
            }}
          >
            {match_score}%
          </span>
        </div>
        {/* Progress bar */}
        <div
          style={{
            width: "100%",
            height: "6px",
            borderRadius: "3px",
            background: "var(--color-border)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${match_score}%`,
              height: "100%",
              borderRadius: "3px",
              background:
                match_score >= 80
                  ? "var(--color-success)"
                  : match_score >= 60
                  ? "var(--color-warning)"
                  : "var(--color-danger)",
              transition: "width 1s ease-out",
            }}
          />
        </div>
      </div>

      {/* Matched */}
      {matched_keywords.length > 0 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", fontWeight: 500, marginBottom: "6px", color: "var(--color-success)" }}>
            <Check className="w-4 h-4" /> Matched Keywords
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
            {matched_keywords.map((kw) => (
              <span key={kw} className="badge badge-success">
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Missing */}
      {missing_keywords.length > 0 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", fontWeight: 500, marginBottom: "6px", color: "var(--color-danger)" }}>
            <X className="w-4 h-4" /> Missing Keywords
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
            {missing_keywords.map((kw) => (
              <span key={kw} className="badge badge-danger">
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Added */}
      {added_keywords.length > 0 && (
        <div>
          <div style={{ fontSize: "12px", fontWeight: 500, marginBottom: "6px", color: "var(--color-primary)" }}>
            + Added Keywords
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
            {added_keywords.map((kw) => (
              <span key={kw} className="badge badge-primary">
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", fontWeight: 500, marginBottom: "6px", color: "var(--color-warning)" }}>
            <Lightbulb className="w-4 h-4" /> Suggestions
          </div>
          <ul style={{ paddingLeft: "16px", color: "var(--color-text-muted)", fontSize: "12px" }}>
            {suggestions.map((s, i) => (
              <li key={i} style={{ marginBottom: "4px" }}>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
