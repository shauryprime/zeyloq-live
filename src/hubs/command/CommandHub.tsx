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
  ListChecks
} from 'lucide-react';
import { getRank, type HubId } from '../../core/hubs';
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

const HUB_FLOW: { step: string; label: string; hub: HubId }[] = [
  { step: '1', label: 'Roadmaps', hub: 'roadmaps' },
  { step: '2', label: 'DSA Arena', hub: 'arena' },
  { step: '3', label: 'Studio', hub: 'studio' },
  { step: '4', label: 'Resume', hub: 'resume' },
  { step: '5', label: 'Live Jobs', hub: 'radar' }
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
        <section className="min-h-[72vh] flex flex-col justify-between gap-8">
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

          <div className="space-y-4">
            {/* Airy Mid-Tone Launchpad Cards */}
            <div className="grid gap-3.5 sm:grid-cols-3">
              <button
                onClick={() => onOpenHub('roadmaps')}
                className="glass-panel group rounded-2xl p-5 text-left hover:-translate-y-1 transition"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#6ee7b7]/[0.45] bg-[#2dd4bf]/[0.18] text-[#a7f3d0]">
                    <Compass className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#bae6fd] group-hover:translate-x-1 group-hover:text-[#6ee7b7] transition" />
                </div>
                <div className="text-lg font-bold tracking-tight text-white">Career Roadmaps</div>
                <p className="mt-1 text-sm text-slate-100">
                  Step-by-step Hindi-first paths from zero to job-ready.
                </p>
              </button>

              <button
                onClick={() => onOpenHub('arena')}
                className="glass-panel group rounded-2xl p-5 text-left hover:-translate-y-1 transition"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#38bdf8]/[0.45] bg-[#38bdf8]/[0.18] text-[#bae6fd]">
                    <Code2 className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#bae6fd] group-hover:translate-x-1 group-hover:text-[#38bdf8] transition" />
                </div>
                <div className="text-lg font-bold text-white">DSA Arena</div>
                <p className="mt-1 text-sm text-slate-100">
                  96 placement questions in 10 clean pattern folders.
                </p>
              </button>

              <button
                onClick={() => onOpenHub('radar')}
                className="glass-panel group rounded-2xl p-5 text-left hover:-translate-y-1 transition"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#6ee7b7]/[0.45] bg-[#34d399]/[0.18] text-[#a7f3d0]">
                    <Briefcase className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#bae6fd] group-hover:translate-x-1 group-hover:text-[#6ee7b7] transition" />
                </div>
                <div className="text-lg font-bold text-white">Live Jobs &amp; Radar</div>
                <p className="mt-1 text-sm text-slate-100">
                  Track applications &amp; discover fresh founder-curated roles.
                </p>
              </button>
            </div>

            {/* Full-Width 5-Step Career Execution Pipeline */}
            <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#6ee7b7]">
                  Career Execution Pipeline
                </span>
                <span className="font-mono text-xs text-sky-200/75">
                  Pick your next step →
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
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
                  const active =
                    (item.hub === 'roadmaps' && state.completedNodes.length > 0) ||
                    (item.hub === 'arena' && state.solvedDsa.length > 0) ||
                    (item.hub === 'studio' && state.studioSubmissions.length > 0) ||
                    (item.hub === 'radar' && state.kanban.length > 0);
                  return (
                    <button
                      key={item.hub}
                      type="button"
                      onClick={() => onOpenHub(item.hub)}
                      className={`group rounded-xl border p-3 text-left transition hover:-translate-y-0.5 ${
                        active
                          ? 'border-[#6ee7b7]/[0.45] bg-gradient-to-br from-[#123b38]/[0.78] to-[#112a3d]/[0.78]'
                          : 'border-[#7dd3fc]/[0.22] bg-[#132c40]/[0.68] hover:border-[#6ee7b7]/[0.55]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="font-bold text-[#6ee7b7]">0{item.step}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-sky-200/60 group-hover:translate-x-0.5 group-hover:text-[#6ee7b7] transition" />
                      </div>
                      <div className="mt-1.5 text-sm font-bold text-white leading-tight">
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-xs font-mono text-sky-100/70">
                        {meta}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-xs font-semibold tracking-[0.14em] text-slate-100 uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
              <span>01 // COMMAND · {state.goal}</span>
              <span>{state.completedNodes.length} Nodes · {state.solvedDsa.length} DSA Solved</span>
            </div>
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
