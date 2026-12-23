import React, { useEffect, useState } from 'react';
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
  Mail,
  MessageSquare,
  Plus,
  Rocket,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trash2,
  X
} from 'lucide-react';
import { useZeyloq } from '../core/store';

export interface FounderPageProps {
  open: boolean;
  onClose: () => void;
  initialView?: 'public' | 'console';
  initialPublicTab?: PublicTab;
}

type PublicTab = 'story' | 'vision' | 'projects' | 'connect';
type ConsoleTab = 'overview' | 'jobs' | 'content' | 'banner' | 'picks';

interface LocalJobDraft {
  id: string;
  role: string;
  company: string;
  tag: string;
  url: string;
}

const PORTRAIT_URL = 'https://github.com/shauryprime.png?size=400';
const CONSOLE_BANNER_KEY = 'zeyloq_founder_banner_draft';
const CONSOLE_JOBS_KEY = 'zeyloq_founder_jobs_draft';
const CONSOLE_PICKS_KEY = 'zeyloq_founder_picks_draft';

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

  useEffect(() => {
    if (open) {
      setMode(initialView);
      setPublicTab(initialPublicTab);
    }
  }, [open, initialView, initialPublicTab]);

  // Connect / feedback composer (opens pre-filled mailto — zero fake backend)
  const [fbTopic, setFbTopic] = useState('Feature Idea');
  const [fbText, setFbText] = useState('');

  // Founder Console: local preview drafts (wired to Supabase Auth + RLS in next phase)
  const [bannerText, setBannerText] = useState<string>(() => {
    try {
      return localStorage.getItem(CONSOLE_BANNER_KEY) || '';
    } catch {
      return '';
    }
  });
  const [bannerSaved, setBannerSaved] = useState(false);

  const [jobDrafts, setJobDrafts] = useState<LocalJobDraft[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(CONSOLE_JOBS_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [newRole, setNewRole] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newTag, setNewTag] = useState('Internship');
  const [newUrl, setNewUrl] = useState('');

  const [picks, setPicks] = useState<{ dsa: string; roadmap: string; studio: string }>(() => {
    try {
      const saved = localStorage.getItem(CONSOLE_PICKS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      dsa: 'Sliding Window — Max Sum Subarray of Size K',
      roadmap: 'Web Development · Phase 1 (Hindi YT)',
      studio: 'Portfolio + Case Study Builder'
    };
  });
  const [picksSaved, setPicksSaved] = useState(false);

  if (!open) return null;

  const saveBanner = () => {
    try {
      localStorage.setItem(CONSOLE_BANNER_KEY, bannerText.trim());
    } catch {
      // ignore
    }
    setBannerSaved(true);
    setTimeout(() => setBannerSaved(false), 1800);
  };

  const addJobDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRole.trim() || !newCompany.trim()) return;
    const next: LocalJobDraft[] = [
      {
        id: `draft-${Date.now()}`,
        role: newRole.trim(),
        company: newCompany.trim(),
        tag: newTag,
        url: newUrl.trim()
      },
      ...jobDrafts
    ];
    setJobDrafts(next);
    try {
      localStorage.setItem(CONSOLE_JOBS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setNewRole('');
    setNewCompany('');
    setNewUrl('');
  };

  const removeJobDraft = (id: string) => {
    const next = jobDrafts.filter((j) => j.id !== id);
    setJobDrafts(next);
    try {
      localStorage.setItem(CONSOLE_JOBS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const savePicks = () => {
    try {
      localStorage.setItem(CONSOLE_PICKS_KEY, JSON.stringify(picks));
    } catch {
      // ignore
    }
    setPicksSaved(true);
    setTimeout(() => setPicksSaved(false), 1800);
  };

  const sendFeedbackMail = () => {
    const subject = encodeURIComponent(`[ZEYLOQ · ${fbTopic}] Feedback`);
    const body = encodeURIComponent(fbText.trim() || 'Hi Shaury, sharing feedback on ZEYLOQ:');
    window.open(`mailto:shaurysrivastava78@gmail.com?subject=${subject}&body=${body}`, '_blank');
  };

  const portraitBackdropStyle = {
    background:
      'radial-gradient(circle at 30% 25%, rgba(74,255,138,0.34), rgba(44,243,255,0.18) 46%, rgba(11,26,24,0.96) 100%)'
  };

  const publicTabs: { id: PublicTab; label: string; icon: React.ReactNode }[] = [
    { id: 'story', label: 'Story & Journey', icon: <BookOpen className="h-3.5 w-3.5" /> },
    { id: 'vision', label: 'Vision & Why Zeyloq', icon: <Compass className="h-3.5 w-3.5" /> },
    { id: 'projects', label: 'Projects & Links', icon: <Rocket className="h-3.5 w-3.5" /> },
    { id: 'connect', label: 'Connect / Feedback', icon: <MessageSquare className="h-3.5 w-3.5" /> }
  ];

  const consoleTabs: { id: ConsoleTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-3.5 w-3.5" /> },
    { id: 'jobs', label: 'Jobs / Radar', icon: <Briefcase className="h-3.5 w-3.5" /> },
    { id: 'content', label: 'Content Manager', icon: <Layers className="h-3.5 w-3.5" /> },
    { id: 'banner', label: 'Broadcast Banner', icon: <Bell className="h-3.5 w-3.5" /> },
    { id: 'picks', label: 'Featured Picks', icon: <Star className="h-3.5 w-3.5" /> }
  ];

  return (
    <div className="no-print fixed inset-0 z-50 overflow-y-auto bg-[#040908]/96 backdrop-blur-xl text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 opacity-60"
        style={{
          background:
            'radial-gradient(ellipse 65% 100% at 50% 0%, rgba(74,255,138,0.18), rgba(44,243,255,0.08) 45%, transparent 80%)'
        }}
      />

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-20 border-b border-white/15 bg-[#050c0a]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/20 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to ZEYLOQ
          </button>

          <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 p-1">
            <button
              onClick={() => setMode('public')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-mono font-bold uppercase tracking-wider transition ${
                mode === 'public'
                  ? 'bg-[#4aff8a] text-[#04060a]'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              Showcase
            </button>
            <button
              onClick={() => setMode('console')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-mono font-bold uppercase tracking-wider transition ${
                mode === 'console'
                  ? 'bg-[#2cf3ff] text-[#04060a]'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Console
            </button>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Founder Page"
            className="rounded-full border border-white/20 bg-white/5 p-2 text-white/75 hover:bg-white/15 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-8 pb-20">
        {mode === 'public' ? (
          <>
            {/* Hero Identity Strip */}
            <section className="glass-panel rounded-3xl border border-[#4aff8a]/35 p-6 sm:p-10 grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-4 flex justify-center">
                <div className="p-3 rounded-full border-2 border-dashed border-[#4aff8a]/75 shadow-[0_0_52px_-8px_rgba(74,255,138,0.55)]">
                  <div
                    className="w-40 h-40 sm:w-48 sm:h-48 rounded-full overflow-hidden border-2 border-white/25 flex items-center justify-center relative"
                    style={portraitBackdropStyle}
                  >
                    {!imgErr ? (
                      <img
                        src={PORTRAIT_URL}
                        alt="Shaury Srivastava — Founder & CEO of ZEYLOQ"
                        loading="eager"
                        onError={() => setImgErr(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center select-none">
                        <span className="font-mono text-5xl font-black tracking-tight bg-gradient-to-br from-[#4aff8a] via-[#2cf3ff] to-white bg-clip-text text-transparent">
                          SS
                        </span>
                        <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-white/75 mt-1">
                          Founder
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="md:col-span-8 text-center md:text-left space-y-3">
                <span className="inline-block px-3.5 py-1 rounded-full bg-[#4aff8a]/15 border border-[#4aff8a]/40 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#4aff8a]">
                  Founder &amp; CEO · Architect of ZEYLOQ
                </span>
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
                  Shaury Srivastava
                </h1>
                <p className="text-base sm:text-lg font-bold bg-gradient-to-r from-[#4aff8a] via-[#2cf3ff] to-white bg-clip-text text-transparent">
                  Founder &amp; CEO · B.Tech CSE
                </p>
                <p className="text-sm text-white/80">
                  Dr. A.P.J. Abdul Kalam Technical University, Lucknow
                </p>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 pt-3">
                  <a
                    href="https://www.linkedin.com/in/shaury-srivastava-808583415/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0A66C2] hover:bg-[#08529C] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition"
                  >
                    <Linkedin className="h-4 w-4" /> LinkedIn
                  </a>
                  <a
                    href="https://github.com/shauryprime"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition"
                  >
                    <Github className="h-4 w-4" /> GitHub
                  </a>
                  <a
                    href="mailto:shaurysrivastava78@gmail.com"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#4aff8a]/40 bg-[#4aff8a]/15 hover:bg-[#4aff8a]/25 px-4 py-2 text-xs sm:text-sm font-semibold text-[#4aff8a] transition"
                  >
                    <Mail className="h-4 w-4" /> Email
                  </a>
                </div>
              </div>
            </section>

            {/* 4 Public Showcase Tabs */}
            <nav className="flex flex-wrap gap-2 border-b border-white/15 pb-3">
              {publicTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setPublicTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider transition ${
                    publicTab === tab.id
                      ? 'bg-[#4aff8a] text-[#04060a] shadow-[0_0_20px_rgba(74,255,138,0.3)]'
                      : 'border border-white/15 bg-white/5 text-white/85 hover:bg-white/15'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </nav>

            {publicTab === 'story' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7 glass-panel rounded-2xl p-6 sm:p-7 space-y-4 text-sm sm:text-base text-white/90 leading-relaxed">
                  <h2 className="text-xl font-black text-white">The Story Behind ZEYLOQ</h2>
                  <p>
                    As a <strong className="text-white">B.Tech CSE</strong> student at{' '}
                    <strong className="text-white">
                      Dr. A.P.J. Abdul Kalam Technical University, Lucknow
                    </strong>
                    , I kept noticing the exact same problem across every hostel room and study group: students weren&apos;t lazy — they were overwhelmed by scattered roadmaps, endless playlists, and random advice. Every morning ended with one question:{' '}
                    <span className="text-[#4aff8a] font-semibold">“Aaj mujhe kya karna hai?”</span>
                  </p>
                  <p>
                    So I decided to build an execution system instead of another bookmark list. <strong className="text-white">ZEYLOQ</strong> turns raw ambition into clear daily missions, Hindi/Hinglish learning paths, deployable projects, and measurable proof-of-work.
                  </p>
                </div>

                <div className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-4">
                  <h3 className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#2cf3ff]">
                    Builder Timeline
                  </h3>
                  <div className="space-y-4 border-l-2 border-[#4aff8a]/35 pl-4">
                    {[
                      { t: 'B.Tech CSE · AKTU Lucknow', d: 'Started building real web systems alongside coursework and core CS fundamentals.' },
                      { t: 'HorizonStack Launch', d: 'Shipped a separate web platform exploring clean visual storytelling and rapid deployment.' },
                      { t: 'ZEYLOQ Career OS', d: 'Architected a modular 10-Hub interactive Career OS tailored for Indian engineering students.' },
                      { t: 'Next: 180+ DSA & Cloud Sync', d: 'Expanding pattern folders, Hindi-first guides, and Supabase-powered Founder controls.' }
                    ].map((item) => (
                      <div key={item.t} className="relative">
                        <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#4aff8a] shadow-[0_0_10px_#4aff8a]" />
                        <div className="text-sm font-bold text-white">{item.t}</div>
                        <p className="text-xs text-white/75 mt-0.5 leading-relaxed">{item.d}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {publicTab === 'vision' && (
              <div className="space-y-5">
                <div className="glass-panel rounded-2xl border border-[#2cf3ff]/35 bg-[#2cf3ff]/10 p-6 flex items-start gap-4">
                  <Compass className="h-6 w-6 text-[#2cf3ff] shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <h2 className="text-xl font-black text-white">Vision</h2>
                    <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                      Build India&apos;s cleanest, distraction-free <strong className="text-white">Career Operating System</strong> — where students move systematically from fundamentals to real projects, Hindi/Hinglish mastery, and placement readiness without drowning in tabs.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="glass-panel rounded-2xl p-5 space-y-2">
                    <Target className="h-5 w-5 text-[#4aff8a]" />
                    <div className="font-mono text-xs font-bold uppercase text-[#4aff8a]">Zero Noise</div>
                    <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                      Tab-first navigation on phone and desktop so you jump directly to what matters instead of scrolling through walls of content.
                    </p>
                  </div>
                  <div className="glass-panel rounded-2xl p-5 space-y-2">
                    <Sparkles className="h-5 w-5 text-[#b16dff]" />
                    <div className="font-mono text-xs font-bold uppercase text-[#b16dff]">No Fake Hype</div>
                    <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                      No inflated scores or empty badges — every XP point, solved DSA pattern, and checklist item reflects real work you completed.
                    </p>
                  </div>
                  <div className="glass-panel rounded-2xl p-5 space-y-2">
                    <Layers className="h-5 w-5 text-[#ffd479]" />
                    <div className="font-mono text-xs font-bold uppercase text-[#ffd479]">Hindi-First Clarity</div>
                    <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                      Short one-shot courses prioritize trusted Indian Hindi/Hinglish educators so concepts click fast without language friction.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {publicTab === 'projects' && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="glass-panel rounded-2xl border border-[#4aff8a]/35 p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#4aff8a]">
                      Active Flagship
                    </span>
                    <span className="rounded-full bg-[#4aff8a]/15 border border-[#4aff8a]/40 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#4aff8a]">
                      LIVE
                    </span>
                  </div>
                  <h3 className="text-2xl font-black text-white">ZEYLOQ — 3D Career OS</h3>
                  <p className="text-sm text-white/80 leading-relaxed">
                    Modular 10-Hub Career Operating System with daily mission engine, DSA pattern folders, Hindi-first learning links, Resume ATS scorer, and mobile bottom dock.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <a
                      href="https://zeyloq-live.vercel.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#4aff8a] px-4 py-2 text-xs font-bold text-[#04060a] hover:brightness-110 transition"
                    >
                      Open Live App <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href="https://github.com/shauryprime/zeyloq-live"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
                    >
                      <Github className="h-3.5 w-3.5" /> Repository
                    </a>
                  </div>
                </div>

                <div className="glass-panel rounded-2xl border border-[#2cf3ff]/30 p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#2cf3ff]">
                      Separate Project
                    </span>
                    <span className="rounded-full bg-[#2cf3ff]/15 border border-[#2cf3ff]/40 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#2cf3ff]">
                      LIVE
                    </span>
                  </div>
                  <h3 className="text-2xl font-black text-white">HorizonStack</h3>
                  <p className="text-sm text-white/80 leading-relaxed">
                    Independent web platform focused on clean engineering learning and curated visual experiences — strictly separate from ZEYLOQ.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <a
                      href="https://horizonstack.vercel.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#2cf3ff] px-4 py-2 text-xs font-bold text-[#04060a] hover:brightness-110 transition"
                    >
                      Visit HorizonStack <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href="https://github.com/shauryprime/Horizonstack"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
                    >
                      <Github className="h-3.5 w-3.5" /> Repository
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
                    className="glass-panel flex items-center justify-between rounded-2xl border border-[#2cf3ff]/35 p-4 hover:bg-[#2cf3ff]/10 transition"
                  >
                    <div className="flex items-center gap-3">
                      <Linkedin className="h-5 w-5 text-[#2cf3ff]" />
                      <div>
                        <div className="text-sm font-bold text-white">LinkedIn</div>
                        <div className="text-xs text-white/70">Connect &amp; Message</div>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-white/60" />
                  </a>
                  <a
                    href="https://github.com/shauryprime"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-panel flex items-center justify-between rounded-2xl border border-white/20 p-4 hover:bg-white/10 transition"
                  >
                    <div className="flex items-center gap-3">
                      <Github className="h-5 w-5 text-white" />
                      <div>
                        <div className="text-sm font-bold text-white">GitHub</div>
                        <div className="text-xs text-white/70">@shauryprime</div>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-white/60" />
                  </a>
                  <a
                    href="mailto:shaurysrivastava78@gmail.com"
                    className="glass-panel flex items-center justify-between rounded-2xl border border-[#4aff8a]/35 p-4 hover:bg-[#4aff8a]/10 transition"
                  >
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-[#4aff8a]" />
                      <div>
                        <div className="text-sm font-bold text-white">Email</div>
                        <div className="text-xs text-white/70 break-all">shaurysrivastava78@gmail.com</div>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-white/60" />
                  </a>
                </div>

                <div className="lg:col-span-7 glass-panel rounded-2xl p-6 space-y-4">
                  <h3 className="text-lg font-black text-white">Send Direct Feedback</h3>
                  <div className="flex flex-wrap gap-2">
                    {['Feature Idea', 'Bug Report', 'Hindi Course Request', 'Collaboration'].map((t) => (
                      <button
                        key={t}
                        onClick={() => setFbTopic(t)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          fbTopic === t
                            ? 'bg-[#4aff8a] text-[#04060a]'
                            : 'border border-white/20 bg-white/5 text-white/80 hover:bg-white/15'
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
                    placeholder="Share your feedback, bug, or what feature ZEYLOQ should add next..."
                    className="w-full rounded-xl border border-white/20 bg-black/50 p-3 text-sm text-white outline-none focus:border-[#4aff8a]/60"
                  />
                  <button
                    onClick={sendFeedbackMail}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4aff8a] to-[#2cf3ff] px-5 py-2.5 text-sm font-bold text-[#04060a] hover:brightness-110 transition"
                  >
                    <Mail className="h-4 w-4" /> Open in Email App
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <section className="space-y-6">
            <div className="glass-panel rounded-2xl border border-[#ffd479]/40 bg-[#ffd479]/10 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <Lock className="h-5 w-5 text-[#ffd479] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-white">
                    Founder Command Console · Local Preview Mode
                  </div>
                  <p className="text-xs text-white/80 mt-0.5">
                    Drafts save only in this browser right now. When Supabase Auth + database RLS are connected, only your verified Founder account can publish or modify live data.
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-[#ffd479]/50 bg-black/40 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ffd479]">
                RLS READY · LOCAL
              </span>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-white/15 pb-3">
              {consoleTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setConsoleTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider transition ${
                    consoleTab === tab.id
                      ? 'bg-[#2cf3ff] text-[#04060a]'
                      : 'border border-white/15 bg-white/5 text-white/85 hover:bg-white/15'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>

            {consoleTab === 'overview' && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Local XP', value: state.xp, color: '#4aff8a' },
                  { label: 'Nodes Done', value: state.completedNodes.length, color: '#2cf3ff' },
                  { label: 'DSA Solved', value: state.solvedDsa.length, color: '#b16dff' },
                  { label: 'Draft Jobs Queue', value: jobDrafts.length, color: '#ffd479' }
                ].map((m) => (
                  <div key={m.label} className="glass-panel rounded-2xl p-5">
                    <div className="font-mono text-xs uppercase text-white/70">{m.label}</div>
                    <div className="font-mono text-3xl font-black mt-2" style={{ color: m.color }}>
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {consoleTab === 'jobs' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <form
                  onSubmit={addJobDraft}
                  className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-3"
                >
                  <h3 className="text-base font-black text-white">Add Opportunity Draft</h3>
                  <input
                    type="text"
                    placeholder="Role (e.g. SDE Intern)"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="w-full rounded-xl border border-white/20 bg-black/50 px-3 py-2 text-sm text-white outline-none"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Company"
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    className="w-full rounded-xl border border-white/20 bg-black/50 px-3 py-2 text-sm text-white outline-none"
                    required
                  />
                  <div className="flex gap-2">
                    <select
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      className="rounded-xl border border-white/20 bg-black/50 px-3 py-2 text-xs text-white outline-none"
                    >
                      <option>Internship</option>
                      <option>Full-Time</option>
                      <option>Hackathon</option>
                      <option>Remote</option>
                    </select>
                    <input
                      type="url"
                      placeholder="Apply URL (optional)"
                      value={newUrl}
                      onChange={(e) => setNewUrl(e.target.value)}
                      className="flex-1 rounded-xl border border-white/20 bg-black/50 px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#4aff8a] px-4 py-2 text-xs font-bold text-[#04060a]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Save to Local Queue
                  </button>
                </form>

                <div className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-3">
                  <h3 className="text-base font-black text-white">
                    Draft Queue ({jobDrafts.length})
                  </h3>
                  {jobDrafts.length === 0 ? (
                    <p className="text-xs text-white/70">
                      No local drafts yet. Add an opportunity on the left to queue it for Supabase publishing later.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {jobDrafts.map((j) => (
                        <div
                          key={j.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-black/40 p-3"
                        >
                          <div>
                            <div className="text-sm font-bold text-white">{j.role}</div>
                            <div className="text-xs text-white/75">
                              {j.company} · <span className="text-[#2cf3ff]">{j.tag}</span>
                            </div>
                          </div>
                          <button
                            onClick={() => removeJobDraft(j.id)}
                            aria-label="Delete draft"
                            className="rounded-lg border border-white/15 p-1.5 text-white/60 hover:text-[#ff6b81] hover:border-[#ff6b81]/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {consoleTab === 'content' && (
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  {
                    title: 'Roadmaps Hub',
                    stat: '96 Nodes · Hindi YT Wired',
                    desc: 'All short one-shots point to Indian Hindi/Hinglish channels (Apna College, Chai aur Code, CodeWithHarry, 5 Minutes Engineering).'
                  },
                  {
                    title: 'DSA Arena',
                    stat: 'Folders + 10/page Ready',
                    desc: 'Scaled architecture ready to absorb 180+ DSA questions cleanly with LeetCode/GFG links and zero endless scroll.'
                  },
                  {
                    title: 'Core CS & Studio',
                    stat: '8 Core CS · Blueprints',
                    desc: 'Gate Smashers & CodeHelp (Love Babbar) Hindi one-shots linked with documentation guides for deeper tracks.'
                  }
                ].map((c) => (
                  <div key={c.title} className="glass-panel rounded-2xl p-5 space-y-2">
                    <div className="font-mono text-[11px] font-bold uppercase text-[#4aff8a]">
                      {c.stat}
                    </div>
                    <h4 className="text-base font-black text-white">{c.title}</h4>
                    <p className="text-xs text-white/80 leading-relaxed">{c.desc}</p>
                  </div>
                ))}
              </div>
            )}

            {consoleTab === 'banner' && (
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-black text-white">Broadcast Banner Draft</h3>
                <input
                  type="text"
                  value={bannerText}
                  onChange={(e) => setBannerText(e.target.value)}
                  placeholder="e.g. 🔥 New 180+ DSA Pattern Folders are now live!"
                  className="w-full rounded-xl border border-white/20 bg-black/50 px-4 py-2.5 text-sm text-white outline-none focus:border-[#2cf3ff]/60"
                />
                {bannerText.trim() && (
                  <div className="rounded-xl border border-[#4aff8a]/40 bg-[#4aff8a]/12 px-4 py-2.5 text-xs font-semibold text-[#4aff8a]">
                    Preview: {bannerText}
                  </div>
                )}
                <button
                  onClick={saveBanner}
                  className="rounded-xl bg-[#2cf3ff] px-4 py-2 text-xs font-bold text-[#04060a]"
                >
                  {bannerSaved ? 'Saved Locally ✓' : 'Save Draft'}
                </button>
              </div>
            )}

            {consoleTab === 'picks' && (
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-black text-white">Today&apos;s Featured Picks (Draft)</h3>
                <div className="grid gap-3 md:grid-cols-3">
                  <label className="block space-y-1">
                    <span className="font-mono text-[11px] uppercase text-[#b16dff]">DSA Pick</span>
                    <input
                      type="text"
                      value={picks.dsa}
                      onChange={(e) => setPicks({ ...picks, dsa: e.target.value })}
                      className="w-full rounded-xl border border-white/20 bg-black/50 px-3 py-2 text-xs text-white outline-none"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-mono text-[11px] uppercase text-[#2cf3ff]">Roadmap Pick</span>
                    <input
                      type="text"
                      value={picks.roadmap}
                      onChange={(e) => setPicks({ ...picks, roadmap: e.target.value })}
                      className="w-full rounded-xl border border-white/20 bg-black/50 px-3 py-2 text-xs text-white outline-none"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-mono text-[11px] uppercase text-[#4aff8a]">Studio Pick</span>
                    <input
                      type="text"
                      value={picks.studio}
                      onChange={(e) => setPicks({ ...picks, studio: e.target.value })}
                      className="w-full rounded-xl border border-white/20 bg-black/50 px-3 py-2 text-xs text-white outline-none"
                    />
                  </label>
                </div>
                <button
                  onClick={savePicks}
                  className="rounded-xl bg-[#4aff8a] px-4 py-2 text-xs font-bold text-[#04060a]"
                >
                  {picksSaved ? 'Saved Locally ✓' : 'Save Picks Draft'}
                </button>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};

export default FounderPage;
