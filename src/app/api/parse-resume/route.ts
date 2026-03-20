import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { extractResumeText, validateResumeData } from "@/lib/resume-parser";
import { parseResumeWithClaude } from "@/lib/claude";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Validate file type
    const fileName = file.name.toLowerCase();
    if (!fileName.endsWith(".pdf") && !fileName.endsWith(".docx") && !fileName.endsWith(".doc")) {
      return NextResponse.json(
        { error: "Only PDF and DOCX files are supported" },
        { status: 400 }
      );
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size must be under 5MB" },
        { status: 400 }
      );
    }

    // Read file
    const buffer = Buffer.from(await file.arrayBuffer());

    // Extract text
    const { text, fileType } = await extractResumeText(buffer, file.name);

    if (!text || text.trim().length < 50) {
      return NextResponse.json(
        { error: "Could not extract enough text from the file. Please try a different format." },
        { status: 400 }
      );
    }

    // Parse with Claude
    const { resume_data, template_profile } = await parseResumeWithClaude(text);

    if (!validateResumeData(resume_data)) {
      return NextResponse.json(
        { error: "Failed to parse resume structure. Please try again." },
        { status: 500 }
      );
    }

    // Upload original file to Supabase Storage
    const serviceClient = await createServiceClient();
    const storagePath = `${user.id}/base-resume.${fileType === "docx" ? "docx" : "pdf"}`;

    await serviceClient.storage
      .from("resumes")
      .upload(storagePath, buffer, {
        upsert: true,
        contentType: fileType === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });

    const { data: urlData } = serviceClient.storage
      .from("resumes")
      .getPublicUrl(storagePath);

    // Upsert base resume record
    const { error: dbError } = await supabase
      .from("base_resumes")
      .upsert(
        {
          user_id: user.id,
          resume_data,
          original_file_url: urlData.publicUrl,
          original_file_name: file.name,
          original_file_type: fileType,
          template_profile,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

    if (dbError) {
      console.error("DB error:", dbError);
      return NextResponse.json(
        { error: "Failed to save resume data" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      resume_data,
      template_profile,
      file_type: fileType,
      file_name: file.name,
    });
  } catch (error) {
    console.error("Parse resume error:", error);
    return NextResponse.json(
      { error: "Failed to parse resume" },
      { status: 500 }
    );
  }
}
