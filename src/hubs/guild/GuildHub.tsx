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
  Trash2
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
  { name: 'Builder', minXp: 0, color: '#2cf3ff' },
  { name: 'Shipper', minXp: 150, color: '#4aff8a' },
  { name: 'Contender', minXp: 400, color: '#ffd479' },
  { name: 'Architect', minXp: 800, color: '#b16dff' },
  { name: 'Legend', minXp: 1500, color: '#ff6b81' }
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
    <div className="space-y-6 pb-16">
      <div>
        <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#b16dff] uppercase mb-2 flex items-center gap-2">
          <Users className="h-4 w-4" /> 09 · Community Guild & Ranks
        </p>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
          Squads, Milestones & Diaries
        </h1>
        <p className="text-sm text-white/75 mt-1">
          Join accountability squads (<span className="text-[#4aff8a] font-mono font-bold">+20 XP</span>), unlock real milestones, and log honest placement lessons.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 glass-panel rounded-2xl p-5 border border-white/15 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl border"
                style={{
                  borderColor: `${rankInfo.curr.color}66`,
                  backgroundColor: `${rankInfo.curr.color}22`,
                  color: rankInfo.curr.color
                }}
              >
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase text-white/60">Your Rank</p>
                <p className="text-lg font-extrabold text-white">{rankInfo.curr.name}</p>
              </div>
            </div>
            <div className="text-right font-mono">
              <p className="text-xl font-extrabold text-[#4aff8a]">{state.xp} XP</p>
              <p className="text-[11px] text-white/60">Best streak: {state.bestStreak}d</p>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono text-white/70">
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

        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 border border-white/15 space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#ffd479]">
              <Award className="h-4 w-4" /> Real Milestones
            </span>
            <span className="text-xs font-mono font-bold text-[#4aff8a]">
              {unlockedCount}/{milestones.length} Unlocked
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {milestones.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl border px-3 py-2 text-xs font-medium flex items-center gap-2 ${
                  m.ok
                    ? 'border-[#4aff8a]/40 bg-[#4aff8a]/15 text-white'
                    : 'border-white/10 bg-black/40 text-white/50'
                }`}
              >
                <CheckCircle2
                  className={`h-3.5 w-3.5 shrink-0 ${m.ok ? 'text-[#4aff8a]' : 'text-white/30'}`}
                />
                <span className="truncate">{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SQUADS.map((sq) => {
          const joined = state.joinedSquads.includes(sq.id);
          return (
            <div
              key={sq.id}
              className={`glass-panel rounded-2xl p-4 space-y-3 border transition ${
                joined ? 'border-[#b16dff]/70 bg-[#b16dff]/10' : 'border-white/15'
              }`}
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <div className="font-bold text-sm text-white">{sq.name}</div>
                  <div className="text-xs text-white/70 mt-0.5">{sq.vibe}</div>
                </div>
                <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-white/75 shrink-0">
                  {sq.members}
                </span>
              </div>
              <button
                onClick={() => toggleSquad(sq.id)}
                className={`w-full rounded-xl border py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition ${
                  joined
                    ? 'border-[#4aff8a]/45 bg-[#4aff8a]/20 text-[#7dffaa]'
                    : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {joined && <CheckCircle2 className="h-3.5 w-3.5" />}
                {joined ? 'Joined Squad' : 'Join Squad (+20 XP)'}
              </button>
            </div>
          );
        })}
      </div>

      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 border border-[#ffd479]/35 bg-[#ffd479]/10">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#ffd479] uppercase">
            <Flame className="h-4 w-4" /> This Week’s Build Sprint
          </div>
          <div className="text-lg font-bold text-white">
            Ship 1 tiny useful web tool with zero login wall.
          </div>
        </div>
        <div className="font-mono text-xs text-white/80">
          Active squads: <span className="text-[#4aff8a] font-bold">{state.joinedSquads.length}</span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-mono font-bold uppercase tracking-wider text-[#b16dff]">
            <BookMarked className="h-4 w-4" /> Honest Placement Diaries
          </h2>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#b16dff]/50 bg-[#b16dff]/15 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#b16dff]/25 transition"
          >
            <Plus className="h-3.5 w-3.5" /> {showForm ? 'Close' : 'Log My Lesson (+15 XP)'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={saveDiary} className="glass-panel rounded-2xl p-4 border border-[#b16dff]/40 space-y-2.5">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                value={roleInput}
                onChange={(e) => setRoleInput(e.target.value)}
                placeholder="Role / Round (e.g., SDE Intern OA)"
                className="rounded-xl border border-white/20 bg-black/60 px-3 py-2 text-xs text-white outline-none focus:border-[#b16dff]"
              />
              <input
                value={routeInput}
                onChange={(e) => setRouteInput(e.target.value)}
                placeholder="Tag / Track (e.g., Off-Campus, DSA)"
                className="rounded-xl border border-white/20 bg-black/60 px-3 py-2 text-xs text-white outline-none focus:border-[#b16dff]"
              />
            </div>
            <textarea
              rows={2}
              value={lessonInput}
              onChange={(e) => setLessonInput(e.target.value)}
              placeholder="What worked or what mistake will you avoid next time?"
              className="w-full rounded-xl border border-white/20 bg-black/60 p-3 text-xs text-white outline-none focus:border-[#b16dff]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#b16dff] px-4 py-2 text-xs font-bold text-black hover:brightness-110 transition"
            >
              <Sparkles className="h-3.5 w-3.5" /> Save to Diary (+15 XP)
            </button>
          </form>
        )}

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {allDiaries.map((d) => (
            <div
              key={d.id}
              className={`glass-panel rounded-2xl p-4 space-y-2 border ${
                d.custom ? 'border-[#4aff8a]/40 bg-[#4aff8a]/5' : 'border-white/15'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-[11px] font-mono font-semibold text-[#4aff8a] uppercase">
                  {d.custom ? `MY LOG · ${d.route}` : d.route}
                </div>
                {d.custom && (
                  <button
                    onClick={() => deleteCustomDiary(d.id)}
                    className="text-white/45 hover:text-[#ff6b81] transition"
                    title="Delete entry"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <div className="font-bold text-sm text-white">{d.role}</div>
              <p className="text-xs text-white/80 leading-relaxed">“{d.lesson}”</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GuildHub;
