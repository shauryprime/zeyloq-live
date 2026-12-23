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

  const [authLoading, setAuthLoading] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authMsg, setAuthMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [fbTopic, setFbTopic] = useState('Feature Idea');
  const [fbText, setFbText] = useState('');
  const [fbBusy, setFbBusy] = useState(false);
  const [fbStatus, setFbStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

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

  const portraitBackdropStyle = {
    background:
      'radial-gradient(circle at 30% 25%, rgba(45,212,191,0.34), rgba(15,53,75,0.45) 55%, rgba(7,19,30,0.96) 100%)'
  };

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
    { id: 'picks', label: 'Featured Picks', icon: <Star className="h-4 w-4" /> },
    { id: 'inbox', label: `Feedback (${feedbackList.length})`, icon: <Inbox className="h-4 w-4" /> }
  ];

  return createPortal(
    <div className="no-print fixed inset-0 z-[999] overflow-y-auto bg-[#07131e] text-white">
      <header className="sticky top-0 z-20 border-b border-slate-300/80 bg-[#f1f7fb]/96 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-[#0f354b] hover:bg-slate-100 transition"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Zeyloq
          </button>

          <div className="flex items-center gap-1 rounded-xl border border-slate-300 bg-white p-1">
            <button
              onClick={() => setMode('public')}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                mode === 'public'
                  ? 'bg-[#0f354b] text-white'
                  : 'text-[#0f354b] hover:bg-slate-100'
              }`}
            >
              Founder Profile
            </button>
            <button
              onClick={() => setMode('console')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                mode === 'console'
                  ? 'bg-[#0f354b] text-white'
                  : 'text-[#0f354b] hover:bg-slate-100'
              }`}
            >
              {isAdmin ? <ShieldCheck className="h-4 w-4 text-teal-400" /> : <Lock className="h-4 w-4" />}
              {isAdmin ? 'Admin Console' : 'Account'}
            </button>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Founder Page"
            className="rounded-lg p-2 text-[#0f354b] hover:bg-slate-200 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-8 pb-20">
        {mode === 'public' ? (
          <>
            <section className="glass-panel rounded-3xl p-6 sm:p-10 grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-4 flex justify-center">
                <div className="p-2.5 rounded-full border-2 border-dashed border-[#5eead4]/75 shadow-[0_0_40px_-10px_rgba(94,234,212,0.45)]">
                  <div
                    className="w-40 h-40 sm:w-48 sm:h-48 rounded-full overflow-hidden border-2 border-white/30 flex items-center justify-center"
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
                      <span className="font-mono text-5xl font-black text-[#5eead4]">SS</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="md:col-span-8 text-center md:text-left space-y-3">
                <span className="inline-block px-3.5 py-1 rounded-full bg-teal-500/15 border border-teal-400/40 font-mono text-xs font-bold uppercase tracking-wider text-[#5eead4]">
                  Founder &amp; CEO · Architect of ZEYLOQ
                </span>
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
                  Shaury Srivastava
                </h1>
                <p className="text-base sm:text-lg font-semibold text-[#5eead4]">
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
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0A66C2] hover:bg-[#08529C] px-4 py-2.5 text-sm font-semibold text-white transition"
                  >
                    <Linkedin className="h-4 w-4" /> LinkedIn
                  </a>
                  <a
                    href="https://github.com/shauryprime"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-4 py-2.5 text-sm font-semibold text-white transition"
                  >
                    <Github className="h-4 w-4" /> GitHub
                  </a>
                  <a
                    href="mailto:shaurysrivastava78@gmail.com"
                    className="inline-flex items-center gap-2 rounded-xl border border-teal-400/40 bg-teal-500/15 hover:bg-teal-500/25 px-4 py-2.5 text-sm font-semibold text-[#5eead4] transition"
                  >
                    <Mail className="h-4 w-4" /> Email
                  </a>
                </div>
              </div>
            </section>

            <nav className="flex flex-wrap gap-2 border-b border-white/15 pb-3">
              {publicTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setPublicTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    publicTab === tab.id
                      ? 'bg-[#f1f7fb] text-[#0f354b]'
                      : 'border border-white/15 bg-white/5 text-slate-100 hover:bg-white/15'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </nav>

            {publicTab === 'story' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7 glass-panel rounded-2xl p-6 sm:p-8 space-y-4 text-slate-100 leading-relaxed">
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

                <div className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-4">
                  <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#5eead4]">
                    Builder Timeline
                  </h3>
                  <div className="space-y-4 border-l-2 border-teal-400/40 pl-4">
                    {[
                      { t: 'B.Tech CSE · AKTU Lucknow', d: 'Building real software alongside core CS fundamentals.' },
                      { t: 'HorizonStack Launch', d: 'Independent web platform — strictly separate from Zeyloq.' },
                      { t: 'Zeyloq Career OS', d: '10-Hub interactive Career OS designed for Indian college students.' },
                      { t: 'Live Supabase + RLS', d: 'Unified Account login, live Founder Admin Console, and real feedback.' }
                    ].map((item) => (
                      <div key={item.t} className="relative">
                        <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#5eead4]" />
                        <div className="text-sm font-bold text-white">{item.t}</div>
                        <p className="text-xs text-slate-200 mt-0.5">{item.d}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {publicTab === 'vision' && (
              <div className="space-y-5">
                <div className="glass-panel rounded-2xl p-6 sm:p-7 flex items-start gap-4">
                  <Compass className="h-6 w-6 text-[#5eead4] shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <h2 className="text-2xl font-bold text-white">Vision</h2>
                    <p className="text-slate-100 leading-relaxed">
                      Build India&apos;s clearest, distraction-free <strong className="text-white">Career Operating System</strong> — a 3D-powered professional product where students move deliberately from learning fundamentals to shipping projects and earning opportunities.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="glass-panel rounded-2xl p-6 space-y-2">
                    <Target className="h-5 w-5 text-[#5eead4]" />
                    <div className="text-sm font-bold text-white">Calm Focus</div>
                    <p className="text-sm text-slate-200">
                      Tab-first navigation on phone and desktop with zero endless scroll walls.
                    </p>
                  </div>
                  <div className="glass-panel rounded-2xl p-6 space-y-2">
                    <Sparkles className="h-5 w-5 text-[#5eead4]" />
                    <div className="text-sm font-bold text-white">Zero Fake Hype</div>
                    <p className="text-sm text-slate-200">
                      Every metric reflects real progress, solved problems, and shipped work.
                    </p>
                  </div>
                  <div className="glass-panel rounded-2xl p-6 space-y-2">
                    <Layers className="h-5 w-5 text-[#5eead4]" />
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
                <div className="glass-panel rounded-2xl p-6 space-y-3">
                  <span className="inline-block rounded-full bg-teal-500/15 border border-teal-400/40 px-3 py-0.5 font-mono text-xs font-bold text-[#5eead4]">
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
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#f1f7fb] px-4 py-2 text-sm font-bold text-[#0f354b] hover:bg-white transition"
                    >
                      Open Live App <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <a
                      href="https://github.com/shauryprime/zeyloq-live"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20 transition"
                    >
                      <Github className="h-4 w-4" /> Repository
                    </a>
                  </div>
                </div>

                <div className="glass-panel rounded-2xl p-6 space-y-3">
                  <span className="inline-block rounded-full bg-sky-500/15 border border-sky-400/40 px-3 py-0.5 font-mono text-xs font-bold text-sky-300">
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
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#f1f7fb] px-4 py-2 text-sm font-bold text-[#0f354b] hover:bg-white transition"
                    >
                      Visit HorizonStack <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <a
                      href="https://github.com/shauryprime/Horizonstack"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20 transition"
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
                    className="glass-panel flex items-center justify-between rounded-2xl p-4 hover:bg-white/10 transition"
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
                    className="glass-panel flex items-center justify-between rounded-2xl p-4 hover:bg-white/10 transition"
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
                    className="glass-panel flex items-center justify-between rounded-2xl p-4 hover:bg-white/10 transition"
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
                  className="lg:col-span-7 glass-panel rounded-2xl p-6 space-y-4"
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
                            ? 'bg-[#f1f7fb] text-[#0f354b]'
                            : 'border border-white/20 bg-white/5 text-slate-100 hover:bg-white/15'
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
                    className="w-full rounded-xl border border-white/20 bg-[#07131e] p-3 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#5eead4]"
                    required
                    minLength={3}
                    maxLength={2000}
                  />
                  {fbStatus && (
                    <div
                      className={`rounded-xl px-4 py-2.5 text-sm font-medium ${
                        fbStatus.type === 'ok'
                          ? 'bg-teal-500/15 border border-teal-400/40 text-[#5eead4]'
                          : 'bg-rose-500/15 border border-rose-400/40 text-rose-200'
                      }`}
                    >
                      {fbStatus.text}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={fbBusy}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#f1f7fb] px-5 py-2.5 text-sm font-bold text-[#0f354b] hover:bg-white disabled:opacity-60 transition"
                  >
                    <Send className="h-4 w-4" /> {fbBusy ? 'Sending...' : 'Submit Feedback'}
                  </button>
                </form>
              </div>
            )}
          </>
        ) : !userEmail ? (
          <section className="mx-auto max-w-md glass-panel rounded-3xl p-7 sm:p-8 space-y-5">
            <div className="space-y-1.5 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500/15 border border-teal-400/40 text-[#5eead4]">
                <LogIn className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold text-white">Sign in to Zeyloq</h2>
              <p className="text-sm text-slate-200">
                One account login. Founder Console unlocks automatically for verified admin accounts.
              </p>
            </div>

            {!isCloudSyncActive ? (
              <div className="rounded-xl border border-amber-400/40 bg-amber-500/15 p-4 text-sm text-amber-100">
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
                    className="w-full rounded-xl border border-white/20 bg-[#07131e] px-4 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#5eead4]"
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
                    className="w-full rounded-xl border border-white/20 bg-[#07131e] px-4 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#5eead4]"
                    required
                  />
                </label>
                {authMsg && (
                  <div
                    className={`rounded-xl px-3.5 py-2.5 text-sm ${
                      authMsg.type === 'ok'
                        ? 'bg-teal-500/15 border border-teal-400/40 text-[#5eead4]'
                        : 'bg-rose-500/15 border border-rose-400/40 text-rose-200'
                    }`}
                  >
                    {authMsg.text}
                  </div>
                )}
<button
                  type="submit"
                  disabled={authLoading}
                  className="w-full rounded-xl bg-[#f1f7fb] px-5 py-2.5 text-sm font-bold text-[#0f354b] hover:bg-white disabled:opacity-60 transition"
                >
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
          <section className="mx-auto max-w-lg glass-panel rounded-3xl p-8 text-center space-y-4">
            <CheckCircle2 className="h-10 w-10 text-[#5eead4] mx-auto" />
            <h2 className="text-2xl font-bold text-white">Account Active</h2>
            <p className="text-sm text-slate-200">
              Signed in as <strong className="text-white">{userEmail}</strong> (Standard Account). Admin controls are restricted to verified Founder accounts via database RLS.
            </p>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </section>
        ) : (
          <section className="space-y-6">
            <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 border-teal-400/40">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-[#5eead4] shrink-0" />
                <div>
                  <div className="text-base font-bold text-white">
                    Founder Admin Console · LIVE
                  </div>
                  <div className="text-xs text-slate-200">
                    Verified as {userEmail} · Protected by PostgreSQL RLS
                  </div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-white/15 pb-3">
              {consoleTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setConsoleTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    consoleTab === tab.id
                      ? 'bg-[#f1f7fb] text-[#0f354b]'
                      : 'border border-white/15 bg-white/5 text-slate-100 hover:bg-white/15'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>

            {consoleTab === 'overview' && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Active Jobs (Live)', value: jobs.filter((j) => j.is_active).length },
                  { label: 'Feedback Inbox', value: feedbackList.length },
                  { label: 'Local XP', value: state.xp },
                  { label: 'DSA Solved (Local)', value: state.solvedDsa.length }
                ].map((m) => (
                  <div key={m.label} className="glass-panel rounded-2xl p-6">
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                      {m.label}
                    </div>
                    <div className="font-mono text-3xl font-black text-[#5eead4] mt-2">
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
                  className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-3.5"
                >
                  <h3 className="text-lg font-bold text-white">Publish Live Job</h3>
                  <input
                    type="text"
                    placeholder="Role (e.g. SDE Intern)"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="w-full rounded-xl border border-white/20 bg-[#07131e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#5eead4]"
                    required
                    minLength={2}
                    maxLength={120}
                  />
                  <input
                    type="text"
                    placeholder="Company"
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    className="w-full rounded-xl border border-white/20 bg-[#07131e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#5eead4]"
                    required
                    minLength={2}
                    maxLength={100}
                  />
                  <div className="flex gap-2">
                    <select
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      className="rounded-xl border border-white/20 bg-[#07131e] px-3 py-2.5 text-sm text-white outline-none"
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
                      className="flex-1 rounded-xl border border-white/20 bg-[#07131e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#5eead4]"
                    />
                  </div>
                  {jobMsg && <div className="text-sm text-[#5eead4]">{jobMsg}</div>}
                  <button
                    type="submit"
                    disabled={jobBusy}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#f1f7fb] px-4 py-2.5 text-sm font-bold text-[#0f354b] hover:bg-white disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" /> {jobBusy ? 'Publishing...' : 'Publish Live'}
                  </button>
                </form>

                <div className="lg:col-span-7 glass-panel rounded-2xl p-6 space-y-3">
                  <h3 className="text-lg font-bold text-white">All Jobs ({jobs.length})</h3>
                  {jobs.length === 0 ? (
                    <p className="text-sm text-slate-300">No jobs published yet.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {jobs.map((j) => (
                        <div
                          key={j.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#07131e] p-3.5"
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
                              className="rounded-lg border border-white/20 p-2 text-slate-200 hover:bg-white/10"
                            >
                              {j.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                            </button>
                            <button
                              onClick={() => void handleDeleteJob(j.id)}
                              title="Delete job"
                              className="rounded-lg border border-white/20 p-2 text-rose-300 hover:bg-rose-500/20"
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
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h3 className="text-lg font-bold text-white">Live Broadcast Banner</h3>
                <input
                  type="text"
                  value={bannerText}
                  onChange={(e) => setBannerText(e.target.value)}
                  placeholder="Leave empty to hide banner on Zeyloq"
                  className="w-full rounded-xl border border-white/20 bg-[#07131e] px-4 py-3 text-sm text-white outline-none focus:border-[#5eead4]"
                />
                {bannerText.trim() && (
                  <div className="rounded-xl border border-teal-400/40 bg-teal-500/15 px-4 py-2.5 text-sm font-medium text-[#5eead4]">
                    Preview: {bannerText}
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => void handleSaveBanner()}
                    className="rounded-xl bg-[#f1f7fb] px-5 py-2.5 text-sm font-bold text-[#0f354b] hover:bg-white"
                  >
                    Save Live Banner
                  </button>
                  {bannerStatus && <span className="text-sm text-[#5eead4]">{bannerStatus}</span>}
                </div>
              </div>
            )}

            {consoleTab === 'picks' && (
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h3 className="text-lg font-bold text-white">Featured Picks (Live)</h3>
                <div className="grid gap-3 md:grid-cols-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#5eead4]">DSA Pick</span>
                    <input
                      type="text"
                      value={picks.dsa}
                      onChange={(e) => setPicks({ ...picks, dsa: e.target.value })}
                      className="w-full rounded-xl border border-white/20 bg-[#07131e] px-3 py-2.5 text-sm text-white outline-none"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#5eead4]">Roadmap Pick</span>
                    <input
                      type="text"
                      value={picks.roadmap}
                      onChange={(e) => setPicks({ ...picks, roadmap: e.target.value })}
                      className="w-full rounded-xl border border-white/20 bg-[#07131e] px-3 py-2.5 text-sm text-white outline-none"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#5eead4]">Studio Pick</span>
                    <input
                      type="text"
                      value={picks.studio}
                      onChange={(e) => setPicks({ ...picks, studio: e.target.value })}
                      className="w-full rounded-xl border border-white/20 bg-[#07131e] px-3 py-2.5 text-sm text-white outline-none"
                    />
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => void handleSavePicks()}
                    className="rounded-xl bg-[#f1f7fb] px-5 py-2.5 text-sm font-bold text-[#0f354b] hover:bg-white"
                  >
                    Save Featured Picks
                  </button>
                  {picksStatus && <span className="text-sm text-[#5eead4]">{picksStatus}</span>}
                </div>
              </div>
            )}

            {consoleTab === 'inbox' && (
              <div className="glass-panel rounded-2xl p-6 space-y-3">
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
                        className="rounded-xl border border-white/15 bg-[#07131e] p-4 flex items-start justify-between gap-4"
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
                          className="rounded-lg border border-white/20 p-2 text-rose-300 hover:bg-rose-500/20 shrink-0"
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
