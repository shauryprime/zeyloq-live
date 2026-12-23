import React, { useEffect, useMemo, useState } from 'react';
import {
  FileText,
  Printer,
  Save,
  Sparkles,
  Copy,
  CheckCircle2,
  AlertCircle,
  Plus,
  TrendingUp,
  TrendingDown,
  RotateCcw,
  Wand2
} from 'lucide-react';

interface ResumeData {
  name: string;
  headline: string;
  email: string;
  education: string;
  links: string;
  skills: string;
  bullets: string;
  jd: string;
}

const WEAK_VERB_MAP: Record<string, string> = {
  helped: 'Collaborated to deliver',
  'worked on': 'Engineered',
  'responsible for': 'Owned and shipped',
  did: 'Executed',
  made: 'Built',
  assisted: 'Supported and accelerated',
  tried: 'Prototyped'
};

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'looking',
  'intern',
  'skilled',
  'role',
  'team',
  'using',
  'strong',
  'good',
  'experience',
  'knowledge',
  'will',
  'you',
  'are',
  'our',
  'that',
  'this',
  'from',
  'into',
  'have',
  'your'
]);

const VER_KEY = 'zeyloq_resume_versions_v1';
const DRAFT_KEY = 'zeyloq_resume_draft_v1';

const DEFAULT_DATA: ResumeData = {
  name: 'Shaury Srivastava',
  headline: 'B.Tech CSE · Full-Stack & Systems Builder',
  email: 'shaurysrivastava78@gmail.com',
  education: 'Dr. A.P.J. Abdul Kalam Technical University, Lucknow · B.Tech CSE',
  links: 'github.com/shauryprime · linkedin.com/in/shaury-srivastava-808583415',
  skills: 'React, TypeScript, Node.js, PostgreSQL, Supabase, Python, Git, Docker',
  bullets:
    'Built a modular 3D career platform using React, TypeScript, and Vite with lazy-loaded hubs.\nDesigned REST APIs and PostgreSQL schemas reducing dashboard load time by 42%.\nAutomated daily checks and shipped responsive dark/light interfaces for mobile users.',
  jd: 'Looking for a Software Engineer Intern skilled in React, TypeScript, SQL, REST APIs, Git, Docker, and System Design.'
};

interface ScoreSnapshot {
  total: number;
  jdPct: number;
  metricsCount: number;
  weakCount: number;
  bulletCount: number;
  skillCount: number;
}

