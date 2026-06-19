import { createClient as createSupabaseClient } from '@supabase/supabase-js';

// Anon client — safe for the browser. RLS governs everything it can do.
export const supabase = createSupabaseClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
