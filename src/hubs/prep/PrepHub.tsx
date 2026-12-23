import React, { useState } from 'react';
import {
  BookOpen,
  Layers,
  MessageSquare,
  Zap,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  ExternalLink,
  Youtube
} from 'lucide-react';

const TAG_LINKS: Record<string, { label: string; url: string }> = {
  OS: { label: 'Love Babbar OS (HI)', url: 'https://www.youtube.com/watch?v=3obEP8eLsCw' },
  DBMS: { label: 'Love Babbar DBMS (HI)', url: 'https://www.youtube.com/watch?v=dl00fOOYLOM' },
  CN: { label: 'Core CS 1-Shot (HI)', url: 'https://www.youtube.com/watch?v=c8lY_qmXxpI' },
  OOP: { label: 'Gate Smashers OOP (HI)', url: 'https://www.youtube.com/watch?v=zCja0Jd52KU' }
};

const QUICK_ONE_SHOTS = [
  { label: 'OS 1-Shot (Babbar)', url: 'https://www.youtube.com/watch?v=3obEP8eLsCw' },
  { label: 'OS Interview Qs (GS)', url: 'https://www.youtube.com/watch?v=h8J7X1cEG4E' },
  { label: 'DBMS 1-Shot (Babbar)', url: 'https://www.youtube.com/watch?v=dl00fOOYLOM' },
  { label: 'DBMS Interview Qs (GS)', url: 'https://www.youtube.com/watch?v=YeYl-s7KAFM' },
  { label: 'All Core CS Notes (GS)', url: 'https://www.gatesmashers.com/resources' }
];

const DUAL_CARDS = [
  { tag: 'OS', q: 'Deadlock & Coffman Conditions', exam: 'Write the 4 necessary conditions (Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait) + RAG diagram and Banker’s Algorithm steps.', interview: 'How does Linux/DB actually prevent deadlocks? Lock ordering, timeouts, and wait-die/wound-wait schemes.' },
  { tag: 'OS', q: 'Process vs Thread & Context Switch', exam: 'Comparison table covering memory space, IPC overhead, PCB vs TCB, and scheduling speed.', interview: 'Why do Node/Go scale I/O without spawning 100k OS threads? Explain event loop / goroutines briefly.' },
  { tag: 'DBMS', q: 'Normalization (1NF → 3NF / BCNF)', exam: 'Functional dependency definitions, partial vs transitive dependency removal, and step-by-step table decomposition.', interview: 'When do real teams intentionally denormalize? Read-heavy dashboards, caching summaries, and avoiding expensive joins.' },
  { tag: 'DBMS', q: 'ACID Properties & Isolation Levels', exam: 'Define Atomicity, Consistency, Isolation, Durability with banking transfer example and dirty/phantom read table.', interview: 'Which isolation level is default in PostgreSQL vs MySQL InnoDB? How do MVCC snapshots avoid read locks?' },
  { tag: 'CN', q: 'TCP 3-Way Handshake & Congestion', exam: 'SYN, SYN-ACK, ACK sequence numbers, state diagram, plus Slow Start & AIMD graph.', interview: 'What actually happens from typing a URL to first pixel? DNS, TCP/TLS, HTTP request, CDN caching.' },
  { tag: 'CN', q: 'HTTP/1.1 vs HTTP/2 vs HTTP/3', exam: 'Compare multiplexing, header compression (HPACK), head-of-line blocking, and underlying transport protocol.', interview: 'Why did HTTP/3 move to QUIC over UDP? Faster mobile handoffs & eliminating TCP packet-loss stalls.' },
  { tag: 'OOP', q: 'Polymorphism & Abstract vs Interface', exam: 'Compile-time (overloading) vs runtime (overriding) with code examples and UML hierarchy.', interview: 'Explain SOLID Dependency Inversion with a real PaymentGateway interface swapped during unit testing.' },
  { tag: 'OOP', q: 'Encapsulation & Memory (Stack vs Heap)', exam: 'Access modifiers table (private/protected/public) and object lifecycle diagram.', interview: 'How do memory leaks still happen in garbage-collected languages like Java/JS? Unremoved listeners & static caches.' }
];

