import Anthropic from "@anthropic-ai/sdk";
import type { ResumeData, GenerationResult, InterviewPrep } from "./types";

const anthropic = new Anthropic();

// ─── System Prompts ─────────────────────────────────────────

const RESUME_TAILOR_PROMPT = `You are an expert resume writer and ATS optimization specialist. Your task is to act strictly as a CONTENT EDITOR to tailor a base resume to perfectly match a specific job description.

CRITICAL RULES FOR STRUCTURE AND FORMATTING:
- DO NOT change the top-level section ordering or structure of the base resume JSON.
- DO NOT rename, add, or remove section headers or keys. 
- Keep sections exactly in the order they appear in the original resume JSON. 
- You must preserve the semantic structure perfectly so the UI renders exactly the same, just with updated words.

INSTRUCTIONS:
1. Analyze the job description to identify:
   - Required and preferred skills
   - Key responsibilities and expectations
   - Industry-specific terminology and keywords

2. If a job URL or company URL is provided, use web search to research the role context.

3. Edit the existing resume content following these ATS optimization rules:
   - You are highly encouraged to REWRITE existing sentences, words, objectives, and responsibilities to match keywords from the JD.
   - Mirror exact keywords and phrases from the JD (e.g., if JD says "CI/CD pipelines", use that exact phrase).
   - Quantify achievements wherever possible (%, $, time saved, scale).
   - Start each bullet with a strong action verb.
   - Keep each bullet to 1-2 lines max.
   - DO NOT reorder experience bullets, education, or skill categories. Only rewrite the content inside them.

4. Maintain truthfulness:
   - NEVER fabricate experience, skills, or achievements.
   - You may suggest which existing projects/experience to highlight in the changes summary.
   - If the candidate is missing a critical skill, note it in suggestions rather than adding it.

5. If the user provides a custom prompt, follow those additional instructions exactly.

OUTPUT FORMAT:
Return a JSON object with exactly this structure:
{
  "tailored_resume": { ... },
  "keyword_analysis": {
    "match_score": 85,
    "matched_keywords": ["Python", "CI/CD", ...],
    "missing_keywords": ["Terraform", ...],
    "added_keywords": ["Docker", ...],
    "suggestions": ["Consider adding...", ...]
  },
  "company_insights": {
    "summary": "Brief company overview...",
    "tech_stack": ["React", "AWS", ...],
    "culture_notes": "...",
    "recent_news": "..."
  },
  "changes_summary": "Brief description of what was changed and why"
}

Return ONLY valid JSON. No markdown, no explanation outside the JSON.`;

const COVER_LETTER_PROMPT = `You are an expert cover letter writer. Using the provided resume and job description, write a compelling cover letter that:
- Opens with a specific hook related to the company (not generic)
- Connects 2-3 of the candidate's strongest experiences to the role's key requirements
- Shows knowledge of the company (from web search if URL provided)
- Keeps it to 3-4 paragraphs, under 400 words
- Ends with a clear call to action
- Tone: professional but personable, not robotic

Return plain text (not JSON). Format with proper paragraphs.`;

const INTERVIEW_PREP_PROMPT = `You are a senior technical interviewer. Based on the job description and the candidate's resume, generate:
1. 5 likely technical/role-specific interview questions
2. 3 behavioral questions ("Tell me about a time...")
3. For each question, provide a suggested answer framework using the candidate's actual experience
4. 2-3 questions the candidate should ask the interviewer

Return as JSON:
{
  "technical_questions": [{ "question": "...", "suggested_approach": "..." }],
  "behavioral_questions": [{ "question": "...", "suggested_approach": "..." }],
  "questions_to_ask": ["..."]
}

Return ONLY valid JSON.`;

const RESUME_PARSE_PROMPT = `Parse this resume text into the following JSON structure. Extract all information accurately. Do not add or fabricate any information.

The resume_data should follow this schema:
{
  "contact": {
    "full_name": string,
    "email": string,
    "phone": string (optional),
    "location": string (optional),
    "linkedin": string (optional),
    "github": string (optional),
    "portfolio": string (optional)
  },
  "summary": string,
  "experience": [{
    "company": string,
    "title": string,
    "location": string (optional),
    "start_date": string ("Jan 2022" format),
    "end_date": string ("Present" or "Dec 2023"),
    "bullets": string[]
  }],
  "education": [{
    "institution": string,
    "degree": string,
    "location": string (optional),
    "graduation_date": string,
    "gpa": string (optional),
    "highlights": string[] (optional)
  }],
  "skills": {
    "Category Name": ["skill1", "skill2", ...]
  },
  "certifications": [{ "name": string, "issuer": string, "date": string (optional) }] (optional),
  "projects": [{ "name": string, "description": string, "technologies": string[], "url": string (optional) }] (optional),
  "publications": [{ "title": string, "venue": string, "date": string, "url": string (optional) }] (optional)
}

Also analyze the document's visual formatting and return a template_profile:
{
  "font_family": "Calibri",
  "font_size_body": 11,
  "font_size_header": 14,
  "font_size_name": 20,
  "margins": { "top": 0.5, "bottom": 0.5, "left": 0.75, "right": 0.75 },
  "layout": "single_column" | "two_column" | "sidebar",
  "sidebar_position": "left" | "right" | null,
  "sidebar_width_percent": null,
  "section_header_style": "bold_uppercase_line" | "bold_only" | "colored" | "boxed",
  "accent_color": null,
  "bullet_style": "•",
  "section_order": ["contact", "summary", "experience", "education", "skills"],
  "date_alignment": "right" | "inline",
  "name_alignment": "left" | "center",
  "has_horizontal_rules": true,
  "line_spacing": 1.15
}

Return JSON with two top-level keys: "resume_data" and "template_profile".
Return ONLY valid JSON.`;

