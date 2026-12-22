import { createClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Normalise the Supabase URL:
//   - strip trailing slash
//   - collapse any double slashes
//   - never point at localhost in production
let supabaseUrl = "";
let isLocalhost = false;
if (rawUrl) {
  try {
    const u = new URL(rawUrl.trim());
    supabaseUrl = u.origin; // scheme://host:port — no trailing slash, no path
    isLocalhost = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(u.hostname);
  } catch {
    // Fallback for non-URL values: just strip a trailing slash
    supabaseUrl = rawUrl.trim().replace(/\/$/, "");
  }
}

const configured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseAnonKey !== "your_anon_key_here"
);

if (!configured) {
  console.error(
    "[Vestalogix] Supabase credentials not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env (Vite requires the VITE_ prefix, not NEXT_PUBLIC_)."
  );
}
if (isLocalhost) {
  console.warn(
    "[Vestalogix] SUPABASE_URL points to localhost. Use your hosted Supabase project URL (no trailing slash)."
  );
}

let supabase;
try {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
} catch (err) {
  console.error('[Vestalogix] Failed to create Supabase client:', err);
  supabase = null;
}
export default supabase;
export { supabase, isLocalhost, configured };