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
  P0: 'border-[#ff6b81]/50 bg-[#ff6b81]/15 text-[#ff8fa3]',
  P1: 'border-[#4aff8a]/40 bg-[#4aff8a]/[0.12] text-[#4aff8a]',
  P2: 'border-[#2cf3ff]/40 bg-[#2cf3ff]/[0.12] text-[#2cf3ff]',
  P3: 'border-[#b16dff]/40 bg-[#b16dff]/[0.12] text-[#d2a8ff]'
};

const PRIORITY_ICON: Record<MissionPriority, string> = {
  P0: '🔥',
  P1: '📚',
  P2: '🚀',
  P3: '✨'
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

  // Separate tabs: 'overview' = pure cinematic 3D hero, 'mission' = dedicated daily tasks + timer desk
  const [commandTab, setCommandTab] = useState<'overview' | 'mission'>('overview');
  const [focusMode, setFocusMode] = useState(false);

  // Pomodoro 25/5 Focus Timer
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

  return (
    <div className="space-y-6 pb-10">
      {/* Clean floating tab switcher: Overview (excite) vs Today's Mission (execute) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#060b10]/[0.78] backdrop-blur-xl p-1 shadow-[0_8px_30px_rgba(0,0,0,0.45)]">
          <button
            onClick={() => setCommandTab('overview')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition ${
              commandTab === 'overview'
                ? 'bg-gradient-to-r from-[#e6f6f2] to-[#dceef7] text-[#081c26] shadow-sm'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            Overview
          </button>
          <button
            onClick={() => setCommandTab('mission')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition ${
              commandTab === 'mission'
                ? 'bg-gradient-to-r from-[#e6f6f2] to-[#dceef7] text-[#081c26] shadow-sm'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <ListChecks className="h-4 w-4" />
            Today’s Mission
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                commandTab === 'mission'
                  ? 'bg-[#061018] text-[#4aff8a]'
                  : 'bg-[#4aff8a]/20 text-[#4aff8a]'
              }`}
            >
              {plan.completedCount}/{plan.tasks.length}
            </span>
          </button>
        </div>

        {/* Crisp white XP & Streak pill */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[#a7f3d0]/30 bg-gradient-to-r from-[#132c3d]/[0.86] to-[#123333]/[0.86] backdrop-blur-xl px-3.5 py-1.5 text-xs font-mono font-bold text-[#f0f9ff] shadow-[0_6px_24px_rgba(0,0,0,0.3)]">
          <span>{state.xp} XP</span>
          <span className="h-3 w-px bg-white/25" />
          <span className="inline-flex items-center gap-1 text-[#fde68a]">
            <Flame className="h-3.5 w-3.5" /> {state.streak}d
          </span>
        </div>
      </div>

      {/* TAB 1: PURE CINEMATIC 3D HERO — NO BOX BEHIND HEADLINE, NO TASK CLUTTER */}
      {commandTab === 'overview' && (
        <section className="min-h-[74vh] flex flex-col justify-between gap-8">
          {/* Open floating headline over the live spinning 3D ring */}
          <div className="max-w-3xl pt-2 sm:pt-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#060b10]/[0.68] backdrop-blur-md px-3.5 py-1.5 font-mono text-xs font-semibold tracking-[0.2em] text-[#4aff8a] uppercase">
                <span className="h-2 w-2 rounded-full bg-[#4aff8a] animate-pulse" />
                {state.lang === 'hi' ? 'इंटरैक्टिव 3D करियर OS' : 'Interactive 3D Career OS'}
              </span>
              <button
                onClick={onOpenOnboarding}
                className="rounded-full border border-[#7dd3fc]/30 bg-[#132a3c]/[0.82] backdrop-blur-md px-3.5 py-1.5 font-mono text-xs font-semibold text-[#e0f2fe] hover:bg-[#1a3a52]/[0.9] transition"
              >
                {state.onboardingDone ? 'Edit Path' : 'Quick Setup'}
              </button>
            </div>

            <h1 className="text-5xl sm:text-7xl xl:text-[6.2rem] font-black tracking-tight leading-[0.92] uppercase drop-shadow-[0_12px_36px_rgba(0,0,0,0.85)]">
              <span className="block text-white">BUILD</span>
              <span className="block bg-gradient-to-r from-white via-[#4aff8a] to-[#2cf3ff] bg-clip-text text-transparent">
                WHAT
              </span>
              <span className="block text-white">HIRES.</span>
            </h1>

            <p className="text-base sm:text-lg text-white/95 max-w-xl leading-relaxed font-medium drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]">
              {state.lang === 'hi'
                ? `नमस्ते${greetingName} — सीधी roadmaps, Hindi-first courses, real DSA practice और live jobs. Sab ek hi jagah.`
                : `Welcome${greetingName}. Clear roadmaps, Hindi-first learning, real DSA practice, and live founder-curated jobs — built to ship your career.`}
            </p>

            {/* Primary CTAs — Soft Ice-Mint + Navy Glass */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={openMission}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#34d399] via-[#2dd4bf] to-[#38bdf8] px-6 py-3 text-sm font-black tracking-wide text-[#04141d] uppercase shadow-[0_10px_32px_rgba(45,212,191,0.38),inset_0_1px_0_rgba(255,255,255,0.55)] ring-1 ring-white/30 hover:brightness-110 hover:shadow-[0_14px_40px_rgba(56,189,248,0.45)] hover:-translate-y-0.5 transition"
              >
                <Target className="h-4 w-4 text-[#04141d]" />
                {plan.allDone ? 'View Today Summary' : "Start Today's Plan →"}
              </button>
              <button
                onClick={onOpenTunnel}
                className="inline-flex items-center gap-2 rounded-full border border-[#7dd3fc]/30 bg-[#0f2536]/[0.76] backdrop-blur-xl px-6 py-3 text-sm font-bold tracking-wide text-[#e8f6fb] uppercase hover:bg-[#17364d]/[0.85] hover:-translate-y-0.5 transition"
              >
                {state.lang === 'hi' ? '10 हब देखें' : 'Explore 10 Hubs'}
              </button>
            </div>
          </div>

          {/* Cohesive bottom launchpad: elevated navy-teal-emerald glass cards */}
          <div className="space-y-4">
            <div className="grid gap-3.5 sm:grid-cols-3">
              <button
                onClick={() => onOpenHub('roadmaps')}
                className="group rounded-2xl border border-[#6ee7b7]/35 bg-gradient-to-br from-[#193d4a]/[0.84] via-[#15353c]/[0.80] to-[#102736]/[0.86] backdrop-blur-xl p-5 text-left shadow-[0_16px_46px_rgba(0,0,0,0.42)] hover:border-[#6ee7b7]/60 hover:-translate-y-1 transition"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#6ee7b7]/40 bg-[#6ee7b7]/[0.18] text-[#a7f3d0]">
                    <Compass className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#bae6fd]/80 group-hover:translate-x-1 group-hover:text-[#a7f3d0] transition" />
                </div>
                <div className="text-lg font-bold tracking-tight text-[#f0f9ff]">Career Roadmaps</div>
                <p className="mt-1 text-sm text-[#d6edf7]/90">
                  Step-by-step Hindi-first paths from zero to job-ready.
                </p>
              </button>

              <button
                onClick={() => onOpenHub('arena')}
                className="group rounded-2xl border border-[#7dd3fc]/25 bg-gradient-to-br from-[#10263a]/[0.82] to-[#0d1f30]/[0.84] backdrop-blur-xl p-5 text-left shadow-[0_16px_46px_rgba(0,0,0,0.42)] hover:border-[#7dd3fc]/50 hover:-translate-y-1 transition"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#2cf3ff]/40 bg-[#2cf3ff]/[0.14] text-[#2cf3ff]">
                    <Code2 className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-white/60 group-hover:translate-x-1 group-hover:text-[#2cf3ff] transition" />
                </div>
                <div className="text-lg font-bold text-white">DSA Arena</div>
                <p className="mt-1 text-sm text-white/80">
                  Pattern folders, daily pick & curated practice links.
                </p>
              </button>

              <button
                onClick={() => onOpenHub('radar')}
                className="group rounded-2xl border border-[#6ee7b7]/25 bg-gradient-to-br from-[#102c2e]/[0.82] to-[#0c2028]/[0.84] backdrop-blur-xl p-5 text-left shadow-[0_16px_46px_rgba(0,0,0,0.42)] hover:border-[#6ee7b7]/50 hover:-translate-y-1 transition"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#4aff8a]/40 bg-[#4aff8a]/[0.14] text-[#4aff8a]">
                    <Briefcase className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-white/60 group-hover:translate-x-1 group-hover:text-[#4aff8a] transition" />
                </div>
                <div className="text-lg font-bold text-white">Live Jobs & Radar</div>
                <p className="mt-1 text-sm text-white/80">
                  Track applications & discover fresh founder-curated roles.
                </p>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-xs font-semibold tracking-[0.16em] text-white/80 uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              <span>01 // COMMAND · {state.goal}</span>
              <span>{state.completedNodes.length} Nodes · {state.solvedDsa.length} DSA Solved</span>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: DEDICATED TODAY'S MISSION WORKSPACE */}
      {commandTab === 'mission' && (
        <section className="space-y-5">
          {/* Header strip with white contrast accent */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/15 bg-[#060b10]/[0.92] backdrop-blur-2xl p-5 sm:p-6 shadow-[0_18px_60px_rgba(0,0,0,0.62)]">
            <div>
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#4aff8a] uppercase mb-1">
                Daily Execution · {formatMinutes(plan.totalMinutes)}
              </p>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                Today’s Mission{greetingName}
              </h1>
            </div>

            {/* Time Budget Selector */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-white/70 mr-1">
                Time:
              </span>
              {TIME_CHIPS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setDailyMinutes(opt.value)}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-xs font-bold transition ${
                    state.dailyMinutes === opt.value
                      ? 'border-white bg-white text-[#061018]'
                      : 'border-white/20 bg-white/5 text-white/85 hover:border-white/45'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Main Mission Card (solid dark on phone so spinning 3D ring never interferes) */}
          <div className="rounded-3xl border border-white/15 bg-[#060b10]/[0.92] backdrop-blur-2xl p-5 sm:p-6 space-y-5 shadow-[0_24px_80px_rgba(0,0,0,0.68)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setFocusMode((v) => !v)}
                  className={`rounded-full px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider transition ${
                    focusMode
                      ? 'bg-[#4aff8a] text-[#061018]'
                      : 'border border-[#4aff8a]/50 bg-[#4aff8a]/[0.14] text-[#4aff8a] hover:bg-[#4aff8a]/[0.24]'
                  }`}
                >
                  {focusMode ? 'Exit Focus Mode' : 'Single-Task Focus Mode'}
                </button>
                <button
                  onClick={() => updateState('examMode', !state.examMode)}
                  className={`rounded-full border px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition ${
                    state.examMode
                      ? 'border-[#ffd479] bg-[#ffd479]/20 text-[#ffd479]'
                      : 'border-white/20 bg-white/5 text-white/80 hover:border-white/40'
                  }`}
                >
                  Exam Mode: {state.examMode ? 'ON' : 'OFF'}
                </button>
              </div>
              <span className="font-mono text-sm font-bold text-[#4aff8a]">
                {plan.completedCount} / {plan.tasks.length} DONE
              </span>
            </div>

            {/* Gentle Missed-Task Rollover Banner */}
            {plan.rolledOverCount > 0 && !focusMode && (
              <div className="rounded-2xl border border-[#ffd479]/35 bg-[#ffd479]/10 px-4 py-3 text-xs sm:text-sm text-[#ffe29e] flex flex-wrap items-center justify-between gap-2">
                <span>{plan.rolledOverCount} task(s) carried over gently from earlier.</span>
                <div className="flex items-center gap-2 font-mono text-xs font-bold">
                  <button
                    onClick={() => state.rolledOverTaskIds.forEach(keepRolledOverTask)}
                    className="rounded-lg border border-[#4aff8a]/50 px-3 py-1 text-[#4aff8a] hover:bg-[#4aff8a]/15"
                  >
                    KEEP
                  </button>
                  <button
                    onClick={() => state.rolledOverTaskIds.forEach(dismissRolledOverTask)}
                    className="rounded-lg border border-white/25 px-3 py-1 text-white/85 hover:bg-white/10"
                  >
                    SKIP
                  </button>
                </div>
              </div>
            )}

            {/* FOCUSED EXECUTION MODE */}
            {focusMode ? (
              plan.allDone ? (
                <div className="space-y-4 py-2">
                  <div className="rounded-2xl border border-[#4aff8a]/40 bg-[#4aff8a]/10 p-5 space-y-2">
                    <p className="font-mono text-xs font-bold tracking-widest text-[#4aff8a] uppercase">
                      ✓ Today Complete
                    </p>
                    <h2 className="text-xl font-bold text-white">
                      {plan.completedCount} / {plan.tasks.length} tasks done
                    </h2>
                    <p className="text-sm text-white/85">
                      +{state.todayXpEarned} XP today · 🔥 {state.streak} day streak
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono text-xs tracking-widest text-white/60 uppercase">
                      Tomorrow’s Preview
                    </p>
                    {plan.tomorrowPreview.map((line) => (
                      <div key={line} className="text-sm text-white/85 flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#2cf3ff]" />
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              ) : currentTask ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono text-white/70">
                    <span>TODAY — {plan.completedCount} / {plan.tasks.length} COMPLETE</span>
                    <span className={`rounded-full border px-2.5 py-0.5 font-bold ${PRIORITY_STYLES[currentTask.priority]}`}>
                      {currentTask.priority} · {currentTask.priorityLabel}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-[#4aff8a]/35 bg-black/50 p-5 space-y-2">
                    <p className="font-mono text-xs font-bold text-[#4aff8a] uppercase tracking-widest">
                      Current Task
                    </p>
                    <h2 className="text-xl font-bold text-white">
                      {PRIORITY_ICON[currentTask.priority]} {currentTask.title}
                    </h2>
                    <p className="text-sm text-white/85">{currentTask.subtitle}</p>
                    <p className="text-xs font-mono text-white/60">
                      Estimated: {formatMinutes(currentTask.estimatedMin)} · +{currentTask.xpReward} XP
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      onClick={() => onOpenHub(currentTask.hub)}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-bold text-[#061018] hover:bg-[#eaf2f7] transition"
                    >
                      {currentTask.actionLabel} <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => completeMissionTask(currentTask.id, currentTask.xpReward, currentTask.category)}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-[#4aff8a]/60 bg-[#4aff8a]/20 py-2.5 text-sm font-bold text-[#4aff8a] hover:bg-[#4aff8a]/30 transition"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Mark Done
                    </button>
                    <button
                      onClick={() => skipMissionTask(currentTask.id)}
                      title="Skip for today"
                      className="rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-white/80 hover:text-white"
                    >
                      <SkipForward className="h-4 w-4" />
                    </button>
                  </div>

                  {nextTask && (
                    <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-white/75">
                      <span className="font-mono uppercase tracking-wider text-white/50 mr-2">Next:</span>
                      {nextTask.title} ({formatMinutes(nextTask.estimatedMin)})
                    </div>
                  )}
                </div>
              ) : null
            ) : (
              /* STANDARD MISSION LIST */
              <div className="space-y-3">
                {plan.tasks.map((task) => {
                  const done = state.missionCompletedIds.includes(task.id);
                  return (
                    <div
                      key={task.id}
                      className={`rounded-2xl border px-4 py-3.5 transition ${
                        done
                          ? 'border-[#4aff8a]/40 bg-[#4aff8a]/[0.10]'
                          : 'border-white/15 bg-white/[0.04] hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => completeMissionTask(task.id, task.xpReward, task.category)}
                          aria-label={`Mark ${task.title} complete`}
                          className="mt-0.5 shrink-0"
                        >
                          {done ? (
                            <CheckCircle2 className="h-5 w-5 text-[#4aff8a]" />
                          ) : (
                            <Circle className="h-5 w-5 text-white/45 hover:text-[#4aff8a]" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`text-sm sm:text-base font-bold ${
                                done ? 'line-through text-white/55' : 'text-white'
                              }`}
                            >
                              {PRIORITY_ICON[task.priority]} {task.title}
                            </span>
                            <span className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${PRIORITY_STYLES[task.priority]}`}>
                              {task.priority}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs sm:text-sm text-white/75">
                              {task.subtitle}
                            </span>
                            <button
                              onClick={() => onOpenHub(task.hub)}
                              className="shrink-0 font-mono text-xs font-bold text-[#2cf3ff] hover:underline"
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

            {/* Progress Bar */}
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#4aff8a] via-white to-[#2cf3ff] transition-all duration-300"
                style={{ width: `${plan.progressPct}%` }}
              />
            </div>
          </div>

          {/* Secondary Desk: Smart Insights, Pomodoro Timer, Career Status */}
          <div className="grid gap-4 lg:grid-cols-3">
            {/* Smart Insights */}
            <div className="rounded-2xl border border-white/15 bg-[#060b10]/[0.90] backdrop-blur-xl p-5 space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#ffd479]">
                <Sparkles className="h-4 w-4" /> Smart Insights
              </div>
              <div className="space-y-2.5">
                {plan.insights.map((ins) => (
                  <div
                    key={ins.id}
                    className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5 space-y-1.5"
                  >
                    <p className="text-xs sm:text-sm text-white/85 flex items-start gap-2 leading-relaxed">
                      {ins.tone === 'urgent' || ins.tone === 'warn' ? (
                        <AlertTriangle className="h-4 w-4 text-[#ffd479] shrink-0 mt-0.5" />
                      ) : (
                        <Sparkles className="h-4 w-4 text-[#4aff8a] shrink-0 mt-0.5" />
                      )}
                      <span>{ins.message}</span>
                    </p>
                    <button
                      onClick={() => onOpenHub(ins.hub)}
                      className="font-mono text-xs font-bold text-[#2cf3ff] hover:underline"
                    >
                      {ins.ctaLabel} →
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Pomodoro Focus Timer */}
            <div className="rounded-2xl border border-white/15 bg-[#060b10]/[0.90] backdrop-blur-xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-[#2cf3ff]">
                <span className="flex items-center gap-1.5">
                  <Timer className="h-4 w-4" /> {pomoMode === 'focus' ? 'Focus Timer' : 'Break'}
                </span>
                <span className="text-[#ffd479]">{state.streak}d streak</span>
              </div>
              <div className="text-5xl font-mono font-black tracking-wider text-center text-white py-3">
                {mm}:{ss}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setPomoRunning((r) => !r)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white py-2.5 text-sm font-bold text-[#061018] hover:bg-[#eaf2f7] transition"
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
                  className="rounded-xl border border-white/20 bg-white/5 px-3.5 py-2.5 text-white/85 hover:bg-white/15"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Weekly Reality & Career Status */}
            <div className="rounded-2xl border border-white/15 bg-[#060b10]/[0.90] backdrop-blur-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#b16dff]">
                <BarChart3 className="h-4 w-4" /> My Career Status
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-[#a7f3d0]/30 bg-gradient-to-br from-[#e6f7f2] to-[#d6edf7] p-2.5 text-[#08202c]">
                  <div className="text-lg font-black">{state.completedNodes.length}</div>
                  <div className="text-[11px] font-bold text-[#061018]/70">Nodes</div>
                </div>
                <div className="rounded-xl border border-white/15 bg-white/[0.06] p-2.5">
                  <div className="text-lg font-black text-[#2cf3ff]">{state.solvedDsa.length}</div>
                  <div className="text-[11px] font-medium text-white/75">DSA</div>
                </div>
                <div className="rounded-xl border border-white/15 bg-white/[0.06] p-2.5">
                  <div className="text-lg font-black text-[#ffd479]">{state.kanban.length}</div>
                  <div className="text-[11px] font-medium text-white/75">Tracked</div>
                </div>
              </div>
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs text-white/85">
                  <span>{rank.label} cap</span>
                  <span className="font-mono font-bold">{state.xp}/{rank.next}</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-[#4aff8a]" style={{ width: `${rankPct}%` }} />
                </div>
                <div className="flex justify-between text-xs text-white/85 pt-1">
                  <span>Weekly action load</span>
                  <span className="font-mono font-bold">{weeklyPct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-[#b16dff]" style={{ width: `${weeklyPct}%` }} />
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
