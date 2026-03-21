"use client";

import { PDFDownloadLink } from "@react-pdf/renderer";
import { CleanMinimalPDF } from "@/components/PDFTemplates/CleanMinimal";
import { ResumeData } from "@/lib/types";
import { FileText } from "lucide-react";

export default function ResumePDFDownloadButton({ resume }: { resume: ResumeData }) {
  return (
    <div style={{ flex: 1, display: "flex" }}>
      <PDFDownloadLink
        document={<CleanMinimalPDF resume={resume} />}
        fileName={`${resume.contact?.full_name?.replace(/\s+/g, "_") || "Tailored"}_Resume.pdf`}
        style={{ flex: 1, textDecoration: "none", display: "flex" }}
      >
        {({ loading }) => (
          <button
            className="btn btn-primary"
            disabled={loading}
            style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
          >
            {loading ? "Preparing PDF..." : <><FileText className="w-4 h-4" /> Download PDF</>}
          </button>
        )}
      </PDFDownloadLink>
    </div>
  );
}
