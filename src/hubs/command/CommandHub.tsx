import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  PauseCircle,
  PlayCircle,
  RotateCcw,
  CheckCircle2,
  Circle,
  Timer,
  BarChart3,
  ArrowRight,
  Sparkles,
  Target,
  AlertTriangle,
  SkipForward,
  Compass,
  Code2,
  Briefcase,
  LayoutGrid,
  ListChecks,
  ShieldCheck,
  ArrowUpRight
} from 'lucide-react';
import { getRank, HUBS, type HubId } from '../../core/hubs';
import { useZeyloq } from '../../core/store';
import {
  formatMinutes,
  generateDailyMission,
  type MissionPriority,
  type MissionTask
} from '../../core/missionEngine';

interface Props {
  onOpenHub: (id: HubId) => void;
  onOpenTunnel: () => void;
  onOpenOnboarding: () => void;
}

const TIME_CHIPS: { value: 30 | 60 | 120 | 180 | 240; label: string }[] = [
  { value: 30, label: '30m' },
  { value: 60, label: '1h' },
  { value: 120, label: '2h' },
  { value: 180, label: '3h' },
  { value: 240, label: '4h+' }
];

const PRIORITY_STYLES: Record<MissionPriority, string> = {
  P0: 'border-rose-300 bg-rose-50 text-rose-700',
  P1: 'border-emerald-300 bg-emerald-50 text-emerald-700',
  P2: 'border-sky-300 bg-sky-50 text-sky-700',
  P3: 'border-slate-300 bg-slate-100 text-slate-700'
};

const HUB_FLOW: { step: string; label: string; desc: string; hub: HubId }[] = [
  { step: '01', label: 'Roadmaps', desc: 'Pick your track', hub: 'roadmaps' },
  { step: '02', label: 'DSA Arena', desc: '96 pattern Qs', hub: 'arena' },
  { step: '03', label: 'Studio', desc: 'Ship projects', hub: 'studio' },
  { step: '04', label: 'Resume', desc: 'Beat ATS', hub: 'resume' },
  { step: '05', label: 'Live Jobs', desc: 'Apply & track', hub: 'radar' }
];

