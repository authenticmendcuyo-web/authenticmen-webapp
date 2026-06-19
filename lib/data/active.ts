// The single switch point between Phase 1 (mock) and Phase 2 (Supabase).
// Both index.ts and useSession.tsx import from here so they always agree.
export { supabaseDataLayer as dataLayer } from './supabase';
