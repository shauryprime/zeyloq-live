import React, { useEffect, useState } from 'react';
import {
  Radar,
  Bookmark,
  Trash2,
  Search,
  Plus,
  Calendar,
  AlertCircle,
  ExternalLink,
  Sparkles,
  ArrowRight,
  X
} from 'lucide-react';
import { useZeyloq, type KanbanItem, type KanbanStage } from '../../core/store';
import { fetchActiveJobs, type FounderJob } from '../../core/founderApi';
import { isCloudSyncActive } from '../../core/supabase';

const FEED = [
  { id: 'rad-1', title: 'SDE Intern (Summer)', company: 'Razorpay', type: 'Internship' as const, meta: 'Bengaluru / Hybrid · Product Engineering' },
  { id: 'rad-2', title: 'Smart India Hackathon', company: 'MoE India', type: 'Hackathon' as const, meta: 'National · Team of 6 · Software/Hardware' },
  { id: 'rad-3', title: 'Associate Engineer', company: 'Zoho', type: 'Full-Time' as const, meta: 'Chennai / Remote · Direct coding test' },
  { id: 'rad-4', title: 'Frontend Developer Intern', company: 'Postman', type: 'Internship' as const, meta: 'Remote · React + TypeScript focus' },
  { id: 'rad-5', title: 'Open Source Mentorship', company: 'LFX / GSoC Prep', type: 'Update' as const, meta: 'Global · Build small PRs early' },
  { id: 'rad-6', title: 'Cloud Trainee Engineer', company: 'Nutanix', type: 'Full-Time' as const, meta: 'Pune / Bengaluru · Linux & Networking' }
];

const STAGES: { key: KanbanStage; label: string; color: string; pillBg: string }[] = [
  { key: 'saved', label: 'Saved', color: '#cbd5e1', pillBg: 'bg-slate-400/[0.14] border-slate-300/30' },
  { key: 'applied', label: 'Applied', color: '#38bdf8', pillBg: 'bg-sky-400/[0.15] border-sky-300/35' },
  { key: 'oa', label: 'OA Test', color: '#c084fc', pillBg: 'bg-purple-400/[0.16] border-purple-300/35' },
  { key: 'interview', label: 'Interview', color: '#fcd34d', pillBg: 'bg-amber-300/[0.16] border-amber-200/40' },
  { key: 'offer', label: 'Offer', color: '#4ade80', pillBg: 'bg-emerald-400/[0.16] border-emerald-300/40' }
];

const daysLeft = (iso?: string): number | null => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - now.getTime()) / 86400000);
};

const mapTagToType = (tag: string): KanbanItem['type'] => {
  const lower = tag.toLowerCase();
  if (lower.includes('intern')) return 'Internship';
  if (lower.includes('hack')) return 'Hackathon';
  if (lower.includes('full') || lower.includes('sde') || lower.includes('job') || lower.includes('engineer')) {
    return 'Full-Time';
  }
  return 'Update';
};

