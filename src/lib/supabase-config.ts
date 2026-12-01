/**
 * Mirrors the lookup in src/integrations/supabase/client.ts so the UI can detect a missing
 * configuration up front and show a clear message instead of crashing the whole app.
 * Only the public URL and publishable (anon) key are ever read here. Never put a service-role key in VITE_ vars.
 */
function readEnv(viteName: string, serverName: string): string | undefined {
  const fromVite = (import.meta.env as Record<string, string | undefined>)[viteName];
  if (fromVite) return fromVite;
  if (typeof process !== "undefined") return process.env?.[serverName] || undefined;
  return undefined;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(readEnv("VITE_SUPABASE_URL", "SUPABASE_URL") && readEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_PUBLISHABLE_KEY"));
}

export const SUPABASE_NOT_CONFIGURED_MESSAGE =
  "The database connection is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (see .env.example) and restart.";