const APTITUDE = [
  { q: 'A train 150m long passes a pole in 15s. Speed in km/h?', opts: ['36 km/h', '40 km/h', '45 km/h', '54 km/h'], ans: 0 },
  { q: 'If 6 devs finish a sprint in 12 days, how many days for 9 devs?', opts: ['6', '8', '9', '10'], ans: 1 },
  { q: 'Simple interest on ₹5,000 at 8% for 3 years?', opts: ['₹1,000', '₹1,200', '₹1,400', '₹1,500'], ans: 1 },
  { q: 'Find next number: 2, 6, 12, 20, 30, ?', opts: ['40', '42', '44', '48'], ans: 1 }
];

const SD_BLOCKS = [
  { name: 'Load Balancer', desc: 'Spreads traffic across healthy app nodes (Round-Robin / Least Connections).' },
  { name: 'Redis Cache', desc: 'Sub-millisecond reads for hot keys; pair with TTL & cache-aside invalidation.' },
  { name: 'Message Queue', desc: 'Decouples slow jobs (emails, PDF gen, video encoding) via Kafka/SQS/BullMQ.' },
  { name: 'DB Read Replicas', desc: 'Offloads heavy SELECT analytics queries away from the primary write node.' },
  { name: 'CDN Edge Cache', desc: 'Serves static JS/images close to Indian/global users to slash latency.' },
  { name: 'Rate Limiter', desc: 'Protects APIs from spam/DDoS using Token Bucket or Sliding Window counters.' }
];

const HR_VAULT = [
  { title: 'Tell me about yourself', star: 'Present (B.Tech CSE, key stack) → Past (1 shipped project with metric) → Future (why this exact role & team).' },
  { title: 'A bug or failure you faced', star: 'Situation (deadline/prod bug) → Task (diagnose fast) → Action (logs + fix + regression test) → Result (uptime saved).' },
  { title: 'Why should we hire you?', star: 'Match 2 skills from JD + prove ownership with a live GitHub/deployed link instead of generic adjectives.' }
];

const READINESS_CHECKS = [
  'Can explain 2 shipped projects end-to-end (architecture + trade-offs)',
  'Revised OS, DBMS, CN & OOP high-frequency Q&As',
  'Comfortable explaining time & space complexity out loud',
  'Prepared 3 concise STAR behavioral stories',
  'Practiced 2–3 mock coding problems under a timer'
];

