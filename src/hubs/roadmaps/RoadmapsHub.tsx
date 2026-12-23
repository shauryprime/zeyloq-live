import React, { useEffect, useMemo, useState } from 'react';
import {
  GitBranch,
  CheckCircle2,
  Circle,
  StickyNote,
  ArrowRight,
  Clock,
  ExternalLink,
  Youtube,
  BookOpen
} from 'lucide-react';
import { useZeyloq } from '../../core/store';
import { getNodeResource } from '../../core/learningLinks';

interface Track {
  id: string;
  name: string;
  phases: { title: string; nodes: string[] }[];
}

const TRACKS: Track[] = [
  {
    id: 'fs',
    name: 'Full-Stack Web',
    phases: [
      { title: 'Phase 1 · Foundations', nodes: ['HTML5 Semantic', 'Modern CSS / Flex', 'JavaScript ES6+', 'Git & GitHub'] },
      { title: 'Phase 2 · Frontend', nodes: ['React Hooks', 'TypeScript Basics', 'Tailwind CSS', 'State Management'] },
      { title: 'Phase 3 · Backend', nodes: ['Node & Express', 'REST APIs', 'PostgreSQL & SQL', 'JWT Auth'] },
      { title: 'Phase 4 · Ship', nodes: ['Docker Basics', 'Testing (Vitest)', 'Vercel/Cloud Deploy', 'CI/CD Pipeline'] }
    ]
  },
  {
    id: 'ai',
    name: 'AI / GenAI',
    phases: [
      { title: 'Phase 1 · Python Core', nodes: ['Python Clean Code', 'NumPy & Pandas', 'Stats & Probability', 'SQL Basics'] },
      { title: 'Phase 2 · ML Core', nodes: ['Linear/Log Reg', 'Trees & XGBoost', 'Model Eval Metrics', 'Feature Eng.'] },
      { title: 'Phase 3 · Deep & LLM', nodes: ['PyTorch Basics', 'Transformers Intro', 'Embeddings & RAG', 'Prompt Evals'] },
      { title: 'Phase 4 · Deploy', nodes: ['FastAPI Serving', 'Vector DBs', 'Latency & Cost', 'Portfolio Case Study'] }
    ]
  },
  {
    id: 'dsa',
    name: 'DSA Placement',
    phases: [
      { title: 'Phase 1 · Linear', nodes: ['Arrays & Hashing', 'Two Pointers', 'Sliding Window', 'Stack & Queue'] },
      { title: 'Phase 2 · Search/List', nodes: ['Binary Search', 'Linked Lists', 'Recursion', 'Backtracking'] },
      { title: 'Phase 3 · Non-Linear', nodes: ['Binary Trees', 'BST & Heaps', 'Graphs BFS/DFS', 'Shortest Path'] },
      { title: 'Phase 4 · Mastery', nodes: ['1D DP Patterns', '2D DP & Grid', 'Greedy & Intervals', 'Mock Contests'] }
    ]
  },
  {
    id: 'cloud',
    name: 'Cloud & DevOps',
    phases: [
      { title: 'Phase 1 · Systems', nodes: ['Linux CLI', 'Networking TCP/HTTP', 'Bash Scripting', 'SSH & Firewalls'] },
      { title: 'Phase 2 · Containers', nodes: ['Dockerfiles', 'Docker Compose', 'Image Optimization', 'Registries'] },
      { title: 'Phase 3 · Cloud', nodes: ['AWS IAM & VPC', 'EC2 & S3', 'Managed DBs', 'Terraform IaC'] },
      { title: 'Phase 4 · Scale', nodes: ['Kubernetes Pods', 'Helm Charts', 'Prometheus/Grafana', 'GitHub Actions'] }
    ]
  },
  {
    id: 'sec',
    name: 'Cybersecurity',
    phases: [
      { title: 'Phase 1 · Basics', nodes: ['TCP/IP & DNS', 'Linux Internals', 'Python Scripting', 'HTTP Deep Dive'] },
      { title: 'Phase 2 · Web Sec', nodes: ['OWASP Top 10', 'Burp Suite', 'XSS & CSRF', 'SQL Injection'] },
      { title: 'Phase 3 · Defense', nodes: ['SIEM Basics', 'Log Analysis', 'IAM Hardening', 'Incident Response'] },
      { title: 'Phase 4 · Labs', nodes: ['TryHackMe Path', 'CTF Writeups', 'Vuln Reporting', 'Sec Portfolio'] }
    ]
  },
  {
    id: 'data',
    name: 'Data Analytics',
    phases: [
      { title: 'Phase 1 · Core', nodes: ['Excel Formulas', 'Pivot Tables', 'SQL Joins', 'Window Functions'] },
      { title: 'Phase 2 · BI', nodes: ['Power BI Basics', 'DAX Measures', 'Dashboard UX', 'Storytelling'] },
      { title: 'Phase 3 · Python', nodes: ['Pandas Cleaning', 'Matplotlib/Seaborn', 'EDA Workflow', 'A/B Testing'] },
      { title: 'Phase 4 · Casework', nodes: ['Retail Case Study', 'SaaS Churn Deck', 'Resume Metrics', 'Mock Interviews'] }
    ]
  }
];

