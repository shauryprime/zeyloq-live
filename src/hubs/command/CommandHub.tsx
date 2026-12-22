import React, { useEffect, useState } from 'react';
import { Flame, PauseCircle, PlayCircle, RotateCcw, CheckCircle2, Circle, Timer, BarChart3 } from 'lucide-react';
import { HUBS, getRank, type HubId } from '../../core/hubs';
import { useZeyloq } from '../../core/store';

interface Props {
  onOpenHub: (id: HubId) => void;
  onOpenTunnel: () => void;
}

const FOCUS_TASKS: Record<string, string> = {
  'Full-Stack / SDE': 'Ship your first Two-Pointer Sliding Window solution + README note',
  'Data / AI Engineer': 'Write a SQL window function query + clean 1 Kaggle CSV notebook',
  'Cloud / DevOps': 'Dockerize a Node/Python app and run a multi-stage build locally',
  'Cybersecurity': 'Analyze HTTP headers on a test lab and complete 1 OWASP room'
};

export const CommandHub: React.FC<Props> = ({ onOpenHub, onOpenTunnel }) => {
  const { state, updateState, toggleMicro, addXp } = useZeyloq();
  const rank = getRank(state.xp);
  const progressPct = Math.min(100, Math.round((state.xp / rank.next) * 100));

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

  const micros = [
    'Learn: Trace 1 Sliding Window pattern template (20 min)',
    'Practice: Solve 2 medium problems without peeking (45 min)',
    'Proof: Commit clean notes + edge cases to GitHub (15 min)'
  ];

  const todayTask = FOCUS_TASKS[state.goal] ?? FOCUS_TASKS['Full-Stack / SDE'];
  const doneCount = state.microDone.filter(Boolean).length;
  const weeklyDone = state.completedNodes.length + state.solvedDsa.length + doneCount;
  const weeklyGoal = Math.max(7, state.dailyHours * 5);
  const weeklyPct = Math.min(100, Math.round((weeklyDone / weeklyGoal) * 100));

  return (
    <div className="space-y-16 pb-16">
      <section className="min-h-[78vh] flex flex-col justify-between">
        <div className="grid gap-10 lg:grid-cols-12 items-center my-auto pt-4">
          <div className="lg:col-span-6 space-y-6">
            <p className="font-mono text-[11px] tracking-[0.28em] text-[#4aff8a]/90 uppercase flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4aff8a]" />
              {state.lang === 'hi' ? 'फेज़ 01 · इंटरैक्टिव 3D करियर OS' : 'PHASE 01 · INTERACTIVE 3D CAREER OS'}
            </p>
            <h1 className="text-5xl sm:text-6xl xl:text-[5.5rem] font-black tracking-tight leading-[0.94] uppercase">
              <span className="block text-white">BUILD</span>
              <span className="block bg-gradient-to-r from-white via-[#4aff8a] to-[#2cf3ff] bg-clip-text text-transparent">
                WHAT
              </span>
              <span className="block text-white">HIRES.</span>
            </h1>
            <p className="text-sm md:text-base text-white/70 max-w-md leading-relaxed">
              {state.lang === 'hi'
                ? 'एक साफ दैनिक मिशन, डिप्लॉय करने लायक प्रोजेक्ट्स, ATS-क्लीन रिज़्यूमे, और verified अवसर — एक तेज़ 3D वर्कस्पेस में।'
                : 'One clear daily mission, deployable anti-clone projects, ATS-clean resumes, and verified opportunities — engineered inside a cinematic 3D workspace.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#command-desk"
                className="inline-flex items-center gap-2 rounded-full border border-[#4aff8a]/60 bg-[#4aff8a]/15 px-5 py-2.5 text-xs font-mono tracking-wider text-[#4aff8a] uppercase transition hover:bg-[#4aff8a]/25"
              >
                {state.lang === 'hi' ? 'कैलिब्रेशन खोलें →' : 'Start Calibration →'}
              </a>
              <button
                onClick={onOpenTunnel}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-5 py-2.5 text-xs font-mono tracking-wider text-white/90 uppercase transition hover:bg-white/10"
              >
                {state.lang === 'hi' ? '10 हब देखें' : 'Explore 10 Hubs'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <div className="glass-panel rounded-2xl p-6 space-y-4 shadow-[0_24px_80px_rgba(0,0,0,0.55)]">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-white/50 uppercase tracking-wider">
                  {state.year} · {state.dailyHours * 60} MIN/DAY
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffd479]/40 bg-[#ffd479]/10 px-2.5 py-0.5 text-[#ffd479]">
                  {state.xp} XP · <Flame className="h-3 w-3" /> {state.streak}
                </span>
              </div>

              <div>
                <h2 className="text-lg font-bold leading-snug text-white">
                  {state.examMode ? 'Exam Mode Active — Streaks Protected' : todayTask}
                </h2>
                <p className="font-mono text-[10px] tracking-widest text-white/45 uppercase mt-1">
                  Today’s 1 Action · Goal: {state.goal}
                </p>
              </div>

              <div className="space-y-2">
                {micros.map((label, idx) => {
                  const done = state.microDone[idx];
                  return (
                    <button
                      key={label}
                      onClick={() => toggleMicro(idx as 0 | 1 | 2)}
                      className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                        done
                          ? 'border-[#4aff8a]/40 bg-[#4aff8a]/10 text-white'
                          : 'border-white/10 bg-black/30 text-white/75 hover:bg-white/[0.06]'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 text-[#4aff8a] shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-white/35 shrink-0" />
                      )}
                      <span className={done ? 'line-through opacity-80' : ''}>{label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-1">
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
                <span className="font-mono text-[11px] text-[#4aff8a]">{doneCount} / 3 DONE</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-8 font-mono text-[10px] tracking-[0.22em] text-white/45 uppercase">
          <span>01 // COMMAND · OBSIDIAN &amp; NEON CORE</span>
          <span>SCROLL TO EXPLORE ALL 10 WORLDS ↓</span>
        </div>
      </section>

      <section id="command-desk" className="grid gap-4 lg:grid-cols-3 scroll-mt-24">
        <div className="glass-panel rounded-2xl p-5 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-xs uppercase tracking-widest text-white/70">Calibration &amp; Pace</h3>
            <span className="rounded-full bg-[#4aff8a]/15 px-3 py-1 font-mono text-xs text-[#4aff8a]">
              {rank.label} · {state.xp} XP
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-xs text-white/60 space-y-1">
              <span>Year</span>
              <select
                value={state.year}
                onChange={(e) => updateState('year', e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none"
              >
                {['1st Year', '2nd Year', '3rd Year', 'Final Year', 'Fresher'].map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-white/60 space-y-1">
              <span>Primary Goal</span>
              <select
                value={state.goal}
                onChange={(e) => updateState('goal', e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none"
              >
                {Object.keys(FOCUS_TASKS).map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-white/60 space-y-1">
              <span>Daily Time ({state.dailyHours}h)</span>
              <input
                type="range"
                min={1}
                max={6}
                value={state.dailyHours}
                onChange={(e) => updateState('dailyHours', Number(e.target.value))}
                className="w-full accent-[#4aff8a] mt-2"
              />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 pt-2">
            {HUBS.slice(1, 6).map((h) => (
              <button
                key={h.id}
                onClick={() => onOpenHub(h.id)}
                className="rounded-xl border border-white/10 bg-black/35 p-3 text-left transition hover:border-white/30"
              >
                <div className="font-mono text-[10px]" style={{ color: h.accent }}>{h.num}</div>
                <div className="mt-0.5 font-semibold text-xs">{h.title}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#2cf3ff]">
              <span className="flex items-center gap-1.5"><Timer className="h-4 w-4" /> {pomoMode === 'focus' ? 'Focus Timer' : 'Break'}</span>
              <span className="text-[#ffd479]">{state.streak}d streak</span>
            </div>
            <div className="text-4xl font-mono font-bold tracking-wider text-center">{mm}:{ss}</div>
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
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white/75"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#b16dff]">
              <BarChart3 className="h-4 w-4" /> Weekly Reality
            </div>
            <div className="flex justify-between text-xs text-white/70">
              <span>{rank.label} cap</span>
              <span className="font-mono">{state.xp}/{rank.next}</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-[#4aff8a]" style={{ width: `${progressPct}%` }} />
            </div>
            <div className="flex justify-between text-xs text-white/70 pt-1">
              <span>Weekly load</span>
              <span className="font-mono">{weeklyPct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-[#b16dff]" style={{ width: `${weeklyPct}%` }} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CommandHub;
