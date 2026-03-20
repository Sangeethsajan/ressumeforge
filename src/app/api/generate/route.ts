import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateTailoredResume } from "@/lib/claude";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { baseResume, jobDescription, customPrompt, jobUrl } = body;

    if (!baseResume || !jobDescription) {
      return NextResponse.json(
        { error: "Base resume and job description are required" },
        { status: 400 }
      );
    }

    // Rate limiting: max 20 per day
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { count } = await supabase
      .from("job_applications")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", today.toISOString());

    if (count && count >= 20) {
      return NextResponse.json(
        { error: "Daily generation limit reached (20/day)" },
        { status: 429 }
      );
    }

    const result = await generateTailoredResume(
      baseResume,
      jobDescription,
      customPrompt,
      jobUrl
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: "Failed to generate tailored resume" },
      { status: 500 }
    );
  }
}
