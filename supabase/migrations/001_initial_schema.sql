-- ResumeForge Initial Database Schema
-- Run this in the Supabase SQL Editor

-- ─── Allowlist ──────────────────────────────────────────────
CREATE TABLE allowed_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  added_by TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Profiles ───────────────────────────────────────────────
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Base Resumes ───────────────────────────────────────────
CREATE TABLE base_resumes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  resume_data JSONB NOT NULL,
  original_file_url TEXT,
  original_file_name TEXT,
  original_file_type TEXT,
  template_profile JSONB,
  section_map JSONB,
  template_preference TEXT DEFAULT 'clean_minimal',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id)
);

-- ─── Job Applications ───────────────────────────────────────
CREATE TABLE job_applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  company_name TEXT NOT NULL,
  job_title TEXT NOT NULL,
  job_url TEXT,
  job_description TEXT NOT NULL,
  custom_prompt TEXT,
  tailored_resume JSONB,
  cover_letter TEXT,
  keyword_analysis JSONB,
  ats_score INTEGER,
  company_insights JSONB,
  status TEXT DEFAULT 'draft' CHECK (status IN (
    'draft', 'generated', 'applied', 'interviewing',
    'offer', 'rejected', 'withdrawn'
  )),
  applied_date DATE,
  notes TEXT,
  template_used TEXT DEFAULT 'clean_minimal',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ─── RLS ────────────────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE base_resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE allowed_users ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Base Resumes
CREATE POLICY "Users can CRUD own base resume"
  ON base_resumes FOR ALL USING (auth.uid() = user_id);

-- Job Applications
CREATE POLICY "Users can CRUD own applications"
  ON job_applications FOR ALL USING (auth.uid() = user_id);

-- Allowed Users: anyone can read (needed for login check)
CREATE POLICY "Anyone can check allowlist"
  ON allowed_users FOR SELECT USING (true);

-- ─── Auto-create profile on signup ──────────────────────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─── Indexes ────────────────────────────────────────────────
CREATE INDEX idx_applications_user_id ON job_applications(user_id);
CREATE INDEX idx_applications_status ON job_applications(status);
CREATE INDEX idx_applications_created ON job_applications(created_at DESC);

-- ─── Storage ────────────────────────────────────────────────
-- Create a 'resumes' bucket in Supabase Storage dashboard
-- Set RLS: users can only access {user_id}/* paths