// Lightweight zero-dependency scroll reveal from left / right / up
const Reveal: React.FC<{
  children: React.ReactNode;
  from?: 'left' | 'right' | 'up';
  className?: string;
}> = ({ children, from = 'up', className = '' }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          obs.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const hiddenCls =
    from === 'left'
      ? 'opacity-0 -translate-x-10'
      : from === 'right'
      ? 'opacity-0 translate-x-10'
      : 'opacity-0 translate-y-8';

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out will-change-transform ${
        shown ? 'opacity-100 translate-x-0 translate-y-0' : hiddenCls
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const CommandHub: React.FC<Props> = ({ onOpenHub, onOpenTunnel, onOpenOnboarding }) => {
  const {
    state,
    updateState,
    setDailyMinutes,
    completeMissionTask,
    skipMissionTask,
    keepRolledOverTask,
    dismissRolledOverTask,
    addXp
  } = useZeyloq();

  const plan = useMemo(() => generateDailyMission(state), [state]);
  const rank = getRank(state.xp);
  const rankPct = Math.min(100, Math.round((state.xp / rank.next) * 100));

  const [commandTab, setCommandTab] = useState<'overview' | 'mission'>('overview');
  const [focusMode, setFocusMode] = useState(false);

  const [pomoSec, setPomoSec] = useState(25 * 60);
  const [pomoMode, setPomoMode] = useState<'focus' | 'break'>('focus');
  const [pomoRunning, setPomoRunning] = useState(false);

  useEffect(() => {
    if (!pomoRunning) return;
    const id = setInterval(() => {
      setPomoSec((s) => {
        if (s <= 1) {
          setPomoRunning(false);
          if (pomoMode === 'focus') addXp(25);
          const next = pomoMode === 'focus' ? 'break' : 'focus';
          setPomoMode(next);
          return next === 'focus' ? 25 * 60 : 5 * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [pomoRunning, pomoMode, addXp]);

  const mm = String(Math.floor(pomoSec / 60)).padStart(2, '0');
  const ss = String(pomoSec % 60).padStart(2, '0');

  const remainingTasks = plan.tasks.filter((t) => !state.missionCompletedIds.includes(t.id));
  const currentTask: MissionTask | undefined = remainingTasks[0];
  const nextTask: MissionTask | undefined = remainingTasks[1];

  const greetingName = state.name ? `, ${state.name}` : '';
  const weeklyDone = state.completedNodes.length + state.solvedDsa.length + plan.completedCount;
  const weeklyGoal = Math.max(7, Math.round(state.dailyHours * 5));
  const weeklyPct = Math.min(100, Math.round((weeklyDone / weeklyGoal) * 100));

  const roadmapPct = Math.min(100, Math.round((state.completedNodes.length / 96) * 100));
  const dsaPct = Math.min(100, Math.round((state.solvedDsa.length / 96) * 100));

  const openMission = () => {
    setCommandTab('mission');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Bright frosted pearl glass surface (NOT dark!)
  const pearlCard =
    'rounded-3xl border border-white/85 bg-white/[0.86] backdrop-blur-2xl text-slate-900 shadow-[0_18px_50px_-18px_rgba(4,20,29,0.45),inset_0_1px_0_rgba(255,255,255,1)]';
  const primaryBtn =
    'inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(15,23,42,0.55)] hover:bg-emerald-700 transition';

  const marqueeItems = [...HUBS, ...HUBS];

  return (
    <div className="space-y-8 pb-12 overflow-x-clip">
      {/* Inline keyframes for smooth infinite horizontal marquee (pauses on hover) */}
      <style>{`
        @keyframes zlq-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .zlq-marquee-track {
          display: flex;
          width: max-content;
          animation: zlq-marquee 38s linear infinite;
        }
        .zlq-marquee-wrap:hover .zlq-marquee-track {
          animation-play-state: paused;
        }
      `}</style>

      {/* Top Floating Pill Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-full border border-white/85 bg-white/[0.86] backdrop-blur-2xl p-1.5 shadow-[0_10px_28px_-10px_rgba(4,20,29,0.38)]">
          <button
            onClick={() => setCommandTab('overview')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold transition ${
              commandTab === 'overview'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-900/[0.06]'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            Overview
          </button>
          <button
            onClick={() => setCommandTab('mission')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold transition ${
              commandTab === 'mission'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-900/[0.06]'
            }`}
          >
            <ListChecks className="h-4 w-4" />
            Today’s Mission
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-xs font-bold ${
                commandTab === 'mission'
                  ? 'bg-emerald-400/25 text-emerald-200'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {plan.completedCount}/{plan.tasks.length}
            </span>
          </button>
        </div>

        <div className="inline-flex items-center gap-2.5 rounded-full border border-white/85 bg-white/[0.88] backdrop-blur-2xl px-4 py-2 text-xs font-mono font-bold text-slate-900 shadow-[0_10px_28px_-10px_rgba(4,20,29,0.36)]">
          <span className="text-emerald-700">{state.xp} XP</span>
          <span className="h-3.5 w-px bg-slate-300" />
          <span className="inline-flex items-center gap-1 text-amber-600">
            <Flame className="h-3.5 w-3.5" /> {state.streak}d streak
          </span>
        </div>
      </div>

      {/* TAB 1: EDITORIAL, ASYMMETRIC, SIDE-GLIDING 1ST PAGE OVER FIXED 3D */}
      {commandTab === 'overview' && (
        <section className="space-y-16 sm:space-y-24">
          {/* SECTION 1: OPEN HERO — ZERO BOXES, PURE 3D BREATHING */}
          <div className="min-h-[68vh] flex flex-col justify-center max-w-4xl pt-4 space-y-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/[0.9] backdrop-blur-xl px-4 py-1.5 font-mono text-xs font-bold tracking-[0.14em] text-emerald-800 uppercase shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                {state.lang === 'hi' ? 'इंटरैक्टिव 3D करियर OS' : 'Interactive 3D Career OS'}
              </span>
              <button
                onClick={onOpenOnboarding}
                className="rounded-full border border-white/75 bg-white/[0.22] backdrop-blur-xl px-4 py-1.5 font-mono text-xs font-bold text-white hover:bg-white/[0.34] transition"
              >
                {state.onboardingDone ? 'Edit Goal' : 'Quick Setup'}
              </button>
            </div>

            <h1 className="text-5xl sm:text-7xl xl:text-[6.8rem] font-black tracking-tight leading-[0.9] uppercase text-white drop-shadow-[0_14px_40px_rgba(0,0,0,0.72)]">
              <span className="block">BUILD</span>
              <span className="block bg-gradient-to-r from-white via-emerald-200 to-cyan-200 bg-clip-text text-transparent">
                WHAT
              </span>
              <span className="block">HIRES.</span>
            </h1>

            <p className="text-base sm:text-xl text-white/95 max-w-xl leading-relaxed font-medium drop-shadow-[0_4px_18px_rgba(0,0,0,0.7)]">
              {state.lang === 'hi'
                ? `नमस्ते${greetingName} — सीधी roadmaps, Hindi-first courses, real DSA practice और live jobs.`
                : `Welcome${greetingName}. Clear roadmaps, Hindi-first learning, real DSA practice, and founder-curated jobs — over one live 3D workspace.`}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={openMission}
                className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-extrabold tracking-wide text-slate-900 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.55)] hover:bg-emerald-50 hover:-translate-y-0.5 transition"
              >
                <Target className="h-4 w-4 text-emerald-600" />
                {plan.allDone ? 'View Today Summary' : "Start Today's Plan →"}
              </button>
              <button
                onClick={onOpenTunnel}
                className="inline-flex items-center gap-2 rounded-full border border-white/75 bg-white/[0.16] backdrop-blur-xl px-8 py-3.5 text-sm font-bold tracking-wide text-white hover:bg-white/[0.28] hover:-translate-y-0.5 transition"
              >
                {state.lang === 'hi' ? '10 हब देखें' : 'Explore 10 Hubs'}
              </button>
            </div>
          </div>

          {/* SECTION 2: ASYMMETRIC BENTO (NOT 3 equal boxes!) — glides in from LEFT & RIGHT */}
          <div className="grid gap-5 lg:grid-cols-12 items-stretch">
            <Reveal from="left" className="lg:col-span-7 flex">
              <button
                onClick={() => onOpenHub('roadmaps')}
                className={`${pearlCard} group w-full p-7 sm:p-9 text-left flex flex-col justify-between gap-8 hover:-translate-y-1 transition`}
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                    <Compass className="h-7 w-7" />
                  </span>
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 font-mono text-xs font-bold text-emerald-800">
                    01 · START HERE
                  </span>
                </div>

                <div className="space-y-3">
                  <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">
                    Career Roadmaps
                  </h2>
                  <p className="text-base text-slate-600 max-w-md leading-relaxed">
                    Six structured Hindi-first learning paths taking you from first-year fundamentals to job-ready engineer — zero random tab switching.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex justify-between font-mono text-xs font-bold text-slate-700">
                    <span>{state.completedNodes.length} of 96 nodes completed</span>
                    <span className="text-emerald-700">{roadmapPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-500 transition-all duration-500"
                      style={{ width: `${Math.max(4, roadmapPct)}%` }}
                    />
                  </div>
                  <div className="pt-2 inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition">
                    Open Roadmaps <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                  </div>
                </div>
              </button>
            </Reveal>

            <Reveal from="right" className="lg:col-span-5 flex flex-col gap-5">
              <button
                onClick={() => onOpenHub('arena')}
                className={`${pearlCard} group flex-1 p-6 sm:p-7 text-left flex flex-col justify-between gap-4 hover:-translate-y-1 transition`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
                    <Code2 className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-bold text-teal-700">
                    {state.solvedDsa.length}/96 solved
                  </span>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-black text-slate-900">DSA Arena</h3>
                    <ArrowUpRight className="h-5 w-5 text-slate-400 group-hover:text-teal-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600">
                    10 pattern folders with spaced repetition &amp; quick hints.
                  </p>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-teal-600"
                    style={{ width: `${Math.max(4, dsaPct)}%` }}
                  />
                </div>
              </button>

              <button
                onClick={() => onOpenHub('radar')}
                className="group flex-1 rounded-3xl border border-white/40 bg-slate-900/[0.82] backdrop-blur-2xl p-6 sm:p-7 text-left flex flex-col justify-between gap-4 text-white shadow-[0_18px_50px_-18px_rgba(0,0,0,0.65)] hover:-translate-y-1 hover:border-emerald-300/60 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.12] text-emerald-300">
                    <Briefcase className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-emerald-400/[0.18] border border-emerald-300/[0.35] px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-200">
                    {state.kanban.length} tracked
                  </span>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-black text-white">Live Jobs &amp; Radar</h3>
                    <ArrowUpRight className="h-5 w-5 text-white/60 group-hover:text-emerald-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                  </div>
                  <p className="mt-1.5 text-sm text-slate-300">
                    Founder-curated roles synced to your Kanban tracker.
                  </p>
                </div>
              </button>
            </Reveal>
          </div>

          {/* SECTION 3: OPEN EDITORIAL PIPELINE — NO BOX SOUP, FLOATING DIRECTLY OVER 3D */}
          <Reveal from="up" className="space-y-8 py-4">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/25 pb-5">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-emerald-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
                  How Zeyloq Works
                </p>
                <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white mt-1 drop-shadow-[0_6px_22px_rgba(0,0,0,0.65)]">
                  Five Steps to Placement.
                </h2>
              </div>
              <span className="font-mono text-xs text-white/80">
                Click any milestone →
              </span>
            </div>

            <div className="grid gap-6 sm:grid-cols-5">
              {HUB_FLOW.map((item) => (
                <button
                  key={item.hub}
                  type="button"
                  onClick={() => onOpenHub(item.hub)}
                  className="group text-left space-y-2 border-l-2 border-white/30 pl-4 py-1 hover:border-emerald-300 transition"
                >
                  <div className="font-mono text-4xl sm:text-5xl font-black tracking-tight text-white/35 group-hover:text-emerald-200 transition leading-none">
                    {item.step}
                  </div>
                  <div className="text-lg font-bold text-white group-hover:translate-x-1 transition">
                    {item.label}
                  </div>
                  <div className="text-xs font-mono text-white/75">{item.desc}</div>
                </button>
              ))}
            </div>
          </Reveal>

          {/* SECTION 4: SMOOTH INFINITE SIDE-SLIDING MARQUEE OF ALL 10 HUBS */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-emerald-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
                  Glide Through All 10 Hubs
                </p>
                <h2 className="text-2xl sm:text-3xl font-black text-white mt-0.5 drop-shadow-[0_6px_22px_rgba(0,0,0,0.65)]">
                  Hover to pause · Click to open.
                </h2>
              </div>
              <button
                onClick={onOpenTunnel}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/[0.86] px-4 py-2 text-xs font-mono font-bold text-slate-900 hover:bg-white transition"
              >
                Full Directory <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="zlq-marquee-wrap relative overflow-hidden -mx-4 sm:-mx-6 px-4 sm:px-6 py-2">
              <div className="zlq-marquee-track gap-4">
                {marqueeItems.map((h, i) => (
                  <button
                    key={`${h.id}-${i}`}
                    type="button"
                    onClick={() => onOpenHub(h.id)}
                    className="group shrink-0 w-72 rounded-2xl border border-white/80 bg-white/[0.88] backdrop-blur-2xl p-5 text-left text-slate-900 shadow-[0_14px_34px_-16px_rgba(0,0,0,0.45)] hover:-translate-y-1 hover:bg-white transition"
                  >
                    <div className="flex items-center justify-between font-mono text-xs font-bold">
                      <span className="text-emerald-700">{h.num}</span>
                      <span className="rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {h.category}
                      </span>
                    </div>
                    <div className="mt-3 text-lg font-black text-slate-900">
                      {state.lang === 'hi' ? h.titleHi : h.title}
                    </div>
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {state.lang === 'hi' ? h.taglineHi : h.tagline}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 5: CONTRAST FOUNDER & ACTION STATEMENT */}
          <Reveal from="left">
            <div className={`${pearlCard} p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8`}>
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                  <ShieldCheck className="h-4 w-4" />
                  Zero Fake Stats · Built for Indian Students
                </div>
                <h3 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 leading-tight">
                  One calm workspace instead of twelve noisy tabs.
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Roadmaps, Hindi-first guides, 96 DSA problems, ATS Resume Studio, and live jobs — built by Shaury Srivastava (B.Tech CSE, AKTU Lucknow).
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <button onClick={openMission} className={primaryBtn}>
                  Start Daily Mission <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onOpenHub('identity')}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-100 transition"
                >
                  Founder &amp; Vision →
                </button>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* TAB 2: TODAY'S MISSION WORKSPACE */}
      {commandTab === 'mission' && (
        <section className="space-y-5">
          <div className={`${pearlCard} flex flex-wrap items-center justify-between gap-4 p-6`}>
            <div>
              <p className="font-mono text-xs font-bold tracking-[0.18em] text-emerald-700 uppercase mb-1">
                Daily Execution · {formatMinutes(plan.totalMinutes)}
              </p>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
                Today’s Mission{greetingName}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-slate-500 mr-1">
                Time:
              </span>
              {TIME_CHIPS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setDailyMinutes(opt.value)}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-xs font-bold transition ${
                    state.dailyMinutes === opt.value
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className={`${pearlCard} p-6 space-y-5`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => setFocusMode((v) => !v)}
                  className={`rounded-full px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider transition ${
                    focusMode
                      ? 'bg-emerald-700 text-white'
                      : 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  {focusMode ? 'Exit Focus Mode' : 'Single-Task Focus Mode'}
                </button>
                <button
                  onClick={() => updateState('examMode', !state.examMode)}
                  className={`rounded-full border px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition ${
                    state.examMode
                      ? 'border-amber-400 bg-amber-100 text-amber-900'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Exam Mode: {state.examMode ? 'ON' : 'OFF'}
                </button>
              </div>
              <span className="font-mono text-sm font-bold text-emerald-700">
                {plan.completedCount} / {plan.tasks.length} DONE
              </span>
            </div>

            {plan.rolledOverCount > 0 && !focusMode && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900 flex flex-wrap items-center justify-between gap-2">
                <span>{plan.rolledOverCount} task(s) carried over gently from earlier.</span>
                <div className="flex items-center gap-2 font-mono text-xs font-bold">
                  <button
                    onClick={() => state.rolledOverTaskIds.forEach(keepRolledOverTask)}
                    className="rounded-lg border border-emerald-300 bg-emerald-100 px-3 py-1 text-emerald-800 hover:bg-emerald-200"
                  >
                    KEEP
                  </button>
                  <button
                    onClick={() => state.rolledOverTaskIds.forEach(dismissRolledOverTask)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-slate-700 hover:bg-slate-100"
                  >
                    SKIP
                  </button>
                </div>
              </div>
            )}

            {focusMode ? (
              plan.allDone ? (
                <div className="space-y-4 py-2">
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 space-y-2">
                    <p className="font-mono text-xs font-bold tracking-widest text-emerald-800 uppercase">
                      ✓ Today Complete
                    </p>
                    <h2 className="text-xl font-bold text-slate-900">
                      {plan.completedCount} / {plan.tasks.length} tasks done
                    </h2>
                    <p className="text-sm text-slate-700">
                      +{state.todayXpEarned} XP today · {state.streak} day streak
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono text-xs tracking-widest text-slate-500 uppercase">
                      Tomorrow’s Preview
                    </p>
                    {plan.tomorrowPreview.map((line) => (
                      <div key={line} className="text-sm text-slate-700 flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              ) : currentTask ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                    <span>TODAY — {plan.completedCount} / {plan.tasks.length} COMPLETE</span>
                    <span className={`rounded-full border px-2.5 py-0.5 font-bold ${PRIORITY_STYLES[currentTask.priority]}`}>
                      {currentTask.priority} · {currentTask.priorityLabel}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-2">
                    <p className="font-mono text-xs font-bold text-emerald-700 uppercase tracking-widest">
                      Current Task
                    </p>
                    <h2 className="text-xl font-bold text-slate-900">{currentTask.title}</h2>
                    <p className="text-sm text-slate-600">{currentTask.subtitle}</p>
                    <p className="text-xs font-mono text-slate-500">
                      Estimated: {formatMinutes(currentTask.estimatedMin)} · +{currentTask.xpReward} XP
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button onClick={() => onOpenHub(currentTask.hub)} className={`flex-1 ${primaryBtn}`}>
                      {currentTask.actionLabel} <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => completeMissionTask(currentTask.id, currentTask.xpReward, currentTask.category)}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 py-2.5 text-sm font-bold text-emerald-800 hover:bg-emerald-100 transition"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Mark Done
                    </button>
                    <button
                      onClick={() => skipMissionTask(currentTask.id)}
                      title="Skip for today"
                      className="rounded-full border border-slate-300 bg-white px-4 py-2.5 text-slate-700 hover:bg-slate-100"
                    >
                      <SkipForward className="h-4 w-4" />
                    </button>
                  </div>

                  {nextTask && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
                      <span className="font-mono uppercase tracking-wider text-emerald-700 mr-2">Next:</span>
                      {nextTask.title} ({formatMinutes(nextTask.estimatedMin)})
                    </div>
                  )}
                </div>
              ) : null
            ) : (
              <div className="space-y-3">
                {plan.tasks.map((task) => {
                  const done = state.missionCompletedIds.includes(task.id);
                  return (
                    <div
                      key={task.id}
                      className={`rounded-xl border px-4 py-3.5 transition ${
                        done
                          ? 'border-emerald-200 bg-emerald-50/80'
                          : 'border-slate-200 bg-slate-50/70 hover:border-emerald-300 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => completeMissionTask(task.id, task.xpReward, task.category)}
                          aria-label={`Mark ${task.title} complete`}
                          className="mt-0.5 shrink-0"
                        >
                          {done ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                          ) : (
                            <Circle className="h-5 w-5 text-slate-400 hover:text-emerald-600" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`text-sm sm:text-base font-bold ${
                                done ? 'line-through text-slate-400' : 'text-slate-900'
                              }`}
                            >
                              {task.title}
                            </span>
                            <span className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold ${PRIORITY_STYLES[task.priority]}`}>
                              {task.priority}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs sm:text-sm text-slate-600">{task.subtitle}</span>
                            <button
                              onClick={() => onOpenHub(task.hub)}
                              className="shrink-0 font-mono text-xs font-bold text-emerald-700 hover:underline"
                            >
                              {task.actionLabel} →
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-600 to-teal-500 transition-all duration-300"
                style={{ width: `${plan.progressPct}%` }}
              />
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className={`${pearlCard} p-5 space-y-3`}>
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-slate-700">
                <Sparkles className="h-4 w-4 text-emerald-600" /> Smart Insights
              </div>
              <div className="space-y-2.5">
                {plan.insights.map((ins) => (
                  <div key={ins.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
                    <p className="text-xs sm:text-sm text-slate-700 flex items-start gap-2 leading-relaxed">
                      {ins.tone === 'urgent' || ins.tone === 'warn' ? (
                        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                      ) : (
                        <Sparkles className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      )}
                      <span>{ins.message}</span>
                    </p>
                    <button
                      onClick={() => onOpenHub(ins.hub)}
                      className="font-mono text-xs font-bold text-emerald-700 hover:underline"
                    >
                      {ins.ctaLabel} →
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className={`${pearlCard} p-5 space-y-3`}>
              <div className="flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
                <span className="flex items-center gap-1.5">
                  <Timer className="h-4 w-4 text-emerald-600" /> {pomoMode === 'focus' ? 'Focus Timer' : 'Break'}
                </span>
                <span className="text-amber-600">{state.streak}d streak</span>
              </div>
              <div className="text-5xl font-mono font-black tracking-wider text-center text-slate-900 py-3">
                {mm}:{ss}
              </div>
              <div className="flex gap-2">
                <button onClick={() => setPomoRunning((r) => !r)} className={`flex-1 ${primaryBtn}`}>
                  {pomoRunning ? <PauseCircle className="h-4 w-4" /> : <PlayCircle className="h-4 w-4" />}
                  {pomoRunning ? 'Pause' : 'Start'}
                </button>
                <button
                  onClick={() => {
                    setPomoRunning(false);
                    setPomoSec(pomoMode === 'focus' ? 25 * 60 : 5 * 60);
                  }}
                  aria-label="Reset timer"
                  className="rounded-full border border-slate-300 bg-white px-4 py-2.5 text-slate-700 hover:bg-slate-100"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className={`${pearlCard} p-5 space-y-3`}>
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
                <BarChart3 className="h-4 w-4 text-emerald-600" /> My Career Status
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5">
                  <div className="text-lg font-black text-slate-900">{state.completedNodes.length}</div>
                  <div className="text-xs font-semibold text-emerald-800">Nodes</div>
                </div>
                <div className="rounded-xl border border-teal-200 bg-teal-50 p-2.5">
                  <div className="text-lg font-black text-slate-900">{state.solvedDsa.length}</div>
                  <div className="text-xs font-semibold text-teal-800">DSA</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-100 p-2.5">
                  <div className="text-lg font-black text-slate-900">{state.kanban.length}</div>
                  <div className="text-xs font-semibold text-slate-700">Tracked</div>
                </div>
              </div>
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs text-slate-600">
                  <span>{rank.label} cap</span>
                  <span className="font-mono font-bold text-slate-900">{state.xp}/{rank.next}</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full bg-emerald-600" style={{ width: `${rankPct}%` }} />
                </div>
                <div className="flex justify-between text-xs text-slate-600 pt-1">
                  <span>Weekly action load</span>
                  <span className="font-mono font-bold text-slate-900">{weeklyPct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full bg-teal-600" style={{ width: `${weeklyPct}%` }} />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default CommandHub;
