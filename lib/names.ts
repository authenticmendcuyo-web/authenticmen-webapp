// Fallback display name for admins whose profile has no full_name —
// e.g. an account created directly in the Supabase dashboard, where the
// auto-profile trigger only sets id + email (see supabase/schema.sql).
export function nameFromEmail(email: string | null | undefined): string {
  if (!email) return '';
  const local = email.split('@')[0];
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