export const PrepHub: React.FC = () => {
  const [tab, setTab] = useState<'dual' | 'apt' | 'sd' | 'hr' | 'check'>('dual');
  const [mode, setMode] = useState<'exam' | 'interview'>('interview');
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [reviewed, setReviewed] = useState<Record<string, boolean>>({});
  const [checked, setChecked] = useState<boolean[]>([false, false, false, false, false]);

  const reviewedCount = Object.values(reviewed).filter(Boolean).length;
  const readyCount = checked.filter(Boolean).length;

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.28em] text-[#b16dff] uppercase mb-2 flex items-center gap-2">
            <BookOpen className="h-3.5 w-3.5" /> 06 · Prep Bridge
          </p>
          <h1 className="text-3xl md:text-5xl font-black">Exam → Interview Bridge</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { k: 'dual', label: `Core CS (${reviewedCount}/${DUAL_CARDS.length})` },
            { k: 'apt', label: 'Aptitude Lab' },
            { k: 'sd', label: 'System Design' },
            { k: 'hr', label: 'HR STAR Vault' },
            { k: 'check', label: `Readiness (${readyCount}/5)` }
          ].map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k as typeof tab)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${tab === t.k ? 'border-[#b16dff] bg-[#b16dff]/25 text-white' : 'border-white/15 bg-white/5 text-white/75'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-4 border border-[#ff6b81]/30 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#ff9aa9] uppercase mr-1">
          <Youtube className="h-4 w-4" /> Hindi One-Shots:
        </span>
        {QUICK_ONE_SHOTS.map((q) => (
          <a
            key={q.label}
            href={q.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-mono font-semibold text-white hover:border-[#ff6b81]/60 hover:bg-[#ff6b81]/20 transition"
          >
            {q.label} <ExternalLink className="h-3 w-3 opacity-75" />
          </a>
        ))}
      </div>

      {tab === 'dual' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                onClick={() => setMode('exam')}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold ${mode === 'exam' ? 'border-[#ffd479] bg-[#ffd479]/20 text-[#ffd479]' : 'border-white/15 bg-white/5 text-white/75'}`}
              >
                University Exam Mode
              </button>
              <button
                onClick={() => setMode('interview')}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold ${mode === 'interview' ? 'border-[#4aff8a] bg-[#4aff8a]/20 text-[#4aff8a]' : 'border-white/15 bg-white/5 text-white/75'}`}
              >
                Product Interview Mode
              </button>
            </div>
            <span className="font-mono text-xs text-white/70">Tap any card to mark revised</span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {DUAL_CARDS.map((c) => {
              const isRev = Boolean(reviewed[c.q]);
              const link = TAG_LINKS[c.tag];
              return (
                <div
                  key={c.q}
                  onClick={() => setReviewed((r) => ({ ...r, [c.q]: !r[c.q] }))}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setReviewed((r) => ({ ...r, [c.q]: !r[c.q] }));
                    }
                  }}
                  className={`glass-panel rounded-xl p-4 space-y-2 text-left transition cursor-pointer ${isRev ? 'border-[#4aff8a]/45' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono uppercase">
                    <span className="text-[#b16dff] font-bold">{c.tag}</span>
                    <div className="flex items-center gap-2">
                      {link && (
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 rounded-full border border-[#ff6b81]/50 bg-[#ff6b81]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#ffb3bf] hover:bg-[#ff6b81]/30 transition normal-case"
                        >
                          <Youtube className="h-3 w-3" /> {link.label}
                        </a>
                      )}
                      {isRev ? (
                        <span className="inline-flex items-center gap-1 text-[#4aff8a]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Revised
                        </span>
                      ) : (
                        <span className="text-white/50">Tap</span>
                      )}
                    </div>
                  </div>
                  <div className="font-bold text-sm text-white">{c.q}</div>
                  <p className="text-xs text-white/80 leading-relaxed">{mode === 'exam' ? c.exam : c.interview}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'apt' && (
        <div className="grid gap-3 md:grid-cols-2">
          {APTITUDE.map((item, qi) => (
            <div key={item.q} className="glass-panel rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#2cf3ff]">
                <Zap className="h-3.5 w-3.5" /> Quant / Logic #{qi + 1}
              </div>
              <p className="text-sm font-semibold text-white">{item.q}</p>
              <div className="grid grid-cols-2 gap-2">
                {item.opts.map((o, oi) => {
                  const chosen = picked[qi] === oi;
                  const right = oi === item.ans;
                  return (
                    <button
                      key={o}
                      onClick={() => setPicked((p) => ({ ...p, [qi]: oi }))}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        picked[qi] !== undefined && right
                          ? 'border-[#4aff8a] bg-[#4aff8a]/20 text-[#4aff8a]'
                          : chosen && !right
                          ? 'border-[#ff6b81] bg-[#ff6b81]/20 text-[#ff8fa3]'
                          : 'border-white/20 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      {o}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'sd' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SD_BLOCKS.map((b) => (
            <div key={b.name} className="glass-panel rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#2cf3ff]">
                <Layers className="h-4 w-4" /> {b.name}
              </div>
              <p className="text-xs text-white/80 leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'hr' && (
        <div className="grid gap-3 md:grid-cols-3">
          {HR_VAULT.map((h) => (
            <div key={h.title} className="glass-panel rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#ffd479]">
                <MessageSquare className="h-4 w-4" /> {h.title}
              </div>
              <p className="text-xs text-white/80 leading-relaxed">{h.star}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'check' && (
        <div className="glass-panel rounded-2xl p-6 max-w-2xl space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#4aff8a] inline-flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4" /> Interview Readiness Checklist
            </h2>
            <span className="font-mono text-xs text-white/80">{readyCount} / 5 Ready</span>
          </div>
          <div className="space-y-2">
            {READINESS_CHECKS.map((item, idx) => (
              <button
                key={item}
                onClick={() => setChecked((c) => c.map((v, i) => (i === idx ? !v : v)))}
                className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                  checked[idx]
                    ? 'border-[#4aff8a]/50 bg-[#4aff8a]/12 text-white'
                    : 'border-white/15 bg-black/40 text-white/85 hover:bg-white/5'
                }`}
              >
                {checked[idx] ? (
                  <CheckCircle2 className="h-4 w-4 text-[#4aff8a] shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-white/40 shrink-0" />
                )}
                <span className={checked[idx] ? 'line-through opacity-80' : ''}>{item}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PrepHub;
