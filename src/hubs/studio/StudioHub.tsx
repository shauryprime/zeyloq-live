import React, { useEffect, useMemo, useState } from 'react';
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
  BookOpen,
  Copy,
  Check,
  Search,
  FileText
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
  resumeBullets: string[];
  fallbackResource?: { kind: 'youtube' | 'guide'; label: string; url: string };
}

const STEPS_STORAGE_KEY = 'zeyloq_studio_steps_v1';

const BLUEPRINTS: Blueprint[] = [
  {
    id: 'bp1',
    title: 'Campus Placement Tracker',
    level: 'Beginner',
    estHours: '10–12h',
    portfolioValue: 'High',
    stack: ['React', 'Supabase', 'Tailwind'],
    summary: 'Track drives, eligibility, OA dates & reminders.',
    schema: 'drives(id, company, ctc, cutoff, deadline)\napps(id, user_id, drive_id, status)',
    apis: ['GET /drives', 'POST /apps', 'PATCH /apps/:id'],
    resumeBullets: [
      'Built a campus placement tracker with React and Supabase managing drives, eligibility cutoffs, and application statuses.',
      'Implemented deadline filters and optimistic status updates to eliminate missed OA/interview rounds.'
    ]
  },
  {
    id: 'bp2',
    title: 'Expense Split Ledger',
    level: 'Beginner',
    estHours: '12–15h',
    portfolioValue: 'High',
    stack: ['React', 'Node', 'PostgreSQL'],
    summary: 'Hostel bills with greedy minimum-cash-flow settlement.',
    schema: 'groups(id, name)\nexpenses(id, group_id, payer_id, amount)\nsplits(expense_id, user_id, share)',
    apis: ['POST /expenses', 'GET /groups/:id/settle'],
    resumeBullets: [
      'Engineered a group expense splitter using a greedy minimum-cash-flow algorithm to reduce settlement transactions.',
      'Designed normalized PostgreSQL tables for groups, expenses, and per-member splits with REST APIs.'
    ]
  },
  {
    id: 'bp3',
    title: 'URL Shortener + Analytics',
    level: 'Intermediate',
    estHours: '14–18h',
    portfolioValue: 'Very High',
    stack: ['Go/Node', 'Redis', 'Postgres'],
    summary: 'Base62 short codes with click geo/device stats.',
    schema: 'links(code, target_url, clicks, expires_at)\nclicks(id, code, ua, ts)',
    apis: ['POST /links', 'GET /:code', 'GET /links/:code/stats'],
    resumeBullets: [
      'Built a Base62 URL shortener with Redis caching for low-latency redirects and expiration handling.',
      'Added real-time analytics tracking click counts, user-agent breakdown, and referrer metrics.'
    ]
  },
  {
    id: 'bp4',
    title: 'AI PDF Quiz Generator',
    level: 'Intermediate',
    estHours: '16–20h',
    portfolioValue: 'Standout',
    stack: ['React', 'FastAPI', 'LLM API'],
    summary: 'Upload syllabus notes, auto-generate timed MCQs.',
    schema: 'docs(id, title, pages)\nquizzes(id, doc_id, items_json, score)',
    apis: ['POST /upload', 'POST /generate-quiz'],
    resumeBullets: [
      'Created an AI study tool converting uploaded PDF notes into timed MCQ quizzes via FastAPI and structured LLM outputs.',
      'Built instant scorecards and topic-wise review states for exam revision workflows.'
    ]
  },
  {
    id: 'bp5',
    title: 'Real-Time Code Collab Room',
    level: 'Advanced',
    estHours: '25–30h',
    portfolioValue: 'Standout',
    stack: ['React', 'WebSockets', 'CRDT'],
    summary: 'Shared editor with live cursors and chat.',
    schema: 'rooms(id, lang, snapshot, updated_at)',
    apis: ['WS /room/:id', 'POST /room'],
    resumeBullets: [
      'Architected a real-time collaborative coding room using WebSockets with shared state sync and live presence.',
      'Persisted room snapshots and added language switching with low-latency room chat.'
    ]
  },
  {
    id: 'bp6',
    title: 'Smart Queue / Canteen App',
    level: 'Intermediate',
    estHours: '15–18h',
    portfolioValue: 'Very High',
    stack: ['React', 'Node', 'UPI'],
    summary: 'Live token queue to beat lunch rush.',
    schema: 'items(id, name, price, stock)\norders(id, token_no, status)',
    apis: ['POST /orders', 'PATCH /orders/:id/ready'],
    resumeBullets: [
      'Developed a live token-queue ordering app reducing peak canteen wait friction with real-time order status updates.',
      'Implemented stock-aware menu items and sequential token fulfillment APIs.'
    ]
  },
  {
    id: 'bp7',
    title: 'API Rate Limiter Middleware',
    level: 'Advanced',
    estHours: '12–16h',
    portfolioValue: 'Standout',
    stack: ['Node/Go', 'Redis'],
    summary: 'Token-bucket & sliding-window limiter benchmarked.',
    schema: 'rate:{key} -> count + TTL in Redis',
    apis: ['USE /limiter', 'GET /metrics'],
    resumeBullets: [
      'Implemented pluggable token-bucket and sliding-window rate limiters backed by Redis atomic scripts.',
      'Exposed live /metrics counters and verified 429 behavior under burst load tests.'
    ]
  },
  {
    id: 'bp8',
    title: 'Resume JD Match Scanner',
    level: 'Beginner',
    estHours: '8–10h',
    portfolioValue: 'High',
    stack: ['TypeScript', 'Browser-only'],
    summary: 'Private client-side keyword diff & verb audit.',
    schema: 'versions(id, name, content_json)',
    apis: ['Local compute — zero upload'],
    resumeBullets: [
      'Built a privacy-first TypeScript resume scanner comparing skills against job descriptions with zero server uploads.',
      'Added weak-verb detection and missing-keyword checklists to boost ATS match scores.'
    ]
  },
  {
    id: 'bp9',
    title: 'Multi-Tenant SaaS Boilerplate',
    level: 'Advanced',
    estHours: '24–30h',
    portfolioValue: 'Standout',
    stack: ['Next.js', 'Supabase RLS'],
    summary: 'Auth, org invites, role checks & audit logs.',
    schema: 'orgs(id, slug)\nmembers(org_id, user_id, role)\naudit(id, action, ts)',
    apis: ['POST /orgs', 'POST /invites'],
    resumeBullets: [
      'Engineered a multi-tenant SaaS starter enforcing strict tenant isolation with Supabase Row Level Security (RLS).',
      'Added role-based member invites and immutable audit logging across organization actions.'
    ]
  },
  {
    id: 'bp10',
    title: 'Habit + Exam Mode Planner',
    level: 'Beginner',
    estHours: '8–12h',
    portfolioValue: 'High',
    stack: ['React', 'LocalStorage/Cloud'],
    summary: 'Pause streaks gracefully during university exams.',
    schema: 'habits(id, title, paused)\nlogs(habit_id, day, done)',
    apis: ['GET /today', 'POST /toggle'],
    resumeBullets: [
      'Designed a student-first habit tracker featuring an Exam Mode toggle that pauses streaks without penalty.',
      'Built responsive mobile cards and local persistence for instant zero-latency check-ins.'
    ]
  },
  {
    id: 'bp11',
    title: 'Kanban Job Application CRM',
    level: 'Beginner',
    estHours: '10–14h',
    portfolioValue: 'High',
    stack: ['React', 'TypeScript', 'Supabase'],
    summary: 'Drag/move roles across Saved → Applied → OA → Offer.',
    schema: 'applications(id, user_id, company, role, stage, url, applied_at)',
    apis: ['GET /applications', 'POST /applications', 'PATCH /applications/:id'],
    resumeBullets: [
      'Created a full-stack Kanban CRM for job hunting with stage transitions, recruiter notes, and follow-up dates.',
      'Added instant search and stage-count analytics to track funnel conversion.'
    ],
    fallbackResource: {
      kind: 'youtube',
      label: 'Chai aur Code React',
      url: 'https://www.youtube.com/watch?v=FxgM9k1rg0Q'
    }
  },
  {
    id: 'bp12',
    title: 'E-Commerce + UPI/Stripe Checkout',
    level: 'Intermediate',
    estHours: '18–22h',
    portfolioValue: 'Very High',
    stack: ['React', 'Node', 'PostgreSQL'],
    summary: 'Catalog, cart state, webhook-verified order creation.',
    schema: 'products(id, title, price, stock)\norders(id, user_id, total, status, payment_ref)',
    apis: ['GET /products', 'POST /checkout', 'POST /webhooks/payment'],
    resumeBullets: [
      'Built an end-to-end e-commerce store with persistent cart, atomic stock checks, and webhook-verified orders.',
      'Implemented order history views and admin inventory management.'
    ],
    fallbackResource: {
      kind: 'youtube',
      label: 'Apna College JS',
      url: 'https://www.youtube.com/watch?v=VlPiVmYuoqw'
    }
  },
  {
    id: 'bp13',
    title: 'RAG Docs Chatbot (Hindi/EN)',
    level: 'Intermediate',
    estHours: '16–20h',
    portfolioValue: 'Standout',
    stack: ['React', 'FastAPI', 'pgvector'],
    summary: 'Chunk markdown/PDF docs and answer with source citations.',
    schema: 'chunks(id, doc_id, content, embedding vector(1536))',
    apis: ['POST /ingest', 'POST /ask'],
    resumeBullets: [
      'Built a Retrieval-Augmented Generation (RAG) chatbot indexing technical docs in PostgreSQL pgvector with source citations.',
      'Added bilingual Hindi/English querying with cosine similarity top-k retrieval.'
    ],
    fallbackResource: {
      kind: 'guide',
      label: 'Supabase AI Guide',
      url: 'https://supabase.com/docs/guides/ai'
    }
  },
  {
    id: 'bp14',
    title: 'Distributed Log Aggregator',
    level: 'Advanced',
    estHours: '22–28h',
    portfolioValue: 'Standout',
    stack: ['Node/Go', 'Redis', 'Postgres'],
    summary: 'Ingest structured JSON logs with level filters & alerts.',
    schema: 'logs(id, service, level, message, meta_json, created_at)',
    apis: ['POST /ingest', 'GET /logs?service=&level='],
    resumeBullets: [
      'Developed a high-throughput structured log ingestion pipeline with buffered batch writes and indexed filtering.',
      'Added error-spike alerts and service health summaries.'
    ],
    fallbackResource: {
      kind: 'guide',
      label: 'System Design',
      url: 'https://roadmap.sh/system-design'
    }
  }
];

