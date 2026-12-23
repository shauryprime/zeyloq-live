import React, { useState } from 'react';
import {
  Hammer,
  Shuffle,
  Database,
  Send,
  CheckCircle2,
  Circle,
  Clock,
  Sparkles,
  ExternalLink,
  Youtube,
  BookOpen
} from 'lucide-react';
import { useZeyloq } from '../../core/store';
import { BLUEPRINT_RESOURCES } from '../../core/learningLinks';

interface Blueprint {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  estHours: string;
  portfolioValue: 'High' | 'Very High' | 'Standout';
  stack: string[];
  summary: string;
  schema: string;
  apis: string[];
}

const BLUEPRINTS: Blueprint[] = [
  { id: 'bp1', title: 'Campus Placement Tracker', level: 'Beginner', estHours: '10–12h', portfolioValue: 'High', stack: ['React', 'Supabase', 'Tailwind'], summary: 'Track drives, eligibility, OA dates & reminders.', schema: 'drives(id, company, ctc, cutoff, deadline)\napps(id, user_id, drive_id, status)', apis: ['GET /drives', 'POST /apps', 'PATCH /apps/:id'] },
  { id: 'bp2', title: 'Expense Split Ledger', level: 'Beginner', estHours: '12–15h', portfolioValue: 'High', stack: ['React', 'Node', 'PostgreSQL'], summary: 'Hostel bills with greedy minimum-cash-flow settlement.', schema: 'groups(id, name)\nexpenses(id, group_id, payer_id, amount)\nsplits(expense_id, user_id, share)', apis: ['POST /expenses', 'GET /groups/:id/settle'] },
  { id: 'bp3', title: 'URL Shortener + Analytics', level: 'Intermediate', estHours: '14–18h', portfolioValue: 'Very High', stack: ['Go/Node', 'Redis', 'Postgres'], summary: 'Base62 short codes with click geo/device stats.', schema: 'links(code, target_url, clicks, expires_at)\nclicks(id, code, ua, ts)', apis: ['POST /links', 'GET /:code', 'GET /links/:code/stats'] },
  { id: 'bp4', title: 'AI PDF Quiz Generator', level: 'Intermediate', estHours: '16–20h', portfolioValue: 'Standout', stack: ['React', 'FastAPI', 'LLM API'], summary: 'Upload syllabus notes, auto-generate timed MCQs.', schema: 'docs(id, title, pages)\nquizzes(id, doc_id, items_json, score)', apis: ['POST /upload', 'POST /generate-quiz'] },
  { id: 'bp5', title: 'Real-Time Code Collab Room', level: 'Advanced', estHours: '25–30h', portfolioValue: 'Standout', stack: ['React', 'WebSockets', 'CRDT'], summary: 'Shared editor with live cursors and chat.', schema: 'rooms(id, lang, snapshot, updated_at)', apis: ['WS /room/:id', 'POST /room'] },
  { id: 'bp6', title: 'Smart Queue / Canteen App', level: 'Intermediate', estHours: '15–18h', portfolioValue: 'Very High', stack: ['React', 'Node', 'Stripe/UPI'], summary: 'Live token queue to beat lunch rush.', schema: 'items(id, name, price, stock)\norders(id, token_no, status)', apis: ['POST /orders', 'PATCH /orders/:id/ready'] },
  { id: 'bp7', title: 'API Rate Limiter Middleware', level: 'Advanced', estHours: '12–16h', portfolioValue: 'Standout', stack: ['Node/Go', 'Redis'], summary: 'Token-bucket & sliding-window limiter benchmarked.', schema: 'rate:{key} -> count + TTL in Redis', apis: ['USE /limiter', 'GET /metrics'] },
  { id: 'bp8', title: 'Resume JD Match Scanner', level: 'Beginner', estHours: '8–10h', portfolioValue: 'High', stack: ['TypeScript', 'Browser-only'], summary: 'Private client-side keyword diff & verb audit.', schema: 'versions(id, name, content_json)', apis: ['Local compute — zero upload'] },
  { id: 'bp9', title: 'Multi-Tenant SaaS Boilerplate', level: 'Advanced', estHours: '24–30h', portfolioValue: 'Standout', stack: ['Next.js', 'Supabase RLS'], summary: 'Auth, org invites, role checks & audit logs.', schema: 'orgs(id, slug)\nmembers(org_id, user_id, role)\naudit(id, action, ts)', apis: ['POST /orgs', 'POST /invites'] },
  { id: 'bp10', title: 'Habit + Exam Mode Planner', level: 'Beginner', estHours: '8–12h', portfolioValue: 'High', stack: ['React', 'LocalStorage/Cloud'], summary: 'Pause streaks gracefully during university exams.', schema: 'habits(id, title, paused)\nlogs(habit_id, day, done)', apis: ['GET /today', 'POST /toggle'] }
];

