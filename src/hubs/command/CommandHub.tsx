import React, { useEffect, useMemo, useState } from 'react';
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
  Layers,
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
  P0: 'border-rose-400/[0.5] bg-rose-500/[0.16] text-rose-200',
  P1: 'border-emerald-400/[0.45] bg-emerald-400/[0.14] text-emerald-200',
  P2: 'border-sky-400/[0.45] bg-sky-400/[0.14] text-sky-200',
  P3: 'border-violet-400/[0.45] bg-violet-400/[0.14] text-violet-200'
};

const PRIORITY_ICON: Record<MissionPriority, string> = {
  P0: '🔥',
  P1: '📚',
  P2: '🚀',
  P3: '✨'
};

const HUB_FLOW: {
  step: string;
  label: string;
  hub: HubId;
  numColor: string;
  border: string;
  bg: string;
  bar: string;
}[] = [
  {
    step: '01',
    label: 'Roadmaps',
    hub: 'roadmaps',
    numColor: 'text-emerald-300',
    border: 'border-emerald-400/[0.34] hover:border-emerald-300/[0.65]',
    bg: 'from-[#0d332d]/[0.72] to-[#0c232d]/[0.62]',
    bar: 'from-emerald-400 to-teal-300'
  },
  {
    step: '02',
    label: 'DSA Arena',
    hub: 'arena',
    numColor: 'text-sky-300',
    border: 'border-sky-400/[0.34] hover:border-sky-300/[0.65]',
    bg: 'from-[#0d2c48]/[0.72] to-[#0d2136]/[0.62]',
    bar: 'from-sky-400 to-cyan-300'
  },
  {
    step: '03',
    label: 'Studio',
    hub: 'studio',
    numColor: 'text-amber-300',
    border: 'border-amber-300/[0.34] hover:border-amber-200/[0.65]',
    bg: 'from-[#30240f]/[0.7] to-[#1a1f2e]/[0.6]',
    bar: 'from-amber-400 to-yellow-200'
  },
  {
    step: '04',
    label: 'Resume',
    hub: 'resume',
    numColor: 'text-violet-300',
    border: 'border-violet-400/[0.34] hover:border-violet-300/[0.65]',
    bg: 'from-[#261742]/[0.72] to-[#141f36]/[0.62]',
    bar: 'from-violet-400 to-fuchsia-300'
  },
  {
    step: '05',
    label: 'Live Jobs',
    hub: 'radar',
    numColor: 'text-rose-300',
    border: 'border-rose-400/[0.34] hover:border-rose-300/[0.65]',
    bg: 'from-[#331628]/[0.7] to-[#132130]/[0.6]',
    bar: 'from-rose-400 to-amber-300'
  }
];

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

  const openMission = () => {
    setCommandTab('mission');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const primaryBtn =
    'inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#34d399] via-[#2dd4bf] to-[#38bdf8] px-5 py-2.5 text-sm font-bold text-[#04141d] shadow-[0_8px_28px_-10px_rgba(45,212,191,0.65),inset_0_1px_0_rgba(255,255,255,0.45)] hover:brightness-110 transition';

  return (
    <div className="space-y-6 pb-10">
      {/* Clean floating tab switcher: Navy-teal glass (zero flat white) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1.5 rounded-2xl border border-[#7dd3fc]/[0.28] bg-[#10293d]/[0.76] backdrop-blur-xl p-1.5 shadow-[0_10px_32px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.12)]">
          <button
            onClick={() => setCommandTab('overview')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 sm:px-5 py-2 text-sm font-bold transition ${
              commandTab === 'overview'
                ? 'border border-[#6ee7b7]/[0.6] bg-gradient-to-r from-[#2dd4bf]/[0.28] to-[#38bdf8]/[0.22] text-white shadow-[0_0_20px_-8px_rgba(45,212,191,0.6)]'
                : 'border border-transparent text-slate-200 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <LayoutGrid className="h-4 w-4 text-[#6ee7b7]" />
            Overview
          </button>
          <button
            onClick={() => setCommandTab('mission')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 sm:px-5 py-2 text-sm font-bold transition ${
              commandTab === 'mission'
                ? 'border border-[#6ee7b7]/[0.6] bg-gradient-to-r from-[#2dd4bf]/[0.28] to-[#38bdf8]/[0.22] text-white shadow-[0_0_20px_-8px_rgba(45,212,191,0.6)]'
                : 'border border-transparent text-slate-200 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <ListChecks className="h-4 w-4 text-[#7dd3fc]" />
            Today’s Mission
            <span className="rounded-full border border-[#6ee7b7]/[0.4] bg-[#6ee7b7]/[0.18] px-2 py-0.5 font-mono text-xs font-bold text-[#a7f3d0]">
              {plan.completedCount}/{plan.tasks.length}
            </span>
          </button>
        </div>

        {/* Selective Champagne-Gold XP & Streak pill */}
        <div className="inline-flex items-center gap-2.5 rounded-full border border-amber-300/[0.4] bg-gradient-to-r from-[#163448]/[0.82] to-[#1e2e2a]/[0.82] backdrop-blur-xl px-4 py-2 text-xs font-mono font-bold text-amber-100 shadow-[0_8px_26px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(253,230,138,0.22)]">
          <span>{state.xp} XP</span>
          <span className="h-3.5 w-px bg-amber-200/[0.3]" />
          <span className="inline-flex items-center gap-1 text-amber-300">
            <Flame className="h-3.5 w-3.5" /> {state.streak}d
          </span>
        </div>
      </div>

      {/* TAB 1: PURE CINEMATIC 3D HERO */}
      {commandTab === 'overview' && (
        <section className="min-h-[78vh] flex flex-col justify-between gap-10">
          <div className="max-w-3xl pt-2 sm:pt-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#6ee7b7]/[0.35] bg-[#102c3d]/[0.72] backdrop-blur-md px-3.5 py-1.5 font-mono text-xs font-semibold tracking-[0.18em] text-[#6ee7b7] uppercase">
                <span className="h-2 w-2 rounded-full bg-[#4aff8a] animate-pulse" />
                {state.lang === 'hi' ? 'इंटरैक्टिव 3D करियर OS' : 'Interactive 3D Career OS'}
              </span>
              <button
                onClick={onOpenOnboarding}
                className="rounded-full border border-[#7dd3fc]/[0.35] bg-[#15344c]/[0.78] backdrop-blur-md px-3.5 py-1.5 font-mono text-xs font-semibold text-[#e0f2fe] hover:border-[#6ee7b7]/[0.5] hover:bg-[#1a405c]/[0.88] transition"
              >
                {state.onboardingDone ? 'Edit Path' : 'Quick Setup'}
              </button>
            </div>

            <h1 className="text-5xl sm:text-7xl xl:text-[6.2rem] font-black tracking-tight leading-[0.92] uppercase drop-shadow-[0_12px_36px_rgba(0,0,0,0.85)]">
              <span className="block text-white">BUILD</span>
              <span className="block bg-gradient-to-r from-white via-[#5eead4] to-[#38bdf8] bg-clip-text text-transparent">
                WHAT
              </span>
              <span className="block text-white">HIRES.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-100 max-w-xl leading-relaxed font-medium drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]">
              {state.lang === 'hi'
                ? `नमस्ते${greetingName} — सीधी roadmaps, Hindi-first courses, real DSA practice और live jobs. Sab ek hi jagah.`
                : `Welcome${greetingName}. Clear roadmaps, Hindi-first learning, real DSA practice, and live founder-curated jobs — built to ship your career.`}
            </p>

            {/* Luminous Primary CTA + Airy Navy-Teal Secondary CTA */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={openMission}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#34d399] via-[#2dd4bf] to-[#38bdf8] px-6 py-3 text-sm font-extrabold tracking-wide text-[#04141d] uppercase shadow-[0_10px_30px_-8px_rgba(45,212,191,0.65),inset_0_1px_0_rgba(255,255,255,0.45)] hover:brightness-110 hover:-translate-y-0.5 transition"
              >
                <Target className="h-4 w-4" />
                {plan.allDone ? 'View Today Summary' : "Start Today's Plan →"}
              </button>
              <button
                onClick={onOpenTunnel}
                className="inline-flex items-center gap-2 rounded-full border border-[#7dd3fc]/[0.35] bg-[#14344c]/[0.78] backdrop-blur-xl px-6 py-3 text-sm font-bold tracking-wide text-[#f0f9ff] uppercase hover:border-[#6ee7b7]/[0.55] hover:bg-[#1a405c]/[0.88] hover:-translate-y-0.5 transition"
              >
                {state.lang === 'hi' ? '10 हब देखें' : 'Explore 10 Hubs'}
              </button>
            </div>
          </div>

          <div className="space-y-5">
            {/* 3 Distinct Jewel-Tone Launchpad Cards (Emerald / Cyan-Blue / Amber-Gold) */}
            <div className="grid gap-4 sm:grid-cols-3">
              <button
                onClick={() => onOpenHub('roadmaps')}
                className="group relative overflow-hidden rounded-2xl border border-emerald-400/[0.38] bg-gradient-to-br from-[#0a2f29]/[0.78] via-[#0c2529]/[0.68] to-[#0a1d26]/[0.64] backdrop-blur-xl p-6 text-left shadow-[0_14px_38px_-18px_rgba(52,211,153,0.4)] hover:-translate-y-1.5 hover:border-emerald-300/[0.7] transition"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400/80 via-teal-300/60 to-transparent" />
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-300/[0.45] bg-emerald-400/[0.16] text-emerald-200">
                    <Compass className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-emerald-300/[0.32] bg-emerald-400/[0.12] px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-200">
                    {state.completedNodes.length}/96 done
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xl font-bold tracking-tight text-white">Career Roadmaps</div>
                  <ArrowRight className="h-4 w-4 text-emerald-300 group-hover:translate-x-1 transition" />
                </div>
                <p className="mt-1.5 text-sm text-slate-200 leading-relaxed">
                  Step-by-step Hindi-first paths from zero to job-ready.
                </p>
              </button>

              <button
                onClick={() => onOpenHub('arena')}
                className="group relative overflow-hidden rounded-2xl border border-sky-400/[0.38] bg-gradient-to-br from-[#0b2946]/[0.78] via-[#0c223b]/[0.68] to-[#0a1b2c]/[0.64] backdrop-blur-xl p-6 text-left shadow-[0_14px_38px_-18px_rgba(56,189,248,0.42)] hover:-translate-y-1.5 hover:border-sky-300/[0.7] transition"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-sky-400/80 via-cyan-300/60 to-transparent" />
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-sky-300/[0.45] bg-sky-400/[0.16] text-sky-200">
                    <Code2 className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-sky-300/[0.32] bg-sky-400/[0.12] px-2.5 py-0.5 font-mono text-xs font-bold text-sky-200">
                    {state.solvedDsa.length} solved
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xl font-bold tracking-tight text-white">DSA Arena</div>
                  <ArrowRight className="h-4 w-4 text-sky-300 group-hover:translate-x-1 transition" />
                </div>
                <p className="mt-1.5 text-sm text-slate-200 leading-relaxed">
                  96 placement questions in 10 clean pattern folders.
                </p>
              </button>

              <button
                onClick={() => onOpenHub('radar')}
                className="group relative overflow-hidden rounded-2xl border border-amber-300/[0.38] bg-gradient-to-br from-[#2d220e]/[0.76] via-[#211c16]/[0.68] to-[#111e2a]/[0.64] backdrop-blur-xl p-6 text-left shadow-[0_14px_38px_-18px_rgba(251,191,36,0.36)] hover:-translate-y-1.5 hover:border-amber-200/[0.7] transition"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-300/80 via-yellow-200/50 to-transparent" />
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-amber-200/[0.45] bg-amber-400/[0.16] text-amber-200">
                    <Briefcase className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-amber-200/[0.32] bg-amber-400/[0.12] px-2.5 py-0.5 font-mono text-xs font-bold text-amber-200">
                    {state.kanban.length} tracked
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xl font-bold tracking-tight text-white">Live Jobs &amp; Radar</div>
                  <ArrowRight className="h-4 w-4 text-amber-200 group-hover:translate-x-1 transition" />
                </div>
                <p className="mt-1.5 text-sm text-slate-200 leading-relaxed">
                  Track applications &amp; discover fresh founder-curated roles.
                </p>
              </button>
            </div>

            {/* Color-Coded 5-Step Career Execution Pipeline */}
            <div className="relative overflow-hidden rounded-2xl border border-violet-300/[0.28] bg-gradient-to-r from-[#121c33]/[0.78] via-[#101e31]/[0.72] to-[#1a1833]/[0.76] backdrop-blur-xl p-5 sm:p-6 space-y-4 shadow-[0_14px_40px_-20px_rgba(139,92,246,0.32)]">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-emerald-400/60 via-sky-400/60 via-amber-300/50 to-violet-400/60" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-violet-200">
                  Career Execution Pipeline
                </span>
                <span className="font-mono text-xs text-slate-300">
                  Pick your next step →
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {HUB_FLOW.map((item) => {
                  const meta =
                    item.hub === 'roadmaps'
                      ? `${state.completedNodes.length}/96 done`
                      : item.hub === 'arena'
                      ? `${state.solvedDsa.length} solved`
                      : item.hub === 'studio'
                      ? `${state.studioSubmissions.length} shipped`
                      : item.hub === 'radar'
                      ? `${state.kanban.length} tracked`
                      : 'ATS Studio';
                  const pct =
                    item.hub === 'roadmaps'
                      ? Math.min(100, Math.max(8, Math.round((state.completedNodes.length / 96) * 100)))
                      : item.hub === 'arena'
                      ? Math.min(100, Math.max(8, Math.round((state.solvedDsa.length / 96) * 100)))
                      : item.hub === 'studio'
                      ? Math.min(100, Math.max(8, state.studioSubmissions.length * 25))
                      : item.hub === 'radar'
                      ? Math.min(100, Math.max(12, state.kanban.length * 20))
                      : 40;
                  return (
                    <button
                      key={item.hub}
                      type="button"
                      onClick={() => onOpenHub(item.hub)}
                      className={`group rounded-xl border bg-gradient-to-br p-3.5 text-left transition hover:-translate-y-1 ${item.border} ${item.bg}`}
                    >
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className={`font-bold ${item.numColor}`}>{item.step}</span>
                        <ArrowRight className={`h-3.5 w-3.5 opacity-70 group-hover:translate-x-0.5 group-hover:opacity-100 transition ${item.numColor}`} />
                      </div>
                      <div className="mt-2 text-sm font-bold text-white leading-tight">
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-xs font-mono text-slate-200/80">
                        {meta}
                      </div>
                      <div className="mt-2.5 h-1 rounded-full bg-white/[0.1] overflow-hidden">
                        <div className={`h-full rounded-full bg-gradient-to-r ${item.bar}`} style={{ width: `${pct}%` }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* BAND 4: LIVE TODAY'S FOCUS + MINI POMODORO (Distinct Rose-Amber & Cyan Mood) */}
          <div className="grid gap-5 lg:grid-cols-5 pt-4">
            <div className="lg:col-span-3 relative overflow-hidden rounded-3xl border border-rose-400/[0.3] bg-gradient-to-br from-[#2d1524]/[0.76] via-[#1c1a30]/[0.72] to-[#0f2233]/[0.72] backdrop-blur-xl p-6 sm:p-7 space-y-4 shadow-[0_18px_44px_-22px_rgba(244,63,94,0.35)]">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-rose-400/80 via-amber-300/60 to-transparent" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-rose-200">
                  <Sparkles className="h-4 w-4 text-rose-300" />
                  Today’s Live Focus
                </span>
                <span className="rounded-full border border-rose-300/[0.35] bg-rose-400/[0.14] px-3 py-0.5 font-mono text-xs font-bold text-rose-200">
                  {plan.completedCount}/{plan.tasks.length} done
                </span>
              </div>

              {currentTask ? (
                <div className="space-y-3">
                  <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                    {PRIORITY_ICON[currentTask.priority]} {currentTask.title}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                    {currentTask.subtitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      onClick={() => onOpenHub(currentTask.hub)}
                      className={primaryBtn}
                    >
                      {currentTask.actionLabel} <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => completeMissionTask(currentTask.id, currentTask.xpReward, currentTask.category)}
                      className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/[0.45] bg-emerald-400/[0.15] px-4 py-2.5 text-sm font-bold text-emerald-200 hover:bg-emerald-400/[0.25] transition"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Mark Done (+{currentTask.xpReward} XP)
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 py-2">
                  <h2 className="text-2xl font-black text-emerald-200">All tasks completed for today!</h2>
                  <p className="text-sm text-slate-200">
                    +{state.todayXpEarned} XP earned · {state.streak} day streak running strong.
                  </p>
                </div>
              )}

              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between font-mono text-xs text-slate-200">
                  <span>Daily Progress</span>
                  <span className="font-bold text-rose-200">{plan.progressPct}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.1] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-400 via-amber-300 to-emerald-300 transition-all duration-300"
                    style={{ width: `${plan.progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 relative overflow-hidden rounded-3xl border border-cyan-400/[0.34] bg-gradient-to-br from-[#0b2a3c]/[0.78] via-[#0d2236]/[0.72] to-[#121d33]/[0.72] backdrop-blur-xl p-6 sm:p-7 flex flex-col justify-between gap-4 shadow-[0_18px_44px_-22px_rgba(34,211,238,0.35)]">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400/80 via-sky-300/60 to-transparent" />
              <div className="flex items-center justify-between font-mono text-xs font-bold uppercase tracking-[0.18em] text-cyan-200">
                <span className="flex items-center gap-1.5">
                  <Timer className="h-4 w-4 text-cyan-300" />
                  {pomoMode === 'focus' ? 'Deep Focus Timer' : 'Break Timer'}
                </span>
                <span className="text-amber-200">{state.streak}d streak</span>
              </div>

              <div className="text-center py-2">
                <div className="text-5xl sm:text-6xl font-mono font-black tracking-wider text-white drop-shadow-[0_0_24px_rgba(34,211,238,0.28)]">
                  {mm}:{ss}
                </div>
                <p className="mt-1.5 text-xs text-slate-300">
                  Complete one 25m sprint for +25 XP
                </p>
              </div>

              <div className="flex gap-2.5">
                <button
                  onClick={() => setPomoRunning((r) => !r)}
                  className={`flex-1 ${primaryBtn}`}
                >
                  {pomoRunning ? <PauseCircle className="h-4 w-4" /> : <PlayCircle className="h-4 w-4" />}
                  {pomoRunning ? 'Pause' : 'Start Focus'}
                </button>
                <button
                  onClick={() => {
                    setPomoRunning(false);
                    setPomoSec(pomoMode === 'focus' ? 25 * 60 : 5 * 60);
                  }}
                  aria-label="Reset timer"
                  className="rounded-xl border border-cyan-300/[0.32] bg-cyan-950/[0.5] px-4 py-2.5 text-cyan-100 hover:bg-cyan-900/[0.6] transition"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* BAND 5: COMPLETE 10-HUB BENTO DIRECTORY */}
          <div className="space-y-4 pt-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-cyan-300 mb-1.5">
                  <Layers className="h-3.5 w-3.5" /> Complete Ecosystem
                </p>
                <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                  10 Specialized Hubs. One OS.
                </h2>
              </div>
              <button
                onClick={onOpenTunnel}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.18] bg-white/[0.06] backdrop-blur-md px-4 py-2 text-xs font-mono font-bold text-slate-100 hover:border-cyan-300/[0.5] hover:bg-white/[0.12] transition"
              >
                Open Full Grid View <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
              {HUBS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => onOpenHub(h.id)}
                  className="group relative overflow-hidden rounded-2xl border border-white/[0.14] bg-[#0b1826]/[0.66] backdrop-blur-xl p-4 text-left transition hover:-translate-y-1 hover:border-white/[0.34]"
                >
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-80 group-hover:opacity-100 transition"
                    style={{ background: `linear-gradient(90deg, ${h.accent}, transparent)` }}
                  />
                  <div className="flex items-center justify-between gap-2 font-mono text-xs font-bold">
                    <span style={{ color: h.accent }}>{h.num}</span>
                    <span className="rounded-full border border-white/[0.12] bg-white/[0.05] px-2 py-0.5 text-[11px] font-medium text-slate-200">
                      {h.category}
                    </span>
                  </div>
                  <div className="mt-2.5 text-base font-bold text-white group-hover:text-white leading-snug">
                    {state.lang === 'hi' ? h.titleHi : h.title}
                  </div>
                  <p className="mt-1 text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {state.lang === 'hi' ? h.taglineHi : h.tagline}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* BAND 6: WHY ZEYLOQ + FOUNDER TRUST STRIP (Champagne-Gold Accent) */}
          <div className="relative overflow-hidden rounded-3xl border border-amber-300/[0.28] bg-gradient-to-r from-[#1f1b12]/[0.76] via-[#131e2c]/[0.74] to-[#0f2429]/[0.76] backdrop-blur-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 mt-4 shadow-[0_18px_46px_-24px_rgba(251,191,36,0.32)]">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-300/80 via-emerald-300/50 to-sky-300/60" />
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-amber-200">
                <ShieldCheck className="h-4 w-4 text-amber-300" />
                Zero Fake Stats · Built for Indian Students
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-white">
                Stop jumping between 12 random tabs.
              </h3>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                Every roadmap, Hindi-first resource, 96-question DSA tracker, ATS Resume Studio, and live job board stays synced in one calm, 3D workspace — built by Shaury Srivastava (B.Tech CSE, AKTU Lucknow).
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                onClick={openMission}
                className={primaryBtn}
              >
                Start Daily Mission <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => onOpenHub('identity')}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300/[0.42] bg-amber-400/[0.12] px-5 py-2.5 text-sm font-bold text-amber-100 hover:bg-amber-400/[0.22] transition"
              >
                Founder &amp; Vision →
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-1 font-mono text-xs font-semibold tracking-[0.14em] text-slate-200 uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
            <span>01 // COMMAND · {state.goal}</span>
            <span>{state.completedNodes.length} Nodes · {state.solvedDsa.length} DSA Solved · {state.kanban.length} Jobs Tracked</span>
          </div>
        </section>
      )}

      {/* TAB 2: DEDICATED TODAY'S MISSION WORKSPACE */}
      {commandTab === 'mission' && (
        <section className="space-y-5">
          <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-6">
            <div>
              <p className="font-mono text-xs font-bold tracking-[0.18em] text-[#6ee7b7] uppercase mb-1">
                Daily Execution · {formatMinutes(plan.totalMinutes)}
              </p>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                Today’s Mission{greetingName}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-slate-200 mr-1">
                Time:
              </span>
              {TIME_CHIPS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setDailyMinutes(opt.value)}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-xs font-bold transition ${
                    state.dailyMinutes === opt.value
                      ? 'border-[#6ee7b7]/[0.65] bg-gradient-to-r from-[#2dd4bf]/[0.32] to-[#38bdf8]/[0.26] text-white shadow-[0_0_16px_-6px_rgba(45,212,191,0.6)]'
                      : 'border-[#7dd3fc]/[0.24] bg-[#14344c]/[0.62] text-slate-200 hover:border-[#7dd3fc]/[0.48]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => setFocusMode((v) => !v)}
                  className={`rounded-full px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider transition ${
                    focusMode
                      ? 'bg-gradient-to-r from-[#34d399] to-[#2dd4bf] text-[#04141d]'
                      : 'border border-[#6ee7b7]/[0.45] bg-[#2dd4bf]/[0.16] text-[#a7f3d0] hover:bg-[#2dd4bf]/[0.26]'
                  }`}
                >
                  {focusMode ? 'Exit Focus Mode' : 'Single-Task Focus Mode'}
                </button>
                <button
                  onClick={() => updateState('examMode', !state.examMode)}
                  className={`rounded-full border px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition ${
                    state.examMode
                      ? 'border-amber-300/[0.55] bg-amber-400/[0.2] text-amber-100'
                      : 'border-[#7dd3fc]/[0.25] bg-[#14344c]/[0.65] text-slate-100 hover:border-[#7dd3fc]/[0.48]'
                  }`}
                >
                  Exam Mode: {state.examMode ? 'ON' : 'OFF'}
                </button>
              </div>
              <span className="font-mono text-sm font-bold text-[#6ee7b7]">
                {plan.completedCount} / {plan.tasks.length} DONE
              </span>
            </div>

            {plan.rolledOverCount > 0 && !focusMode && (
              <div className="rounded-2xl border border-amber-300/[0.4] bg-amber-400/[0.12] px-4 py-3 text-xs sm:text-sm text-amber-100 flex flex-wrap items-center justify-between gap-2">
                <span>{plan.rolledOverCount} task(s) carried over gently from earlier.</span>
                <div className="flex items-center gap-2 font-mono text-xs font-bold">
                  <button
                    onClick={() => state.rolledOverTaskIds.forEach(keepRolledOverTask)}
                    className="rounded-lg border border-[#6ee7b7]/[0.5] bg-[#2dd4bf]/[0.16] px-3 py-1 text-[#a7f3d0] hover:bg-[#2dd4bf]/[0.26]"
                  >
                    KEEP
                  </button>
                  <button
                    onClick={() => state.rolledOverTaskIds.forEach(dismissRolledOverTask)}
                    className="rounded-lg border border-[#7dd3fc]/[0.3] bg-[#14344c]/[0.7] px-3 py-1 text-slate-100 hover:bg-[#1a405c]/[0.85]"
                  >
                    SKIP
                  </button>
                </div>
              </div>
            )}

            {focusMode ? (
              plan.allDone ? (
                <div className="space-y-4 py-2">
                  <div className="rounded-2xl border border-[#6ee7b7]/[0.45] bg-[#2dd4bf]/[0.14] p-5 space-y-2">
                    <p className="font-mono text-xs font-bold tracking-widest text-[#a7f3d0] uppercase">
                      ✓ Today Complete
                    </p>
                    <h2 className="text-xl font-bold text-white">
                      {plan.completedCount} / {plan.tasks.length} tasks done
                    </h2>
                    <p className="text-sm text-slate-100">
                      +{state.todayXpEarned} XP today · 🔥 {state.streak} day streak
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono text-xs tracking-widest text-slate-200 uppercase">
                      Tomorrow’s Preview
                    </p>
                    {plan.tomorrowPreview.map((line) => (
                      <div key={line} className="text-sm text-slate-100 flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              ) : currentTask ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-200">
                    <span>TODAY — {plan.completedCount} / {plan.tasks.length} COMPLETE</span>
                    <span className={`rounded-full border px-2.5 py-0.5 font-bold ${PRIORITY_STYLES[currentTask.priority]}`}>
                      {currentTask.priority} · {currentTask.priorityLabel}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-[#6ee7b7]/[0.35] bg-[#10293d]/[0.78] p-5 space-y-2">
                    <p className="font-mono text-xs font-bold text-[#6ee7b7] uppercase tracking-widest">
                      Current Task
                    </p>
                    <h2 className="text-xl font-bold text-white">
                      {PRIORITY_ICON[currentTask.priority]} {currentTask.title}
                    </h2>
                    <p className="text-sm text-slate-100">{currentTask.subtitle}</p>
                    <p className="text-xs font-mono text-slate-200">
                      Estimated: {formatMinutes(currentTask.estimatedMin)} · +{currentTask.xpReward} XP
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      onClick={() => onOpenHub(currentTask.hub)}
                      className={`flex-1 ${primaryBtn}`}
                    >
                      {currentTask.actionLabel} <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => completeMissionTask(currentTask.id, currentTask.xpReward, currentTask.category)}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-[#6ee7b7]/[0.55] bg-[#2dd4bf]/[0.18] py-2.5 text-sm font-bold text-[#a7f3d0] hover:bg-[#2dd4bf]/[0.28] transition"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Mark Done
                    </button>
                    <button
                      onClick={() => skipMissionTask(currentTask.id)}
                      title="Skip for today"
                      className="rounded-xl border border-[#7dd3fc]/[0.28] bg-[#14344c]/[0.72] px-4 py-2.5 text-slate-100 hover:bg-[#1a405c]/[0.88]"
                    >
                      <SkipForward className="h-4 w-4" />
                    </button>
                  </div>

                  {nextTask && (
                    <div className="rounded-xl border border-[#7dd3fc]/[0.2] bg-[#14344c]/[0.55] px-4 py-2.5 text-xs text-slate-100">
                      <span className="font-mono uppercase tracking-wider text-[#7dd3fc] mr-2">Next:</span>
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
                      className={`rounded-2xl border px-4 py-3.5 transition ${
                        done
                          ? 'border-[#6ee7b7]/[0.45] bg-[#2dd4bf]/[0.14]'
                          : 'border-[#7dd3fc]/[0.22] bg-[#14344c]/[0.55] hover:border-[#6ee7b7]/[0.45] hover:bg-[#183d58]/[0.68]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => completeMissionTask(task.id, task.xpReward, task.category)}
                          aria-label={`Mark ${task.title} complete`}
                          className="mt-0.5 shrink-0"
                        >
                          {done ? (
                            <CheckCircle2 className="h-5 w-5 text-[#6ee7b7]" />
                          ) : (
                            <Circle className="h-5 w-5 text-[#7dd3fc]/[0.65] hover:text-[#6ee7b7]" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`text-sm sm:text-base font-bold ${
                                done ? 'line-through text-slate-300' : 'text-white'
                              }`}
                            >
                              {PRIORITY_ICON[task.priority]} {task.title}
                            </span>
                            <span className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold ${PRIORITY_STYLES[task.priority]}`}>
                              {task.priority}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs sm:text-sm text-slate-100">
                              {task.subtitle}
                            </span>
                            <button
                              onClick={() => onOpenHub(task.hub)}
                              className="shrink-0 font-mono text-xs font-bold text-[#7dd3fc] hover:text-[#6ee7b7] hover:underline"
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

            <div className="h-2 rounded-full bg-[#0a1d2c]/[0.75] overflow-hidden border border-[#7dd3fc]/[0.18]">
              <div
                className="h-full bg-gradient-to-r from-[#34d399] via-[#2dd4bf] to-[#38bdf8] transition-all duration-300"
                style={{ width: `${plan.progressPct}%` }}
              />
            </div>
          </div>

          {/* Secondary Desk */}
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-amber-200">
                <Sparkles className="h-4 w-4 text-amber-300" /> Smart Insights
              </div>
              <div className="space-y-2.5">
                {plan.insights.map((ins) => (
                  <div
                    key={ins.id}
                    className="rounded-xl border border-[#7dd3fc]/[0.2] bg-[#14344c]/[0.58] p-3.5 space-y-1.5"
                  >
                    <p className="text-xs sm:text-sm text-slate-100 flex items-start gap-2 leading-relaxed">
                      {ins.tone === 'urgent' || ins.tone === 'warn' ? (
                        <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
                      ) : (
                        <Sparkles className="h-4 w-4 text-[#6ee7b7] shrink-0 mt-0.5" />
                      )}
                      <span>{ins.message}</span>
                    </p>
                    <button
                      onClick={() => onOpenHub(ins.hub)}
                      className="font-mono text-xs font-bold text-[#7dd3fc] hover:text-[#6ee7b7] hover:underline"
                    >
                      {ins.ctaLabel} →
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-[#7dd3fc]">
                <span className="flex items-center gap-1.5">
                  <Timer className="h-4 w-4" /> {pomoMode === 'focus' ? 'Focus Timer' : 'Break'}
                </span>
                <span className="text-amber-200">{state.streak}d streak</span>
              </div>
              <div className="text-5xl font-mono font-black tracking-wider text-center text-white py-3">
                {mm}:{ss}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setPomoRunning((r) => !r)}
                  className={`flex-1 ${primaryBtn}`}
                >
                  {pomoRunning ? <PauseCircle className="h-4 w-4" /> : <PlayCircle className="h-4 w-4" />}
                  {pomoRunning ? 'Pause' : 'Start'}
                </button>
                <button
                  onClick={() => {
                    setPomoRunning(false);
                    setPomoSec(pomoMode === 'focus' ? 25 * 60 : 5 * 60);
                  }}
                  aria-label="Reset timer"
                  className="rounded-xl border border-[#7dd3fc]/[0.28] bg-[#14344c]/[0.72] px-3.5 py-2.5 text-slate-100 hover:bg-[#1a405c]/[0.88]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#a7f3d0]">
                <BarChart3 className="h-4 w-4" /> My Career Status
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-[#6ee7b7]/[0.35] bg-[#2dd4bf]/[0.14] p-2.5">
                  <div className="text-lg font-black text-white">{state.completedNodes.length}</div>
                  <div className="text-xs font-semibold text-[#a7f3d0]">Nodes</div>
                </div>
                <div className="rounded-xl border border-[#38bdf8]/[0.32] bg-[#38bdf8]/[0.14] p-2.5">
                  <div className="text-lg font-black text-[#bae6fd]">{state.solvedDsa.length}</div>
                  <div className="text-xs font-semibold text-slate-200">DSA</div>
                </div>
                <div className="rounded-xl border border-amber-300/[0.38] bg-amber-400/[0.12] p-2.5">
                  <div className="text-lg font-black text-amber-200">{state.kanban.length}</div>
                  <div className="text-xs font-semibold text-amber-100">Tracked</div>
                </div>
              </div>
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs text-slate-100">
                  <span>{rank.label} cap</span>
                  <span className="font-mono font-bold text-amber-200">{state.xp}/{rank.next}</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#0a1d2c]/[0.75] overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#34d399] to-[#2dd4bf]" style={{ width: `${rankPct}%` }} />
                </div>
                <div className="flex justify-between text-xs text-slate-100 pt-1">
                  <span>Weekly action load</span>
                  <span className="font-mono font-bold text-[#7dd3fc]">{weeklyPct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#0a1d2c]/[0.75] overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#38bdf8] to-amber-300" style={{ width: `${weeklyPct}%` }} />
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
