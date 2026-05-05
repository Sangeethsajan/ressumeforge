import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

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
    const baseResumeId = formData.get("baseResumeId") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    if (!baseResumeId) {
      return NextResponse.json({ error: "Base resume ID required" }, { status: 400 });
    }

    // Validate file type
    const fileName = file.name.toLowerCase();
    if (!fileName.endsWith(".docx")) {
      return NextResponse.json(
        { error: "Only DOCX files are supported for templates" },
        { status: 400 }
      );
    }

    // Upload to storage using service client (bypasses RLS)
    const serviceClient = await createServiceClient();
    const buffer = Buffer.from(await file.arrayBuffer());
    const fileExt = file.name.split(".").pop();
    const storagePath = `${user.id}/templates/${Math.random().toString(36).substring(2)}.${fileExt}`;

    const { error: uploadError } = await serviceClient.storage
      .from("resumes")
      .upload(storagePath, buffer, {
        upsert: true,
        contentType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });

    if (uploadError) {
      console.error("Storage upload error:", uploadError);
      return NextResponse.json(
        { error: "Failed to upload template file" },
        { status: 500 }
      );
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = serviceClient.storage.from("resumes").getPublicUrl(storagePath);

    // Update base_resumes with template URL (using service client to bypass RLS)
    const { error: updateError } = await serviceClient
      .from("base_resumes")
      .update({
        template_profile: {
          custom_template_url: publicUrl,
        },
      })
      .eq("id", baseResumeId)
      .eq("user_id", user.id); // ensure ownership

    if (updateError) {
      console.error("DB update error:", updateError);
      return NextResponse.json(
        { error: "Failed to save template reference" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      custom_template_url: publicUrl,
    });
  } catch (error) {
    console.error("Template upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload template" },
      { status: 500 }
    );
  }
}
