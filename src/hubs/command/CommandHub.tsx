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
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Target,
  AlertTriangle,
  SkipForward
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

  // Focused execution mode ("START TODAY'S PLAN")
  const [focusMode, setFocusMode] = useState(false);
  const [deskOpen, setDeskOpen] = useState(false);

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

  return (
    <div className="space-y-8 pb-8">
      {/* FULL-VIEWPORT CLEAN SPLIT HERO — lets 3D torus breathe in center */}
      <section className="min-h-[80vh] flex flex-col justify-between">
        <div className="grid gap-10 lg:grid-cols-12 items-center my-auto pt-4">
          {/* Left: Bold Stacked Uppercase Headline — solid dark card on phone so spinning 3D ring never breaks readability */}
          <div className="lg:col-span-6 space-y-5 rounded-3xl border border-white/15 bg-[#060b10]/[0.92] lg:bg-[#070a0f]/[0.80] backdrop-blur-2xl p-6 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.68)]">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-mono text-[11px] tracking-[0.26em] text-[#4aff8a]/90 uppercase flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4aff8a]" />
                {state.lang === 'hi' ? 'फेज़ 01 · इंटरैक्टिव 3D करियर OS' : 'INTERACTIVE 3D CAREER OS'}
              </p>
              <button
                onClick={onOpenOnboarding}
                className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-white/60 hover:text-white hover:border-white/30 transition"
              >
                {state.onboardingDone ? 'Edit Path' : 'Quick Setup'}
              </button>
            </div>

            <h1 className="text-5xl sm:text-6xl xl:text-[5.5rem] font-black tracking-tight leading-[0.94] uppercase">
              <span className="block text-white">BUILD</span>
              <span className="block bg-gradient-to-r from-white via-[#4aff8a] to-[#2cf3ff] bg-clip-text text-transparent">
                WHAT
              </span>
              <span className="block text-white">HIRES.</span>
            </h1>

            <p className="text-sm md:text-base text-white/70 max-w-md leading-relaxed">
              {state.lang === 'hi'
                ? `नमस्ते${greetingName} — आज का बिल्कुल साफ़ मिशन, deployable प्रोजेक्ट्स, और verified अवसर।`
                : `Welcome back${greetingName}. One clear daily mission, deployable projects, and zero overwhelm.`}
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                onClick={() => setFocusMode((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full border border-[#4aff8a]/65 bg-[#4aff8a]/15 px-5 py-2.5 text-xs font-mono tracking-wider text-[#4aff8a] uppercase transition hover:bg-[#4aff8a]/25"
              >
                <Target className="h-3.5 w-3.5" />
                {focusMode
                  ? 'Exit Focus Mode'
                  : plan.allDone
                    ? 'View Today Summary'
                    : "Start Today's Plan →"}
              </button>
              <button
                onClick={onOpenTunnel}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-5 py-2.5 text-xs font-mono tracking-wider text-white/90 uppercase transition hover:bg-white/10"
              >
                {state.lang === 'hi' ? '10 हब देखें' : 'Explore 10 Hubs'}
              </button>
            </div>

            {/* Time Budget Selector */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-white/75 mr-1">
                Today:
              </span>
              {TIME_CHIPS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setDailyMinutes(opt.value)}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold transition ${
                    state.dailyMinutes === opt.value
                      ? 'border-[#2cf3ff]/70 bg-[#2cf3ff]/20 text-[#2cf3ff]'
                      : 'border-white/20 bg-white/5 text-white/80 hover:text-white hover:border-white/40'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Dynamic Floating TODAY'S MISSION Card */}
          <div className="lg:col-span-5 lg:col-start-8">
            <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4 bg-[#060b10]/[0.90] lg:bg-[#070a0f]/[0.76] shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
              {/* Header row */}
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                <span className="text-white/55 uppercase tracking-wider">
                  TODAY’S MISSION · {formatMinutes(plan.totalMinutes)}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffd479]/40 bg-[#ffd479]/10 px-2.5 py-0.5 text-[#ffd479]">
                  {state.xp} XP · <Flame className="h-3 w-3" /> {state.streak}d
                </span>
              </div>

              {/* Gentle Missed-Task Rollover Banner */}
              {plan.rolledOverCount > 0 && !focusMode && (
                <div className="rounded-xl border border-[#ffd479]/30 bg-[#ffd479]/10 px-3 py-2 text-[11px] text-[#ffe29e] flex flex-wrap items-center justify-between gap-2">
                  <span>{plan.rolledOverCount} task(s) carried over gently.</span>
                  <div className="flex items-center gap-1.5 font-mono text-[10px]">
                    <button
                      onClick={() => state.rolledOverTaskIds.forEach(keepRolledOverTask)}
                      className="rounded border border-[#4aff8a]/40 px-2 py-0.5 text-[#4aff8a] hover:bg-[#4aff8a]/15"
                    >
                      KEEP
                    </button>
                    <button
                      onClick={() => state.rolledOverTaskIds.forEach(dismissRolledOverTask)}
                      className="rounded border border-white/20 px-2 py-0.5 text-white/70 hover:bg-white/10"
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
                    <div className="rounded-xl border border-[#4aff8a]/40 bg-[#4aff8a]/10 p-4 space-y-1.5">
                      <p className="font-mono text-[10px] tracking-widest text-[#4aff8a] uppercase">
                        ✓ TODAY COMPLETE
                      </p>
                      <h2 className="text-lg font-bold text-white">
                        {plan.completedCount} / {plan.tasks.length} tasks done
                      </h2>
                      <p className="text-xs text-white/75">
                        +{state.todayXpEarned} XP today · 🔥 {state.streak} day streak
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <p className="font-mono text-[10px] tracking-widest text-white/45 uppercase">
                        Tomorrow’s Preview
                      </p>
                      {plan.tomorrowPreview.map((line) => (
                        <div key={line} className="text-xs text-white/70 flex items-center gap-2">
                          <span className="h-1 w-1 rounded-full bg-[#2cf3ff]" />
                          {line}
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => setFocusMode(false)}
                      className="w-full rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-mono text-white/80 hover:bg-white/10"
                    >
                      Back to Mission Overview
                    </button>
                  </div>
                ) : currentTask ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-[10px] font-mono text-white/50">
                      <span>TODAY — {plan.completedCount} / {plan.tasks.length} COMPLETE</span>
                      <span className={`rounded-full border px-2 py-0.5 ${PRIORITY_STYLES[currentTask.priority]}`}>
                        {currentTask.priority} · {currentTask.priorityLabel}
                      </span>
                    </div>

                    <div className="rounded-xl border border-[#4aff8a]/35 bg-black/40 p-4 space-y-2">
                      <p className="font-mono text-[10px] text-[#4aff8a] uppercase tracking-widest">
                        CURRENT TASK
                      </p>
                      <h2 className="text-base font-bold text-white">
                        {PRIORITY_ICON[currentTask.priority]} {currentTask.title}
                      </h2>
                      <p className="text-xs text-white/70">{currentTask.subtitle}</p>
                      <p className="text-[11px] font-mono text-white/45">
                        Estimated: {formatMinutes(currentTask.estimatedMin)} · +{currentTask.xpReward} XP
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => onOpenHub(currentTask.hub)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#2cf3ff]/40 bg-[#2cf3ff]/15 py-2 text-xs font-mono text-[#2cf3ff] hover:bg-[#2cf3ff]/25"
                      >
                        {currentTask.actionLabel} <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => completeMissionTask(currentTask.id, currentTask.xpReward, currentTask.category)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#4aff8a]/50 bg-[#4aff8a]/20 py-2 text-xs font-mono text-[#4aff8a] hover:bg-[#4aff8a]/30"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Mark Done
                      </button>
                      <button
                        onClick={() => skipMissionTask(currentTask.id)}
                        title="Skip for today"
                        className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white/55 hover:text-white"
                      >
                        <SkipForward className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {nextTask && (
                      <div className="rounded-lg border border-white/10 bg-black/25 px-3 py-2 text-[11px] text-white/55">
                        <span className="font-mono text-[9px] uppercase tracking-wider text-white/40 mr-2">
                          Next:
                        </span>
                        {nextTask.title} ({formatMinutes(nextTask.estimatedMin)})
                      </div>
                    )}
                  </div>
                ) : null
              ) : (
                /* STANDARD MISSION LIST */
                <div className="space-y-2.5">
                  {plan.tasks.map((task) => {
                    const done = state.missionCompletedIds.includes(task.id);
                    return (
                      <div
                        key={task.id}
                        className={`rounded-xl border px-3 py-2.5 transition ${
                          done
                            ? 'border-[#4aff8a]/35 bg-[#4aff8a]/10'
                            : 'border-white/10 bg-black/35 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <button
                            onClick={() => completeMissionTask(task.id, task.xpReward, task.category)}
                            aria-label={`Mark ${task.title} complete`}
                            className="mt-0.5 shrink-0"
                          >
                            {done ? (
                              <CheckCircle2 className="h-4 w-4 text-[#4aff8a]" />
                            ) : (
                              <Circle className="h-4 w-4 text-white/35 hover:text-[#4aff8a]" />
                            )}
                          </button>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-xs font-semibold truncate ${
                                  done ? 'line-through text-white/60' : 'text-white'
                                }`}
                              >
                                {PRIORITY_ICON[task.priority]} {task.title}
                              </span>
                              <span className={`shrink-0 rounded-full border px-1.5 py-0.5 font-mono text-[9px] ${PRIORITY_STYLES[task.priority]}`}>
                                {task.priority}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center justify-between gap-2">
                              <span className="text-[11px] text-white/55 truncate">
                                {task.subtitle}
                              </span>
                              <button
                                onClick={() => onOpenHub(task.hub)}
                                className="shrink-0 font-mono text-[10px] text-[#2cf3ff] hover:underline"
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

              {/* Progress Bar + Exam Mode Footer */}
              <div className="space-y-2 pt-1">
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#4aff8a] to-[#2cf3ff] transition-all duration-300"
                    style={{ width: `${plan.progressPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => updateState('examMode', !state.examMode)}
                    className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                      state.examMode
                        ? 'border-[#ffd479] bg-[#ffd479]/15 text-[#ffd479]'
                        : 'border-[#b16dff]/40 bg-[#b16dff]/10 text-[#b16dff]'
                    }`}
                  >
                    Exam Mode: {state.examMode ? 'ON' : 'OFF'}
                  </button>
                  <span className="font-mono text-[11px] text-[#4aff8a]">
                    {plan.completedCount} / {plan.tasks.length} DONE
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Caption + Toggle for Secondary Command Desk */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#060b10]/[0.90] backdrop-blur-xl px-5 py-3.5 shadow-[0_12px_36px_rgba(0,0,0,0.55)]">
          <span className="font-mono text-xs sm:text-sm font-semibold tracking-[0.14em] text-white/85 uppercase">
            01 // COMMAND · {state.goal}
          </span>
          <button
            onClick={() => setDeskOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full border border-[#4aff8a]/50 bg-[#4aff8a]/[0.14] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#4aff8a]/[0.24] hover:border-[#4aff8a] transition"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#4aff8a]" />
            {deskOpen ? 'Hide Focus Desk' : 'Focus Timer & Insights'}
            {deskOpen ? <ChevronUp className="h-4 w-4 text-[#4aff8a]" /> : <ChevronDown className="h-4 w-4 text-[#4aff8a]" />}
          </button>
          <button
            onClick={onOpenTunnel}
            className="font-mono text-xs sm:text-sm font-semibold tracking-[0.12em] text-white/85 uppercase hover:text-[#4aff8a] transition"
          >
            Explore All 10 Hubs ↓
          </button>
        </div>
      </section>

      {/* COLLAPSIBLE SECONDARY DESK (keeps Hero clean & airy by default!) */}
      {deskOpen && (
        <section className="grid gap-4 lg:grid-cols-3 pt-2">
          {/* Smart Insights */}
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#ffd479]">
              <Sparkles className="h-4 w-4" /> Smart Insights
            </div>
            <div className="space-y-2">
              {plan.insights.map((ins) => (
                <div
                  key={ins.id}
                  className="rounded-xl border border-white/10 bg-black/35 p-3 space-y-1.5"
                >
                  <p className="text-xs text-white/80 flex items-start gap-2 leading-relaxed">
                    {ins.tone === 'urgent' || ins.tone === 'warn' ? (
                      <AlertTriangle className="h-3.5 w-3.5 text-[#ffd479] shrink-0 mt-0.5" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-[#4aff8a] shrink-0 mt-0.5" />
                    )}
                    <span>{ins.message}</span>
                  </p>
                  <button
                    onClick={() => onOpenHub(ins.hub)}
                    className="font-mono text-[10px] text-[#2cf3ff] hover:underline"
                  >
                    {ins.ctaLabel} →
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Pomodoro Focus Timer */}
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#2cf3ff]">
              <span className="flex items-center gap-1.5">
                <Timer className="h-4 w-4" /> {pomoMode === 'focus' ? 'Focus Timer' : 'Break'}
              </span>
              <span className="text-[#ffd479]">{state.streak}d streak</span>
            </div>
            <div className="text-4xl font-mono font-bold tracking-wider text-center py-2">
              {mm}:{ss}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPomoRunning((r) => !r)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2cf3ff]/20 border border-[#2cf3ff]/40 py-2 text-xs font-medium text-[#2cf3ff]"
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
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white/75"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Weekly Reality & Career Status */}
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#b16dff]">
              <BarChart3 className="h-4 w-4" /> My Career Status
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-white/10 bg-black/30 p-2">
                <div className="text-base font-bold text-[#4aff8a]">{state.completedNodes.length}</div>
                <div className="text-[10px] text-white/50">Nodes</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/30 p-2">
                <div className="text-base font-bold text-[#2cf3ff]">{state.solvedDsa.length}</div>
                <div className="text-[10px] text-white/50">DSA</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/30 p-2">
                <div className="text-base font-bold text-[#ffd479]">{state.kanban.length}</div>
                <div className="text-[10px] text-white/50">Tracked</div>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-white/70">
                <span>{rank.label} cap</span>
                <span className="font-mono">{state.xp}/{rank.next}</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-[#4aff8a]" style={{ width: `${rankPct}%` }} />
              </div>
              <div className="flex justify-between text-xs text-white/70 pt-1">
                <span>Weekly action load</span>
                <span className="font-mono">{weeklyPct}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-[#b16dff]" style={{ width: `${weeklyPct}%` }} />
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default CommandHub;
