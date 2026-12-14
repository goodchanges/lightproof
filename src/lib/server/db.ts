import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let db: SupabaseClient | undefined;

export function getDb(): SupabaseClient {
  if (db) return db;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url) throw new Error("Missing SUPABASE_URL");
  if (!key) throw new Error("Missing SUPABASE_SECRET_KEY");

  db = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return db;
}