function evaluateResume(data: ResumeData) {
  const resumeText = `${data.skills} ${data.bullets} ${data.headline}`.toLowerCase();
  const bulletLines = data.bullets
    .split('\n')
    .map((b) => b.trim())
    .filter(Boolean);
  const skillList = data.skills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const jdWords = Array.from(
    new Set(
      data.jd
        .toLowerCase()
        .replace(/[^a-z0-9+#.\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
    )
  );

  const matched = jdWords.filter((w) => resumeText.includes(w));
  const missing = jdWords.filter((w) => !resumeText.includes(w));
  const jdPct = jdWords.length ? Math.round((matched.length / jdWords.length) * 100) : 0;

  const weakFound = Object.keys(WEAK_VERB_MAP).filter((v) =>
    data.bullets.toLowerCase().includes(v)
  );

  const metricsCount = bulletLines.filter((b) => /\d+(%|\+|x|ms|s|k|m)?\b/i.test(b)).length;

  const checks = [
    { id: 'contact', label: 'Name, email & headline present', ok: Boolean(data.name.trim() && data.email.includes('@') && data.headline.trim()) },
    { id: 'edu', label: 'Education & degree listed', ok: data.education.trim().length > 8 },
    { id: 'links', label: 'GitHub / LinkedIn links added', ok: /github|linkedin|http/i.test(data.links) },
    { id: 'skills', label: '6+ focused technical skills', ok: skillList.length >= 6 },
    { id: 'bullets', label: '3+ impact bullet points', ok: bulletLines.length >= 3 },
    { id: 'metrics', label: 'Quantified numbers/metrics (%, x, ms)', ok: metricsCount >= 1 },
    { id: 'verbs', label: 'Zero weak verbs (helped / worked on)', ok: weakFound.length === 0 },
    { id: 'jd', label: 'Target JD pasted for matching', ok: jdWords.length >= 3 }
  ];

  const completedChecks = checks.filter((c) => c.ok).length;

  const jdScore = Math.round((jdPct / 100) * 40);
  const impactScore =
    (Math.min(bulletLines.length, 3) / 3) * 12 +
    (metricsCount >= 2 ? 10 : metricsCount === 1 ? 6 : 0) +
    (weakFound.length === 0 ? 8 : Math.max(0, 8 - weakFound.length * 4));
  const structureScore = Math.round((completedChecks / checks.length) * 30);
  const total = Math.min(100, Math.round(jdScore + impactScore + structureScore));

  const suggestions: string[] = [];
  if (missing.length > 0) {
    suggestions.push(`Add top missing JD keyword(s): ${missing.slice(0, 3).join(', ')}.`);
  }
  if (metricsCount < 2) {
    suggestions.push('Add measurable impact (e.g., "reduced latency by 35%", "500+ users") to at least 2 bullets.');
  }
  if (weakFound.length > 0) {
    suggestions.push(`Replace weak phrasing (${weakFound.join(', ')}) with strong action verbs.`);
  }
  if (bulletLines.length < 3) {
    suggestions.push('Write at least 3 concise impact bullets highlighting shipped projects.');
  }
  if (!/github|linkedin/i.test(data.links)) {
    suggestions.push('Include clickable GitHub and LinkedIn links for recruiter verification.');
  }

  return {
    total,
    jdScore,
    impactScore: Math.round(impactScore),
    structureScore,
    jdPct,
    matched,
    missing,
    weakFound,
    metricsCount,
    bulletCount: bulletLines.length,
    skillCount: skillList.length,
    checks,
    completedChecks,
    suggestions
  };
}

export const ResumeHub: React.FC = () => {
  const [data, setData] = useState<ResumeData>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) return { ...DEFAULT_DATA, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return DEFAULT_DATA;
  });

  const [versions, setVersions] = useState<{ label: string; score: number; data: ResumeData }[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(VER_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [baseline, setBaseline] = useState<ScoreSnapshot | null>(null);
  const [outMsg, setOutMsg] = useState('');
  const [targetCompany, setTargetCompany] = useState('Razorpay');

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
  }, [data]);

  const analysis = useMemo(() => evaluateResume(data), [data]);

  useEffect(() => {
    if (!baseline) {
      setBaseline({
        total: analysis.total,
        jdPct: analysis.jdPct,
        metricsCount: analysis.metricsCount,
        weakCount: analysis.weakFound.length,
        bulletCount: analysis.bulletCount,
        skillCount: analysis.skillCount
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scoreDelta = useMemo(() => {
    if (!baseline) return { diff: 0, reasons: [] as string[] };
    const diff = analysis.total - baseline.total;
    const reasons: string[] = [];
    if (analysis.jdPct !== baseline.jdPct) {
      reasons.push(`JD match ${analysis.jdPct > baseline.jdPct ? '+' : ''}${analysis.jdPct - baseline.jdPct}%`);
    }
    if (analysis.metricsCount !== baseline.metricsCount) {
      reasons.push(
        analysis.metricsCount > baseline.metricsCount
          ? `+${analysis.metricsCount - baseline.metricsCount} quantified metric`
          : `${analysis.metricsCount - baseline.metricsCount} quantified metric`
      );
    }
    if (analysis.weakFound.length !== baseline.weakCount) {
      reasons.push(
        analysis.weakFound.length < baseline.weakCount
          ? 'removed weak verb(s)'
          : 'added weak verb(s)'
      );
    }
    if (analysis.skillCount !== baseline.skillCount) {
      reasons.push(`skills ${analysis.skillCount > baseline.skillCount ? '+' : ''}${analysis.skillCount - baseline.skillCount}`);
    }
    if (analysis.bulletCount !== baseline.bulletCount) {
      reasons.push(`bullets ${analysis.bulletCount > baseline.bulletCount ? '+' : ''}${analysis.bulletCount - baseline.bulletCount}`);
    }
    return { diff, reasons };
  }, [analysis, baseline]);

  const addSkillFromJd = (kw: string) => {
    const clean = kw.trim();
    if (!clean) return;
    const formatted = clean.length <= 4 ? clean.toUpperCase() : clean[0].toUpperCase() + clean.slice(1);
    const current = data.skills.trim();
    const nextSkills = current ? `${current}, ${formatted}` : formatted;
    setData({ ...data, skills: nextSkills });
  };

  const fixWeakVerbs = () => {
    let updated = data.bullets;
    Object.entries(WEAK_VERB_MAP).forEach(([weak, strong]) => {
      const re = new RegExp(`\\b${weak}\\b`, 'gi');
      updated = updated.replace(re, strong);
    });
    setData({ ...data, bullets: updated });
  };

  const saveVersion = () => {
    const label = `${data.headline.slice(0, 18)} (${new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    })})`;
    const next = [{ label, score: analysis.total, data }, ...versions].slice(0, 5);
    setVersions(next);
    setBaseline({
      total: analysis.total,
      jdPct: analysis.jdPct,
      metricsCount: analysis.metricsCount,
      weakCount: analysis.weakFound.length,
      bulletCount: analysis.bulletCount,
      skillCount: analysis.skillCount
    });
    try {
      localStorage.setItem(VER_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const coldDm = `Hi! I'm ${data.name}, a ${data.headline}. I recently shipped a modular React + TypeScript career OS matching ${analysis.jdPct}% of ${targetCompany}'s stack (${analysis.matched.slice(0, 4).join(', ') || 'full-stack'}). Would love to share a quick live demo if your team has an opening!`;

  return (
    <div className="space-y-6 pb-16">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#ffd479] uppercase mb-2 flex items-center gap-2">
            <FileText className="h-4 w-4" /> 07 · Resume & ATS Studio
          </p>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
            Live A4 PDF + JD Match
          </h1>
          <p className="text-sm text-white/75 mt-1">
            Real-time ATS scoring, weak-verb fixes, checklist audit, and exact score-change explanations.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={saveVersion}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
          >
            <Save className="h-3.5 w-3.5" /> Save Snapshot
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#ffd479] px-4 py-2 text-xs font-bold text-black hover:brightness-110 transition shadow-lg shadow-[#ffd479]/20"
          >
            <Printer className="h-3.5 w-3.5" /> Print / Export PDF
          </button>
        </div>
      </div>

      <div className="no-print glass-panel rounded-2xl p-4 md:p-5 border border-white/15">
        <div className="grid gap-4 md:grid-cols-12 items-center">
          <div className="md:col-span-3 flex items-center gap-4">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-[#ffd479]/60 bg-[#ffd479]/10">
              <span className="font-mono text-2xl font-extrabold text-[#ffd479]">{analysis.total}</span>
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-white/65">Resume Score</p>
              <p className="text-sm font-bold text-white">
                {analysis.total >= 80 ? 'Placement Ready' : analysis.total >= 60 ? 'Good — Keep Tuning' : 'Needs Upgrades'}
              </p>
              {scoreDelta.diff !== 0 ? (
                <p
                  className={`mt-0.5 inline-flex items-center gap-1 text-xs font-mono font-semibold ${
                    scoreDelta.diff > 0 ? 'text-[#4aff8a]' : 'text-[#ff6b81]'
                  }`}
                >
                  {scoreDelta.diff > 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                  {scoreDelta.diff > 0 ? `+${scoreDelta.diff}` : scoreDelta.diff} pts vs snapshot
                </p>
              ) : (
                <p className="mt-0.5 text-xs font-mono text-white/55">No change since snapshot</p>
              )}
            </div>
          </div>

          <div className="md:col-span-5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-white/10 bg-black/40 p-2.5">
              <p className="font-mono text-[11px] text-white/60">JD MATCH</p>
              <p className="text-lg font-extrabold text-[#4aff8a]">{analysis.jdScore}/40</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/40 p-2.5">
              <p className="font-mono text-[11px] text-white/60">IMPACT</p>
              <p className="text-lg font-extrabold text-[#2cf3ff]">{analysis.impactScore}/30</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/40 p-2.5">
              <p className="font-mono text-[11px] text-white/60">CHECKLIST</p>
              <p className="text-lg font-extrabold text-[#ffd479]">{analysis.structureScore}/30</p>
            </div>
          </div>

          <div className="md:col-span-4 rounded-xl border border-white/10 bg-white/5 p-3">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#2cf3ff] mb-1">
              Why Score Changed
            </p>
            <p className="text-xs text-white/85 leading-relaxed">
              {scoreDelta.reasons.length > 0
                ? scoreDelta.reasons.join(' · ')
                : 'Edit skills, add a metric, or paste a new JD to see live score impact here.'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="no-print space-y-4">
          <div className="glass-panel rounded-2xl p-5 space-y-3 border border-white/15">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Resume Details
              </h2>
              <button
                onClick={() => setData(DEFAULT_DATA)}
                className="inline-flex items-center gap-1 text-[11px] font-mono text-white/60 hover:text-white transition"
              >
                <RotateCcw className="h-3 w-3" /> Reset Sample
              </button>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                value={data.name}
                onChange={(e) => setData({ ...data, name: e.target.value })}
                placeholder="Full Name"
                className="rounded-xl border border-white/20 bg-black/60 px-3 py-2 text-sm text-white outline-none focus:border-[#ffd479]/60"
              />
              <input
                value={data.email}
                onChange={(e) => setData({ ...data, email: e.target.value })}
                placeholder="Email"
                className="rounded-xl border border-white/20 bg-black/60 px-3 py-2 text-sm text-white outline-none focus:border-[#ffd479]/60"
              />
            </div>

            <input
              value={data.headline}
              onChange={(e) => setData({ ...data, headline: e.target.value })}
              placeholder="Degree & Target Headline"
              className="w-full rounded-xl border border-white/20 bg-black/60 px-3 py-2 text-sm text-white outline-none focus:border-[#ffd479]/60"
            />
            <input
              value={data.education}
              onChange={(e) => setData({ ...data, education: e.target.value })}
              placeholder="College / University & Degree"
              className="w-full rounded-xl border border-white/20 bg-black/60 px-3 py-2 text-xs text-white outline-none focus:border-[#ffd479]/60"
            />
            <input
              value={data.links}
              onChange={(e) => setData({ ...data, links: e.target.value })}
              placeholder="GitHub · LinkedIn · Portfolio"
              className="w-full rounded-xl border border-white/20 bg-black/60 px-3 py-2 text-xs text-white outline-none focus:border-[#ffd479]/60"
            />

            <div>
              <label className="block text-[11px] font-mono text-white/65 mb-1">
                SKILLS (comma separated)
              </label>
              <input
                value={data.skills}
                onChange={(e) => setData({ ...data, skills: e.target.value })}
                placeholder="React, TypeScript, Node.js..."
                className="w-full rounded-xl border border-white/20 bg-black/60 px-3 py-2 text-sm text-white outline-none focus:border-[#ffd479]/60"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-mono text-white/65">
                  IMPACT BULLETS (one per line · include numbers!)
                </label>
                {analysis.weakFound.length > 0 && (
                  <button
                    onClick={fixWeakVerbs}
                    className="inline-flex items-center gap-1 rounded-full bg-[#ff6b81]/20 border border-[#ff6b81]/50 px-2.5 py-0.5 text-[11px] font-semibold text-[#ff9aa9] hover:bg-[#ff6b81]/30 transition"
                  >
                    <Wand2 className="h-3 w-3" /> Auto-Fix Weak Verbs
                  </button>
                )}
              </div>
              <textarea
                rows={4}
                value={data.bullets}
                onChange={(e) => setData({ ...data, bullets: e.target.value })}
                placeholder="Built X using Y reducing latency by 40%..."
                className="w-full rounded-xl border border-white/20 bg-black/60 p-3 text-xs leading-relaxed text-white outline-none focus:border-[#ffd479]/60"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono text-white/65 mb-1">
                TARGET JOB DESCRIPTION (for live keyword match)
              </label>
              <textarea
                rows={2}
                value={data.jd}
                onChange={(e) => setData({ ...data, jd: e.target.value })}
                placeholder="Paste target JD to analyze keyword gaps..."
                className="w-full rounded-xl border border-white/20 bg-black/60 p-3 text-xs text-white outline-none focus:border-[#2cf3ff]/60"
              />
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-4 border border-white/15 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-[#ffd479]">
                JD KEYWORD MATCH · {analysis.jdPct}%
              </span>
              <span className="text-[11px] font-mono text-white/60">
                {analysis.matched.length}/{analysis.matched.length + analysis.missing.length} matched
              </span>
            </div>

            {analysis.matched.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {analysis.matched.slice(0, 12).map((kw) => (
                  <span
                    key={kw}
                    className="rounded-full border border-[#4aff8a]/40 bg-[#4aff8a]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#7dffaa]"
                  >
                    ✓ {kw}
                  </span>
                ))}
              </div>
            )}

            {analysis.missing.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-mono text-white/65">
                  Missing keywords (tap to add to Skills):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.missing.slice(0, 10).map((kw) => (
                    <button
                      key={kw}
                      onClick={() => addSkillFromJd(kw)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#ff6b81]/45 bg-[#ff6b81]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#ff9aa9] hover:bg-[#ff6b81]/30 transition"
                    >
                      <Plus className="h-3 w-3" /> {kw}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {analysis.suggestions.length > 0 && (
              <div className="rounded-xl border border-[#ffd479]/25 bg-[#ffd479]/10 p-3 space-y-1">
                <p className="text-[11px] font-mono font-bold text-[#ffd479]">NEXT IMPROVEMENTS</p>
                {analysis.suggestions.slice(0, 3).map((s, i) => (
                  <p key={i} className="text-xs text-white/85">
                    • {s}
                  </p>
                ))}
              </div>
            )}
          </div>

          <div className="glass-panel rounded-2xl p-4 border border-white/15 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-white uppercase">
                Completeness Checklist
              </span>
              <span className="text-xs font-mono font-bold text-[#4aff8a]">
                {analysis.completedChecks}/{analysis.checks.length}
              </span>
            </div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {analysis.checks.map((c) => (
                <div
                  key={c.id}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                    c.ok
                      ? 'border-[#4aff8a]/30 bg-[#4aff8a]/10 text-white/90'
                      : 'border-white/10 bg-white/5 text-white/55'
                  }`}
                >
                  {c.ok ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#4aff8a]" />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#ffd479]" />
                  )}
                  <span className="truncate">{c.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#2cf3ff]/30 bg-[#2cf3ff]/10 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#2cf3ff]">
                <Sparkles className="h-3.5 w-3.5" /> Cold DM Generator
              </span>
              <input
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                className="w-32 rounded-lg border border-white/20 bg-black/60 px-2.5 py-1 text-xs text-white outline-none"
              />
            </div>
            <p className="text-xs text-white/90 leading-relaxed">{coldDm}</p>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(coldDm);
                setOutMsg('Copied!');
                setTimeout(() => setOutMsg(''), 1500);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#4aff8a] hover:underline"
            >
              <Copy className="h-3.5 w-3.5" /> {outMsg || 'Copy Cold DM'}
            </button>
          </div>

          {versions.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {versions.map((v) => (
                <button
                  key={v.label}
                  onClick={() => setData(v.data)}
                  className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/85 hover:bg-white/20 transition"
                >
                  Load: {v.label} · {v.score} pts
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="print-area rounded-2xl bg-white p-6 md:p-8 text-neutral-900 shadow-2xl space-y-5 h-fit lg:sticky lg:top-28">
          <div className="border-b-2 border-neutral-900 pb-3">
            <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900">{data.name}</h2>
            <p className="text-xs font-semibold text-neutral-700 mt-0.5">{data.headline}</p>
            <p className="text-[11px] text-neutral-600 mt-1">
              {data.email}
              {data.links ? ` · ${data.links}` : ''}
            </p>
          </div>

          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-neutral-900 mb-1">
              Education
            </h3>
            <p className="text-xs text-neutral-800">{data.education}</p>
          </div>

          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-neutral-900 mb-1">
              Technical Skills
            </h3>
            <p className="text-xs leading-relaxed text-neutral-800">{data.skills}</p>
          </div>

          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-neutral-900 mb-1.5">
              Key Projects & Impact
            </h3>
            <ul className="list-disc pl-4 space-y-1.5 text-xs leading-relaxed text-neutral-800">
              {data.bullets
                .split('\n')
                .map((b) => b.trim())
                .filter(Boolean)
                .map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeHub;
