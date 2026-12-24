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
  P0: 'border-rose-300/[0.45] bg-rose-500/[0.2] text-rose-100',
  P1: 'border-emerald-300/[0.45] bg-emerald-500/[0.2] text-emerald-100',
  P2: 'border-sky-300/[0.45] bg-sky-500/[0.2] text-sky-100',
  P3: 'border-white/[0.25] bg-white/[0.12] text-white/90'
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

  // Solid-matte opaque cards (0.97-0.98) — ZERO 3D bleed behind any word
  const pearlCard =
    'rounded-3xl border border-white/[0.14] bg-gradient-to-br from-[#0a1c24]/[0.97] via-[#081822]/[0.98] to-[#07131c]/[0.98] text-white shadow-[0_18px_46px_-18px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.08)]';
  const primaryBtn =
    'inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2dd4bf] to-[#38bdf8] px-6 py-2.5 text-sm font-extrabold text-[#041824] shadow-[0_10px_26px_-8px_rgba(45,212,191,0.65)] hover:brightness-110 transition';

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

      {/* Top Floating Bar — shown cleanly on Mission tab so Home hero stays clutter-free */}
      {commandTab === 'mission' && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 rounded-full border border-white/[0.16] bg-[#081a22]/[0.97] p-1.5 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.65)]">
            <button
              onClick={() => setCommandTab('overview')}
              className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold text-white/85 hover:text-white hover:bg-white/[0.08] transition"
            >
              <LayoutGrid className="h-4 w-4" />
              Overview
            </button>
            <button
              onClick={() => setCommandTab('mission')}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2dd4bf] to-[#38bdf8] px-5 py-2 text-sm font-bold text-[#041824] shadow-sm transition"
            >
              <ListChecks className="h-4 w-4" />
              Today’s Mission
              <span className="rounded-full bg-[#041824]/20 px-2 py-0.5 font-mono text-xs font-bold text-[#041824]">
                {plan.completedCount}/{plan.tasks.length}
              </span>
            </button>
          </div>

          <div className="inline-flex items-center gap-2.5 rounded-full border border-amber-300/[0.3] bg-[#1e1509]/[0.97] px-4 py-2 text-xs font-mono font-bold text-amber-100">
            <span className="text-emerald-200">{state.xp} XP</span>
            <span className="h-3.5 w-px bg-amber-200/35" />
            <span className="inline-flex items-center gap-1 text-amber-200">
              <Flame className="h-3.5 w-3.5" /> {state.streak}d streak
            </span>
          </div>
        </div>
      )}

      {/* TAB 1: CLEAN 5-SECOND CLARITY FIRST, WORKSPACE BELOW */}
      {commandTab === 'overview' && (
        <section className="space-y-16 sm:space-y-24">
          {/* SECTION 1: CRYSTAL-CLEAR HERO — NO CLUTTER, ZERO 3D BLEED BEHIND TEXT */}
          <div className="min-h-[72vh] flex flex-col justify-center items-start pt-4">
            <div className="max-w-3xl rounded-3xl border border-emerald-300/[0.22] bg-[#06121b]/[0.97] p-7 sm:p-11 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)] space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/[0.32] bg-[#0a2729]/[0.98] px-3.5 py-1.5 font-mono text-xs font-bold tracking-[0.14em] text-emerald-200 uppercase">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                {state.lang === 'hi' ? 'B.Tech और CS स्टूडेंट्स के लिए फ़्री' : 'Free for B.Tech & CS Students'}
              </span>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-black tracking-tight leading-[1.08] text-white">
                {state.lang === 'hi' ? (
                  <>
                    अपना करियर चुनो।{' '}
                    <span className="bg-gradient-to-r from-emerald-300 to-cyan-300 bg-clip-text text-transparent">
                      रोडमैप फॉलो करो।
                    </span>{' '}
                    जॉब पाओ।
                  </>
                ) : (
                  <>
                    Pick a Tech Career.{' '}
                    <span className="bg-gradient-to-r from-emerald-300 to-cyan-300 bg-clip-text text-transparent">
                      Follow the Roadmap.
                    </span>{' '}
                    Get Hired.
                  </>
                )}
              </h1>

              <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
                {state.lang === 'hi'
                  ? `नमस्ते${greetingName} — एक ही साफ़ जगह पर 20 करियर ट्रैक, 96 DSA सवाल, प्रोजेक्ट गाइड, ATS रिज़्यूमे और लाइव टेक जॉब्स।`
                  : `20 career tracks, 96 DSA questions, project guides, an ATS resume builder, and live tech jobs — all in one distraction-free workspace.`}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={() => onOpenHub('atlas')}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2dd4bf] via-[#34d399] to-[#38bdf8] px-7 py-3.5 text-sm font-extrabold tracking-wide text-[#041824] shadow-[0_12px_30px_-10px_rgba(45,212,191,0.55)] hover:brightness-110 hover:-translate-y-0.5 transition"
                >
                  <Compass className="h-4 w-4" />
                  {state.lang === 'hi' ? 'अपना करियर चुनें →' : 'Choose My Career →'}
                </button>
                <button
                  onClick={() => onOpenHub('roadmaps')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/[0.25] bg-[#0d2230]/[0.98] px-7 py-3.5 text-sm font-bold tracking-wide text-white hover:border-emerald-300/[0.5] hover:-translate-y-0.5 transition"
                >
                  {state.lang === 'hi' ? 'रोडमैप देखें' : 'Explore Roadmaps'}
                </button>
              </div>
            </div>
          </div>

          {/* QUIET WORKSPACE BAR — sits neatly BELOW the hero so new visitors aren't overwhelmed */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.12] bg-[#07151f]/[0.97] p-3 sm:px-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={openMission}
                className="inline-flex items-center gap-2 rounded-full border border-emerald-300/[0.3] bg-[#0c2a2c]/[0.98] px-4 py-2 text-xs sm:text-sm font-bold text-emerald-100 hover:border-emerald-300/[0.6] transition"
              >
                <Target className="h-4 w-4 text-emerald-300" />
                Today’s Mission
                <span className="rounded-full bg-emerald-300/20 px-2 py-0.5 font-mono text-xs text-emerald-200">
                  {plan.completedCount}/{plan.tasks.length}
                </span>
              </button>
              <button
                onClick={onOpenOnboarding}
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.16] bg-[#0e202d]/[0.98] px-4 py-2 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white hover:border-white/[0.3] transition"
              >
                {state.goal ? `Goal: ${state.goal}` : state.onboardingDone ? 'Edit Goal' : 'Set Goal'}
              </button>
            </div>

            <div className="inline-flex items-center gap-2.5 rounded-full border border-amber-300/[0.28] bg-[#1c140a]/[0.98] px-4 py-1.5 text-xs font-mono font-bold text-amber-100">
              <span className="text-emerald-200">{state.xp} XP</span>
              <span className="h-3.5 w-px bg-amber-200/30" />
              <span className="inline-flex items-center gap-1 text-amber-200">
                <Flame className="h-3.5 w-3.5" /> {state.streak}d streak
              </span>
            </div>
          </div>

          {/* SECTION 2: ASYMMETRIC BENTO — glides in from LEFT & RIGHT */}
          <div className="grid gap-5 lg:grid-cols-12 items-stretch">
            <Reveal from="left" className="lg:col-span-7 flex">
              <button
                onClick={() => onOpenHub('roadmaps')}
                className="group w-full rounded-3xl border border-emerald-300/[0.42] bg-gradient-to-br from-[#092929]/[0.97] via-[#082026]/[0.98] to-[#06181f]/[0.98] p-7 sm:p-9 text-left flex flex-col justify-between gap-8 text-white shadow-[0_18px_50px_-18px_rgba(20,184,166,0.45),inset_0_1px_0_rgba(255,255,255,0.28)] hover:-translate-y-1 hover:border-emerald-200/[0.7] transition"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-200/[0.4] bg-emerald-300/[0.2] text-emerald-100">
                    <Compass className="h-7 w-7" />
                  </span>
                  <span className="rounded-full bg-emerald-300/[0.2] border border-emerald-200/[0.4] px-3.5 py-1 font-mono text-xs font-bold text-emerald-100">
                    01 · START HERE
                  </span>
                </div>

                <div className="space-y-3">
                  <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                    Career Roadmaps
                  </h2>
                  <p className="text-base text-emerald-50/90 max-w-md leading-relaxed">
                    Six structured Hindi-first learning paths taking you from first-year fundamentals to job-ready engineer — zero random tab switching.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex justify-between font-mono text-xs font-bold text-emerald-50">
                    <span>{state.completedNodes.length} of 96 nodes completed</span>
                    <span className="text-emerald-200">{roadmapPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.16] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-300 to-cyan-200 transition-all duration-500"
                      style={{ width: `${Math.max(4, roadmapPct)}%` }}
                    />
                  </div>
                  <div className="pt-2 inline-flex items-center gap-2 text-sm font-bold text-emerald-100 group-hover:text-white transition">
                    Open Roadmaps <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                  </div>
                </div>
              </button>
            </Reveal>

            <Reveal from="right" className="lg:col-span-5 flex flex-col gap-5">
              <button
                onClick={() => onOpenHub('arena')}
                className="group flex-1 rounded-3xl border border-sky-300/[0.42] bg-gradient-to-br from-[#0a243d]/[0.97] via-[#091c33]/[0.98] to-[#081528]/[0.98] p-6 sm:p-7 text-left flex flex-col justify-between gap-4 text-white shadow-[0_18px_50px_-18px_rgba(14,165,233,0.42),inset_0_1px_0_rgba(255,255,255,0.28)] hover:-translate-y-1 hover:border-sky-200/[0.7] transition"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-sky-200/[0.4] bg-sky-300/[0.2] text-sky-100">
                    <Code2 className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-bold text-sky-100">
                    {state.solvedDsa.length}/96 solved
                  </span>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-black text-white">DSA Arena</h3>
                    <ArrowUpRight className="h-5 w-5 text-sky-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                  </div>
                  <p className="mt-1.5 text-sm text-sky-50/90">
                    10 pattern folders with spaced repetition &amp; quick hints.
                  </p>
                </div>
                <div className="h-1.5 rounded-full bg-white/[0.16] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-300 to-cyan-200"
                    style={{ width: `${Math.max(4, dsaPct)}%` }}
                  />
                </div>
              </button>

              <button
                onClick={() => onOpenHub('radar')}
                className="group flex-1 rounded-3xl border border-amber-300/[0.42] bg-gradient-to-br from-[#2e1b0d]/[0.97] via-[#24160c]/[0.98] to-[#1a110b]/[0.98] p-6 sm:p-7 text-left flex flex-col justify-between gap-4 text-white shadow-[0_18px_50px_-18px_rgba(245,158,11,0.38),inset_0_1px_0_rgba(255,255,255,0.24)] hover:-translate-y-1 hover:border-amber-200/[0.7] transition"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-amber-200/[0.4] bg-amber-300/[0.2] text-amber-100">
                    <Briefcase className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-amber-300/[0.2] border border-amber-200/[0.4] px-2.5 py-0.5 font-mono text-xs font-bold text-amber-100">
                    {state.kanban.length} tracked
                  </span>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-black text-white">Live Jobs &amp; Radar</h3>
                    <ArrowUpRight className="h-5 w-5 text-amber-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                  </div>
                  <p className="mt-1.5 text-sm text-amber-50/90">
                    Founder-curated roles synced to your Kanban tracker.
                  </p>
                </div>
              </button>
            </Reveal>
          </div>

          {/* SECTION 3: FIVE STEPS TO PLACEMENT */}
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
              <span className="font-mono text-xs text-emerald-100/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                Click any milestone →
              </span>
            </div>

            <div className="grid gap-6 sm:grid-cols-5">
              {HUB_FLOW.map((item) => (
                <button
                  key={item.hub}
                  type="button"
                  onClick={() => onOpenHub(item.hub)}
                  className="group text-left space-y-2 rounded-2xl border border-white/[0.14] border-l-2 border-l-emerald-300/60 bg-[#071822]/[0.97] pl-4 pr-4 py-4 hover:border-emerald-300 hover:bg-[#0b2330]/[0.98] transition"
                >
                  <div className="font-mono text-4xl sm:text-5xl font-black tracking-tight text-emerald-200/75 group-hover:text-emerald-200 transition leading-none">
                    {item.step}
                  </div>
                  <div className="text-lg font-bold text-white group-hover:translate-x-1 transition">
                    {item.label}
                  </div>
                  <div className="text-xs font-mono text-slate-200">{item.desc}</div>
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
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.28] bg-[#081c26]/[0.97] px-4 py-2 text-xs font-mono font-bold text-white hover:bg-white/[0.22] transition"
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
                    className="group shrink-0 w-72 rounded-2xl border border-white/[0.24] p-5 text-left text-white shadow-[0_14px_34px_-16px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.1)] hover:-translate-y-1 hover:border-white/[0.5] transition"
                    style={{
                      background: `linear-gradient(135deg, ${h.accent}4d, rgba(7, 18, 28, 0.98))`
                    }}
                  >
                    <div className="flex items-center justify-between font-mono text-xs font-bold">
                      <span style={{ color: h.accent }}>{h.num}</span>
                      <span className="rounded-full bg-white/[0.12] border border-white/[0.2] px-2 py-0.5 text-[11px] font-medium text-white/90">
                        {h.category}
                      </span>
                    </div>
                    <div className="mt-3 text-lg font-black text-white">
                      {state.lang === 'hi' ? h.titleHi : h.title}
                    </div>
                    <p className="mt-1 text-xs text-white/80 line-clamp-2 leading-relaxed">
                      {state.lang === 'hi' ? h.taglineHi : h.tagline}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 5: FOUNDER & ACTION STATEMENT */}
          <Reveal from="left">
            <div className="rounded-3xl border border-indigo-300/[0.38] bg-gradient-to-r from-[#17163a]/[0.97] via-[#09242c]/[0.98] to-[#081b28]/[0.98] p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-[0_18px_50px_-18px_rgba(79,70,229,0.4),inset_0_1px_0_rgba(255,255,255,0.25)]">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-indigo-200">
                  <ShieldCheck className="h-4 w-4" />
                  Zero Fake Stats · Built for Indian Students
                </div>
                <h3 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                  One calm workspace instead of twelve noisy tabs.
                </h3>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                  Roadmaps, Hindi-first guides, 96 DSA problems, ATS Resume Studio, and live jobs — built by Shaury Srivastava (B.Tech CSE, AKTU Lucknow).
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <button onClick={openMission} className={primaryBtn}>
                  Start Daily Mission <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onOpenHub('identity')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/[0.3] bg-white/[0.12] px-6 py-2.5 text-sm font-bold text-white hover:bg-white/[0.22] transition"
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
              <p className="font-mono text-xs font-bold tracking-[0.18em] text-emerald-200 uppercase mb-1">
                Daily Execution · {formatMinutes(plan.totalMinutes)}
              </p>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                Today’s Mission{greetingName}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-white/65 mr-1">
                Time:
              </span>
              {TIME_CHIPS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setDailyMinutes(opt.value)}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-xs font-bold transition ${
                    state.dailyMinutes === opt.value
                      ? 'border-transparent bg-gradient-to-r from-[#2dd4bf] to-[#38bdf8] text-[#041824]'
                      : 'border-white/[0.25] bg-white/[0.1] text-white/90 hover:bg-white/[0.2]'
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
                      ? 'bg-emerald-500 text-[#041824]'
                      : 'border border-emerald-300/[0.4] bg-emerald-500/[0.18] text-emerald-100 hover:bg-emerald-400/[0.28]'
                  }`}
                >
                  {focusMode ? 'Exit Focus Mode' : 'Single-Task Focus Mode'}
                </button>
                <button
                  onClick={() => updateState('examMode', !state.examMode)}
                  className={`rounded-full border px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition ${
                    state.examMode
                      ? 'border-amber-300/[0.55] bg-amber-500/[0.28] text-amber-100'
                      : 'border-white/[0.25] bg-white/[0.1] text-white/90 hover:bg-white/[0.2]'
                  }`}
                >
                  Exam Mode: {state.examMode ? 'ON' : 'OFF'}
                </button>
              </div>
              <span className="font-mono text-sm font-bold text-emerald-200">
                {plan.completedCount} / {plan.tasks.length} DONE
              </span>
            </div>

            {plan.rolledOverCount > 0 && !focusMode && (
              <div className="rounded-xl border border-amber-300/[0.4] bg-amber-400/[0.16] px-4 py-3 text-xs sm:text-sm text-amber-100 flex flex-wrap items-center justify-between gap-2">
                <span>{plan.rolledOverCount} task(s) carried over gently from earlier.</span>
                <div className="flex items-center gap-2 font-mono text-xs font-bold">
                  <button
                    onClick={() => state.rolledOverTaskIds.forEach(keepRolledOverTask)}
                    className="rounded-lg border border-emerald-300/[0.45] bg-emerald-500/[0.22] px-3 py-1 text-emerald-100 hover:bg-emerald-400/[0.34]"
                  >
                    KEEP
                  </button>
                  <button
                    onClick={() => state.rolledOverTaskIds.forEach(dismissRolledOverTask)}
                    className="rounded-lg border border-white/[0.25] bg-white/[0.12] px-3 py-1 text-white/90 hover:bg-white/[0.22]"
                  >
                    SKIP
                  </button>
                </div>
              </div>
            )}

            {focusMode ? (
              plan.allDone ? (
                <div className="space-y-4 py-2">
                  <div className="rounded-2xl border border-emerald-300/[0.35] bg-emerald-400/[0.16] p-5 space-y-2">
                    <p className="font-mono text-xs font-bold tracking-widest text-emerald-100 uppercase">
                      ✓ Today Complete
                    </p>
                    <h2 className="text-xl font-bold text-white">
                      {plan.completedCount} / {plan.tasks.length} tasks done
                    </h2>
                    <p className="text-sm text-white/90">
                      +{state.todayXpEarned} XP today · {state.streak} day streak
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono text-xs tracking-widest text-white/65 uppercase">
                      Tomorrow’s Preview
                    </p>
                    {plan.tomorrowPreview.map((line) => (
                      <div key={line} className="text-sm text-white/90 flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              ) : currentTask ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono text-white/65">
                    <span>TODAY — {plan.completedCount} / {plan.tasks.length} COMPLETE</span>
                    <span className={`rounded-full border px-2.5 py-0.5 font-bold ${PRIORITY_STYLES[currentTask.priority]}`}>
                      {currentTask.priority} · {currentTask.priorityLabel}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-white/[0.18] bg-white/[0.08] p-5 space-y-2">
                    <p className="font-mono text-xs font-bold text-emerald-200 uppercase tracking-widest">
                      Current Task
                    </p>
                    <h2 className="text-xl font-bold text-white">{currentTask.title}</h2>
                    <p className="text-sm text-white/80">{currentTask.subtitle}</p>
                    <p className="text-xs font-mono text-white/65">
                      Estimated: {formatMinutes(currentTask.estimatedMin)} · +{currentTask.xpReward} XP
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button onClick={() => onOpenHub(currentTask.hub)} className={`flex-1 ${primaryBtn}`}>
                      {currentTask.actionLabel} <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => completeMissionTask(currentTask.id, currentTask.xpReward, currentTask.category)}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-emerald-300/[0.45] bg-emerald-500/[0.2] py-2.5 text-sm font-bold text-emerald-100 hover:bg-emerald-400/[0.3] transition"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Mark Done
                    </button>
                    <button
                      onClick={() => skipMissionTask(currentTask.id)}
                      title="Skip for today"
                      className="rounded-full border border-white/[0.25] bg-white/[0.12] px-4 py-2.5 text-white/90 hover:bg-white/[0.22]"
                    >
                      <SkipForward className="h-4 w-4" />
                    </button>
                  </div>

                  {nextTask && (
                    <div className="rounded-xl border border-white/[0.18] bg-white/[0.08] px-4 py-2.5 text-xs text-white/80">
                      <span className="font-mono uppercase tracking-wider text-emerald-200 mr-2">Next:</span>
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
                          ? 'border-emerald-300/[0.35] bg-emerald-400/[0.16]'
                          : 'border-white/[0.18] bg-white/[0.06] hover:border-emerald-300/[0.5] hover:bg-white/[0.12]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => completeMissionTask(task.id, task.xpReward, task.category)}
                          aria-label={`Mark ${task.title} complete`}
                          className="mt-0.5 shrink-0"
                        >
                          {done ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                          ) : (
                            <Circle className="h-5 w-5 text-slate-400 hover:text-emerald-300" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`text-sm sm:text-base font-bold ${
                                done ? 'line-through text-slate-400' : 'text-white'
                              }`}
                            >
                              {task.title}
                            </span>
                            <span className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold ${PRIORITY_STYLES[task.priority]}`}>
                              {task.priority}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs sm:text-sm text-white/80">{task.subtitle}</span>
                            <button
                              onClick={() => onOpenHub(task.hub)}
                              className="shrink-0 font-mono text-xs font-bold text-emerald-200 hover:underline"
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

            <div className="h-2 rounded-full bg-white/[0.16] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-300 to-cyan-300 transition-all duration-300"
                style={{ width: `${plan.progressPct}%` }}
              />
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className={`${pearlCard} p-5 space-y-3`}>
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-white/90">
                <Sparkles className="h-4 w-4 text-emerald-300" /> Smart Insights
              </div>
              <div className="space-y-2.5">
                {plan.insights.map((ins) => (
                  <div key={ins.id} className="rounded-xl border border-white/[0.18] bg-white/[0.08] p-3.5 space-y-1.5">
                    <p className="text-xs sm:text-sm text-white/90 flex items-start gap-2 leading-relaxed">
                      {ins.tone === 'urgent' || ins.tone === 'warn' ? (
                        <AlertTriangle className="h-4 w-4 text-amber-200 shrink-0 mt-0.5" />
                      ) : (
                        <Sparkles className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
                      )}
                      <span>{ins.message}</span>
                    </p>
                    <button
                      onClick={() => onOpenHub(ins.hub)}
                      className="font-mono text-xs font-bold text-emerald-200 hover:underline"
                    >
                      {ins.ctaLabel} →
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className={`${pearlCard} p-5 space-y-3`}>
              <div className="flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-white/90">
                <span className="flex items-center gap-1.5">
                  <Timer className="h-4 w-4 text-emerald-300" /> {pomoMode === 'focus' ? 'Focus Timer' : 'Break'}
                </span>
                <span className="text-amber-200">{state.streak}d streak</span>
              </div>
              <div className="text-5xl font-mono font-black tracking-wider text-center text-white py-3">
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
                  className="rounded-full border border-white/[0.25] bg-white/[0.12] px-4 py-2.5 text-white/90 hover:bg-white/[0.22]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className={`${pearlCard} p-5 space-y-3`}>
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-white/90">
                <BarChart3 className="h-4 w-4 text-emerald-300" /> My Career Status
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-emerald-300/[0.35] bg-emerald-400/[0.16] p-2.5">
                  <div className="text-lg font-black text-white">{state.completedNodes.length}</div>
                  <div className="text-xs font-semibold text-emerald-100">Nodes</div>
                </div>
                <div className="rounded-xl border border-cyan-300/[0.35] bg-cyan-400/[0.16] p-2.5">
                  <div className="text-lg font-black text-white">{state.solvedDsa.length}</div>
                  <div className="text-xs font-semibold text-cyan-100">DSA</div>
                </div>
                <div className="rounded-xl border border-white/[0.18] bg-white/[0.1] p-2.5">
                  <div className="text-lg font-black text-white">{state.kanban.length}</div>
                  <div className="text-xs font-semibold text-white/90">Tracked</div>
                </div>
              </div>
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs text-white/80">
                  <span>{rank.label} cap</span>
                  <span className="font-mono font-bold text-white">{state.xp}/{rank.next}</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/[0.16] overflow-hidden">
                  <div className="h-full bg-emerald-400" style={{ width: `${rankPct}%` }} />
                </div>
                <div className="flex justify-between text-xs text-white/80 pt-1">
                  <span>Weekly action load</span>
                  <span className="font-mono font-bold text-white">{weeklyPct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/[0.16] overflow-hidden">
                  <div className="h-full bg-cyan-400" style={{ width: `${weeklyPct}%` }} />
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
