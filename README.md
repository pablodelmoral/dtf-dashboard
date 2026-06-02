# DTF Job Tracker

Live dashboard for Sérigraphie Express. Reads from the `print_jobs`,
`print_costing_logs`, and `print_job_events` tables in the Supabase project
`sktxqmlygyrhadfwtvzj`.

## Local dev

```bash
cp .env.example .env.local        # paste your Supabase anon key
npm install
npm run dev                       # http://localhost:3000
```

The Supabase **anon key** is found in your Supabase project settings →
API → "anon public" key. RLS is enabled and the anon role has read-only
access to all three tables.

## Stack

- Next.js 15 (App Router) + React Server Components
- TypeScript
- Tailwind CSS + Tremor (metric cards, charts)
- @supabase/supabase-js

## Deploy

1. Push this folder to GitHub.
2. Import the repo in Vercel.
3. In Vercel project settings → Environment Variables, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://sktxqmlygyrhadfwtvzj.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `<your anon key>`
4. Deploy.

## Data flow

```
Printavo status email
   → Make scenario
   → Supabase `replace-mockups` function
       ├── creates renamed mockup in Printavo
       └── inserts row into `print_jobs`     ← appears here
   → Make uploads to Cadlink hot folder
       → press prints
       → RIP writes costing CSV
       → (future) sync to `print_costing_logs`
       → job becomes `printed` on dashboard
```

## File layout

```
app/
  page.tsx               Home: metric cards + recent jobs table
  jobs/[id]/page.tsx     Job detail
  layout.tsx, globals.css

components/
  jobs-table.tsx
  metric-cards.tsx
  ui/badge.tsx

lib/
  types.ts               DB row shapes
  supabase/server.ts     Anon read-only client
```
