import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bell,
  BookOpen,
  Briefcase,
  Compass,
  Github,
  Layers,
  LayoutDashboard,
  Linkedin,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { useZeyloq } from '../core/store';
import {
  isSupabaseConfigured,
  safeHttpUrl,
  supabase,
  type FeaturedPicks,
  type FounderFeedback,
  type FounderJob,
} from '../core/supabase';

export type PublicTab = 'story' | 'vision' | 'projects' | 'connect';
type ConsoleTab = 'overview' | 'jobs' | 'banner' | 'picks' | 'inbox';

export interface FounderPageProps {
  open: boolean;
  onClose: () => void;
  initialView?: 'public' | 'console';
  initialPublicTab?: PublicTab;
}

const EMPTY_PICKS: FeaturedPicks = { dsa: '', roadmap: '', studio: '' };

const PROJECTS = [
  {
    name: 'Zeyloq OS',
    badge: 'Live Flagship',
    summary: 'Interactive 3D career operating system with 10 focused hubs, Hindi/Hinglish learning paths, and daily mission execution.',
    url: 'https://zeyloq-live.vercel.app',
  },
  {
    name: 'HorizonStack',
    badge: 'Platform',
    summary: 'Separate builder platform focused on streamlined student workflows and modular web architecture.',
    url: 'https://github.com/shauryprime',
  },
];

