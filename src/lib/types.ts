// ─── Resume Data Structures ─────────────────────────────────────────

export interface ResumeContact {
  full_name: string;
  email: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  website?: string;
}

export interface ResumeExperience {
  company: string;
  title: string;
  location?: string;
  start_date: string;
  end_date: string;
  bullets: string[];
}

export interface ResumeEducation {
  institution: string;
  degree: string;
  location?: string;
  graduation_date: string;
  gpa?: string;
  highlights?: string[];
}

export interface ResumeCertification {
  name: string;
  issuer: string;
  date?: string;
}

export interface ResumeProject {
  name: string;
  description: string;
  technologies: string[];
  url?: string;
}

export interface ResumePublication {
  title: string;
  venue: string;
  date: string;
  url?: string;
}

export interface ResumeData {
  contact: ResumeContact;
  summary: string;
  experience: ResumeExperience[];
  education: ResumeEducation[];
  skills: Record<string, string[]>;
  certifications?: ResumeCertification[];
  projects?: ResumeProject[];
  publications?: ResumePublication[];
}

// ─── Keyword Analysis ───────────────────────────────────────────────

export interface KeywordAnalysis {
  match_score: number;
  matched_keywords: string[];
  missing_keywords: string[];
  added_keywords: string[];
  suggestions: string[];
}

// ─── Company Insights ───────────────────────────────────────────────

export interface CompanyInsights {
  summary: string;
  tech_stack: string[];
  culture_notes: string;
  recent_news: string;
}

// ─── Template Profile ───────────────────────────────────────────────

export interface TemplateProfile {
  font_family: string;
  font_size_body: number;
  font_size_header: number;
  font_size_name: number;
  margins: { top: number; bottom: number; left: number; right: number };
  layout: "single_column" | "two_column" | "sidebar";
  sidebar_position: "left" | "right" | null;
  sidebar_width_percent?: number;
  custom_template_url?: string;
  section_header_style:
    | "bold_uppercase_line"
    | "bold_only"
    | "colored"
    | "boxed";
  accent_color: string | null;
  bullet_style: string;
  section_order: string[];
  date_alignment: "right" | "inline";
  name_alignment: "left" | "center";
  has_horizontal_rules: boolean;
  line_spacing: number;
}

// ─── Generation Results ─────────────────────────────────────────────

export interface GenerationResult {
  tailored_resume: ResumeData;
  keyword_analysis: KeywordAnalysis;
  company_insights: CompanyInsights;
  changes_summary: string;
}

// ─── Interview Prep ─────────────────────────────────────────────────

export interface InterviewQuestion {
  question: string;
  suggested_approach: string;
}

export interface InterviewPrep {
  technical_questions: InterviewQuestion[];
  behavioral_questions: InterviewQuestion[];
  questions_to_ask: string[];
}

// ─── Application Status ─────────────────────────────────────────────

export type ApplicationStatus =
  | "draft"
  | "generated"
  | "applied"
  | "interviewing"
  | "offer"
  | "rejected"
  | "withdrawn";

// ─── Database Row Types ─────────────────────────────────────────────

export interface ProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  contact_overrides: import("./contact-overrides").ContactOverrides | null;
  created_at: string;
  updated_at: string;
}

export interface BaseResumeRow {
  id: string;
  user_id: string;
  resume_data: ResumeData;
  original_file_url: string | null;
  original_file_name: string | null;
  original_file_type: "pdf" | "docx" | null;
  template_profile: TemplateProfile | null;
  section_map: Record<string, { start_paragraph: number; end_paragraph: number }> | null;
  template_preference: string;
  created_at: string;
  updated_at: string;
}

export interface JobApplicationRow {
  id: string;
  user_id: string;
  company_name: string;
  job_title: string;
  job_url: string | null;
  job_description: string;
  custom_prompt: string | null;
  tailored_resume: ResumeData | null;
  cover_letter: string | null;
  keyword_analysis: KeywordAnalysis | null;
  ats_score: number | null;
  company_insights: CompanyInsights | null;
  status: ApplicationStatus;
  applied_date: string | null;
  notes: string | null;
  template_used: string;
  created_at: string;
  updated_at: string;
}
