# CBSE Study Hub

Full-stack Next.js (App Router) workspace for CBSE Class 12 board prep (Feb 2027). Three focused areas:

- Chemistry AI Explainer — Minecraft analogies + 3 board-style practice questions (OpenAI API).
- Biology YouTube Vault — distraction-free split view: curated playlist + rich-text notebook saved per playlist in local storage.
- Physics Tuition Tracker — log offline tuition test scores, track syllabus topics, and upload handwritten note photos (Supabase DB + Storage).

## Quick start

```bash
npm install
npm run dev
# then open http://localhost:3000
```

Create a `.env.local` from `.env.example` and fill:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
# optional: OPENAI_MODEL (defaults to gpt-5.3-mini)
```

## Supabase setup

1) Create the project and set the URL/keys above.  
2) Storage bucket: `physics_notes` (public or signed URLs).  
3) SQL tables:

```sql
create table physics_tests (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  score int not null,
  total int not null,
  test_date date not null default now(),
  created_at timestamptz default now()
);

create table syllabus_topics (
  id uuid primary key default gen_random_uuid(),
  topic text not null,
  status text not null default 'not-started',
  created_at timestamptz default now()
);

create table note_photos (
  id uuid primary key default gen_random_uuid(),
  title text,
  description text,
  path text not null,
  signed_url text,
  created_at timestamptz default now()
);

-- Phase 2 tables
create table inventory_notes (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  topic text not null,
  image_url text,
  text_content text,
  created_at timestamptz default now()
);

create type activity_kind as enum ('physics_test', 'chem_ai_quiz', 'bio_video');
create table xp_tracker (
  id uuid primary key default gen_random_uuid(),
  activity_type activity_kind not null,
  xp_earned int not null,
  created_at timestamptz default now()
);

-- Phase 4 tables
create table streak_status (
  id uuid primary key default gen_random_uuid(),
  current_streak int not null default 0,
  last_activity timestamptz default now()
);

create table attendance_stats (
  id uuid primary key default gen_random_uuid(),
  total_days int not null,
  attended_days int not null,
  updated_at timestamptz default now()
);

create table study_hours (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  hours numeric not null,
  created_at timestamptz default now()
);

alter type activity_kind add value if not exists 'focus_penalty';

-- Attendance logger (daily)
create type attendance_status as enum ('Present', 'Absent', 'Holiday');
create table attendance (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  status attendance_status not null,
  created_at timestamptz default now()
);

-- Local dev policy (open INSERT/SELECT for attendance)
alter table attendance enable row level security;
create policy "dev read attendance" on attendance for select using (true);
create policy "dev insert attendance" on attendance for insert with check (true);

-- Weekly schedule (adaptive deployment)
create table weekly_schedule (
  id uuid primary key default gen_random_uuid(),
  week_number int not null,
  year int not null,
  day_name text not null, -- Mon..Sun
  status text not null, -- Physics Tuition, Bio Tuition, Self-Study
  tuition_start time,
  tuition_end time,
  created_at timestamptz default now()
);

-- Syllabus tracker
create table syllabus_tracker (
  topic_id uuid primary key default gen_random_uuid(),
  subject text not null,
  topic_name text not null,
  status text not null default 'Pending', -- Pending | In Progress | Completed
  created_at timestamptz default now()
);
```

For private buckets, keep `SUPABASE_SERVICE_ROLE_KEY` on the server only; the app uses server actions and API routes to write data.

## OpenAI usage

- Uses the official `openai` Node SDK with Chat Completions.  
- Default model: `gpt-5.3-mini` for fast, low-temperature study outputs. Override via `OPENAI_MODEL`.  
- Endpoint implemented in `src/app/api/chem-explain/route.ts`.

## Key files

- `src/app/page.tsx` — landing + nav.
- `src/app/chemistry/page.tsx` — explainer UI (calls `/api/chem-explain`).
- `src/app/biology/page.tsx` — split playlist/notebook experience.
- `src/app/physics/page.tsx` — tests, syllabus, uploads (Supabase-backed with graceful fallbacks).
- `src/app/api/upload-note/route.ts` — uploads to `physics_notes` bucket and logs in `note_photos`.
- `src/lib/supabaseServer.ts` — service-role client (server only).
- `.env.example` — required secrets.

## Notes

- Dark mode is default; UI uses glassmorphism for low-glare study sessions.  
- If Supabase env vars are missing, pages show demo data without failing.  
- File uploads refresh the page automatically after success.  
- Rich-text notes in Biology are stored in browser localStorage per playlist id.
