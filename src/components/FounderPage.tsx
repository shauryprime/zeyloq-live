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
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className={`${surfaceCardClass} p-6 space-y-2.5`}>
                    <div className="inline-flex rounded-lg border border-[#5eead4]/[0.3] bg-[#2dd4bf]/[0.14] p-2">
                      <Target className="h-5 w-5 text-[#5eead4]" />
                    </div>
                    <div className="text-sm font-bold text-white">Calm Focus</div>
                    <p className="text-sm text-slate-200">
                      Tab-first navigation on phone and desktop with zero endless scroll walls.
                    </p>
                  </div>
                  <div className={`${surfaceCardClass} p-6 space-y-2.5`}>
                    <div className="inline-flex rounded-lg border border-amber-300/[0.32] bg-amber-400/[0.12] p-2">
                      <Sparkles className="h-5 w-5 text-amber-300" />
                    </div>
                    <div className="text-sm font-bold text-white">Zero Fake Hype</div>
                    <p className="text-sm text-slate-200">
                      Every metric reflects real progress, solved problems, and shipped work.
                    </p>
                  </div>
                  <div className={`${surfaceCardClass} p-6 space-y-2.5`}>
                    <div className="inline-flex rounded-lg border border-sky-300/[0.3] bg-sky-400/[0.14] p-2">
                      <Layers className="h-5 w-5 text-sky-300" />
                    </div>
                    <div className="text-sm font-bold text-white">Hindi-First Clarity</div>
                    <p className="text-sm text-slate-200">
                      One-shot courses prioritize trusted Indian Hindi/Hinglish educators.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {publicTab === 'projects' && (
              <div className="grid gap-4 md:grid-cols-2">
                {/* Zeyloq Flagship Card — Selective Champagne-Gold Prestige Border */}
                <div className="relative overflow-hidden rounded-2xl border border-amber-300/[0.38] bg-gradient-to-br from-[#122b3d]/[0.86] via-[#0c2130]/[0.86] to-[#1a221d]/[0.78] backdrop-blur-xl p-6 space-y-3 shadow-[0_18px_45px_-22px_rgba(251,191,36,0.22),inset_0_1px_0_rgba(253,230,138,0.25)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-300/[0.75] via-[#fde68a]/[0.5] to-transparent"
                  />
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/[0.14] border border-amber-300/[0.45] px-3 py-0.5 font-mono text-xs font-bold text-amber-200">
                    <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                    ACTIVE FLAGSHIP · LIVE
                  </span>
                  <h3 className="text-2xl font-bold text-white">Zeyloq — 3D Career OS</h3>
                  <p className="text-sm text-slate-200">
                    10-Hub Career OS with daily missions, DSA pattern folders, Hindi-first learning links, Resume ATS scorer, and live Supabase Founder Console.
                  </p>
                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <a
                      href="https://zeyloq-live.vercel.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#34d399] via-[#2dd4bf] to-[#38bdf8] px-4 py-2 text-sm font-bold text-[#04141d] hover:brightness-110 transition"
                    >
                      Open Live App <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <a
                      href="https://github.com/shauryprime/zeyloq-live"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#7dd3fc]/[0.28] bg-[#123047]/[0.72] px-4 py-2 text-sm font-semibold text-white hover:bg-[#193d58]/[0.85] transition"
                    >
                      <Github className="h-4 w-4" /> Repository
                    </a>
                  </div>
                </div>

                {/* HorizonStack — Cool Sky-Blue Identity (distinct from Zeyloq flagship gold) */}
                <div className={`${surfaceCardClass} p-6 space-y-3`}>
                  <span className="inline-block rounded-full bg-sky-500/[0.16] border border-sky-400/[0.42] px-3 py-0.5 font-mono text-xs font-bold text-sky-300">
                    SEPARATE PROJECT · LIVE
                  </span>
                  <h3 className="text-2xl font-bold text-white">HorizonStack</h3>
                  <p className="text-sm text-slate-200">
                    Independent web platform focused on clean learning experiences — strictly separate from Zeyloq.
                  </p>
                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <a
                      href="https://horizonstack.vercel.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300/[0.45] bg-sky-400/[0.18] px-4 py-2 text-sm font-bold text-sky-100 hover:bg-sky-400/[0.28] transition"
                    >
                      Visit HorizonStack <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <a
                      href="https://github.com/shauryprime/Horizonstack"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#7dd3fc]/[0.25] bg-[#123047]/[0.72] px-4 py-2 text-sm font-semibold text-white hover:bg-[#193d58]/[0.85] transition"
                    >
                      <Github className="h-4 w-4" /> Repository
                    </a>
                  </div>
                </div>
              </div>
            )}

            {publicTab === 'connect' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-5 space-y-3">
                  <a
                    href="https://www.linkedin.com/in/shaury-srivastava-808583415/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${surfaceCardClass} flex items-center justify-between p-4 hover:border-[#38bdf8]/[0.45] hover:bg-[#133249]/[0.85] transition`}
                  >
                    <div className="flex items-center gap-3">
                      <Linkedin className="h-5 w-5 text-sky-400" />
                      <div>
                        <div className="text-sm font-bold text-white">LinkedIn</div>
                        <div className="text-xs text-slate-300">Connect &amp; Message</div>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-slate-300" />
                  </a>
                  <a
                    href="https://github.com/shauryprime"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${surfaceCardClass} flex items-center justify-between p-4 hover:border-[#7dd3fc]/[0.45] hover:bg-[#133249]/[0.85] transition`}
                  >
                    <div className="flex items-center gap-3">
                      <Github className="h-5 w-5 text-white" />
                      <div>
                        <div className="text-sm font-bold text-white">GitHub</div>
                        <div className="text-xs text-slate-300">@shauryprime</div>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-slate-300" />
                  </a>
                  <a
                    href="mailto:shaurysrivastava78@gmail.com"
                    className={`${surfaceCardClass} flex items-center justify-between p-4 hover:border-[#5eead4]/[0.45] hover:bg-[#133249]/[0.85] transition`}
                  >
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-[#5eead4]" />
                      <div>
                        <div className="text-sm font-bold text-white">Email</div>
                        <div className="text-xs text-slate-300 break-all">shaurysrivastava78@gmail.com</div>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-slate-300" />
                  </a>
                </div>

                <form
                  onSubmit={handleSubmitFeedback}
                  className={`lg:col-span-7 ${surfaceCardClass} p-6 space-y-4`}
                >
                  <h3 className="text-xl font-bold text-white">Send Direct Feedback</h3>
                  <div className="flex flex-wrap gap-2">
                    {['Feature Idea', 'Bug Report', 'Hindi Course Request', 'Collaboration'].map((t) => (
                      <button
                        type="button"
                        key={t}
                        onClick={() => setFbTopic(t)}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                          fbTopic === t
                            ? 'border border-[#6ee7b7]/[0.6] bg-[#6ee7b7]/[0.18] text-[#a7f3d0]'
                            : 'border border-[#7dd3fc]/[0.20] bg-[#0b2030]/[0.7] text-slate-200 hover:bg-[#133047]/[0.82]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={4}
                    value={fbText}
                    onChange={(e) => setFbText(e.target.value)}
                    placeholder="Share your feedback, bug, or what feature Zeyloq should add next..."
                    className={inputClass}
                    required
                    minLength={3}
                    maxLength={2000}
                  />
                  {fbStatus && (
                    <div
                      className={`rounded-xl px-4 py-2.5 text-sm font-medium ${
                        fbStatus.type === 'ok'
                          ? 'bg-teal-500/[0.15] border border-teal-400/[0.4] text-[#5eead4]'
                          : 'bg-rose-500/[0.15] border border-rose-400/[0.4] text-rose-200'
                      }`}
                    >
                      {fbStatus.text}
                    </div>
                  )}
                  <button type="submit" disabled={fbBusy} className={primaryBtnClass}>
                    <Send className="h-4 w-4" /> {fbBusy ? 'Sending...' : 'Submit Feedback'}
                  </button>
                </form>
              </div>
            )}
          </>
        ) : !userEmail ? (
          /* UNIFIED SINGLE SIGN-IN */
          <section className={`mx-auto max-w-md ${heroCardClass} p-7 sm:p-8 space-y-5`}>
            <div className="space-y-1.5 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2dd4bf]/[0.16] border border-[#5eead4]/[0.45] text-[#5eead4] shadow-[0_0_24px_-8px_rgba(45,212,191,0.65)]">
                <LogIn className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold text-white">
                {authMode === 'signin' ? 'Sign in to Zeyloq' : 'Create Student Account'}
              </h2>
              <p className="text-sm text-slate-200">
                {authMode === 'signin'
                  ? 'One login for students & Founder. Admin Console unlocks automatically for verified Founder accounts.'
                  : 'Free student account. Sync features and updates stay cleanly tied to your email.'}
              </p>
            </div>

            {!isCloudSyncActive ? (
              <div className="rounded-xl border border-amber-400/[0.4] bg-amber-500/[0.15] p-4 text-sm text-amber-100">
                Supabase environment variables are not active in this build.
              </div>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-200">Email</span>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                    required
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-200">Password</span>
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className={inputClass}
                    required
                  />
                </label>
                {authMsg && (
                  <div
                    className={`rounded-xl px-3.5 py-2.5 text-sm ${
                      authMsg.type === 'ok'
                        ? 'bg-teal-500/[0.15] border border-teal-400/[0.4] text-[#5eead4]'
                        : 'bg-rose-500/[0.15] border border-rose-400/[0.4] text-rose-200'
                    }`}
                  >
                    {authMsg.text}
                  </div>
                )}
                <button type="submit" disabled={authLoading} className={`w-full ${primaryBtnClass}`}>
                  {authLoading
                    ? authMode === 'signin'
                      ? 'Signing in...'
                      : 'Creating account...'
                    : authMode === 'signin'
                      ? 'Sign In'
                      : 'Create Account'}
                </button>
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode((m) => (m === 'signin' ? 'signup' : 'signin'));
                      setAuthMsg(null);
                    }}
                    className="text-xs font-semibold text-[#5eead4] hover:underline"
                  >
                    {authMode === 'signin'
                      ? 'New student? Create a free account'
                      : 'Already have an account? Sign in'}
                  </button>
                </div>
              </form>
            )}
          </section>
       ) : !isAdmin ? (
          /* Signed in as student — rich personal dashboard, zero admin controls exposed */
          <section className="mx-auto max-w-2xl space-y-5">
            <div className={`${heroCardClass} p-6 sm:p-8 space-y-6`}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#5eead4]/[0.45] bg-gradient-to-br from-[#2dd4bf]/[0.28] to-[#38bdf8]/[0.2] text-xl font-black text-white shadow-[0_0_24px_rgba(94,234,212,0.2)]">
                    {(state.name.trim() || userEmail || 'Z').slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl sm:text-2xl font-black text-white truncate">
                        {state.name.trim() || 'Zeyloq Student'}
                      </h2>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#5eead4]/[0.4] bg-[#2dd4bf]/[0.14] px-2.5 py-0.5 text-xs font-bold text-[#99f6e4]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Active
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 truncate">{userEmail}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#7dd3fc]/[0.28] bg-[#123047]/[0.78] px-4 py-2 text-sm font-semibold text-white hover:bg-[#193d58]/[0.9] transition"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </div>

              {/* Career Profile Pills */}
              <div className="flex flex-wrap gap-2">
                <span className="rounded-xl border border-white/[0.14] bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-slate-100">
                  {state.year}
                </span>
                <span className="rounded-xl border border-[#38bdf8]/[0.32] bg-[#0ea5e9]/[0.12] px-3 py-1.5 text-xs font-semibold text-[#bae6fd]">
                  Goal: {state.goal}
                </span>
                <span className="rounded-xl border border-[#4aff8a]/[0.3] bg-[#4aff8a]/[0.1] px-3 py-1.5 text-xs font-semibold text-[#a7f3d0]">
                  {state.level}
                </span>
                <span className="rounded-xl border border-amber-300/[0.3] bg-amber-400/[0.1] px-3 py-1.5 text-xs font-semibold text-amber-200">
                  {state.dailyMinutes >= 60 ? `${state.dailyMinutes / 60} hr/day` : `${state.dailyMinutes} min/day`}
                </span>
              </div>

              {/* Primary Live Progress Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl border border-[#4aff8a]/[0.28] bg-[#0d2824]/[0.55] p-4 space-y-1">
                  <div className="text-xs font-semibold text-[#99f6e4]">Total XP</div>
                  <div className="text-2xl font-black text-white">{state.xp}</div>
                  <div className="text-xs text-slate-300">+{state.todayXpEarned} today</div>
                </div>
                <div className="rounded-2xl border border-amber-300/[0.28] bg-[#2a2210]/[0.48] p-4 space-y-1">
                  <div className="text-xs font-semibold text-amber-200">Streak</div>
                  <div className="text-2xl font-black text-white">{state.streak}d</div>
                  <div className="text-xs text-slate-300">Best: {state.bestStreak}d</div>
                </div>
                <div className="rounded-2xl border border-[#38bdf8]/[0.28] bg-[#0e2336]/[0.55] p-4 space-y-1">
                  <div className="text-xs font-semibold text-[#bae6fd]">DSA Solved</div>
                  <div className="text-2xl font-black text-white">{state.solvedDsa.length}</div>
                  <div className="text-xs text-slate-300">Questions done</div>
                </div>
                <div className="rounded-2xl border border-purple-300/[0.28] bg-[#221738]/[0.5] p-4 space-y-1">
                  <div className="text-xs font-semibold text-purple-200">Roadmap</div>
                  <div className="text-2xl font-black text-white">{state.completedNodes.length}</div>
                  <div className="text-xs text-slate-300">Nodes checked</div>
                </div>
              </div>

              {/* Secondary Career OS Counters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 border-t border-white/[0.1]">
                <div className="rounded-xl bg-white/[0.04] px-3 py-2.5 flex items-center justify-between">
                  <span className="text-xs text-slate-300">Studio Ships</span>
                  <span className="text-sm font-bold text-white">{state.studioSubmissions.length}</span>
                </div>
                <div className="rounded-xl bg-white/[0.04] px-3 py-2.5 flex items-center justify-between">
                  <span className="text-xs text-slate-300">Kanban Jobs</span>
                  <span className="text-sm font-bold text-white">{state.kanban.length}</span>
                </div>
                <div className="rounded-xl bg-white/[0.04] px-3 py-2.5 flex items-center justify-between">
                  <span className="text-xs text-slate-300">Quiz Best</span>
                  <span className="text-sm font-bold text-white">{state.quizBestScore}%</span>
                </div>
                <div className="rounded-xl bg-white/[0.04] px-3 py-2.5 flex items-center justify-between">
                  <span className="text-xs text-slate-300">Squads</span>
                  <span className="text-sm font-bold text-white">{state.joinedSquads.length}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 pt-1">
                <span>Progress updates automatically from your active Zeyloq Career OS session.</span>
                <span className="font-mono text-slate-400">RLS-Protected Account</span>
              </div>
            </div>
          </section>
        ) : (
          /* LIVE FOUNDER ADMIN CONSOLE — Selective Champagne-Gold Verified Banner */
          <section className="space-y-6">
            <div className="relative overflow-hidden rounded-2xl border border-amber-300/[0.42] bg-gradient-to-r from-[#13293a]/[0.88] via-[#102636]/[0.86] to-[#1d251b]/[0.82] backdrop-blur-xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-[0_14px_38px_-20px_rgba(251,191,36,0.28),inset_0_1px_0_rgba(253,230,138,0.25)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-300/[0.75] via-[#fde68a]/[0.4] to-[#5eead4]/[0.55]"
              />
              <div className="flex items-center gap-3">
                <div className="rounded-xl border border-amber-300/[0.42] bg-amber-400/[0.14] p-2 shrink-0">
                  <ShieldCheck className="h-6 w-6 text-amber-300" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-base font-bold text-white">
                    Founder Admin Console
                    <span className="rounded-full border border-amber-300/[0.45] bg-amber-400/[0.14] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-200">
                      Verified Live
                    </span>
                  </div>
                  <div className="text-xs text-slate-200">
                    Verified as {userEmail} · Protected by PostgreSQL RLS
                  </div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-xl border border-[#7dd3fc]/[0.28] bg-[#123047]/[0.78] px-4 py-2 text-sm font-semibold text-white hover:bg-[#193d58]/[0.9] transition"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-[#7dd3fc]/[0.18] pb-3">
              {consoleTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setConsoleTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    consoleTab === tab.id
                      ? 'border border-[#6ee7b7]/[0.62] bg-gradient-to-r from-[#2dd4bf]/[0.24] to-[#38bdf8]/[0.18] text-white shadow-[0_0_20px_-8px_rgba(45,212,191,0.55)]'
                      : 'border border-[#7dd3fc]/[0.18] bg-[#0e2436]/[0.65] text-slate-200 hover:border-[#7dd3fc]/[0.35] hover:bg-[#133047]/[0.78]'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>

            {consoleTab === 'overview' && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Active Jobs (Live)', value: jobs.filter((j) => j.is_active).length, accent: 'text-[#5eead4]' },
                  { label: 'Feedback Inbox', value: feedbackList.length, accent: 'text-sky-300' },
                  { label: 'Local XP', value: state.xp, accent: 'text-amber-300' },
                  { label: 'DSA Solved (Local)', value: state.solvedDsa.length, accent: 'text-[#6ee7b7]' }
                ].map((m) => (
                  <div key={m.label} className={`${surfaceCardClass} p-6`}>
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                      {m.label}
                    </div>
                    <div className={`font-mono text-3xl font-black mt-2 ${m.accent}`}>
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {consoleTab === 'jobs' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <form
                  onSubmit={handleAddJob}
                  className={`lg:col-span-5 ${surfaceCardClass} p-6 space-y-3.5`}
                >
                  <h3 className="text-lg font-bold text-white">Publish Live Job</h3>
                  <input
                    type="text"
                    placeholder="Role (e.g. SDE Intern)"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className={inputClass}
                    required
                    minLength={2}
                    maxLength={120}
                  />
                  <input
                    type="text"
                    placeholder="Company"
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    className={inputClass}
                    required
                    minLength={2}
                    maxLength={100}
                  />
                  <div className="flex gap-2">
                    <select
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      className="rounded-xl border border-[#7dd3fc]/[0.24] bg-[#0a1d2c]/[0.92] px-3 py-2.5 text-sm text-white outline-none focus:border-[#5eead4]"
                    >
                      <option>Internship</option>
                      <option>Full-Time</option>
                      <option>Hackathon</option>
                      <option>Remote</option>
                    </select>
                    <input
                      type="url"
                      placeholder="https://apply-link"
                      value={newUrl}
                      onChange={(e) => setNewUrl(e.target.value)}
                      className={`flex-1 ${inputClass}`}
                    />
                  </div>
                  {jobMsg && <div className="text-sm text-[#5eead4]">{jobMsg}</div>}
                  <button type="submit" disabled={jobBusy} className={primaryBtnClass}>
                    <Plus className="h-4 w-4" /> {jobBusy ? 'Publishing...' : 'Publish Live'}
                  </button>
                </form>

                <div className={`lg:col-span-7 ${surfaceCardClass} p-6 space-y-3`}>
                  <h3 className="text-lg font-bold text-white">All Jobs ({jobs.length})</h3>
                  {jobs.length === 0 ? (
                    <p className="text-sm text-slate-300">No jobs published yet.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {jobs.map((j) => (
                        <div
                          key={j.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#7dd3fc]/[0.18] bg-[#0b2030]/[0.78] p-3.5"
                        >
                          <div>
                            <div className="text-sm font-bold text-white flex items-center gap-2">
                              {j.role}
                              {!j.is_active && (
                                <span className="rounded bg-slate-700 px-2 py-0.5 text-[11px] font-mono text-slate-200">
                                  Hidden
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-300">
                              {j.company} · <span className="text-[#5eead4]">{j.tag}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => void handleToggleJob(j)}
                              title={j.is_active ? 'Hide job' : 'Show job'}
                              className="rounded-lg border border-[#7dd3fc]/[0.22] p-2 text-slate-200 hover:bg-white/[0.1]"
                            >
                              {j.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                            </button>
                            <button
                              onClick={() => void handleDeleteJob(j.id)}
                              title="Delete job"
                              className="rounded-lg border border-[#7dd3fc]/[0.22] p-2 text-rose-300 hover:bg-rose-500/[0.2]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {consoleTab === 'banner' && (
              <div className={`${surfaceCardClass} p-6 space-y-4`}>
                <h3 className="text-lg font-bold text-white">Live Broadcast Banner</h3>
                <input
                  type="text"
                  value={bannerText}
                  onChange={(e) => setBannerText(e.target.value)}
                  placeholder="Leave empty to hide banner on Zeyloq"
                  className={inputClass}
                />
                {bannerText.trim() && (
                  <div className="rounded-xl border border-teal-400/[0.4] bg-teal-500/[0.15] px-4 py-2.5 text-sm font-medium text-[#5eead4]">
                    Preview: {bannerText}
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <button onClick={() => void handleSaveBanner()} className={primaryBtnClass}>
                    Save Live Banner
                  </button>
                  {bannerStatus && <span className="text-sm text-[#5eead4]">{bannerStatus}</span>}
                </div>
              </div>
            )}

            {consoleTab === 'picks' && (
              <div className={`${surfaceCardClass} p-6 space-y-4`}>
                <h3 className="flex items-center gap-2 text-lg font-bold text-white">
                  <Star className="h-5 w-5 text-amber-300" />
                  Featured Picks (Live)
                </h3>
                <div className="grid gap-3 md:grid-cols-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-amber-200">DSA Pick</span>
                    <input
                      type="text"
                      value={picks.dsa}
                      onChange={(e) => setPicks({ ...picks, dsa: e.target.value })}
                      className={inputClass}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#5eead4]">Roadmap Pick</span>
                    <input
                      type="text"
                      value={picks.roadmap}
                      onChange={(e) => setPicks({ ...picks, roadmap: e.target.value })}
                      className={inputClass}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-sky-300">Studio Pick</span>
                    <input
                      type="text"
                      value={picks.studio}
                      onChange={(e) => setPicks({ ...picks, studio: e.target.value })}
                      className={inputClass}
                    />
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => void handleSavePicks()} className={primaryBtnClass}>
                    Save Featured Picks
                  </button>
                  {picksStatus && <span className="text-sm text-[#5eead4]">{picksStatus}</span>}
                </div>
              </div>
            )}

            {consoleTab === 'inbox' && (
              <div className={`${surfaceCardClass} p-6 space-y-3`}>
                <h3 className="text-lg font-bold text-white">
                  Student Feedback Inbox ({feedbackList.length})
                </h3>
                {feedbackList.length === 0 ? (
                  <p className="text-sm text-slate-300">No feedback messages yet.</p>
                ) : (
                  <div className="space-y-3">
                    {feedbackList.map((f) => (
                      <div
                        key={f.id}
                        className="rounded-xl border border-[#7dd3fc]/[0.18] bg-[#0b2030]/[0.78] p-4 flex items-start justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs font-mono text-[#5eead4]">
                            <span>{f.topic}</span>
                            <span className="text-slate-400">
                              · {new Date(f.created_at).toLocaleString('en-IN')}
                            </span>
                          </div>
                          <p className="text-sm text-slate-100 whitespace-pre-wrap">{f.message}</p>
                        </div>
                        <button
                          onClick={() => void handleDeleteFeedback(f.id)}
                          title="Delete feedback"
                          className="rounded-lg border border-[#7dd3fc]/[0.22] p-2 text-rose-300 hover:bg-rose-500/[0.2] shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>
    </div>,
    document.body
  );
};

export default FounderPage;
