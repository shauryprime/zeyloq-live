import { supabase } from './supabase';

export interface FounderJob {
  id: string;
  role: string;
  company: string;
  tag: string;
  url: string;
  is_active: boolean;
  created_at: string;
}

export interface FounderFeedback {
  id: string;
  topic: string;
  message: string;
  created_at: string;
}

export interface FeaturedPicks {
  dsa: string;
  roadmap: string;
  studio: string;
}

export interface FounderSettingsData {
  broadcast_banner: string;
  featured_picks: FeaturedPicks;
}

const DEFAULT_PICKS: FeaturedPicks = {
  dsa: '',
  roadmap: '',
  studio: ''
};

export async function getCurrentSession() {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) return null;
  return data.session;
}

export async function signInWithEmail(email: string, password: string) {
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured in this build.' };
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, session: data.session };
}

export async function signOutAccount() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function checkIsFounderAdmin(): Promise<boolean> {
  if (!supabase) return false;
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return false;

  const { data, error } = await supabase.rpc('is_founder_admin');
  if (error) return false;
  return data === true;
}

export async function fetchActiveJobs(): Promise<FounderJob[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('founder_jobs')
    .select('id, role, company, tag, url, is_active, created_at')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data as FounderJob[];
}

export async function fetchAllJobsAdmin(): Promise<{ data: FounderJob[]; error?: string }> {
  if (!supabase) return { data: [], error: 'Supabase client unavailable.' };
  const { data, error } = await supabase
    .from('founder_jobs')
    .select('id, role, company, tag, url, is_active, created_at')
    .order('created_at', { ascending: false });

  if (error) return { data: [], error: error.message };
  return { data: (data ?? []) as FounderJob[] };
}

export async function createFounderJob(input: {
  role: string;
  company: string;
  tag: string;
  url: string;
}): Promise<{ ok: boolean; data?: FounderJob; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase client unavailable.' };

  const cleanUrl = input.url.trim();
  if (cleanUrl && !/^https?:\/\//i.test(cleanUrl)) {
    return { ok: false, error: 'URL must start with https:// or http://' };
  }

  const { data, error } = await supabase
    .from('founder_jobs')
    .insert({
      role: input.role.trim(),
      company: input.company.trim(),
      tag: input.tag.trim(),
      url: cleanUrl,
      is_active: true
    })
    .select('id, role, company, tag, url, is_active, created_at')
    .single();

  if (error) return { ok: false, error: error.message };
  return { ok: true, data: data as FounderJob };
}

export async function toggleFounderJob(
  id: string,
  isActive: boolean
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase client unavailable.' };
  const { error } = await supabase
    .from('founder_jobs')
    .update({ is_active: isActive })
    .eq('id', id);

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function deleteFounderJob(id: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase client unavailable.' };
  const { error } = await supabase.from('founder_jobs').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function fetchFounderSettings(): Promise<FounderSettingsData> {
  const fallback: FounderSettingsData = {
    broadcast_banner: '',
    featured_picks: { ...DEFAULT_PICKS }
  };
  if (!supabase) return fallback;

  const { data, error } = await supabase
    .from('founder_settings')
    .select('key, value')
    .in('key', ['broadcast_banner', 'featured_picks']);

  if (error || !data) return fallback;

  const result: FounderSettingsData = {
    broadcast_banner: '',
    featured_picks: { ...DEFAULT_PICKS }
  };

  for (const row of data) {
    if (row.key === 'broadcast_banner' && row.value && typeof row.value === 'object') {
      const val = row.value as { text?: unknown };
      result.broadcast_banner = typeof val.text === 'string' ? val.text : '';
    }
    if (row.key === 'featured_picks' && row.value && typeof row.value === 'object') {
      const val = row.value as Partial<FeaturedPicks>;
      result.featured_picks = {
        dsa: typeof val.dsa === 'string' ? val.dsa : '',
        roadmap: typeof val.roadmap === 'string' ? val.roadmap : '',
        studio: typeof val.studio === 'string' ? val.studio : ''
      };
    }
  }

  return result;
}

export async function saveFounderSetting(
  key: 'broadcast_banner' | 'featured_picks',
  value: { text: string } | FeaturedPicks
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase client unavailable.' };
  const { error } = await supabase
    .from('founder_settings')
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' });

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function submitFounderFeedback(
  topic: string,
  message: string
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase is not connected yet.' };

  const cleanTopic = topic.trim();
  const cleanMsg = message.trim();

  if (cleanTopic.length < 2 || cleanTopic.length > 60) {
    return { ok: false, error: 'Topic must be between 2 and 60 characters.' };
  }
  if (cleanMsg.length < 3 || cleanMsg.length > 2000) {
    return { ok: false, error: 'Message must be between 3 and 2000 characters.' };
  }

  const { error } = await supabase
    .from('founder_feedback')
    .insert({ topic: cleanTopic, message: cleanMsg });

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function fetchFounderFeedback(): Promise<{
  data: FounderFeedback[];
  error?: string;
}> {
  if (!supabase) return { data: [], error: 'Supabase client unavailable.' };
  const { data, error } = await supabase
    .from('founder_feedback')
    .select('id, topic, message, created_at')
    .order('created_at', { ascending: false });

  if (error) return { data: [], error: error.message };
  return { data: (data ?? []) as FounderFeedback[] };
}

export async function deleteFounderFeedback(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase client unavailable.' };
  const { error } = await supabase.from('founder_feedback').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
