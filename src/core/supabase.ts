import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL || 'https://apurbucnbzkjtfunphty.supabase.co';
const key = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const supabaseConfigured = Boolean(key && !key.startsWith('remplacer_'));
export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } })
  : null;

export async function checkSupabaseConnection() {
  if (!supabase) return { configured: false, online: false };
  const { error } = await supabase.from('sentinel_profiles').select('id').limit(1);
  return { configured: true, online: !error, error: error?.message };
}

export async function signInSentinel(username: string, password: string) {
  if (!supabase) return { connected: false as const, reason: 'missing-key' as const };
  const { error } = await supabase.auth.signInWithPassword({ email: `${username.trim().toLowerCase()}@sentinelle.app`, password });
  if (error) return { connected: false as const, reason: 'auth-error' as const };
  return { connected: true as const };
}
