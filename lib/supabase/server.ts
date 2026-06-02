import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Anon client for server components. Read-only access via RLS.
// Use this in `app/` directory pages and `lib/` data-fetchers.
export function createClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { persistSession: false },
    },
  );
}
