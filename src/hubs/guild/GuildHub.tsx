import React, { useMemo, useState } from 'react';
import {
  Users,
  BookMarked,
  CheckCircle2,
  Flame,
  Trophy,
  Plus,
  Award,
  Sparkles,
  Trash2,
  ArrowRight
} from 'lucide-react';
import { useZeyloq } from '../../core/store';

const SQUADS = [
  { id: 'sq-1', name: 'DSA Daily 7AM', members: 'Daily Pattern', vibe: '1 pattern/day before college lectures' },
  { id: 'sq-2', name: 'Full-Stack Shippers', members: 'Weekly Demo', vibe: '1 deployed demo every Sunday' },
  { id: 'sq-3', name: 'AI / RAG Builders', members: 'Lab Notes', vibe: 'Python, FastAPI & eval notes' },
  { id: 'sq-4', name: 'AKTU Exam + Prep', members: 'Balance Crew', vibe: 'Semester marks + placement skills together' },
  { id: 'sq-5', name: 'Cloud & Linux Crew', members: 'Ops Track', vibe: 'Docker, AWS & homelab logs' },
  { id: 'sq-6', name: 'Resume Roast Circle', members: 'ATS Peer Review', vibe: 'Weekly 1-page ATS bullet reviews' }
];

interface DiaryEntry {
  id: string;
  role: string;
  route: string;
  lesson: string;
  custom?: boolean;
}

const BASE_DIARIES: DiaryEntry[] = [
  {
    id: 'd1',
    role: 'SDE-1 @ Product Startup',
    route: 'Tier-3 B.Tech → Off-Campus',
    lesson: 'Stopped chasing 500 random problems; mastered 60 pattern questions + 2 live deployed projects with real users.'
  },
  {
    id: 'd2',
    role: 'Backend Intern → PPO',
    route: '2nd Year Hackathon Track',
    lesson: 'Built a campus tool that classmates actually used, which gave concrete metrics to explain for 25 minutes.'
  },
  {
    id: 'd3',
    role: 'Data Analyst',
    route: 'SQL + Power BI Focus',
    lesson: 'Two crisp retail & SaaS case studies beat 12 generic course certificates in screening calls.'
  },
  {
    id: 'd4',
    role: 'Cloud Trainee',
    route: 'Linux + Docker Lab',
    lesson: 'Documented every broken deployment on GitHub README — interviewers loved the troubleshooting clarity.'
  },
  {
    id: 'd5',
    role: 'Frontend Engineer',
    route: 'UI Craft + TypeScript',
    lesson: 'Kept mobile performance fast and explained state trade-offs calmly instead of memorizing buzzwords.'
  }
];

const DIARY_KEY = 'zeyloq_custom_diaries_v1';

const RANKS = [
  { name: 'Builder', minXp: 0, color: '#38bdf8' },
  { name: 'Shipper', minXp: 150, color: '#4ade80' },
  { name: 'Contender', minXp: 400, color: '#fcd34d' },
  { name: 'Architect', minXp: 800, color: '#c084fc' },
  { name: 'Legend', minXp: 1500, color: '#fb7185' }
];