const TWISTS = [
  'Add offline-first sync with queued retries.',
  'Enforce strict keyboard navigation (0 mouse needed).',
  'Add CSV/JSON export with clean timestamps.',
  'Add rate limiting (30 req/min) & error toast states.',
  'Support bilingual EN/HI toggle across all labels.',
  'Benchmark & reduce initial load under 150 KB gzipped.',
  'Write a crisp README with architecture diagram + demo GIF.'
];

const WORKFLOW_STEPS = ['BUILD', 'DOCUMENT', 'DEPLOY', 'ADD TO PORTFOLIO'] as const;

export const StudioHub: React.FC = () => {
  const { state, addStudioSubmission } = useZeyloq();
  const [selectedId, setSelectedId] = useState(BLUEPRINTS[0].id);
  const [levelFilter, setLevelFilter] = useState<'All' | Blueprint['level']>('All');
  const [searchQ, setSearchQ] = useState('');
  const [twist, setTwist] = useState(TWISTS[0]);
  const [repoUrl, setRepoUrl] = useState('');
  const [copiedKey, setCopiedKey] = useState<'schema' | 'resume' | null>(null);
  const [stepsDone, setStepsDone] = useState<Record<string, boolean[]>>(() => {
    try {
      const raw = localStorage.getItem(STEPS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean[]>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STEPS_STORAGE_KEY, JSON.stringify(stepsDone));
    } catch {
      // ignore storage quota errors
    }
  }, [stepsDone]);

  const filteredBlueprints = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return BLUEPRINTS.filter((item) => {
      if (levelFilter !== 'All' && item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.stack.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [levelFilter, searchQ]);

  const bp = BLUEPRINTS.find((b) => b.id === selectedId) ?? BLUEPRINTS[0];
  const bpRes = BLUEPRINT_RESOURCES[bp.id] ?? bp.fallbackResource;
  const currentSteps = stepsDone[bp.id] ?? [false, false, false, false];
  const stepPct = Math.round((currentSteps.filter(Boolean).length / 4) * 100);

  const toggleStep = (idx: number) => {
    setStepsDone((prev) => {
      const next = [...(prev[bp.id] ?? [false, false, false, false])];
      next[idx] = !next[idx];
      return { ...prev, [bp.id]: next };
    });
  };

  const handleCopy = (kind: 'schema' | 'resume', text: string) => {
    void navigator.clipboard?.writeText(text);
    setCopiedKey(kind);
    setTimeout(() => setCopiedKey(null), 1600);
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
          <p className="font-mono text-xs tracking-[0.28em] text-[#6ee7b7] uppercase mb-2 flex items-center gap-2">
            <Hammer className="h-3.5 w-3.5" /> 04 · Project Studio
          </p>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight">
            {BLUEPRINTS.length} Build Blueprints + Resume Bullets
          </h1>
          <p className="text-sm text-white/75 mt-2">
            Real database schemas, APIs, copy-paste resume points & free{' '}
            <span className="text-[#ff9aa9] font-semibold">Hindi YT</span> /{' '}
            <span className="text-[#7dd3fc] font-semibold">Docs</span> links.
          </p>
        </div>
        <button
          onClick={() => setTwist(TWISTS[Math.floor(Math.random() * TWISTS.length)])}
          className="inline-flex items-center gap-2 rounded-full border border-[#6ee7b7]/45 bg-[#6ee7b7]/[0.15] px-4 py-2 text-xs font-semibold text-[#a7f3d0] hover:bg-[#6ee7b7]/25 transition"
        >
          <Shuffle className="h-3.5 w-3.5" /> Twist Generator
        </button>
      </div>

      {/* Connected Workflow Strip */}
      <div className="glass-panel rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="text-[#6ee7b7] font-bold uppercase tracking-wider">
          Workflow Context
        </span>
        <span className="text-slate-100/[0.88]">
          Practice logic in <strong className="text-white">DSA Arena</strong> → ship proof here → paste bullets in <strong className="text-white">Resume &amp; ATS</strong>.
        </span>
      </div>

      <div className="rounded-xl border border-[#ffd479]/25 bg-[#123147]/[0.72] backdrop-blur-xl px-4 py-3 text-xs text-white/90 flex flex-wrap items-center gap-2">
        <span className="font-mono font-bold text-[#ffd479] uppercase">Active Twist:</span> {twist}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[210px]">
          <Search className="h-4 w-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="Search by project, React, Redis, FastAPI..."
            className="w-full rounded-xl border border-white/15 bg-[#0f293d]/[0.72] backdrop-blur-xl pl-10 pr-3.5 py-2 text-sm text-white placeholder:text-white/45 outline-none focus:border-[#6ee7b7]/60"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => setLevelFilter(lvl)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                levelFilter === lvl
                  ? 'border-[#6ee7b7]/60 bg-[#6ee7b7]/[0.18] text-[#e6f7f2]'
                  : 'border-white/15 bg-[#0f293d]/[0.64] text-white/70 hover:bg-white/10'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="space-y-2 lg:col-span-2 max-h-[600px] overflow-y-auto pr-1">
          {filteredBlueprints.length === 0 ? (
            <div className="rounded-xl border border-white/15 bg-[#0f293d]/[0.72] p-6 text-center text-xs text-white/55 font-mono">
              No blueprints match your filter.
            </div>
          ) : (
            filteredBlueprints.map((item) => {
              const submitted = state.studioSubmissions.some((s) => s.blueprintId === item.id);
              const doneSteps = (stepsDone[item.id] ?? []).filter(Boolean).length;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full rounded-xl border p-3.5 text-left transition ${
                    selectedId === item.id
                      ? 'border-[#6ee7b7]/70 bg-[#6ee7b7]/[0.14]'
                      : 'border-white/15 bg-[#14354e]/[0.66] hover:bg-white/[0.08]'
                  }`}
                >
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-[#6ee7b7] font-bold">{item.level}</span>
                    <span className="text-white/60">
                      {item.estHours} {doneSteps > 0 ? `· ${doneSteps}/4` : ''}
                    </span>
                  </div>
                  <div className="mt-1 font-bold text-sm flex items-center gap-1.5 text-white">
                    {submitted && <CheckCircle2 className="h-3.5 w-3.5 text-[#6ee7b7]" />}
                    {item.title}
                  </div>
                  <div className="text-xs text-white/65 mt-0.5">{item.stack.join(' · ')}</div>
                </button>
              );
            })
          )}
        </div>

        <div className="rounded-2xl border border-[#7dd3fc]/20 bg-[#123147]/[0.72] backdrop-blur-xl p-5 lg:col-span-3 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="text-[#6ee7b7] font-bold uppercase">{bp.level}</span>
                <span className="inline-flex items-center gap-1 text-[#7dd3fc]">
                  <Clock className="h-3.5 w-3.5" /> {bp.estHours}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#ffd479]/40 bg-[#ffd479]/[0.12] px-2 py-0.5 text-[#ffd479]">
                  <Sparkles className="h-3 w-3" /> {bp.portfolioValue}
                </span>
              </div>
              <h2 className="text-2xl font-black mt-1 text-white">{bp.title}</h2>
              <p className="text-sm text-white/80 mt-1">{bp.summary}</p>
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0">
              <span className="font-mono text-xs font-bold text-[#6ee7b7]">{stepPct}% shipped</span>
              {bpRes && (
                <a
                  href={bpRes.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-mono font-bold transition ${
                    bpRes.kind === 'youtube'
                      ? 'border-[#ff6b81]/55 bg-[#ff6b81]/20 text-[#ffb3bf] hover:bg-[#ff6b81]/30'
                      : 'border-[#7dd3fc]/50 bg-[#7dd3fc]/[0.18] text-[#bae6fd] hover:bg-[#7dd3fc]/30'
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
              <div
                className="h-full bg-gradient-to-r from-[#6ee7b7] to-[#7dd3fc] transition-all"
                style={{ width: `${stepPct}%` }}
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {WORKFLOW_STEPS.map((label, idx) => {
                const done = currentSteps[idx];
                return (
                  <button
                    key={label}
                    onClick={() => toggleStep(idx)}
                    className={`rounded-xl border px-2.5 py-2 text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition ${
                      done
                        ? 'border-[#6ee7b7]/60 bg-[#10b981]/20 text-[#6ee7b7]'
                        : 'border-white/15 bg-[#0f293d]/[0.64] text-white/75 hover:border-white/30'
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
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#7dd3fc]">
                <Database className="h-3.5 w-3.5" /> Database Schema
              </div>
              <button
                onClick={() => handleCopy('schema', bp.schema)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-xs font-mono text-white/75 hover:bg-white/15 transition"
              >
                {copiedKey === 'schema' ? <Check className="h-3 w-3 text-[#6ee7b7]" /> : <Copy className="h-3 w-3" />}
                {copiedKey === 'schema' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="rounded-xl border border-white/15 bg-[#0d2436]/[0.74] p-3 text-xs font-mono text-[#6ee7b7] overflow-x-auto whitespace-pre-wrap">
              {bp.schema}
            </pre>
          </div>

          <div>
            <div className="text-xs font-mono font-bold uppercase text-[#c4b5fd] mb-1.5">Core API Endpoints</div>
            <div className="flex flex-wrap gap-2">
              {bp.apis.map((api) => (
                <code
                  key={api}
                  className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-mono text-white"
                >
                  {api}
                </code>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#ffd479]">
                <FileText className="h-3.5 w-3.5" /> Ready Resume Bullets
              </div>
              <button
                onClick={() => handleCopy('resume', bp.resumeBullets.map((b) => `• ${b}`).join('\n'))}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-xs font-mono text-white/75 hover:bg-white/15 transition"
              >
                {copiedKey === 'resume' ? <Check className="h-3 w-3 text-[#6ee7b7]" /> : <Copy className="h-3 w-3" />}
                {copiedKey === 'resume' ? 'Copied' : 'Copy Bullets'}
              </button>
            </div>
            <ul className="space-y-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-white/85 list-disc pl-6">
              {bp.resumeBullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </div>

          <form onSubmit={handleSubmit} className="pt-2 flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="Paste GitHub / Live URL to log (+40 XP)..."
              className="flex-1 rounded-xl border border-white/15 bg-[#0f293d]/[0.74] px-3.5 py-2 text-sm text-white outline-none focus:border-[#6ee7b7]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6ee7b7] via-[#5eead4] to-[#38bdf8] px-4 py-2 text-sm font-extrabold text-[#06202b] hover:brightness-105 transition"
            >
              <Send className="h-3.5 w-3.5" /> Log Build
            </button>
          </form>

          {state.studioSubmissions.length > 0 && (
            <div className="pt-2 border-t border-white/15 space-y-1.5">
              <div className="text-xs font-mono font-bold text-white/65 uppercase">Your Logged Builds</div>
              {state.studioSubmissions.slice(0, 4).map((s) => (
                <div key={s.id} className="flex justify-between text-xs bg-white/5 rounded-lg px-3 py-1.5">
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#7dd3fc] hover:underline truncate max-w-[75%]"
                  >
                    {s.url}
                  </a>
                  <span className="text-white/60 font-mono">{s.date}</span>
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
