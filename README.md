# Interview Practice

Personal AI interview coaching built around your exact job description and resume — calm, structured, and focused on real improvement.

**Live app:** https://outskill-c17-g16.web.app/

## What it does

- **Role-Tailored Questions:** Upload a PDF/DOCX resume (up to 5 MB) or paste text alongside a job description to generate **6 tailored questions** (`3 behavioural`, `2 role-specific`, `1 motivation`) showing the requirement each tests.
- **Voice & Text Practice:** Type or speak your answers (browser speech recognition) with an optional **2-minute pacing timer**, live **word & character counts** (`30–600 words`), **STAR checklist**, and automatic **autosave**.
- **Structured AI Feedback:** Scores every answer **1–5** across **Relevance, Structure, Specificity, Evidence, and Clarity**, highlights **strengths**, **gaps**, **one clear next fix**, and **unused resume experience**, with thumbs up/down ratings. *(Scores are practice guidance only.)*
- **Track & Compare Progress:** Saves every submitted attempt, compares your **last two attempts side by side**, plots your **score trend chart** on the Dashboard, highlights **questions to retry**, and exports a printable **PDF session report**.
- **Try One Question Free:** Signed-out visitors can try one tailored question and receive feedback without creating an account (**zero text saved**, rate-limited on the server).

## Security & Privacy Highlights

- **Row-Level Security (RLS)** enabled on every Supabase table so users only see their own data.
- **Private storage bucket** (`resumes`, 5 MB max, PDF/DOCX only) isolated per user folder.
- **Server-only writes** for `feedback` and `usage_events`, and server-only **daily limits** (`1/day` free trial per visitor, global daily cap, `3` new sessions/day, `30` feedback requests/day).
- **No secret keys in browser code** — only public Supabase URL and publishable key are used client-side via `.env.local` (gitignored).
- **Full deletion controls** in Settings (delete a session, delete a resume + file, or delete your whole account) plus a scheduled **12-month inactivity cleanup** (`pg_cron`, safe dry-run mode supported).
- **18+ confirmation** required at sign-up.

## Tech Stack

- **Frontend:** React 19, Vite 6
- **Backend / Auth / Storage / Edge Functions:** Supabase (Postgres + RLS, Auth with Email & Google OAuth, Storage, Deno Edge Functions)
- **AI:** Google Gemini API (`GEMINI_API_KEY` stored strictly as a server secret)
- **Hosting:** Firebase Hosting

## Local Development

```bash
npm install
cp .env.example .env.local
# Add your VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.local
npm run dev
```

Build for production:

```bash
npm run build
```
