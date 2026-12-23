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
  Sparkles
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

const STAGES: { key: KanbanStage; label: string; color: string }[] = [
  { key: 'saved', label: 'Saved', color: '#9ca3af' },
  { key: 'applied', label: 'Applied', color: '#2cf3ff' },
  { key: 'oa', label: 'OA Test', color: '#b16dff' },
  { key: 'interview', label: 'Interview', color: '#ffd479' },
  { key: 'offer', label: 'Offer', color: '#4aff8a' }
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
    <div className="space-y-6 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.28em] text-[#4aff8a] uppercase mb-2 flex items-center gap-2">
            <Radar className="h-3.5 w-3.5" /> 08 · Opportunities Radar
          </p>
          <h1 className="text-3xl md:text-5xl font-bold">Feed + Application Tracker</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-4 w-4 text-white/50 absolute left-3 top-2.5" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter live & curated feed..."
              className="rounded-full border border-[#7dd3fc]/25 bg-[#0c1d2b]/[0.85] pl-9 pr-4 py-2 text-xs text-white placeholder:text-white/45 outline-none focus:border-[#4aff8a]"
            />
          </div>
          <button
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#4aff8a]/50 bg-[#4aff8a]/[0.15] px-4 py-2 text-xs font-mono font-bold text-[#4aff8a] hover:bg-[#4aff8a]/[0.25] transition"
          >
            <Plus className="h-3.5 w-3.5" /> Track Application
          </button>
        </div>
      </div>

      {/* Real Pipeline Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Applications', val: appliedCount, color: '#2cf3ff' },
          { label: 'Interviews', val: interviewCount, color: '#ffd479' },
          { label: 'Offers', val: offerCount, color: '#4aff8a' },
          { label: 'Response Rate', val: appliedCount > 0 ? `${responseRate}%` : '—', color: '#b16dff' }
        ].map((m) => (
          <div key={m.label} className="glass-panel rounded-xl p-3.5 text-center border-[#7dd3fc]/20 bg-[#0d2030]/[0.78]">
            <div className="font-mono text-2xl font-bold" style={{ color: m.color }}>{m.val}</div>
            <div className="text-[11px] text-white/75 mt-0.5">{m.label}</div>
          </div>
        ))}
      </div>

      {/* Add Custom Application Form */}
      {showAdd && (
        <form onSubmit={handleAddCustom} className="glass-panel rounded-2xl p-5 grid gap-3 sm:grid-cols-3 border-[#4aff8a]/30 bg-[#0a1c26]/[0.88]">
          <input
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Role (e.g. SDE Intern)"
            className="rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-xs text-white outline-none focus:border-[#4aff8a]"
          />
          <input
            required
            value={newCompany}
            onChange={(e) => setNewCompany(e.target.value)}
            placeholder="Company"
            className="rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-xs text-white outline-none focus:border-[#4aff8a]"
          />
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as KanbanItem['type'])}
            className="rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-xs text-white outline-none"
          >
            <option value="Internship">Internship</option>
            <option value="Full-Time">Full-Time</option>
            <option value="Hackathon">Hackathon</option>
            <option value="Update">Update</option>
          </select>
          <label className="text-[10px] font-mono text-white/60 space-y-1">
            <span>DEADLINE (feeds P0 Mission)</span>
            <input
              type="date"
              value={newDeadline}
              onChange={(e) => setNewDeadline(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-xs text-white outline-none"
            />
          </label>
          <label className="text-[10px] font-mono text-white/60 space-y-1">
            <span>PRIORITY</span>
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as 'high' | 'medium' | 'low')}
              className="w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-xs text-white outline-none"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>
          <label className="text-[10px] font-mono text-white/60 space-y-1">
            <span>SOURCE</span>
            <input
              value={newSource}
              onChange={(e) => setNewSource(e.target.value)}
              placeholder="LinkedIn / Referral / Site"
              className="w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-xs text-white outline-none"
            />
          </label>
          <div className="sm:col-span-3 flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="rounded-full border border-white/20 px-4 py-1.5 text-xs text-white/75 hover:bg-white/10">
              Cancel
            </button>
            <button type="submit" className="rounded-full bg-[#4aff8a]/20 border border-[#4aff8a]/50 px-4 py-1.5 text-xs font-mono font-bold text-[#4aff8a] hover:bg-[#4aff8a]/30">
              Save to Kanban (+10 XP)
            </button>
          </div>
        </form>
      )}

      {/* LIVE FOUNDER-CURATED FEED (Supabase founder_jobs) */}
      {(liveLoading || filteredLive.length > 0) && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-mono uppercase tracking-wider text-[#a7f3d0] flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6ee7b7]/40 bg-[#6ee7b7]/[0.14] px-2.5 py-0.5 text-[10px] font-bold text-[#a7f3d0]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4aff8a] animate-pulse" />
                Live
              </span>
              <Sparkles className="h-3.5 w-3.5 text-[#7dd3fc]" />
              Founder Curated Roles
            </h2>
            {!liveLoading && (
              <span className="font-mono text-xs text-white/60">
                {filteredLive.length} active
              </span>
            )}
          </div>

          {liveLoading ? (
            <div className="glass-panel rounded-xl p-4 text-xs font-mono text-[#7dd3fc] border-[#7dd3fc]/20 bg-[#0d2233]/[0.72] animate-pulse">
              Syncing live roles from Zeyloq...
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
                    className="rounded-2xl border border-[#6ee7b7]/30 bg-gradient-to-br from-[#122e3b]/[0.86] via-[#102930]/[0.82] to-[#0c1d28]/[0.86] backdrop-blur-xl p-4 space-y-2.5 shadow-[0_12px_34px_rgba(0,0,0,0.4)] hover:border-[#6ee7b7]/55 transition"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                      <span className="rounded-full border border-[#6ee7b7]/40 bg-[#6ee7b7]/[0.14] px-2 py-0.5 text-[#a7f3d0] uppercase font-bold">
                        {job.tag || mappedType}
                      </span>
                      <span className="text-[#bae6fd] truncate">{job.company}</span>
                    </div>

                    <div className="font-bold text-sm sm:text-base text-[#f0f9ff] leading-snug">
                      {job.role}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {hasValidUrl && (
                        <a
                          href={job.url.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#e6f7f2] to-[#d6edf7] px-3 py-1 text-[11px] font-bold text-[#08202c] hover:brightness-105 transition"
                        >
                          Apply <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      <button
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
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                          saved
                            ? 'border-[#4aff8a]/60 bg-[#4aff8a]/[0.16] text-[#4aff8a]'
                            : 'border-white/25 bg-white/5 text-white/90 hover:bg-white/15'
                        }`}
                      >
                        <Bookmark className="h-3 w-3" />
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
        <h2 className="text-sm font-mono uppercase tracking-wider text-white/75">
          Featured Opportunities
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {filtered.map((item) => {
            const saved = state.kanban.some((k) => k.id === item.id);
            return (
              <div key={item.id} className="glass-panel rounded-xl p-4 space-y-2 border-[#7dd3fc]/20 bg-[#0d1f2e]/[0.78]">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-[#4aff8a] uppercase font-bold">{item.type}</span>
                  <span className="text-white/65">{item.company}</span>
                </div>
                <div className="font-semibold text-sm text-white">{item.title}</div>
                <div className="text-xs text-white/75">{item.meta}</div>
                <button
                  onClick={() => (saved ? removeKanban(item.id) : addOrMoveKanban(item))}
                  className={`mt-1 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                    saved
                      ? 'border-[#4aff8a]/50 bg-[#4aff8a]/15 text-[#4aff8a]'
                      : 'border-white/20 bg-white/5 text-white/85 hover:bg-white/15'
                  }`}
                >
                  <Bookmark className="h-3 w-3" /> {saved ? 'Tracked in Kanban' : 'Save to Kanban (+10 XP)'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5-Stage Kanban Board */}
      <div className="space-y-2">
        <h2 className="text-sm font-mono uppercase tracking-wider text-white/75">
          5-Stage Pipeline · Urgent deadlines sync to Today’s Mission
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {STAGES.map((st) => {
            const items = state.kanban.filter((k) => k.stage === st.key);
            return (
              <div key={st.key} className="glass-panel rounded-xl p-3 space-y-2 min-h-[180px] border-white/15 bg-[#0a1824]/[0.78]">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold" style={{ color: st.color }}>{st.label}</span>
                  <span className="text-white/55">{items.length}</span>
                </div>
                {items.map((k) => {
                  const dl = daysLeft(k.deadline);
                  const intD = daysLeft(k.interviewDate);
                  const isUrgent = (dl !== null && dl >= 0 && dl <= 4) || (intD !== null && intD >= 0 && intD <= 5);
                  return (
                    <div
                      key={k.id}
                      className={`rounded-lg border p-2.5 space-y-2 bg-black/50 ${
                        isUrgent ? 'border-[#ff6b81]/50' : 'border-white/15'
                      }`}
                    >
                      <div className="flex justify-between gap-1">
                        <button
                          onClick={() => setEditing(k)}
                          className="text-left text-xs font-medium leading-tight text-white hover:text-[#4aff8a]"
                        >
                          {k.title}
                        </button>
                        <button onClick={() => removeKanban(k.id)} className="text-white/45 hover:text-[#ff6b81]">
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-white/60">
                        <span>{k.company}</span>
                        {k.priority === 'high' && <span className="text-[#ffd479] font-mono">HIGH</span>}
                      </div>
                      {(dl !== null || intD !== null) && (
                        <div className="flex items-center gap-1 text-[10px] font-mono text-[#ff8fa3]">
                          {isUrgent ? <AlertCircle className="h-3 w-3" /> : <Calendar className="h-3 w-3" />}
                          {intD !== null ? `Interview ${intD === 0 ? 'today' : `in ${intD}d`}` : dl !== null ? `Due ${dl === 0 ? 'today' : `in ${dl}d`}` : ''}
                        </div>
                      )}
                      <select
                        value={k.stage}
                        onChange={(e) => addOrMoveKanban({ ...k, stage: e.target.value as KanbanStage })}
                        className="w-full rounded border border-white/15 bg-black/70 px-1.5 py-1 text-[10px] text-white outline-none"
                      >
                        {STAGES.map((opt) => (
                          <option key={opt.key} value={opt.key}>Move → {opt.label}</option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Details Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="glass-panel w-full max-w-md rounded-2xl p-5 space-y-3 border-white/20 bg-[#0b1b29]/[0.95]">
            <h3 className="font-bold text-base text-white">{editing.title} · {editing.company}</h3>
            <div className="grid gap-2.5 sm:grid-cols-2 text-[11px]">
              <label className="space-y-1 text-white/70">
                <span>Deadline</span>
                <input
                  type="date"
                  value={editing.deadline ?? ''}
                  onChange={(e) => setEditing({ ...editing, deadline: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-black/45 px-2.5 py-1.5 text-white outline-none"
                />
              </label>
              <label className="space-y-1 text-white/70">
                <span>Interview Date</span>
                <input
                  type="date"
                  value={editing.interviewDate ?? ''}
                  onChange={(e) => setEditing({ ...editing, interviewDate: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-black/45 px-2.5 py-1.5 text-white outline-none"
                />
              </label>
              <label className="space-y-1 text-white/70">
                <span>Follow-up Date</span>
                <input
                  type="date"
                  value={editing.followUpDate ?? ''}
                  onChange={(e) => setEditing({ ...editing, followUpDate: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-black/45 px-2.5 py-1.5 text-white outline-none"
                />
              </label>
              <label className="space-y-1 text-white/70">
                <span>Source</span>
                <input
                  value={editing.source ?? ''}
                  onChange={(e) => setEditing({ ...editing, source: e.target.value })}
                  placeholder="LinkedIn / Referral"
                  className="w-full rounded-lg border border-white/15 bg-black/45 px-2.5 py-1.5 text-white outline-none"
                />
              </label>
            </div>
            <label className="block space-y-1 text-[11px] text-white/70">
              <span>Notes</span>
              <textarea
                rows={3}
                value={editing.notes ?? ''}
                onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                placeholder="Referral name, OA link, prep focus..."
                className="w-full rounded-lg border border-white/15 bg-black/45 px-2.5 py-1.5 text-xs text-white outline-none"
              />
            </label>
            <div className="flex justify-end gap-2 pt-1">
              <button onClick={() => setEditing(null)} className="rounded-full border border-white/20 px-3.5 py-1.5 text-xs text-white/75 hover:bg-white/10">
                Close
              </button>
              <button
                onClick={() => {
                  addOrMoveKanban(editing);
                  setEditing(null);
                }}
                className="rounded-full border border-[#4aff8a]/50 bg-[#4aff8a]/20 px-4 py-1.5 text-xs font-mono font-bold text-[#4aff8a] hover:bg-[#4aff8a]/30"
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