export const RoadmapsHub: React.FC = () => {
  const { state, toggleNode, setRoadmapNote } = useZeyloq();
  const resolveTrackFromGoal = (goal: string): string => {
    const g = goal.toLowerCase();
    if (g.includes('ai') || g.includes('ml') || g.includes('llm') || g.includes('genai')) return 'ai';
    if (g.includes('cyber') || g.includes('appsec') || g.includes('pentest') || g.includes('sec')) return 'sec';
    if (g.includes('cloud') || g.includes('devops') || g.includes('sre') || g.includes('architect')) return 'cloud';
    if (g.includes('data') || g.includes('bi') || g.includes('dba') || g.includes('analytics')) return 'data';
    if (g.includes('backend') || g.includes('dsa') || g.includes('embedded') || g.includes('qa') || g.includes('product')) return 'dsa';
    return 'fs';
  };
  const [activeTrackId, setActiveTrackId] = useState<string>(() => resolveTrackFromGoal(state.goal));
  useEffect(() => {
    setActiveTrackId(resolveTrackFromGoal(state.goal));
  }, [state.goal]);

  const track = TRACKS.find((t) => t.id === activeTrackId) ?? TRACKS[0];
  const totalNodes = track.phases.length * 4;

  const doneInTrack = track.phases.reduce((acc, p, pi) => {
    return acc + p.nodes.filter((_, ni) => state.completedNodes.includes(`${track.id}-${pi + 1}-${ni + 1}`)).length;
  }, 0);

  const trackPct = Math.round((doneInTrack / totalNodes) * 100);
  const remaining = totalNodes - doneInTrack;
  const estWeeks = Math.max(0, Math.ceil((remaining * 2.5) / Math.max(1, state.dailyHours * 5)));

  const nextNode = useMemo(() => {
    for (let pi = 0; pi < track.phases.length; pi++) {
      const p = track.phases[pi];
      for (let ni = 0; ni < p.nodes.length; ni++) {
        const id = `${track.id}-${pi + 1}-${ni + 1}`;
        if (!state.completedNodes.includes(id)) {
          return {
            id,
            label: p.nodes[ni],
            phaseTitle: p.title,
            effort: pi === 0 ? '~1.5h' : pi === 3 ? '~3h' : '~2h',
            resource: getNodeResource(id, p.nodes[ni])
          };
        }
      }
    }
    return null;
  }, [track, state.completedNodes]);

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.28em] text-[#2cf3ff] uppercase mb-2 flex items-center gap-2">
            <GitBranch className="h-3.5 w-3.5" /> 03 · Roadmaps
          </p>
          <h1 className="text-3xl md:text-5xl font-black">6 Tracks · 96 Linked Nodes</h1>
          <p className="text-sm text-white/75 mt-2">
            Har topic par direct free <span className="text-[#ff6b81] font-semibold">YouTube 1-Shot</span> (short courses) ya <span className="text-[#2cf3ff] font-semibold">Official Guide</span> (deep topics) link attached hai.
          </p>
        </div>
        <div className="glass-panel rounded-xl px-4 py-3 text-right min-w-[160px]">
          <div className="font-mono text-xs text-white/65">Track ETA ({state.dailyHours}h/day)</div>
          <div className="font-mono text-xl font-bold text-[#2cf3ff]">
            {remaining === 0 ? 'Complete!' : `~${estWeeks} weeks`}
          </div>
          <div className="text-xs text-white/70">{doneInTrack}/{totalNodes} done ({trackPct}%)</div>
          <div className="mt-1.5 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-[#2cf3ff] transition-all" style={{ width: `${trackPct}%` }} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {TRACKS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTrackId(t.id)}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
              activeTrackId === t.id
                ? 'border-[#2cf3ff] bg-[#2cf3ff]/20 text-white'
                : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/10'
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>

      {nextNode ? (
        <div className="glass-panel rounded-2xl p-5 border border-[#4aff8a]/35 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-[11px] font-bold tracking-widest text-[#4aff8a] uppercase">
              Continue Where You Left Off · Next Best Action
            </p>
            <h2 className="text-xl font-bold text-white">{nextNode.label}</h2>
            <p className="text-xs text-white/75 flex flex-wrap items-center gap-3">
              <span>{nextNode.phaseTitle}</span>
              <span className="inline-flex items-center gap-1 font-mono text-[#2cf3ff]">
                <Clock className="h-3.5 w-3.5" /> Est. {nextNode.effort}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={nextNode.resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-mono font-bold transition ${
                nextNode.resource.kind === 'youtube'
                  ? 'border-[#ff6b81]/60 bg-[#ff6b81]/20 text-[#ffb3bf] hover:bg-[#ff6b81]/30'
                  : 'border-[#2cf3ff]/60 bg-[#2cf3ff]/20 text-[#7df9ff] hover:bg-[#2cf3ff]/30'
              }`}
            >
              {nextNode.resource.kind === 'youtube' ? (
                <Youtube className="h-3.5 w-3.5" />
              ) : (
                <BookOpen className="h-3.5 w-3.5" />
              )}
              Open {nextNode.resource.label} <ExternalLink className="h-3 w-3" />
            </a>
            <button
              onClick={() => toggleNode(nextNode.id)}
              className="inline-flex items-center gap-2 rounded-full border border-[#4aff8a]/60 bg-[#4aff8a]/20 px-5 py-2.5 text-xs font-mono font-bold text-[#4aff8a] hover:bg-[#4aff8a]/30 transition"
            >
              Mark Complete (+25 XP) <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-5 border border-[#4aff8a]/50 text-center text-sm font-bold text-[#4aff8a]">
          {track.name} track complete! Pick another track or build a project in Studio.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {track.phases.map((phase, pi) => {
          const pDone = phase.nodes.filter((_, ni) => state.completedNodes.includes(`${track.id}-${pi + 1}-${ni + 1}`)).length;
          const pPct = Math.round((pDone / phase.nodes.length) * 100);
          return (
            <div key={phase.title} className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#2cf3ff]">{phase.title}</h2>
                <span className="font-mono text-xs text-white/75">{pDone}/{phase.nodes.length}</span>
              </div>
              <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-[#4aff8a] transition-all" style={{ width: `${pPct}%` }} />
              </div>
              <div className="space-y-2 pt-1">
                {phase.nodes.map((node, ni) => {
                  const nodeId = `${track.id}-${pi + 1}-${ni + 1}`;
                  const done = state.completedNodes.includes(nodeId);
                  const isNext = nextNode?.id === nodeId;
                  const res = getNodeResource(nodeId, node);
                  return (
                    <div
                      key={nodeId}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition ${
                        done
                          ? 'border-[#4aff8a]/40 bg-[#4aff8a]/12 text-white'
                          : isNext
                            ? 'border-[#2cf3ff]/60 bg-[#2cf3ff]/12 text-white'
                            : 'border-white/15 bg-white/[0.04] text-white/85 hover:bg-white/[0.09]'
                      }`}
                    >
                      <button
                        onClick={() => toggleNode(nodeId)}
                        className="flex flex-1 items-center gap-2.5 text-left min-w-0"
                      >
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 text-[#4aff8a] shrink-0" />
                        ) : (
                          <Circle className={`h-4 w-4 shrink-0 ${isNext ? 'text-[#2cf3ff]' : 'text-white/45'}`} />
                        )}
                        <span className={`truncate ${done ? 'line-through opacity-80' : 'font-medium'}`}>
                          {node}
                        </span>
                        {isNext && !done && (
                          <span className="rounded-full bg-[#2cf3ff]/20 px-2 py-0.5 font-mono text-[10px] font-bold text-[#2cf3ff] shrink-0">
                            NEXT
                          </span>
                        )}
                      </button>

                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-mono font-bold shrink-0 transition ${
                          res.kind === 'youtube'
                            ? 'border-[#ff6b81]/50 bg-[#ff6b81]/15 text-[#ffadb9] hover:bg-[#ff6b81]/30'
                            : 'border-[#2cf3ff]/45 bg-[#2cf3ff]/15 text-[#7df9ff] hover:bg-[#2cf3ff]/30'
                        }`}
                        title={res.label}
                      >
                        {res.kind === 'youtube' ? (
                          <Youtube className="h-3 w-3" />
                        ) : (
                          <BookOpen className="h-3 w-3" />
                        )}
                        <span className="hidden sm:inline">{res.kind === 'youtube' ? 'YT' : 'Guide'}</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="glass-panel rounded-2xl p-5 space-y-2">
        <label className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#ffd479]">
          <StickyNote className="h-4 w-4" /> Personal Notes — {track.name}
        </label>
        <textarea
          rows={3}
          value={state.roadmapNotes[track.id] ?? ''}
          onChange={(e) => setRoadmapNote(track.id, e.target.value)}
          placeholder="Save links, revision traps, or weak topics for this track (auto-saved on device)..."
          className="w-full rounded-xl border border-white/20 bg-black/50 p-3 text-sm text-white placeholder:text-white/45 outline-none focus:border-[#2cf3ff]"
        />
      </div>
    </div>
  );
};

export default RoadmapsHub;