const TWISTS = [
  'Add offline-first sync with queued retries.',
  'Enforce strict keyboard navigation (0 mouse needed).',
  'Add CSV/JSON export with clean timestamps.',
  'Add rate limiting (30 req/min) & error toast states.',
  'Support bilingual EN/HI toggle across all labels.',
  'Benchmark & reduce initial load under 150 KB gzipped.'
];

const WORKFLOW_STEPS = ['BUILD', 'DOCUMENT', 'DEPLOY', 'ADD TO PORTFOLIO'] as const;

export const StudioHub: React.FC = () => {
  const { state, addStudioSubmission } = useZeyloq();
  const [selectedId, setSelectedId] = useState(BLUEPRINTS[0].id);
  const [twist, setTwist] = useState(TWISTS[0]);
  const [repoUrl, setRepoUrl] = useState('');
  const [stepsDone, setStepsDone] = useState<Record<string, boolean[]>>({});

  const bp = BLUEPRINTS.find((b) => b.id === selectedId) ?? BLUEPRINTS[0];
  const bpRes = BLUEPRINT_RESOURCES[bp.id];
  const currentSteps = stepsDone[bp.id] ?? [false, false, false, false];
  const stepPct = Math.round((currentSteps.filter(Boolean).length / 4) * 100);

  const toggleStep = (idx: number) => {
    setStepsDone((prev) => {
      const next = [...(prev[bp.id] ?? [false, false, false, false])];
      next[idx] = !next[idx];
      return { ...prev, [bp.id]: next };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl.trim()) return;
    addStudioSubmission(bp.id, repoUrl.trim());
    setRepoUrl('');
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.28em] text-[#4aff8a] uppercase mb-2 flex items-center gap-2">
            <Hammer className="h-3.5 w-3.5" /> 04 · Project Studio
          </p>
          <h1 className="text-3xl md:text-5xl font-black">10 Build Blueprints + Links</h1>
          <p className="text-sm text-white/75 mt-2">
            Real database schemas, endpoints, twist prompts, and free <span className="text-[#ff9aa9] font-semibold">Hindi YT</span> / <span className="text-[#2cf3ff] font-semibold">Docs</span> links.
          </p>
        </div>
        <button
          onClick={() => setTwist(TWISTS[Math.floor(Math.random() * TWISTS.length)])}
          className="inline-flex items-center gap-2 rounded-full border border-[#4aff8a]/50 bg-[#4aff8a]/15 px-4 py-2 text-xs font-semibold text-[#4aff8a] hover:bg-[#4aff8a]/25"
        >
          <Shuffle className="h-3.5 w-3.5" /> Twist Generator
        </button>
      </div>

      <div className="glass-panel rounded-xl px-4 py-3 text-xs text-white/90 flex items-center gap-2">
        <span className="font-mono font-bold text-[#ffd479] uppercase">Active Twist:</span> {twist}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="space-y-2 lg:col-span-2 max-h-[560px] overflow-y-auto pr-1">
          {BLUEPRINTS.map((item) => {
            const submitted = state.studioSubmissions.some((s) => s.blueprintId === item.id);
            return (
              <button
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`w-full rounded-xl border p-3.5 text-left transition ${
                  selectedId === item.id
                    ? 'border-[#4aff8a] bg-[#4aff8a]/12'
                    : 'border-white/15 bg-white/[0.04] hover:bg-white/[0.08]'
                }`}
              >
                <div className="flex justify-between text-[11px] font-mono">
                  <span className="text-[#4aff8a] font-bold">{item.level}</span>
                  <span className="text-white/65">{item.estHours}</span>
                </div>
                <div className="mt-1 font-bold text-sm flex items-center gap-1.5 text-white">
                  {submitted && <CheckCircle2 className="h-3.5 w-3.5 text-[#4aff8a]" />}
                  {item.title}
                </div>
                <div className="text-[11px] text-white/65 mt-0.5">{item.stack.join(' · ')}</div>
              </button>
            );
          })}
        </div>

        <div className="glass-panel rounded-2xl p-5 lg:col-span-3 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="text-[#4aff8a] font-bold uppercase">{bp.level}</span>
                <span className="inline-flex items-center gap-1 text-[#2cf3ff]">
                  <Clock className="h-3.5 w-3.5" /> {bp.estHours}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#ffd479]/40 bg-[#ffd479]/10 px-2 py-0.5 text-[#ffd479]">
                  <Sparkles className="h-3 w-3" /> {bp.portfolioValue}
                </span>
              </div>
              <h2 className="text-2xl font-black mt-1 text-white">{bp.title}</h2>
              <p className="text-sm text-white/80 mt-1">{bp.summary}</p>
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0">
              <span className="font-mono text-xs font-bold text-[#4aff8a]">{stepPct}% shipped</span>
              {bpRes && (
                <a
                  href={bpRes.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-mono font-bold transition ${
                    bpRes.kind === 'youtube'
                      ? 'border-[#ff6b81]/55 bg-[#ff6b81]/20 text-[#ffb3bf] hover:bg-[#ff6b81]/30'
                      : 'border-[#2cf3ff]/50 bg-[#2cf3ff]/20 text-[#7df9ff] hover:bg-[#2cf3ff]/30'
                  }`}
                >
                  {bpRes.kind === 'youtube' ? (
                    <Youtube className="h-3.5 w-3.5" />
                  ) : (
                    <BookOpen className="h-3.5 w-3.5" />
                  )}
                  {bpRes.label} <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#4aff8a] to-[#2cf3ff] transition-all" style={{ width: `${stepPct}%` }} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {WORKFLOW_STEPS.map((label, idx) => {
                const done = currentSteps[idx];
                return (
                  <button
                    key={label}
                    onClick={() => toggleStep(idx)}
                    className={`rounded-xl border px-2.5 py-2 text-[11px] font-mono font-bold flex items-center justify-center gap-1.5 transition ${
                      done
                        ? 'border-[#4aff8a]/60 bg-[#4aff8a]/20 text-[#4aff8a]'
                        : 'border-white/15 bg-black/40 text-white/75 hover:border-white/30'
                    }`}
                  >
                    {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#2cf3ff]">
              <Database className="h-3.5 w-3.5" /> Database Schema
            </div>
            <pre className="rounded-xl border border-white/15 bg-black/65 p-3 text-xs font-mono text-[#4aff8a] overflow-x-auto whitespace-pre-wrap">
              {bp.schema}
            </pre>
          </div>

          <div>
            <div className="text-xs font-mono font-bold uppercase text-[#b16dff] mb-1.5">Core API Endpoints</div>
            <div className="flex flex-wrap gap-2">
              {bp.apis.map((api) => (
                <code key={api} className="rounded-lg border border-white/20 bg-white/5 px-2.5 py-1 text-xs font-mono text-white">
                  {api}
                </code>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="pt-2 flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="Paste GitHub / Live URL to log (+40 XP)..."
              className="flex-1 rounded-xl border border-white/20 bg-black/60 px-3.5 py-2 text-sm outline-none focus:border-[#4aff8a]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4aff8a] px-4 py-2 text-sm font-bold text-black hover:brightness-110"
            >
              <Send className="h-3.5 w-3.5" /> Log Build
            </button>
          </form>

          {state.studioSubmissions.length > 0 && (
            <div className="pt-2 border-t border-white/15 space-y-1.5">
              <div className="text-xs font-mono font-bold text-white/65 uppercase">Your Logged Builds</div>
              {state.studioSubmissions.slice(0, 4).map((s) => (
                <div key={s.id} className="flex justify-between text-xs bg-white/5 rounded-lg px-3 py-1.5">
                  <a href={s.url} target="_blank" rel="noreferrer" className="text-[#2cf3ff] hover:underline truncate max-w-[75%]">
                    {s.url}
                  </a>
                  <span className="text-white/65 font-mono">{s.date}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudioHub;
