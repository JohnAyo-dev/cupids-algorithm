import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env";

const url = env.VITE_SUPABASE_URL;
const anonKey = env.VITE_SUPABASE_ANON_KEY;

// Only the public anon key is used here. Row-level security protects the data.
export const authConfigured = Boolean(url && anonKey);
export const supabase: SupabaseClient | null = url && anonKey ? createClient(url, anonKey) : null;

export async function signUp(email: string, password: string): Promise<string | null> {
  if (!supabase) return "Accounts aren't set up on this deployment yet.";
  const { error } = await supabase.auth.signUp({ email, password });
  return error ? error.message : null;
}

export async function signIn(email: string, password: string): Promise<string | null> {
  if (!supabase) return "Accounts aren't set up on this deployment yet.";
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error ? error.message : null;
}

export async function signOut(): Promise<void> {
  await supabase?.auth.signOut();
}

export async function requestPasswordReset(email: string): Promise<string | null> {
  if (!supabase) return "Accounts aren't set up on this deployment yet.";
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  return error ? error.message : null;
}