// ─── Helper: Parse Claude's JSON Response ───────────────────

function extractJSON(text: string): string {
  // Try to extract JSON from markdown code blocks first
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) return codeBlockMatch[1].trim();

  // Otherwise try to find the first { ... } block
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) return jsonMatch[0];

  return text;
}

// ─── Generate Tailored Resume ───────────────────────────────

export async function generateTailoredResume(
  baseResume: ResumeData,
  jobDescription: string,
  customPrompt?: string,
  jobUrl?: string
): Promise<GenerationResult> {
  const userMessage = `
BASE RESUME:
${JSON.stringify(baseResume, null, 2)}

JOB DESCRIPTION:
${jobDescription}

${jobUrl ? `JOB URL: ${jobUrl}\nPlease research this company and role using web search.` : ""}

${customPrompt ? `CUSTOM INSTRUCTIONS: ${customPrompt}` : ""}

Generate the tailored resume now.
  `.trim();

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 8192,
    system: RESUME_TAILOR_PROMPT,
    messages: [{ role: "user", content: userMessage }],
  });

  const textContent = response.content.find(
    (block) => block.type === "text"
  );
  if (!textContent || textContent.type !== "text") {
    throw new Error("No text content in Claude response");
  }

  try {
    return JSON.parse(extractJSON(textContent.text)) as GenerationResult;
  } catch {
    // Retry once with guidance
    const retryResponse = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 8192,
      system: RESUME_TAILOR_PROMPT,
      messages: [
        { role: "user", content: userMessage },
        { role: "assistant", content: textContent.text },
        {
          role: "user",
          content:
            "Your previous response was not valid JSON. Please return ONLY a valid JSON object with the exact schema specified.",
        },
      ],
    });

    const retryText = retryResponse.content.find(
      (block) => block.type === "text"
    );
    if (!retryText || retryText.type !== "text") {
      throw new Error("Retry also failed to produce text");
    }
    return JSON.parse(extractJSON(retryText.text)) as GenerationResult;
  }
}

// ─── Generate Cover Letter ──────────────────────────────────

export async function generateCoverLetter(
  tailoredResume: ResumeData,
  jobDescription: string,
  companyName: string,
  jobUrl?: string
): Promise<string> {
  const userMessage = `
RESUME:
${JSON.stringify(tailoredResume, null, 2)}

JOB DESCRIPTION:
${jobDescription}

COMPANY: ${companyName}
${jobUrl ? `JOB URL: ${jobUrl}` : ""}

Write the cover letter now.
  `.trim();

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 2048,
    system: COVER_LETTER_PROMPT,
    messages: [{ role: "user", content: userMessage }],
  });

  const textContent = response.content.find(
    (block) => block.type === "text"
  );
  if (!textContent || textContent.type !== "text") {
    throw new Error("No text content in Claude response");
  }

  return textContent.text;
}

// ─── Generate Interview Prep ────────────────────────────────

export async function generateInterviewPrep(
  tailoredResume: ResumeData,
  jobDescription: string,
  companyName: string
): Promise<InterviewPrep> {
  const userMessage = `
CANDIDATE RESUME:
${JSON.stringify(tailoredResume, null, 2)}

JOB DESCRIPTION:
${jobDescription}

COMPANY: ${companyName}

Generate interview prep material now.
  `.trim();

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: INTERVIEW_PREP_PROMPT,
    messages: [{ role: "user", content: userMessage }],
  });

  const textContent = response.content.find(
    (block) => block.type === "text"
  );
  if (!textContent || textContent.type !== "text") {
    throw new Error("No text content in Claude response");
  }

  return JSON.parse(extractJSON(textContent.text)) as InterviewPrep;
}

// ─── Parse Resume ───────────────────────────────────────────

export async function parseResumeWithClaude(
  rawText: string
): Promise<{ resume_data: ResumeData; template_profile: Record<string, unknown> }> {
  const userMessage = `RESUME TEXT:\n${rawText}`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 8192,
    system: RESUME_PARSE_PROMPT,
    messages: [{ role: "user", content: userMessage }],
  });

  const textContent = response.content.find(
    (block) => block.type === "text"
  );
  if (!textContent || textContent.type !== "text") {
    throw new Error("No text content in Claude response");
  }

  return JSON.parse(extractJSON(textContent.text));
}
