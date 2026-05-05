import { NextRequest, NextResponse } from "next/server";
import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { ResumeDocument } from "@/lib/pdf-templates";

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const { templateId, resumeData } = await req.json();

    if (!templateId || !resumeData) {
      return NextResponse.json(
        { error: "templateId and resumeData are required" },
        { status: 400 }
      );
    }

    const buffer = await renderToBuffer(
      <ResumeDocument templateId={templateId} resume={resumeData} />
    );

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "attachment; filename=resume.pdf",
      },
    });
  } catch (err) {
    console.error("PDF conversion error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Conversion failed" },
      { status: 500 }
    );
  }
}