export const GuildHub: React.FC = () => {
  const { state, toggleSquad, addXp } = useZeyloq();
  const [customDiaries, setCustomDiaries] = useState<DiaryEntry[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(DIARY_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [showForm, setShowForm] = useState(false);
  const [roleInput, setRoleInput] = useState('');
  const [routeInput, setRouteInput] = useState('');
  const [lessonInput, setLessonInput] = useState('');

  const rankInfo = useMemo(() => {
    let currIdx = 0;
    for (let i = 0; i < RANKS.length; i++) {
      if (state.xp >= RANKS[i].minXp) currIdx = i;
    }
    const curr = RANKS[currIdx];
    const next = RANKS[currIdx + 1];
    const pct = next
      ? Math.min(100, Math.round(((state.xp - curr.minXp) / (next.minXp - curr.minXp)) * 100))
      : 100;
    return { curr, next, pct };
  }, [state.xp]);

  const milestones = useMemo(
    () => [
      { id: 'm1', label: 'First DSA Solved', ok: state.solvedDsa.length >= 1 },
      { id: 'm2', label: '3 Roadmap Nodes', ok: state.completedNodes.length >= 3 },
      { id: 'm3', label: '5-Day Streak', ok: state.bestStreak >= 5 },
      { id: 'm4', label: 'Shipped 1 Build', ok: state.studioSubmissions.length >= 1 },
      { id: 'm5', label: '2+ Active Squads', ok: state.joinedSquads.length >= 2 },
      { id: 'm6', label: '250+ Total XP', ok: state.xp >= 250 }
    ],
    [state]
  );

  const unlockedCount = milestones.filter((m) => m.ok).length;

  const saveDiary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleInput.trim() || !lessonInput.trim()) return;
    const entry: DiaryEntry = {
      id: `cd-${Date.now()}`,
      role: roleInput.trim(),
      route: routeInput.trim() || 'Personal Log',
      lesson: lessonInput.trim(),
      custom: true
    };
    const next = [entry, ...customDiaries];
    setCustomDiaries(next);
    try {
      localStorage.setItem(DIARY_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    addXp(15);
    setRoleInput('');
    setRouteInput('');
    setLessonInput('');
    setShowForm(false);
  };

  const deleteCustomDiary = (id: string) => {
    const next = customDiaries.filter((d) => d.id !== id);
    setCustomDiaries(next);
    try {
      localStorage.setItem(DIARY_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const allDiaries = [...customDiaries, ...BASE_DIARIES];

  return (
    <div className="space-y-6 pb-20">
      {/* Workflow Context Strip */}
      <div className="glass-panel rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-2 text-purple-100/80">
          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/15">Prep</span>
          <ArrowRight className="h-3.5 w-3.5 text-purple-300/70" />
          <span className="px-2.5 py-0.5 rounded-full bg-purple-400/[0.2] border border-purple-300/45 text-purple-100 font-semibold">
            Guild & Diaries
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-purple-300/70" />
          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/15">Identity</span>
        </div>
        <span className="text-purple-200/75">{unlockedCount}/{milestones.length} milestones unlocked</span>
      </div>

      {/* Header */}
      <div>
        <p className="font-mono text-xs font-semibold tracking-[0.26em] text-purple-300 uppercase mb-2 flex items-center gap-2">
          <Users className="h-4 w-4" /> 09 · Community Guild & Ranks
        </p>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
          Squads, Milestones & Diaries
        </h1>
        <p className="text-sm text-purple-100/75 mt-1.5 max-w-2xl">
          Join accountability squads (<span className="text-emerald-300 font-mono font-bold">+20 XP</span>), unlock real milestones, and log honest placement lessons.
        </p>
      </div>

      {/* Live Rank & Milestones Panel */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl border"
                style={{
                  borderColor: `${rankInfo.curr.color}66`,
                  backgroundColor: `${rankInfo.curr.color}22`,
                  color: rankInfo.curr.color
                }}
              >
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-mono uppercase text-purple-100/65">Your Rank</p>
                <p className="text-xl font-extrabold text-white">{rankInfo.curr.name}</p>
              </div>
            </div>
            <div className="text-right font-mono">
              <p className="text-xl font-extrabold text-emerald-300">{state.xp} XP</p>
              <p className="text-xs text-purple-100/65">Best streak: {state.bestStreak}d</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono text-purple-100/75">
              <span>{rankInfo.next ? `Next: ${rankInfo.next.name} (${rankInfo.next.minXp} XP)` : 'Max Rank Reached'}</span>
              <span>{rankInfo.pct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${rankInfo.pct}%`, backgroundColor: rankInfo.curr.color }}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-amber-200">
              <Award className="h-4 w-4" /> Real Milestones
            </span>
            <span className="text-xs font-mono font-bold text-emerald-300">
              {unlockedCount}/{milestones.length} Unlocked
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {milestones.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl border px-3 py-2.5 text-xs font-medium flex items-center gap-2 transition ${
                  m.ok
                    ? 'border-emerald-300/45 bg-emerald-400/[0.16] text-white'
                    : 'border-white/15 bg-[#1c1a38]/[0.58] text-purple-100/60'
                }`}
              >
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${m.ok ? 'text-emerald-300' : 'text-white/30'}`}
                />
                <span className="truncate">{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Squads */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SQUADS.map((sq) => {
          const joined = state.joinedSquads.includes(sq.id);
          return (
            <div
              key={sq.id}
              className={`glass-panel rounded-2xl p-4 space-y-3.5 flex flex-col justify-between transition ${
                joined ? 'border-purple-300/65 shadow-[0_8px_28px_rgba(192,132,252,0.16)]' : ''
              }`}
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <div className="font-bold text-sm sm:text-base text-white">{sq.name}</div>
                  <div className="text-xs text-purple-100/75 mt-1 leading-relaxed">{sq.vibe}</div>
                </div>
                <span className="rounded-full border border-purple-200/25 bg-purple-300/[0.1] px-2.5 py-0.5 font-mono text-xs text-purple-100/85 shrink-0">
                  {sq.members}
                </span>
              </div>
              <button
                type="button"
                onClick={() => toggleSquad(sq.id)}
                className={`w-full rounded-xl border py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition ${
                  joined
                    ? 'border-emerald-300/50 bg-emerald-400/[0.18] text-emerald-200'
                    : 'border-purple-200/25 bg-white/[0.07] text-white hover:bg-purple-300/[0.16]'
                }`}
              >
                {joined && <CheckCircle2 className="h-3.5 w-3.5" />}
                {joined ? 'Joined Squad' : 'Join Squad (+20 XP)'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Weekly Sprint Banner */}
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 border-amber-200/40">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-amber-200 uppercase">
            <Flame className="h-4 w-4" /> This Week’s Build Sprint
          </div>
          <div className="text-lg font-bold text-white">
            Ship 1 tiny useful web tool with zero login wall.
          </div>
        </div>
        <div className="rounded-full border border-amber-200/30 bg-amber-300/[0.12] px-4 py-1.5 font-mono text-xs text-amber-100">
          Active squads: <span className="text-emerald-300 font-bold">{state.joinedSquads.length}</span>
        </div>
      </div>

      {/* Placement Diaries + Personal Lesson Logger */}
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-mono font-bold uppercase tracking-wider text-purple-300">
            <BookMarked className="h-4 w-4" /> Honest Placement Diaries
          </h2>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/50 bg-purple-400/[0.18] px-4 py-1.5 text-xs font-semibold text-white hover:bg-purple-400/[0.28] transition"
          >
            <Plus className="h-3.5 w-3.5" /> {showForm ? 'Close' : 'Log My Lesson (+15 XP)'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={saveDiary} className="glass-panel rounded-2xl p-5 border-purple-300/40 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={roleInput}
                onChange={(e) => setRoleInput(e.target.value)}
                placeholder="Role / Round (e.g., SDE Intern OA)"
                className="rounded-xl border border-purple-200/25 bg-[#1c1a38]/[0.72] px-3.5 py-2.5 text-xs text-white placeholder:text-purple-100/45 outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-300/20"
              />
              <input
                value={routeInput}
                onChange={(e) => setRouteInput(e.target.value)}
                placeholder="Tag / Track (e.g., Off-Campus, DSA)"
                className="rounded-xl border border-purple-200/25 bg-[#1c1a38]/[0.72] px-3.5 py-2.5 text-xs text-white placeholder:text-purple-100/45 outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-300/20"
              />
            </div>
            <textarea
              rows={2}
              value={lessonInput}
              onChange={(e) => setLessonInput(e.target.value)}
              placeholder="What worked or what mistake will you avoid next time?"
              className="w-full rounded-xl border border-purple-200/25 bg-[#1c1a38]/[0.72] p-3.5 text-xs text-white placeholder:text-purple-100/45 outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-300/20"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#c084fc] via-[#a78bfa] to-[#38bdf8] px-5 py-2 text-xs font-bold text-[#09111f] shadow-[0_6px_20px_rgba(192,132,252,0.28)] hover:brightness-110 transition"
            >
              <Sparkles className="h-3.5 w-3.5" /> Save to Diary (+15 XP)
            </button>
          </form>
        )}

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {allDiaries.map((d) => (
            <div
              key={d.id}
              className={`glass-panel rounded-2xl p-4 space-y-2 ${
                d.custom ? 'border-emerald-300/45' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-xs font-mono font-semibold text-emerald-300 uppercase">
                  {d.custom ? `MY LOG · ${d.route}` : d.route}
                </div>
                {d.custom && (
                  <button
                    type="button"
                    onClick={() => deleteCustomDiary(d.id)}
                    aria-label={`Delete diary entry ${d.role}`}
                    className="text-purple-100/50 hover:text-rose-300 transition p-0.5"
                    title="Delete entry"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <div className="font-bold text-sm text-white">{d.role}</div>
              <p className="text-xs text-purple-100/80 leading-relaxed">“{d.lesson}”</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GuildHub;
