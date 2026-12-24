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
  P0: 'border-rose-300 bg-rose-50 text-rose-700',
  P1: 'border-emerald-300 bg-emerald-50 text-emerald-700',
  P2: 'border-sky-300 bg-sky-50 text-sky-700',
  P3: 'border-slate-300 bg-slate-100 text-slate-700'
};

const HUB_FLOW: { step: string; label: string; hub: HubId }[] = [
  { step: '01', label: 'Roadmaps', hub: 'roadmaps' },
  { step: '02', label: 'DSA Arena', hub: 'arena' },
  { step: '03', label: 'Studio', hub: 'studio' },
  { step: '04', label: 'Resume', hub: 'resume' },
  { step: '05', label: 'Live Jobs', hub: 'radar' }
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

  // Bright Frosted-Pearl Glass Surface (Apple / Linear Light aesthetic — NOT dark!)
  const pearlCard =
    'rounded-2xl border border-white/80 bg-white/[0.84] backdrop-blur-2xl text-slate-900 shadow-[0_16px_44px_-16px_rgba(4,20,29,0.42),inset_0_1px_0_rgba(255,255,255,0.95)]';
  const primaryBtn =
    'inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(15,23,42,0.55)] hover:bg-emerald-700 transition';

  return (
    <div className="space-y-8 pb-12">
      {/* Clean Frosted-Pearl Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-full border border-white/80 bg-white/[0.84] backdrop-blur-2xl p-1.5 shadow-[0_10px_28px_-10px_rgba(4,20,29,0.38)]">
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

        <div className="inline-flex items-center gap-2.5 rounded-full border border-white/80 bg-white/[0.86] backdrop-blur-2xl px-4 py-2 text-xs font-mono font-bold text-slate-900 shadow-[0_10px_28px_-10px_rgba(4,20,29,0.36)]">
          <span className="text-emerald-700">{state.xp} XP</span>
          <span className="h-3.5 w-px bg-slate-300" />
          <span className="inline-flex items-center gap-1 text-amber-600">
            <Flame className="h-3.5 w-3.5" /> {state.streak}d streak
          </span>
        </div>
      </div>

      {/* TAB 1: BRIGHT PEARL-GLASS HERO OVER LIVE 3D */}
      {commandTab === 'overview' && (
        <section className="space-y-10">
          {/* Band 1: Spacious Hero — open 3D breathing behind crisp typography */}
          <div className="min-h-[64vh] flex flex-col justify-center max-w-3xl pt-4 pb-2 space-y-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/[0.88] backdrop-blur-xl px-4 py-1.5 font-mono text-xs font-bold tracking-[0.14em] text-emerald-800 uppercase shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                {state.lang === 'hi' ? 'इंटरैक्टिव 3D करियर OS' : 'Interactive 3D Career OS'}
              </span>
              <button
                onClick={onOpenOnboarding}
                className="rounded-full border border-white/75 bg-white/[0.72] backdrop-blur-xl px-4 py-1.5 font-mono text-xs font-bold text-slate-800 hover:bg-white transition"
              >
                {state.onboardingDone ? 'Edit Goal' : 'Quick Setup'}
              </button>
            </div>

            <h1 className="text-5xl sm:text-7xl xl:text-[6.2rem] font-black tracking-tight leading-[0.94] uppercase text-white drop-shadow-[0_12px_34px_rgba(0,0,0,0.65)]">
              <span className="block">BUILD</span>
              <span className="block bg-gradient-to-r from-white via-emerald-200 to-cyan-200 bg-clip-text text-transparent">
                WHAT
              </span>
              <span className="block">HIRES.</span>
            </h1>

            <p className="text-base sm:text-lg text-white/95 max-w-xl leading-relaxed font-medium drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]">
              {state.lang === 'hi'
                ? `नमस्ते${greetingName} — सीधी roadmaps, Hindi-first courses, real DSA practice और live jobs. Ek saaf aur modern workspace.`
                : `Welcome${greetingName}. Clear roadmaps, Hindi-first learning, real DSA practice, and founder-curated jobs — designed for calm, focused execution.`}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={openMission}
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-extrabold tracking-wide text-slate-900 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.5)] hover:bg-emerald-50 hover:-translate-y-0.5 transition"
              >
                <Target className="h-4 w-4 text-emerald-600" />
                {plan.allDone ? 'View Today Summary' : "Start Today's Plan →"}
              </button>
              <button
                onClick={onOpenTunnel}
                className="inline-flex items-center gap-2 rounded-full border border-white/75 bg-white/[0.18] backdrop-blur-xl px-7 py-3.5 text-sm font-bold tracking-wide text-white hover:bg-white/[0.3] hover:-translate-y-0.5 transition"
              >
                {state.lang === 'hi' ? '10 हब देखें' : 'Explore 10 Hubs'}
              </button>
            </div>
          </div>

          {/* Band 2: 3 Clean Frosted-Pearl Launchpad Cards */}
          <div className="grid gap-5 sm:grid-cols-3">
            <button
              onClick={() => onOpenHub('roadmaps')}
              className={`${pearlCard} group p-6 text-left hover:-translate-y-1.5 hover:bg-white/[0.94] transition`}
            >
              <div className="flex items-center justify-between mb-5">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Compass className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800">
                  {state.completedNodes.length}/96 done
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="text-xl font-black tracking-tight text-slate-900">Career Roadmaps</div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-700 group-hover:translate-x-1 transition" />
              </div>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Step-by-step Hindi-first paths from zero to job-ready.
              </p>
            </button>

            <button
              onClick={() => onOpenHub('arena')}
              className={`${pearlCard} group p-6 text-left hover:-translate-y-1.5 hover:bg-white/[0.94] transition`}
            >
              <div className="flex items-center justify-between mb-5">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
                  <Code2 className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 font-mono text-xs font-bold text-teal-800">
                  {state.solvedDsa.length} solved
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="text-xl font-black tracking-tight text-slate-900">DSA Arena</div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-teal-700 group-hover:translate-x-1 transition" />
              </div>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                96 placement questions organized in 10 clean pattern folders.
              </p>
            </button>

            <button
              onClick={() => onOpenHub('radar')}
              className={`${pearlCard} group p-6 text-left hover:-translate-y-1.5 hover:bg-white/[0.94] transition`}
            >
              <div className="flex items-center justify-between mb-5">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
                  <Briefcase className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 font-mono text-xs font-bold text-slate-800">
                  {state.kanban.length} tracked
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="text-xl font-black tracking-tight text-slate-900">Live Jobs &amp; Radar</div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-1 transition" />
              </div>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Track applications &amp; discover fresh founder-curated roles.
              </p>
            </button>
          </div>

          {/* Band 3: Crisp Pearl 5-Step Career Execution Pipeline */}
          <div className={`${pearlCard} p-6 sm:p-7 space-y-5`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                  Execution Flow
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
                  Your 5-Step Career Pipeline
                </h2>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-500">
                Click any step to jump →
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
                    className="group rounded-xl border border-slate-200/90 bg-slate-50/90 p-4 text-left hover:border-emerald-400 hover:bg-white hover:-translate-y-0.5 transition"
                  >
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="font-bold text-emerald-700">{item.step}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-emerald-700 group-hover:translate-x-0.5 transition" />
                    </div>
                    <div className="mt-2 text-sm font-bold text-slate-900">{item.label}</div>
                    <div className="mt-0.5 font-mono text-xs text-slate-500">{meta}</div>
                    <div className="mt-3 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Band 4: Complete 10-Hub Clean Light Directory */}
          <div className="space-y-5 pt-2">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.18em] text-emerald-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] mb-1">
                  <Layers className="h-3.5 w-3.5" /> Complete Ecosystem
                </p>
                <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white drop-shadow-[0_6px_22px_rgba(0,0,0,0.65)]">
                  10 Specialized Hubs. One OS.
                </h2>
              </div>
              <button
                onClick={onOpenTunnel}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/[0.84] backdrop-blur-xl px-4 py-2 text-xs font-mono font-bold text-slate-900 hover:bg-white transition"
              >
                Open Grid View <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
              {HUBS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => onOpenHub(h.id)}
                  className={`${pearlCard} group p-4 text-left hover:-translate-y-1 hover:bg-white/[0.96] transition`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-xs font-bold">
                    <span className="text-emerald-700">{h.num}</span>
                    <span className="rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {h.category}
                    </span>
                  </div>
                  <div className="mt-2.5 text-base font-bold text-slate-900 leading-snug">
                    {state.lang === 'hi' ? h.titleHi : h.title}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {state.lang === 'hi' ? h.taglineHi : h.tagline}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Band 5: Founder & Trust Strip */}
          <div className={`${pearlCard} p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6`}>
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                <ShieldCheck className="h-4 w-4" />
                Zero Fake Stats · Built for Indian Students
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
                Stop jumping between 12 random tabs.
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Roadmaps, Hindi-first resources, 96-question DSA tracker, ATS Resume Studio, and live jobs in one calm workspace — built by Shaury Srivastava (B.Tech CSE, AKTU Lucknow).
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button onClick={openMission} className={primaryBtn}>
                Start Daily Mission <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => onOpenHub('identity')}
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-100 transition"
              >
                Founder &amp; Vision →
              </button>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: BRIGHT PEARL-GLASS TODAY'S MISSION WORKSPACE */}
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