export const FounderPage: React.FC<FounderPageProps> = ({
  open,
  onClose,
  initialView = 'public',
  initialPublicTab = 'story',
}) => {
  const { state } = useZeyloq();
  const isHi = state.lang === 'hi';

 const [adminUnlocked, setAdminUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.search.includes('admin=1') || window.location.hash === '#admin';
  });
  const [mode, setMode] = useState<'public' | 'console'>(() => {
    if (typeof window !== 'undefined' && (window.location.search.includes('admin=1') || window.location.hash === '#admin')) {
      return 'console';
    }
    return initialView;
  });
  const [publicTab, setPublicTab] = useState<PublicTab>(initialPublicTab);
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>('overview');
  const [imgErr, setImgErr] = useState(false);

  // Live published data (visible to everyone)
  const [jobs, setJobs] = useState<FounderJob[]>([]);
  const [bannerText, setBannerText] = useState('');
  const [picks, setPicks] = useState<FeaturedPicks>(EMPTY_PICKS);
  const [loadingPublic, setLoadingPublic] = useState(false);

  // Auth & admin verification
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecking, setAuthChecking] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Admin Console drafts & inbox
  const [draftBanner, setDraftBanner] = useState('');
  const [draftPicks, setDraftPicks] = useState<FeaturedPicks>(EMPTY_PICKS);
  const [newRole, setNewRole] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newTag, setNewTag] = useState('Internship');
  const [newUrl, setNewUrl] = useState('');
  const [feedbackList, setFeedbackList] = useState<FounderFeedback[]>([]);
  const [actionMsg, setActionMsg] = useState('');
  const [actionErr, setActionErr] = useState('');
  const [saving, setSaving] = useState(false);

  // Public student feedback form
  const [fbTopic, setFbTopic] = useState('Feature Idea');
  const [fbText, setFbText] = useState('');
  const [fbStatus, setFbStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [fbError, setFbError] = useState('');

  useEffect(() => {
    if (open) {
      setMode(initialView);
      setPublicTab(initialPublicTab);
      setActionMsg('');
      setActionErr('');
    }
  }, [open, initialView, initialPublicTab]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
     e.preventDefault();
     setAdminUnlocked(true);
     setMode('console');
   }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const loadPublicData = useCallback(async () => {
    if (!supabase) return;
    setLoadingPublic(true);
    try {
      const [jobsRes, settingsRes] = await Promise.all([
        supabase
          .from('founder_jobs')
          .select('id, role, company, tag, url, is_active, created_at')
          .eq('is_active', true)
          .order('created_at', { ascending: false }),
        supabase
          .from('founder_settings')
          .select('key, value')
          .in('key', ['broadcast_banner', 'featured_picks']),
      ]);

      if (!jobsRes.error && jobsRes.data) {
        setJobs(jobsRes.data as FounderJob[]);
      }

      if (!settingsRes.error && settingsRes.data) {
        for (const row of settingsRes.data) {
          if (row.key === 'broadcast_banner') {
            const val = row.value as { text?: string } | null;
            const txt = typeof val?.text === 'string' ? val.text : '';
            setBannerText(txt);
            setDraftBanner(txt);
          } else if (row.key === 'featured_picks') {
            const val = row.value as Partial<FeaturedPicks> | null;
            const nextPicks: FeaturedPicks = {
              dsa: typeof val?.dsa === 'string' ? val.dsa : '',
              roadmap: typeof val?.roadmap === 'string' ? val.roadmap : '',
              studio: typeof val?.studio === 'string' ? val.studio : '',
            };
            setPicks(nextPicks);
            setDraftPicks(nextPicks);
          }
        }
      }
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  const loadFeedback = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('founder_feedback')
      .select('id, topic, message, created_at')
      .order('created_at', { ascending: false });
    if (!error && data) {
      setFeedbackList(data as FounderFeedback[]);
    }
  }, []);

  const verifyAdminSession = useCallback(async () => {
    if (!supabase) return;
    setAuthChecking(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user;
      if (!user) {
        setAdminEmail(null);
        setIsAdmin(false);
        return;
      }

      const { data: adminRow, error } = await supabase
        .from('founder_admins')
        .select('email')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error || !adminRow) {
        setAdminEmail(null);
        setIsAdmin(false);
        return;
      }

      setAdminEmail(user.email ?? adminRow.email);
      setIsAdmin(true);
      await loadFeedback();
    } finally {
      setAuthChecking(false);
    }
  }, [loadFeedback]);

  useEffect(() => {
    if (!open || !supabase) return;
    void loadPublicData();
    void verifyAdminSession();

    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      void verifyAdminSession();
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [open, loadPublicData, verifyAdminSession]);

  if (!open) return null;

  const flashSuccess = (msg: string) => {
    setActionErr('');
    setActionMsg(msg);
    window.setTimeout(() => setActionMsg(''), 3200);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setAuthError('Supabase keys not configured in environment variables.');
      return;
    }
    setAuthError('');
    setAuthBusy(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPass,
      });
      if (error || !data.user) {
        setAuthError(error?.message ?? 'Invalid email or password.');
        return;
      }

      const { data: adminRow, error: adminErr } = await supabase
        .from('founder_admins')
        .select('email')
        .eq('user_id', data.user.id)
        .maybeSingle();

      if (adminErr || !adminRow) {
        await supabase.auth.signOut();
        setAuthError('Access denied: This account is not registered as a Founder Admin.');
        return;
      }

      setLoginPass('');
      setAdminEmail(data.user.email ?? adminRow.email);
      setIsAdmin(true);
      await Promise.all([loadPublicData(), loadFeedback()]);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setAdminEmail(null);
    setIsAdmin(false);
    setFeedbackList([]);
  };

  const handleAddJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !isAdmin) return;
    const role = newRole.trim();
    const company = newCompany.trim();
    const tag = newTag.trim() || 'Internship';
    const rawUrl = newUrl.trim();
    const cleanUrl = safeHttpUrl(rawUrl);

    if (role.length < 2 || company.length < 2) {
      setActionErr('Role aur Company kam se kam 2 characters ke hone chahiye.');
      return;
    }
    if (rawUrl && !cleanUrl) {
      setActionErr('Valid https:// ya http:// link daalo.');
      return;
    }

    setSaving(true);
    setActionErr('');
    try {
      const { error } = await supabase.from('founder_jobs').insert({
        role,
        company,
        tag,
        url: cleanUrl,
        is_active: true,
      });
      if (error) {
        setActionErr(error.message);
        return;
      }
      setNewRole('');
      setNewCompany('');
      setNewUrl('');
      await loadPublicData();
      flashSuccess('Job live push ho gayi!');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteJob = async (id: string) => {
    if (!supabase || !isAdmin) return;
    setSaving(true);
    setActionErr('');
    try {
      const { error } = await supabase.from('founder_jobs').delete().eq('id', id);
      if (error) {
        setActionErr(error.message);
        return;
      }
      setJobs((prev) => prev.filter((j) => j.id !== id));
      flashSuccess('Job delete ho gayi.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !isAdmin) return;
    setSaving(true);
    setActionErr('');
    try {
      const text = draftBanner.trim();
      const { error } = await supabase.from('founder_settings').upsert(
        {
          key: 'broadcast_banner',
          value: { text },
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'key' }
      );
      if (error) {
        setActionErr(error.message);
        return;
      }
      setBannerText(text);
      flashSuccess(text ? 'Broadcast banner live ho gaya!' : 'Banner clear kar diya gaya.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePicks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !isAdmin) return;
    setSaving(true);
    setActionErr('');
    try {
      const nextPicks: FeaturedPicks = {
        dsa: draftPicks.dsa.trim(),
        roadmap: draftPicks.roadmap.trim(),
        studio: draftPicks.studio.trim(),
      };
      const { error } = await supabase.from('founder_settings').upsert(
        {
          key: 'featured_picks',
          value: nextPicks,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'key' }
      );
      if (error) {
        setActionErr(error.message);
        return;
      }
      setPicks(nextPicks);
      flashSuccess('Featured picks live update ho gaye!');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFeedback = async (id: string) => {
    if (!supabase || !isAdmin) return;
    const { error } = await supabase.from('founder_feedback').delete().eq('id', id);
    if (error) {
      setActionErr(error.message);
      return;
    }
    setFeedbackList((prev) => prev.filter((item) => item.id !== id));
    flashSuccess('Feedback removed.');
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setFbStatus('error');
      setFbError('Feedback service is currently offline.');
      return;
    }
    const msg = fbText.trim();
    if (msg.length < 3) {
      setFbStatus('error');
      setFbError('Kam se kam 3 characters likho.');
      return;
    }
    setFbStatus('sending');
    setFbError('');
    const { error } = await supabase.from('founder_feedback').insert({
      topic: fbTopic,
      message: msg,
    });
    if (error) {
      setFbStatus('error');
      setFbError(error.message);
      return;
    }
    setFbText('');
    setFbStatus('sent');
    if (isAdmin) {
      void loadFeedback();
    }
  };

  const hasPicks = Boolean(picks.dsa || picks.roadmap || picks.studio);

  return (
    <div className="no-print fixed inset-0 z-[60] overflow-y-auto bg-[#05080d]/95 backdrop-blur-xl text-white">
      {/* Top Sticky Bar */}
      <div className="sticky top-0 z-20 border-b border-white/15 bg-[#05090e]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-white/[0.14] transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {isHi ? 'Wapas' : 'Back'}
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm font-bold">
              <Sparkles className="h-4 w-4 text-[#4aff8a]" />
              <span>Founder Desk</span>
              {isAdmin && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#4aff8a]/40 bg-[#4aff8a]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#4aff8a]">
                  <ShieldCheck className="h-3 w-3" /> Admin
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {(isAdmin || adminUnlocked) && (
            <div className="flex rounded-lg border border-white/15 bg-white/[0.05] p-0.5">
              <button
                onClick={() => setMode('public')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  mode === 'public'
                    ? 'bg-white text-[#071018]'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                {isHi ? 'Profile' : 'Founder Page'}
              </button>
              <button
                onClick={() => setMode('console')}
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  mode === 'console'
                    ? 'bg-[#4aff8a] text-[#041008]'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Console
              </button> 
            </div>
      )}
            <button
              onClick={onClose}
              aria-label="Close Founder Page"
              className="rounded-lg border border-white/15 bg-white/[0.06] p-2 text-slate-200 hover:bg-white/[0.14] transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        {/* Live Broadcast Banner */}
        {bannerText && mode === 'public' && (
          <div className="flex items-start gap-3 rounded-2xl border border-[#4aff8a]/35 bg-[#4aff8a]/10 px-4 py-3 text-sm text-[#e7fff0]">
            <Bell className="h-4 w-4 shrink-0 mt-0.5 text-[#4aff8a]" />
            <p className="leading-relaxed">{bannerText}</p>
          </div>
        )}

        {/* PUBLIC FOUNDER VIEW */}
        {mode === 'public' && (
          <div className="space-y-6">
            {/* Hero Profile Card */}
            <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div
                className="relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 rounded-full p-[3px]"
                style={{
                  background: 'radial-gradient(circle at 30% 30%, #4aff8a, #22d3ee 60%, #0f172a)',
                }}
              >
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#0f292a] via-[#0b1926] to-[#090d14]">
                  {!imgErr ? (
                    <img
                      src="https://github.com/shauryprime.png?size=400"
                      alt="Shaury Srivastava"
                      onError={() => setImgErr(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-black tracking-tight text-[#4aff8a]">SS</span>
                  )}
                </div>
              </div>

              <div className="flex-1 space-y-2">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#4aff8a]/35 bg-[#4aff8a]/10 px-3 py-1 text-xs font-mono text-[#4aff8a]">
                  <Sparkles className="h-3 w-3" /> Founder & Builder · Zeyloq OS
                </div>
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                  Shaury Srivastava
                </h1>
                <p className="max-w-2xl text-sm sm:text-base text-slate-200 leading-relaxed">
                  {isHi
                    ? 'Students ko bina overwhelm ke daily focus, Hindi/Hinglish resources aur real career execution dene ke liye Zeyloq bana raha hoon.'
                    : 'Building Zeyloq so students get calm daily focus, Hindi/Hinglish learning paths, and real career execution without overwhelm.'}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <a
                    href="https://github.com/shauryprime"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/[0.12] transition"
                  >
                    <Github className="h-3.5 w-3.5" /> GitHub <ArrowUpRight className="h-3 w-3" />
                  </a>
                  <a
                    href="https://www.linkedin.com/in/shaury-srivastava-808583415/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/[0.12] transition"
                  >
                    <Linkedin className="h-3.5 w-3.5" /> LinkedIn <ArrowUpRight className="h-3 w-3" />
                  </a>
                  <a
                    href="mailto:shaurysrivastava78@gmail.com"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#4aff8a]/40 bg-[#4aff8a]/15 px-3.5 py-2 text-xs font-semibold text-[#4aff8a] hover:bg-[#4aff8a]/25 transition"
                  >
                    <Mail className="h-3.5 w-3.5" /> Contact
                  </a>
                </div>
              </div>
            </div>

            {/* Public Sub-Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'story' as PublicTab, label: 'Story', icon: BookOpen },
                { id: 'vision' as PublicTab, label: 'Vision', icon: Compass },
                { id: 'projects' as PublicTab, label: 'Projects & Jobs', icon: Layers },
                { id: 'connect' as PublicTab, label: 'Connect', icon: MessageSquare },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = publicTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setPublicTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? 'border-[#4aff8a]/60 bg-[#4aff8a]/15 text-white'
                        : 'border-white/15 bg-white/[0.04] text-slate-200 hover:bg-white/[0.1]'
                    }`}
                  >
                    <Icon className="h-4 w-4 text-[#4aff8a]" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            {publicTab === 'story' && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="glass-panel rounded-2xl p-6 space-y-3">
                  <h2 className="text-xl font-bold text-white">Why Zeyloq Exists</h2>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    Most student platforms either drown you in 100 unorganized links or push noisy hype. Zeyloq brings daily missions, pattern-based DSA, Hindi/Hinglish roadmaps, and career prep inside one calm workspace.
                  </p>
                </div>
                <div className="glass-panel rounded-2xl p-6 space-y-3">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Star className="h-4 w-4 text-[#4aff8a]" /> Founder Picks (Live)
                  </h2>
                  {hasPicks ? (
                    <div className="space-y-2.5 text-sm">
                      {picks.dsa && (
                        <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-3">
                          <Target className="h-4 w-4 text-[#4aff8a] shrink-0 mt-0.5" />
                          <div>
                            <div className="text-[11px] font-mono uppercase text-slate-300">DSA Pick</div>
                            <div className="text-white font-medium">{picks.dsa}</div>
                          </div>
                        </div>
                      )}
                      {picks.roadmap && (
                        <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-3">
                          <BookOpen className="h-4 w-4 text-cyan-300 shrink-0 mt-0.5" />
                          <div>
                            <div className="text-[11px] font-mono uppercase text-slate-300">Roadmap Pick</div>
                            <div className="text-white font-medium">{picks.roadmap}</div>
                          </div>
                        </div>
                      )}
                      {picks.studio && (
                        <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-3">
                          <Rocket className="h-4 w-4 text-purple-300 shrink-0 mt-0.5" />
                          <div>
                            <div className="text-[11px] font-mono uppercase text-slate-300">Studio Pick</div>
                            <div className="text-white font-medium">{picks.studio}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-300">
                      No featured picks published yet. Founder can push them live from the Console tab.
                    </p>
                  )}
                </div>
              </div>
            )}

            {publicTab === 'vision' && (
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Rocket className="h-5 w-5 text-[#4aff8a]" /> Roadmap Ahead
                </h2>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { title: '180+ DSA Sheets', desc: 'Pattern-folder navigation with direct LeetCode & Hinglish explanations.' },
                    { title: '12 Career Roadmaps', desc: 'Zero-fluff guided tracks built around Indian Hindi/Hinglish creators.' },
                    { title: 'Verified Radar', desc: 'Real internships and fresher openings curated directly by the Founder.' },
                  ].map((item) => (
                    <div key={item.title} className="rounded-xl border border-white/10 bg-white/[0.04] p-4 space-y-1.5">
                      <div className="font-bold text-white">{item.title}</div>
                      <p className="text-xs text-slate-200 leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {publicTab === 'projects' && (
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  {PROJECTS.map((proj) => (
                    <div key={proj.name} className="glass-panel rounded-2xl p-6 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-bold text-white">{proj.name}</h3>
                        <span className="rounded-full border border-[#4aff8a]/35 bg-[#4aff8a]/10 px-2.5 py-0.5 text-[11px] font-mono text-[#4aff8a]">
                          {proj.badge}
                        </span>
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed">{proj.summary}</p>
                      <a
                        href={safeHttpUrl(proj.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4aff8a] hover:underline"
                      >
                        Visit Project <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  ))}
                </div>

                {/* Live Jobs published from Founder Console */}
                <div className="glass-panel rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-[#4aff8a]" /> Curated Jobs & Internships
                    </h3>
                    {loadingPublic && <span className="text-xs text-slate-300">Syncing...</span>}
                  </div>
                  {jobs.length === 0 ? (
                    <p className="text-sm text-slate-300">
                      No live openings posted yet. Check back soon!
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {jobs.map((job) => {
                        const validUrl = safeHttpUrl(job.url);
                        return (
                          <div
                            key={job.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3"
                          >
                            <div>
                              <div className="font-semibold text-white">{job.role}</div>
                              <div className="text-xs text-slate-300">
                                {job.company} · <span className="text-[#4aff8a]">{job.tag}</span>
                              </div>
                            </div>
                            {validUrl && (
                              <a
                                href={validUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg bg-[#4aff8a] px-3 py-1.5 text-xs font-bold text-[#041008] hover:brightness-110 transition"
                              >
                                Apply <ArrowUpRight className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {publicTab === 'connect' && (
              <form onSubmit={handleSubmitFeedback} className="glass-panel rounded-2xl p-6 space-y-4 max-w-2xl">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Mail className="h-5 w-5 text-[#4aff8a]" /> Send Direct Feedback
                </h2>
                <p className="text-sm text-slate-200">
                  Idea, bug report, ya roadmap request — seedha Founder Console inbox mein jayega.
                </p>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-200">Topic</label>
                  <select
                    value={fbTopic}
                    onChange={(e) => setFbTopic(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#070d14] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#4aff8a]"
                  >
                    <option value="Feature Idea">Feature Idea</option>
                    <option value="DSA / Roadmap Request">DSA / Roadmap Request</option>
                    <option value="Bug Report">Bug Report</option>
                    <option value="Collaboration">Collaboration</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-200">Message</label>
                  <textarea
                    value={fbText}
                    onChange={(e) => setFbText(e.target.value)}
                    rows={4}
                    maxLength={2000}
                    placeholder="Apna idea ya feedback likho..."
                    className="w-full rounded-xl border border-white/15 bg-[#070d14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#4aff8a]"
                  />
                </div>
                {fbStatus === 'error' && (
                  <p className="text-xs text-rose-300">{fbError}</p>
                )}
                {fbStatus === 'sent' && (
                  <p className="text-xs text-[#4aff8a]">Message bhej diya gaya — thanks!</p>
                )}
                <button
                  type="submit"
                  disabled={fbStatus === 'sending'}
                  className="rounded-xl bg-[#4aff8a] px-5 py-2.5 text-sm font-bold text-[#041008] hover:brightness-110 disabled:opacity-60 transition"
                >
                  {fbStatus === 'sending' ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* REAL ADMIN CONSOLE */}
        {mode === 'console' && (
          <div className="space-y-6">
            {!isSupabaseConfigured ? (
              <div className="glass-panel rounded-2xl p-6 space-y-2 border border-amber-400/35">
                <h2 className="text-lg font-bold text-amber-200">Supabase Keys Missing</h2>
                <p className="text-sm text-slate-200">
                  Vercel Environment Variables mein `VITE_SUPABASE_URL` aur `VITE_SUPABASE_ANON_KEY` set karke redeploy karo.
                </p>
              </div>
            ) : authChecking ? (
              <div className="glass-panel rounded-2xl p-10 text-center text-sm font-mono text-[#4aff8a]">
                Verifying Founder session...
              </div>
            ) : !isAdmin ? (
              <form
                onSubmit={handleLogin}
                className="glass-panel mx-auto max-w-md rounded-3xl p-7 space-y-5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#4aff8a]/40 bg-[#4aff8a]/15">
                    <Lock className="h-5 w-5 text-[#4aff8a]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Founder Admin Login</h2>
                    <p className="text-xs text-slate-300">Protected by Supabase Auth + RLS</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-200">Founder Email</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/15 bg-[#070d14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#4aff8a]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-200">Password</label>
                  <input
                    type="password"
                    required
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-white/15 bg-[#070d14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#4aff8a]"
                  />
                </div>

                {authError && (
                  <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full rounded-xl bg-[#4aff8a] px-4 py-2.5 text-sm font-bold text-[#041008] hover:brightness-110 disabled:opacity-60 transition"
                >
                  {authBusy ? 'Signing in...' : 'Unlock Founder Console'}
                </button>
              </form>
            ) : (
              <>
                {/* Admin Header Bar */}
                <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-5 w-5 text-[#4aff8a]" />
                    <div>
                      <div className="text-sm font-bold text-white">Live Admin Console</div>
                      <div className="text-xs text-slate-300">{adminEmail}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        void loadPublicData();
                        void loadFeedback();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.12] transition"
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Refresh
                    </button>
                    <button
                      onClick={handleLogout}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 transition"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Logout
                    </button>
                  </div>
                </div>

                {actionMsg && (
                  <div className="rounded-xl border border-[#4aff8a]/40 bg-[#4aff8a]/15 px-4 py-2.5 text-xs font-semibold text-[#d7ffe7]">
                    {actionMsg}
                  </div>
                )}
                {actionErr && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-xs font-semibold text-rose-200">
                    {actionErr}
                  </div>
                )}

                {/* Console Tabs */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'overview' as ConsoleTab, label: 'Overview', icon: LayoutDashboard },
                    { id: 'jobs' as ConsoleTab, label: `Jobs (${jobs.length})`, icon: Briefcase },
                    { id: 'banner' as ConsoleTab, label: 'Broadcast Banner', icon: Bell },
                    { id: 'picks' as ConsoleTab, label: 'Featured Picks', icon: Star },
                    { id: 'inbox' as ConsoleTab, label: `Inbox (${feedbackList.length})`, icon: MessageSquare },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = consoleTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setConsoleTab(tab.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition ${
                          active
                            ? 'border-[#4aff8a]/65 bg-[#4aff8a]/15 text-white'
                            : 'border-white/15 bg-white/[0.04] text-slate-200 hover:bg-white/[0.1]'
                        }`}
                      >
                        <Icon className="h-4 w-4 text-[#4aff8a]" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {consoleTab === 'overview' && (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      { label: 'Active Jobs', value: String(jobs.length) },
                      { label: 'Student Messages', value: String(feedbackList.length) },
                      { label: 'Banner Status', value: bannerText ? 'LIVE' : 'OFF' },
                      { label: 'Featured Picks', value: hasPicks ? 'ACTIVE' : 'EMPTY' },
                    ].map((stat) => (
                      <div key={stat.label} className="glass-panel rounded-2xl p-5 space-y-1">
                        <div className="text-xs font-mono uppercase text-slate-300">{stat.label}</div>
                        <div className="text-3xl font-black text-white">{stat.value}</div>
                      </div>
                    ))}
                  </div>
                )}

                {consoleTab === 'jobs' && (
                  <div className="space-y-5">
                    <form onSubmit={handleAddJob} className="glass-panel rounded-2xl p-6 space-y-4">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Plus className="h-4 w-4 text-[#4aff8a]" /> Publish Live Job / Internship
                      </h3>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          required
                          value={newRole}
                          onChange={(e) => setNewRole(e.target.value)}
                          placeholder="Role (e.g. Frontend Intern)"
                          className="rounded-xl border border-white/15 bg-[#070d14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#4aff8a]"
                        />
                        <input
                          required
                          value={newCompany}
                          onChange={(e) => setNewCompany(e.target.value)}
                          placeholder="Company"
                          className="rounded-xl border border-white/15 bg-[#070d14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#4aff8a]"
                        />
                        <input
                          value={newTag}
                          onChange={(e) => setNewTag(e.target.value)}
                          placeholder="Tag (Internship / Fresher / Remote)"
                          className="rounded-xl border border-white/15 bg-[#070d14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#4aff8a]"
                        />
                        <input
                          value={newUrl}
                          onChange={(e) => setNewUrl(e.target.value)}
                          placeholder="Apply URL (https://...)"
                          className="rounded-xl border border-white/15 bg-[#070d14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#4aff8a]"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-[#4aff8a] px-5 py-2.5 text-sm font-bold text-[#041008] hover:brightness-110 disabled:opacity-60 transition"
                      >
                        {saving ? 'Publishing...' : 'Publish Live'}
                      </button>
                    </form>

                    <div className="glass-panel rounded-2xl p-6 space-y-3">
                      <h3 className="text-base font-bold text-white">Published Jobs ({jobs.length})</h3>
                      {jobs.length === 0 ? (
                        <p className="text-sm text-slate-300">No jobs published yet.</p>
                      ) : (
                        jobs.map((job) => (
                          <div
                            key={job.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3"
                          >
                            <div>
                              <div className="font-semibold text-white">{job.role}</div>
                              <div className="text-xs text-slate-300">
                                {job.company} · {job.tag}
                              </div>
                            </div>
                            <button
                              onClick={() => void handleDeleteJob(job.id)}
                              disabled={saving}
                              aria-label="Delete job"
                              className="rounded-lg border border-rose-500/35 bg-rose-500/15 p-2 text-rose-200 hover:bg-rose-500/25 transition"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {consoleTab === 'banner' && (
                  <form onSubmit={handleSaveBanner} className="glass-panel rounded-2xl p-6 space-y-4 max-w-2xl">
                    <h3 className="text-lg font-bold text-white">Live Broadcast Banner</h3>
                    <p className="text-xs text-slate-300">
                      Ye message sabhi students ko Founder page ke top par dikhega. Blank chhod ke save karne par hide ho jayega.
                    </p>
                    <textarea
                      value={draftBanner}
                      onChange={(e) => setDraftBanner(e.target.value)}
                      rows={3}
                      placeholder="e.g. Sunday 8 PM: Live DSA Sprint + Resume Review!"
                      className="w-full rounded-xl border border-white/15 bg-[#070d14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#4aff8a]"
                    />
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-xl bg-[#4aff8a] px-5 py-2.5 text-sm font-bold text-[#041008] hover:brightness-110 disabled:opacity-60 transition"
                    >
                      {saving ? 'Saving...' : 'Publish Banner'}
                    </button>
                  </form>
                )}

                {consoleTab === 'picks' && (
                  <form onSubmit={handleSavePicks} className="glass-panel rounded-2xl p-6 space-y-4 max-w-2xl">
                    <h3 className="text-lg font-bold text-white">Featured Picks (Live)</h3>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-200">DSA Pick</label>
                        <input
                          value={draftPicks.dsa}
                          onChange={(e) => setDraftPicks((p) => ({ ...p, dsa: e.target.value }))}
                          placeholder="e.g. Sliding Window — Longest Substring"
                          className="w-full rounded-xl border border-white/15 bg-[#070d14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#4aff8a]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-200">Roadmap Pick</label>
                        <input
                          value={draftPicks.roadmap}
                          onChange={(e) => setDraftPicks((p) => ({ ...p, roadmap: e.target.value }))}
                          placeholder="e.g. Full-Stack MERN (Chai aur Code)"
                          className="w-full rounded-xl border border-white/15 bg-[#070d14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#4aff8a]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-200">Studio Project Pick</label>
                        <input
                          value={draftPicks.studio}
                          onChange={(e) => setDraftPicks((p) => ({ ...p, studio: e.target.value }))}
                          placeholder="e.g. Realtime Expense Tracker with Supabase"
                          className="w-full rounded-xl border border-white/15 bg-[#070d14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#4aff8a]"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-xl bg-[#4aff8a] px-5 py-2.5 text-sm font-bold text-[#041008] hover:brightness-110 disabled:opacity-60 transition"
                    >
                      {saving ? 'Saving...' : 'Save Featured Picks'}
                    </button>
                  </form>
                )}

                {consoleTab === 'inbox' && (
                  <div className="glass-panel rounded-2xl p-6 space-y-3">
                    <h3 className="text-lg font-bold text-white">Student Feedback Inbox</h3>
                    {feedbackList.length === 0 ? (
                      <p className="text-sm text-slate-300">No messages yet.</p>
                    ) : (
                      feedbackList.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4"
                        >
                          <div className="space-y-1">
                            <div className="text-xs font-mono text-[#4aff8a]">{item.topic}</div>
                            <p className="text-sm text-white leading-relaxed">{item.message}</p>
                            <div className="text-[11px] text-slate-400">
                              {new Date(item.created_at).toLocaleString()}
                            </div>
                          </div>
                          <button
                            onClick={() => void handleDeleteFeedback(item.id)}
                            aria-label="Delete feedback"
                            className="rounded-lg border border-rose-500/35 bg-rose-500/15 p-2 text-rose-200 hover:bg-rose-500/25 transition shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FounderPage;