export const RadarHub: React.FC = () => {
  const { state, addOrMoveKanban, removeKanban } = useZeyloq();
  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<KanbanStage | 'all'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<KanbanItem | null>(null);

  // Live Supabase founder_jobs feed
  const [liveJobs, setLiveJobs] = useState<FounderJob[]>([]);
  const [liveLoading, setLiveLoading] = useState(isCloudSyncActive);

  // Add custom application state
  const [newTitle, setNewTitle] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newType, setNewType] = useState<KanbanItem['type']>('Internship');
  const [newDeadline, setNewDeadline] = useState('');
  const [newPriority, setNewPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [newSource, setNewSource] = useState('');

  useEffect(() => {
    if (!isCloudSyncActive) return;
    let active = true;
    const loadLiveJobs = async () => {
      const jobs = await fetchActiveJobs();
      if (active) {
        setLiveJobs(jobs);
        setLiveLoading(false);
      }
    };
    void loadLiveJobs();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!editing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditing(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editing]);

  const q = query.trim().toLowerCase();

  const filteredLive = liveJobs.filter(
    (j) =>
      j.role.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q) ||
      j.tag.toLowerCase().includes(q)
  );

  const filtered = FEED.filter(
    (f) =>
      f.title.toLowerCase().includes(q) ||
      f.company.toLowerCase().includes(q) ||
      f.type.toLowerCase().includes(q)
  );

  // Real metrics (zero fake stats)
  const appliedCount = state.kanban.filter((k) => k.stage !== 'saved').length;
  const oaCount = state.kanban.filter((k) => k.stage === 'oa').length;
  const interviewCount = state.kanban.filter((k) => k.stage === 'interview').length;
  const offerCount = state.kanban.filter((k) => k.stage === 'offer').length;
  const respondedCount = oaCount + interviewCount + offerCount;
  const responseRate = appliedCount > 0 ? Math.round((respondedCount / appliedCount) * 100) : 0;

  const visibleStages = stageFilter === 'all' ? STAGES : STAGES.filter((s) => s.key === stageFilter);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCompany.trim()) return;
    addOrMoveKanban({
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      company: newCompany.trim(),
      type: newType,
      stage: 'saved',
      deadline: newDeadline || undefined,
      priority: newPriority,
      source: newSource.trim() || 'Manual'
    });
    setNewTitle('');
    setNewCompany('');
    setNewDeadline('');
    setNewSource('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Workflow Context Strip */}
      <div className="glass-panel rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-2 text-sky-100/80">
          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/15">Resume</span>
          <ArrowRight className="h-3.5 w-3.5 text-cyan-300/70" />
          <span className="px-2.5 py-0.5 rounded-full bg-cyan-400/[0.18] border border-cyan-300/45 text-cyan-100 font-semibold">
            Live Jobs & Kanban
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-cyan-300/70" />
          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/15">Prep</span>
        </div>
        <span className="text-sky-200/70">Urgent deadlines auto-sync to Today’s Mission</span>
      </div>

      {/* Header + Search + Primary Action */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.26em] text-cyan-300 uppercase mb-2 flex items-center gap-2">
            <Radar className="h-3.5 w-3.5" /> 08 · Opportunities Radar
          </p>
          <h1 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
            Feed + Application Tracker
          </h1>
          <p className="text-sm text-sky-100/75 mt-1.5 max-w-2xl">
            Track live founder-curated openings, internships, and hackathons across a clean 5-stage pipeline.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="h-4 w-4 text-cyan-200/60 absolute left-3.5 top-2.5" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Filter live and curated opportunities"
              placeholder="Filter roles, company, tag..."
              className="w-full sm:w-64 rounded-full border border-cyan-200/25 bg-[#0f293d]/[0.62] backdrop-blur-md pl-10 pr-4 py-2 text-xs text-white placeholder:text-sky-100/50 outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/20 transition"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2dd4bf] via-[#38bdf8] to-[#60a5fa] px-4 py-2 text-xs font-bold text-[#041824] shadow-[0_8px_24px_rgba(56,189,248,0.28)] hover:brightness-110 active:scale-[0.98] transition"
          >
            <Plus className="h-3.5 w-3.5" /> Track Application
          </button>
        </div>
      </div>

      {/* Real Pipeline Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Applications', val: appliedCount, color: '#38bdf8' },
          { label: 'Interviews', val: interviewCount, color: '#fcd34d' },
          { label: 'Offers', val: offerCount, color: '#4ade80' },
          { label: 'Response Rate', val: appliedCount > 0 ? `${responseRate}%` : '—', color: '#c084fc' }
        ].map((m) => (
          <div
            key={m.label}
            className="glass-panel rounded-2xl p-4 text-center"
          >
            <div className="font-mono text-2xl sm:text-3xl font-bold" style={{ color: m.color }}>
              {m.val}
            </div>
            <div className="text-xs text-sky-100/80 mt-1">{m.label}</div>
          </div>
        ))}
      </div>

      {/* Add Custom Application Form */}
      {showAdd && (
        <form
          onSubmit={handleAddCustom}
          className="glass-panel rounded-2xl p-5 grid gap-3.5 sm:grid-cols-3 border-cyan-300/35"
        >
          <div className="sm:col-span-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Add Custom Application</h2>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              aria-label="Close form"
              className="rounded-full p-1.5 text-sky-100/65 hover:text-white hover:bg-white/10 transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <input
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Role (e.g. SDE Intern)"
            className="rounded-xl border border-cyan-200/20 bg-[#0d2436]/[0.72] px-3.5 py-2.5 text-xs text-white placeholder:text-sky-100/45 outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/20"
          />
          <input
            required
            value={newCompany}
            onChange={(e) => setNewCompany(e.target.value)}
            placeholder="Company"
            className="rounded-xl border border-cyan-200/20 bg-[#0d2436]/[0.72] px-3.5 py-2.5 text-xs text-white placeholder:text-sky-100/45 outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/20"
          />
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as KanbanItem['type'])}
            aria-label="Application type"
            className="rounded-xl border border-cyan-200/20 bg-[#0d2436]/[0.85] px-3.5 py-2.5 text-xs text-white outline-none focus:border-cyan-300"
          >
            <option value="Internship">Internship</option>
            <option value="Full-Time">Full-Time</option>
            <option value="Hackathon">Hackathon</option>
            <option value="Update">Update</option>
          </select>
          <label className="text-xs font-mono text-sky-100/75 space-y-1.5">
            <span>DEADLINE (feeds P0 Mission)</span>
            <input
              type="date"
              value={newDeadline}
              onChange={(e) => setNewDeadline(e.target.value)}
              className="w-full rounded-xl border border-cyan-200/20 bg-[#0d2436]/[0.72] px-3.5 py-2.5 text-xs text-white outline-none focus:border-cyan-300"
            />
          </label>
          <label className="text-xs font-mono text-sky-100/75 space-y-1.5">
            <span>PRIORITY</span>
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as 'high' | 'medium' | 'low')}
              className="w-full rounded-xl border border-cyan-200/20 bg-[#0d2436]/[0.85] px-3.5 py-2.5 text-xs text-white outline-none focus:border-cyan-300"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>
          <label className="text-xs font-mono text-sky-100/75 space-y-1.5">
            <span>SOURCE</span>
            <input
              value={newSource}
              onChange={(e) => setNewSource(e.target.value)}
              placeholder="LinkedIn / Referral / Site"
              className="w-full rounded-xl border border-cyan-200/20 bg-[#0d2436]/[0.72] px-3.5 py-2.5 text-xs text-white placeholder:text-sky-100/45 outline-none focus:border-cyan-300"
            />
          </label>
          <div className="sm:col-span-3 flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-full border border-white/20 px-4 py-2 text-xs text-sky-100/80 hover:bg-white/10 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-gradient-to-r from-[#2dd4bf] to-[#38bdf8] px-5 py-2 text-xs font-bold text-[#041824] hover:brightness-110 transition"
            >
              Save to Kanban (+10 XP)
            </button>
          </div>
        </form>
      )}

      {/* LIVE FOUNDER-CURATED FEED (Supabase founder_jobs) */}
      {(liveLoading || filteredLive.length > 0) && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-mono uppercase tracking-wider text-emerald-200 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/45 bg-emerald-400/[0.15] px-2.5 py-0.5 text-xs font-bold text-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                Live
              </span>
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              Founder Curated Roles
            </h2>
            {!liveLoading && (
              <span className="font-mono text-xs text-sky-100/70">
                {filteredLive.length} active
              </span>
            )}
          </div>

          {liveLoading ? (
            <div className="grid gap-3 md:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="glass-panel rounded-2xl p-4 space-y-3 animate-pulse">
                  <div className="h-4 w-24 rounded bg-cyan-200/15" />
                  <div className="h-5 w-3/4 rounded bg-white/15" />
                  <div className="h-8 w-32 rounded-full bg-cyan-200/10" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-3">
              {filteredLive.map((job) => {
                const kanbanId = `live-${job.id}`;
                const saved = state.kanban.some((k) => k.id === kanbanId);
                const mappedType = mapTagToType(job.tag);
                const hasValidUrl = /^https?:\/\//i.test(job.url.trim());

                return (
                  <div
                    key={job.id}
                    className="glass-panel rounded-2xl p-4 space-y-3 border-emerald-300/30 hover:border-cyan-300/55 transition"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="rounded-full border border-emerald-300/40 bg-emerald-400/[0.15] px-2.5 py-0.5 text-emerald-200 uppercase font-bold">
                        {job.tag || mappedType}
                      </span>
                      <span className="text-sky-200/90 truncate">{job.company}</span>
                    </div>

                    <div className="font-bold text-base text-white leading-snug">
                      {job.role}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {hasValidUrl && (
                        <a
                          href={job.url.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2dd4bf] via-[#38bdf8] to-[#60a5fa] px-3.5 py-1.5 text-xs font-bold text-[#041824] shadow-[0_6px_18px_rgba(56,189,248,0.25)] hover:brightness-110 transition"
                        >
                          Apply <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          saved
                            ? removeKanban(kanbanId)
                            : addOrMoveKanban({
                                id: kanbanId,
                                title: job.role,
                                company: job.company,
                                type: mappedType,
                                stage: 'saved',
                                source: hasValidUrl ? job.url.trim() : 'Founder Live Feed'
                              })
                        }
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                          saved
                            ? 'border-emerald-300/55 bg-emerald-400/[0.18] text-emerald-200'
                            : 'border-cyan-200/25 bg-white/[0.06] text-white/90 hover:bg-cyan-300/[0.14]'
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                        {saved ? 'Tracked ✓' : '+ Track in Kanban'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Curated Baseline Feed */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono uppercase tracking-wider text-sky-100/85">
            Featured Opportunities
          </h2>
          <span className="font-mono text-xs text-sky-100/60">{filtered.length} shown</span>
        </div>
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl p-6 text-center text-sm text-sky-100/75">
            No curated opportunities match “{query}”. Try clearing the filter or add a custom role above.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-3">
            {filtered.map((item) => {
              const saved = state.kanban.some((k) => k.id === item.id);
              return (
                <div
                  key={item.id}
                  className="glass-panel rounded-2xl p-4 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="text-emerald-300 uppercase font-bold">{item.type}</span>
                      <span className="text-sky-200/80 truncate">{item.company}</span>
                    </div>
                    <div className="font-semibold text-base text-white">{item.title}</div>
                    <div className="text-xs text-sky-100/75 leading-relaxed">{item.meta}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => (saved ? removeKanban(item.id) : addOrMoveKanban(item))}
                    className={`mt-2 w-fit inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      saved
                        ? 'border-emerald-300/55 bg-emerald-400/[0.18] text-emerald-200'
                        : 'border-cyan-200/25 bg-white/[0.06] text-white/90 hover:bg-cyan-300/[0.14]'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    {saved ? 'Tracked in Kanban' : 'Save to Kanban (+10 XP)'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 5-Stage Kanban Board */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-mono uppercase tracking-wider text-sky-100/85">
            5-Stage Pipeline
          </h2>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStageFilter('all')}
              className={`rounded-full px-3 py-1 text-xs font-mono transition border ${
                stageFilter === 'all'
                  ? 'border-cyan-300/55 bg-cyan-400/[0.18] text-cyan-100 font-semibold'
                  : 'border-white/15 bg-white/[0.04] text-sky-100/75 hover:bg-white/10'
              }`}
            >
              All ({state.kanban.length})
            </button>
            {STAGES.map((st) => {
              const count = state.kanban.filter((k) => k.stage === st.key).length;
              return (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setStageFilter(st.key)}
                  className={`rounded-full px-3 py-1 text-xs font-mono transition border ${
                    stageFilter === st.key
                      ? `${st.pillBg} font-semibold`
                      : 'border-white/15 bg-white/[0.04] text-sky-100/75 hover:bg-white/10'
                  }`}
                  style={stageFilter === st.key ? { color: st.color } : undefined}
                >
                  {st.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className={`grid gap-3 ${stageFilter === 'all' ? 'sm:grid-cols-2 lg:grid-cols-5' : 'max-w-xl'}`}>
          {visibleStages.map((st) => {
            const items = state.kanban.filter((k) => k.stage === st.key);
            return (
              <div
                key={st.key}
                className="glass-panel rounded-2xl p-3.5 space-y-2.5 min-h-[190px]"
              >
                <div className="flex items-center justify-between text-xs font-mono pb-1 border-b border-white/10">
                  <span className="font-bold" style={{ color: st.color }}>
                    {st.label}
                  </span>
                  <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-sky-100/80">
                    {items.length}
                  </span>
                </div>

                {items.length === 0 ? (
                  <p className="text-xs text-sky-100/45 py-4 text-center">No roles yet</p>
                ) : (
                  items.map((k) => {
                    const dl = daysLeft(k.deadline);
                    const intD = daysLeft(k.interviewDate);
                    const isUrgent =
                      (dl !== null && dl >= 0 && dl <= 4) || (intD !== null && intD >= 0 && intD <= 5);
                    return (
                      <div
                        key={k.id}
                        className={`rounded-xl border p-3 space-y-2 bg-[#0d2436]/[0.72] backdrop-blur-md transition ${
                          isUrgent
                            ? 'border-rose-400/55 shadow-[0_0_18px_rgba(251,113,133,0.16)]'
                            : 'border-cyan-200/18 hover:border-cyan-300/40'
                        }`}
                      >
                        <div className="flex justify-between items-start gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditing(k)}
                            className="text-left text-xs font-semibold leading-snug text-white hover:text-cyan-300 transition"
                          >
                            {k.title}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeKanban(k.id)}
                            aria-label={`Remove ${k.title}`}
                            className="text-sky-100/50 hover:text-rose-300 transition shrink-0 p-0.5"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-xs text-sky-100/70">
                          <span className="truncate">{k.company}</span>
                          {k.priority === 'high' && (
                            <span className="rounded bg-amber-300/[0.16] px-1.5 py-0.5 text-xs font-mono font-semibold text-amber-200">
                              HIGH
                            </span>
                          )}
                        </div>

                        {(dl !== null || intD !== null) && (
                          <div
                            className={`flex items-center gap-1.5 text-xs font-mono ${
                              isUrgent ? 'text-rose-300' : 'text-sky-200/85'
                            }`}
                          >
                            {isUrgent ? (
                              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            ) : (
                              <Calendar className="h-3.5 w-3.5 shrink-0" />
                            )}
                            <span>
                              {intD !== null
                                ? `Interview ${intD === 0 ? 'today' : `in ${intD}d`}`
                                : dl !== null
                                ? `Due ${dl === 0 ? 'today' : `in ${dl}d`}`
                                : ''}
                            </span>
                          </div>
                        )}

                        <select
                          aria-label={`Move ${k.title} to stage`}
                          value={k.stage}
                          onChange={(e) => addOrMoveKanban({ ...k, stage: e.target.value as KanbanStage })}
                          className="w-full rounded-lg border border-cyan-200/20 bg-[#102c42]/[0.9] px-2 py-1.5 text-xs text-white outline-none focus:border-cyan-300"
                        >
                          {STAGES.map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              Move → {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Details Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04101a]/75 backdrop-blur-md p-4"
          onClick={() => setEditing(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="radar-edit-title"
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-md rounded-2xl p-5 space-y-4 border-cyan-300/35"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="radar-edit-title" className="font-bold text-base text-white">
                  {editing.title}
                </h3>
                <p className="text-xs text-cyan-200/80 mt-0.5">{editing.company}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close modal"
                className="rounded-full p-1.5 text-sky-100/70 hover:text-white hover:bg-white/10 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <label className="space-y-1.5 text-sky-100/80">
                <span>Deadline</span>
                <input
                  type="date"
                  value={editing.deadline ?? ''}
                  onChange={(e) => setEditing({ ...editing, deadline: e.target.value })}
                  className="w-full rounded-xl border border-cyan-200/20 bg-[#0d2436]/[0.78] px-3 py-2 text-white outline-none focus:border-cyan-300"
                />
              </label>
              <label className="space-y-1.5 text-sky-100/80">
                <span>Interview Date</span>
                <input
                  type="date"
                  value={editing.interviewDate ?? ''}
                  onChange={(e) => setEditing({ ...editing, interviewDate: e.target.value })}
                  className="w-full rounded-xl border border-cyan-200/20 bg-[#0d2436]/[0.78] px-3 py-2 text-white outline-none focus:border-cyan-300"
                />
              </label>
              <label className="space-y-1.5 text-sky-100/80">
                <span>Follow-up Date</span>
                <input
                  type="date"
                  value={editing.followUpDate ?? ''}
                  onChange={(e) => setEditing({ ...editing, followUpDate: e.target.value })}
                  className="w-full rounded-xl border border-cyan-200/20 bg-[#0d2436]/[0.78] px-3 py-2 text-white outline-none focus:border-cyan-300"
                />
              </label>
              <label className="space-y-1.5 text-sky-100/80">
                <span>Source</span>
                <input
                  value={editing.source ?? ''}
                  onChange={(e) => setEditing({ ...editing, source: e.target.value })}
                  placeholder="LinkedIn / Referral"
                  className="w-full rounded-xl border border-cyan-200/20 bg-[#0d2436]/[0.78] px-3 py-2 text-white placeholder:text-sky-100/45 outline-none focus:border-cyan-300"
                />
              </label>
            </div>

            <label className="block space-y-1.5 text-xs text-sky-100/80">
              <span>Notes</span>
              <textarea
                rows={3}
                value={editing.notes ?? ''}
                onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                placeholder="Referral name, OA link, prep focus..."
                className="w-full rounded-xl border border-cyan-200/20 bg-[#0d2436]/[0.78] px-3 py-2 text-xs text-white placeholder:text-sky-100/45 outline-none focus:border-cyan-300"
              />
            </label>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-white/20 px-4 py-1.5 text-xs text-sky-100/80 hover:bg-white/10 transition"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  addOrMoveKanban(editing);
                  setEditing(null);
                }}
                className="rounded-full bg-gradient-to-r from-[#2dd4bf] to-[#38bdf8] px-5 py-1.5 text-xs font-bold text-[#041824] hover:brightness-110 transition"
              >
                Save Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RadarHub;
