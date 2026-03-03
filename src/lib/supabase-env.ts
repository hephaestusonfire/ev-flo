/**
 * Supabase credentials from .env.local (Vite exposes VITE_* only).
 * Use when adding @supabase/supabase-js client.
 */
export function getSupabaseUrl(): string {
  return import.meta.env.VITE_SUPABASE_URL ?? "";
}

export function getSupabaseAnonKey(): string {
  return import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";
}
