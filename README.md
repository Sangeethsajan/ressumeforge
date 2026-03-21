# ResumeForge

ResumeForge is an AI-powered resume tailoring application that helps users perfectly match their resume to specific job descriptions using Claude AI. 

Built for a small group of users, it takes a base resume, a job description, and an optional custom prompt to generate an ATS-optimized resume tailored specifically for that role. It also tracks all generated applications and offers cover letter and interview preparation generation.

## 🚀 Features

- **AI-Powered Tailoring**: Uses Anthropic's Claude 3.5 Sonnet to intelligently rewrite and restructure resumes based on job descriptions.
- **Web Search Integration**: Claude automatically researches the company and role to add specific insights and optimize the resume further.
- **ATS Optimization**: Generates resumes following ATS best practices (keywords, action verbs, quantifiable achievements).
- **Application Tracker**: Built-in Kanban/Table view to track all your job applications (Draft, Applied, Interviewing, Offer, etc.).
- **PDF Generation**: High-quality, ATS-friendly PDF exports using `@react-pdf/renderer`.
- **Cover Letters & Interview Prep**: Generate context-aware cover letters and role-specific interview questions.
- **Secure Access**: Invite-only access using Supabase Magic Links (OTP).

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS + shadcn/ui
- **Database & Auth**: Supabase (PostgreSQL, Magic Link Auth, Storage)
- **AI**: Anthropic SDK (Claude 3.5 Sonnet)
- **PDF Generation**: `@react-pdf/renderer`
- **File Parsing**: `pdf-parse` (PDF) + `mammoth` (DOCX)

## 💻 Getting Started Locally

### Prerequisites

- Node.js (v18+)
- pnpm
- A Supabase project
- An Anthropic API key

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Sangeethsajan/ressumeforge.git
   cd ressumeforge
   ```

2. Install dependencies:
   ```bash
   npm install
   # or with pnpm
   pnpm install
   ```

3. Set up environment variables:
   Copy `.env.local.example` to `.env.local` and fill in your keys:
   ```bash
   cp .env.local.example .env.local
   ```
   
   Required variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (for admin operations)
   - `ANTHROPIC_API_KEY`

4. Set up the database:
   Run the SQL script located in `supabase/migrations/001_initial_schema.sql` in your Supabase project's SQL editor to create the necessary tables and RLS policies.

5. Add users to the allowlist:
   Since the app is invite-only, you must manually add your email to the `allowed_users` table in your Supabase dashboard to login:
   ```sql
   INSERT INTO allowed_users (email) VALUES ('your-email@example.com');
   ```

6. Run the development server:
   ```bash
   npm run dev
   # or
   pnpm dev
   ```

7. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.
