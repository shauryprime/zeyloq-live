import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null;

export const isCloudSyncActive = Boolean(supabase);
export const isSupabaseConfigured = isCloudSyncActive;

export interface FounderJob {
  id: string;
  role: string;
  company: string;
  tag: string;
  url: string;
  is_active: boolean;
  created_at: string;
}

export interface FeaturedPicks {
  dsa: string;
  roadmap: string;
  studio: string;
}

export interface FounderFeedback {
  id: string;
  topic: string;
  message: string;
  created_at: string;
}

/** Allow only safe http/https URLs for external job/resource links */
export function safeHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}
