import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Bell,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  Crown,
  Eye,
  EyeOff,
  Github,
  Inbox,
  Layers,
  LayoutDashboard,
  Linkedin,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  Rocket,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trash2,
  X
} from 'lucide-react';
import { useZeyloq } from '../core/store';
import { isCloudSyncActive, supabase } from '../core/supabase';
import {
  checkIsFounderAdmin,
  createFounderJob,
  deleteFounderFeedback,
  deleteFounderJob,
  fetchAllJobsAdmin,
  fetchFounderFeedback,
  fetchFounderSettings,
  getCurrentSession,
  saveFounderSetting,
  signInWithEmail,
  signOutAccount,
  submitFounderFeedback,
  toggleFounderJob,
  type FeaturedPicks,
  type FounderFeedback,
  type FounderJob
} from '../core/founderApi';

const FOUNDER_PHOTO = 'https://github.com/shauryprime.png?size=400';

export interface FounderPageProps {
  open: boolean;
  onClose: () => void;
  initialView?: 'public' | 'console';
  initialPublicTab?: PublicTab;
}

type PublicTab = 'story' | 'vision' | 'projects' | 'connect';
type ConsoleTab = 'overview' | 'jobs' | 'banner' | 'picks' | 'inbox';

export const FounderPage: React.FC<FounderPageProps> = ({
  open,
  onClose,
  initialView = 'public',
  initialPublicTab = 'story'
}) => {
  const { state } = useZeyloq();
  const [mode, setMode] = useState<'public' | 'console'>(initialView);
  const [publicTab, setPublicTab] = useState<PublicTab>(initialPublicTab);
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>('overview');
  const [imgErr, setImgErr] = useState(false);

  // Unified Account / Admin Auth State
  const [authLoading, setAuthLoading] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authMsg, setAuthMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Public Feedback state (saves straight to Supabase founder_feedback)
  const [fbTopic, setFbTopic] = useState('Feature Idea');
  const [fbText, setFbText] = useState('');
  const [fbBusy, setFbBusy] = useState(false);
  const [fbStatus, setFbStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Live Admin Console Data
  const [jobs, setJobs] = useState<FounderJob[]>([]);
  const [newRole, setNewRole] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newTag, setNewTag] = useState('Internship');
  const [newUrl, setNewUrl] = useState('');
  const [jobBusy, setJobBusy] = useState(false);
  const [jobMsg, setJobMsg] = useState<string>('');

  const [bannerText, setBannerText] = useState('');
  const [bannerStatus, setBannerStatus] = useState<string>('');

  const [picks, setPicks] = useState<FeaturedPicks>({
    dsa: '',
    roadmap: '',
    studio: ''
  });
  const [picksStatus, setPicksStatus] = useState<string>('');

  const [feedbackList, setFeedbackList] = useState<FounderFeedback[]>([]);

  const loadAdminData = useCallback(async () => {
    const [jobsRes, settingsRes, fbRes] = await Promise.all([
      fetchAllJobsAdmin(),
      fetchFounderSettings(),
      fetchFounderFeedback()
    ]);
    setJobs(jobsRes.data);
    setBannerText(settingsRes.broadcast_banner);
    setPicks(settingsRes.featured_picks);
    setFeedbackList(fbRes.data);
  }, []);

  const refreshAuth = useCallback(async () => {
    if (!isCloudSyncActive) {
      setUserEmail(null);
      setIsAdmin(false);
      return;
    }
    setAuthLoading(true);
    try {
      const session = await getCurrentSession();
      const email = session?.user?.email ?? null;
      setUserEmail(email);
      if (session) {
        const admin = await checkIsFounderAdmin();
        setIsAdmin(admin);
        if (admin) {
          await loadAdminData();
        }
      } else {
        setIsAdmin(false);
      }
    } finally {
      setAuthLoading(false);
    }
  }, [loadAdminData]);

  useEffect(() => {
    if (open) {
      setMode(initialView);
      setPublicTab(initialPublicTab);
      void refreshAuth();
    }
  }, [open, initialView, initialPublicTab, refreshAuth]);

  useEffect(() => {
    if (!supabase || !open) return;
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      void refreshAuth();
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [open, refreshAuth]);

  if (!open) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMsg(null);
    setAuthLoading(true);
    if (authMode === 'signup') {
      if (!supabase) {
        setAuthMsg({ type: 'err', text: 'Supabase is not configured in this build.' });
        setAuthLoading(false);
        return;
      }
      const { error } = await supabase.auth.signUp({
        email: loginEmail.trim(),
        password: loginPassword
      });
      if (error) {
        setAuthMsg({ type: 'err', text: error.message });
        setAuthLoading(false);
        return;
      }
      setLoginPassword('');
      setAuthMsg({
        type: 'ok',
        text: 'Account created! Check your email to confirm (or sign in if auto-confirm is on).'
      });
      setAuthLoading(false);
      return;
    }
    const res = await signInWithEmail(loginEmail, loginPassword);
    if (!res.ok) {
      setAuthMsg({ type: 'err', text: res.error ?? 'Sign in failed.' });
      setAuthLoading(false);
      return;
    }
    setLoginPassword('');
    await refreshAuth();
    setAuthMsg({ type: 'ok', text: 'Signed in successfully.' });
  };

  const handleLogout = async () => {
    await signOutAccount();
    setUserEmail(null);
    setIsAdmin(false);
    setJobs([]);
    setFeedbackList([]);
    setAuthMsg(null);
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setFbStatus(null);
    setFbBusy(true);
    const res = await submitFounderFeedback(fbTopic, fbText);
    setFbBusy(false);
    if (!res.ok) {
      setFbStatus({ type: 'err', text: res.error ?? 'Could not submit feedback.' });
      return;
    }
    setFbText('');
    setFbStatus({ type: 'ok', text: 'Feedback received! Saved securely for the Founder.' });
    if (isAdmin) {
      const fbRes = await fetchFounderFeedback();
      setFeedbackList(fbRes.data);
    }
  };

  const handleAddJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setJobMsg('');
    if (!newRole.trim() || !newCompany.trim()) return;
    setJobBusy(true);
    const res = await createFounderJob({
      role: newRole,
      company: newCompany,
      tag: newTag,
      url: newUrl
    });
    setJobBusy(false);
    if (!res.ok || !res.data) {
      setJobMsg(res.error ?? 'Failed to publish job.');
      return;
    }
    setJobs((prev) => [res.data as FounderJob, ...prev]);
    setNewRole('');
    setNewCompany('');
    setNewUrl('');
    setJobMsg('Published live to Zeyloq!');
    setTimeout(() => setJobMsg(''), 2000);
  };

  const handleToggleJob = async (job: FounderJob) => {
    const res = await toggleFounderJob(job.id, !job.is_active);
    if (res.ok) {
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, is_active: !j.is_active } : j))
      );
    }
  };

  const handleDeleteJob = async (id: string) => {
    const res = await deleteFounderJob(id);
    if (res.ok) {
      setJobs((prev) => prev.filter((j) => j.id !== id));
    }
  };

  const handleSaveBanner = async () => {
    setBannerStatus('Saving...');
    const res = await saveFounderSetting('broadcast_banner', { text: bannerText.trim() });
    setBannerStatus(res.ok ? 'Saved live ✓' : res.error ?? 'Save failed');
    setTimeout(() => setBannerStatus(''), 2500);
  };

  const handleSavePicks = async () => {
    setPicksStatus('Saving...');
    const res = await saveFounderSetting('featured_picks', {
      dsa: picks.dsa.trim(),
      roadmap: picks.roadmap.trim(),
      studio: picks.studio.trim()
    });
    setPicksStatus(res.ok ? 'Saved live ✓' : res.error ?? 'Save failed');
    setTimeout(() => setPicksStatus(''), 2500);
  };

  const handleDeleteFeedback = async (id: string) => {
    const res = await deleteFounderFeedback(id);
    if (res.ok) {
      setFeedbackList((prev) => prev.filter((f) => f.id !== id));
    }
  };

  const pageBackdropStyle: React.CSSProperties = {
    background:
      'radial-gradient(ellipse 75% 45% at 18% 0%, rgba(45,212,191,0.16), transparent 62%), radial-gradient(ellipse 55% 40% at 88% 8%, rgba(251,191,36,0.09), transparent 58%), radial-gradient(ellipse 65% 50% at 50% 100%, rgba(56,189,248,0.12), transparent 65%), #07131e'
  };

  const portraitBackdropStyle: React.CSSProperties = {
    background:
      'radial-gradient(circle at 30% 25%, rgba(251,191,36,0.22), rgba(45,212,191,0.28) 42%, rgba(12,35,52,0.92) 100%)'
  };

  const heroCardClass =
    'rounded-3xl border border-[#7dd3fc]/[0.24] bg-gradient-to-br from-[#0f293c]/[0.88] via-[#0a1c2a]/[0.86] to-[#0d2230]/[0.90] backdrop-blur-xl shadow-[0_24px_70px_-28px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.12)]';

  const surfaceCardClass =
    'rounded-2xl border border-[#7dd3fc]/[0.20] bg-gradient-to-br from-[#0e2638]/[0.78] to-[#091a27]/[0.82] backdrop-blur-xl shadow-[0_14px_40px_-24px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.08)]';

  const primaryBtnClass =
    'inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#34d399] via-[#2dd4bf] to-[#38bdf8] px-5 py-2.5 text-sm font-bold text-[#04141d] shadow-[0_8px_28px_-10px_rgba(45,212,191,0.65),inset_0_1px_0_rgba(255,255,255,0.45)] hover:brightness-110 disabled:opacity-60 transition';

  const inputClass =
    'w-full rounded-xl border border-[#7dd3fc]/[0.24] bg-[#0a1d2c]/[0.88] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#5eead4] focus:ring-2 focus:ring-[#2dd4bf]/[0.22] transition';

  const publicTabs: { id: PublicTab; label: string; icon: React.ReactNode }[] = [
    { id: 'story', label: 'Story & Journey', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'vision', label: 'Vision & Why Zeyloq', icon: <Compass className="h-4 w-4" /> },
    { id: 'projects', label: 'Projects & Links', icon: <Rocket className="h-4 w-4" /> },
    { id: 'connect', label: 'Connect / Feedback', icon: <MessageSquare className="h-4 w-4" /> }
  ];

  const consoleTabs: { id: ConsoleTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'jobs', label: 'Jobs / Radar', icon: <Briefcase className="h-4 w-4" /> },
    { id: 'banner', label: 'Broadcast Banner', icon: <Bell className="h-4 w-4" /> },
    { id: 'picks', label: 'Featured Picks', icon: <Star className="h-4 w-4 text-amber-300" /> },
    { id: 'inbox', label: `Feedback (${feedbackList.length})`, icon: <Inbox className="h-4 w-4" /> }
  ];

  return createPortal(
    <div
      className="no-print fixed inset-0 z-[999] overflow-y-auto text-white"
      style={pageBackdropStyle}
    >
      {/* Cohesive Slate-Navy + Teal-Cyan Glass Sticky Header (zero flat white) */}
      <header className="sticky top-0 z-20 border-b border-[#7dd3fc]/[0.20] bg-[#081926]/[0.82] backdrop-blur-xl shadow-[0_10px_30px_-20px_rgba(0,0,0,0.85)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-xl border border-[#7dd3fc]/[0.22] bg-[#10293d]/[0.72] px-3.5 py-2 text-sm font-semibold text-slate-100 hover:border-[#5eead4]/[0.45] hover:bg-[#14344c]/[0.82] transition"
          >
            <ArrowLeft className="h-4 w-4 text-[#5eead4]" /> Back to Zeyloq
          </button>

          <div className="flex items-center gap-1 rounded-xl border border-[#7dd3fc]/[0.22] bg-[#0b2030]/[0.85] p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
            <button
              onClick={() => setMode('public')}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                mode === 'public'
                  ? 'bg-gradient-to-r from-[#2dd4bf]/[0.28] to-[#38bdf8]/[0.22] border border-[#5eead4]/[0.55] text-white shadow-[0_0_18px_-6px_rgba(45,212,191,0.65)]'
                  : 'border border-transparent text-slate-300 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              Founder Profile
            </button>
            <button
              onClick={() => setMode('console')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                mode === 'console'
                  ? isAdmin
                    ? 'bg-gradient-to-r from-amber-400/[0.22] to-teal-400/[0.22] border border-amber-300/[0.55] text-amber-100 shadow-[0_0_18px_-6px_rgba(251,191,36,0.5)]'
                    : 'bg-gradient-to-r from-[#2dd4bf]/[0.28] to-[#38bdf8]/[0.22] border border-[#5eead4]/[0.55] text-white shadow-[0_0_18px_-6px_rgba(45,212,191,0.65)]'
                  : 'border border-transparent text-slate-300 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              {isAdmin ? (
                <ShieldCheck className="h-4 w-4 text-amber-300" />
              ) : (
                <Lock className="h-4 w-4 text-[#5eead4]" />
              )}
              {isAdmin ? 'Admin Console' : 'Account'}
            </button>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Founder Page"
            className="rounded-xl border border-[#7dd3fc]/[0.18] bg-[#10293d]/[0.62] p-2 text-slate-200 hover:border-[#5eead4]/[0.45] hover:text-white hover:bg-[#16364f]/[0.8] transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-8 pb-20">
        {mode === 'public' ? (
          <>
            {/* Hero Identity Card — Rich layered navy-teal surface + selective champagne-gold prestige accent */}
            <section className={`relative overflow-hidden ${heroCardClass} p-6 sm:p-10 grid md:grid-cols-12 gap-8 items-center`}>
              {/* Subtle top gold-to-teal hairline shimmer */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-300/[0.65] to-[#5eead4]/[0.7]"
              />
              {/* Soft internal ambient glow for depth (not flat dark) */}
              <div
                aria-hidden="true"
                className="pointer-events-none -right-24 -top-24 absolute h-72 w-72 rounded-full bg-[#2dd4bf]/[0.12] blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none -left-20 -bottom-24 absolute h-64 w-64 rounded-full bg-amber-400/[0.08] blur-3xl"
              />

              <div className="relative md:col-span-4 flex justify-center">
                <div className="p-[3px] rounded-full bg-gradient-to-br from-amber-300/[0.85] via-[#fde68a]/[0.45] to-[#2dd4bf]/[0.8] shadow-[0_0_42px_-10px_rgba(251,191,36,0.38)]">
                  <div className="p-1.5 rounded-full bg-[#091a27]">
                    <div
                      className="w-40 h-40 sm:w-48 sm:h-48 rounded-full overflow-hidden border border-white/25 flex items-center justify-center"
                      style={portraitBackdropStyle}
                    >
                      {!imgErr ? (
                        <img
                          src={FOUNDER_PHOTO}
                          alt="Shaury Srivastava — Founder & CEO of ZEYLOQ"
                          onError={() => setImgErr(true)}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <span className="font-mono text-5xl font-black text-amber-200">SS</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative md:col-span-8 text-center md:text-left space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-400/[0.16] via-amber-300/[0.10] to-teal-400/[0.12] border border-amber-300/[0.45] font-mono text-xs font-bold uppercase tracking-wider text-amber-200 shadow-[0_0_20px_-8px_rgba(251,191,36,0.55)]">
                  <Crown className="h-3.5 w-3.5 text-amber-300" />
                  Founder &amp; CEO · Architect of ZEYLOQ
                </span>
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
                  Shaury Srivastava
                </h1>
                <p className="text-base sm:text-lg font-semibold bg-gradient-to-r from-[#5eead4] via-[#7dd3fc] to-amber-200 bg-clip-text text-transparent">
                  Founder &amp; CEO · B.Tech CSE
                </p>
                <p className="text-sm sm:text-base text-slate-200">
                  Dr. A.P.J. Abdul Kalam Technical University, Lucknow
                </p>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
                  <a
                    href="https://www.linkedin.com/in/shaury-srivastava-808583415/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0A66C2] hover:bg-[#08529C] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_-10px_rgba(10,102,194,0.8)] transition"
                  >
                    <Linkedin className="h-4 w-4" /> LinkedIn
                  </a>
                  <a
                    href="https://github.com/shauryprime"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#7dd3fc]/[0.28] bg-[#123047]/[0.78] hover:bg-[#193d58]/[0.88] px-4 py-2.5 text-sm font-semibold text-white transition"
                  >
                    <Github className="h-4 w-4" /> GitHub
                  </a>
                  <a
                    href="mailto:shaurysrivastava78@gmail.com"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#5eead4]/[0.45] bg-[#2dd4bf]/[0.14] hover:bg-[#2dd4bf]/[0.24] px-4 py-2.5 text-sm font-semibold text-[#6ee7b7] transition"
                  >
                    <Mail className="h-4 w-4" /> Email
                  </a>
                </div>
              </div>
            </section>

            {/* 4 Public Tabs — Luminous active pill instead of flat white */}
            <nav className="flex flex-wrap gap-2 border-b border-[#7dd3fc]/[0.18] pb-3">
              {publicTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setPublicTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    publicTab === tab.id
                      ? 'border border-[#6ee7b7]/[0.62] bg-gradient-to-r from-[#2dd4bf]/[0.24] to-[#38bdf8]/[0.18] text-white shadow-[0_0_20px_-8px_rgba(45,212,191,0.55)]'
                      : 'border border-[#7dd3fc]/[0.18] bg-[#0e2436]/[0.65] text-slate-200 hover:border-[#7dd3fc]/[0.35] hover:bg-[#133047]/[0.78] hover:text-white'
                  }`}
                >
                  <span className={publicTab === tab.id ? 'text-[#6ee7b7]' : 'text-slate-300'}>
                    {tab.icon}
                  </span>
                  {tab.label}
                </button>
              ))}
            </nav>

            {publicTab === 'story' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <div className={`lg:col-span-7 ${surfaceCardClass} p-6 sm:p-8 space-y-4 text-slate-100 leading-relaxed`}>
                  <h2 className="text-2xl font-bold text-white">The Story Behind Zeyloq</h2>
                  <p>
                    As a <strong className="text-white">B.Tech CSE</strong> student at{' '}
                    <strong className="text-white">
                      Dr. A.P.J. Abdul Kalam Technical University, Lucknow
                    </strong>
                    , I saw the same pattern across every hostel room: students weren&apos;t short on effort — they were overwhelmed by scattered roadmaps and random advice. Every morning started with one question:{' '}
                    <span className="text-[#5eead4] font-semibold">“Aaj mujhe kya karna hai?”</span>
                  </p>
                  <p>
                    Zeyloq turns scattered preparation into one disciplined operating system: clear daily missions, Hindi/Hinglish learning paths, deployable proof-of-work, and direct focus on placement readiness.
                  </p>
                </div>

                <div className={`lg:col-span-5 ${surfaceCardClass} p-6 space-y-4`}>
                  <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#5eead4]">
                    Builder Timeline
                  </h3>
                  <div className="space-y-4 border-l-2 border-[#2dd4bf]/[0.38] pl-4">
                    {[
                      {
                        t: 'B.Tech CSE · AKTU Lucknow',
                        d: 'Building real software alongside core CS fundamentals.',
                        gold: false
                      },
                      {
                        t: 'HorizonStack Launch',
                        d: 'Independent web platform — strictly separate from Zeyloq.',
                        gold: false
                      },
                      {
                        t: 'Zeyloq Career OS',
                        d: '10-Hub interactive Career OS designed for Indian college students.',
                        gold: true
                      },
                      {
                        t: 'Live Supabase + RLS',
                        d: 'Unified Account login, live Founder Admin Console, and real feedback.',
                        gold: false
                      }
                    ].map((item) => (
                      <div key={item.t} className="relative">
                        <span
                          className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ${
                            item.gold
                              ? 'bg-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.8)]'
                              : 'bg-[#5eead4]'
                          }`}
                        />
                        <div className={`text-sm font-bold ${item.gold ? 'text-amber-200' : 'text-white'}`}>
                          {item.t}
                        </div>
                        <p className="text-xs text-slate-200 mt-0.5">{item.d}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {publicTab === 'vision' && (
              <div className="space-y-5">
                <div className={`${surfaceCardClass} p-6 sm:p-7 flex items-start gap-4`}>
                  <div className="rounded-xl border border-[#5eead4]/[0.35] bg-[#2dd4bf]/[0.14] p-2.5 shrink-0">
                    <Compass className="h-6 w-6 text-[#5eead4]" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-2xl font-bold text-white">Vision</h2>
                    <p className="text-slate-100 leading-relaxed">
                      Build India&apos;s clearest, distraction-free <strong className="text-white">Career Operating System</strong> — a 3D-powered professional product where students move deliberately from learning fundamentals to shipping projects and earning opportunities.
                    </p>
                  </div>
                </div>
