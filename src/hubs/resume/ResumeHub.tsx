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
    {
      id: 'contact',
      label: 'Name, email & headline present',
      ok: Boolean(data.name.trim() && data.email.includes('@') && data.headline.trim())
    },
    { id: 'edu', label: 'Education & degree listed', ok: data.education.trim().length > 8 },
    { id: 'links', label: 'GitHub / LinkedIn links added', ok: /github|linkedin|http/i.test(data.links) },
    { id: 'skills', label: '6+ focused technical skills', ok: skillList.length >= 6 },
    { id: 'bullets', label: '3+ impact bullet points', ok: bulletLines.length >= 3 },
    { id: 'metrics', label: 'Quantified numbers/metrics (%, x, ms)', ok: metricsCount >= 1 },
    { id: 'verbs', label: 'Zero weak verbs (helped / worked on)', ok: weakFound.length === 0 },
    { id: 'jd', label: 'Target JD pasted for matching', ok: jdWords.length >= 3 }
  ];

  const completedChecks = checks.filter((c) => c.ok).length;

  // Transparent 100-point breakdown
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
    suggestions.push(
      'Add measurable impact (e.g., "reduced latency by 35%", "500+ users") to at least 2 bullets.'
    );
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

const INPUT_CLASS =
  'w-full rounded-xl border border-[#7dd3fc]/[0.24] bg-[#0f293d]/[0.72] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-300/[0.55] outline-none transition focus:border-[#6ee7b7]/[0.65] focus:bg-[#14354e]/[0.82]';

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

  const [versions, setVersions] = useState<{ label: string; score: number; data: ResumeData }[]>(
    () => {
      try {
        return JSON.parse(localStorage.getItem(VER_KEY) || '[]');
      } catch {
        return [];
      }
    }
  );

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

  // Capture initial baseline once so score-change explanation stays real & clear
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
      reasons.push(
        `JD match ${analysis.jdPct > baseline.jdPct ? '+' : ''}${analysis.jdPct - baseline.jdPct}%`
      );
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
      reasons.push(
        `skills ${analysis.skillCount > baseline.skillCount ? '+' : ''}${analysis.skillCount - baseline.skillCount}`
      );
    }
    if (analysis.bulletCount !== baseline.bulletCount) {
      reasons.push(
        `bullets ${analysis.bulletCount > baseline.bulletCount ? '+' : ''}${analysis.bulletCount - baseline.bulletCount}`
      );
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
      {/* Header */}
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold tracking-[0.22em] text-[#fcd34d] uppercase mb-2 flex items-center gap-2">
            <FileText className="h-4 w-4" /> 07 · Resume &amp; ATS Studio
          </p>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
            Live A4 PDF + JD Match
          </h1>
          <p className="text-sm text-slate-100/[0.85] mt-1.5 max-w-2xl">
            Real-time ATS scoring, weak-verb fixes, checklist audit, and instant crisp A4 PDF export.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={saveVersion}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#7dd3fc]/[0.32] bg-[#163850]/[0.78] px-4 py-2 text-xs font-semibold text-white hover:border-[#6ee7b7]/[0.58] hover:bg-[#1e4b6a]/[0.88] transition"
          >
            <Save className="h-4 w-4 text-[#7dd3fc]" /> Save Snapshot
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#fde68a] via-[#fcd34d] to-[#f59e0b] px-4 py-2 text-xs font-extrabold text-[#0b1924] hover:brightness-105 transition shadow-lg shadow-[#fbbf24]/25"
          >
            <Printer className="h-4 w-4" /> Print / Export PDF
          </button>
        </div>
      </div>

      {/* Top Live Score & Score-Change Explanation Strip */}
      <div className="no-print glass-panel gold-prestige rounded-2xl p-4 md:p-5">
        <div className="grid gap-4 md:grid-cols-12 items-center">
          <div className="md:col-span-3 flex items-center gap-4">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-[#fcd34d]/[0.65] bg-[#f59e0b]/[0.14]">
              <span className="font-mono text-2xl font-extrabold text-[#fde68a]">
                {analysis.total}
              </span>
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-[#fcd34d]">
                Resume Score
              </p>
              <p className="text-sm font-bold text-white">
                {analysis.total >= 80
                  ? 'Placement Ready'
                  : analysis.total >= 60
                    ? 'Good — Keep Tuning'
                    : 'Needs Upgrades'}
              </p>
              {scoreDelta.diff !== 0 ? (
                <p
                  className={`mt-0.5 inline-flex items-center gap-1 text-xs font-mono font-semibold ${
                    scoreDelta.diff > 0 ? 'text-[#6ee7b7]' : 'text-[#fda4af]'
                  }`}
                >
                  {scoreDelta.diff > 0 ? (
                    <TrendingUp className="h-3.5 w-3.5" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5" />
                  )}
                  {scoreDelta.diff > 0 ? `+${scoreDelta.diff}` : scoreDelta.diff} pts vs snapshot
                </p>
              ) : (
                <p className="mt-0.5 text-xs font-mono text-slate-200/[0.78]">
                  No change since snapshot
                </p>
              )}
            </div>
          </div>

          <div className="md:col-span-5 grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl border border-[#6ee7b7]/[0.28] bg-[#0f293d]/[0.66] p-3">
              <p className="font-mono text-xs font-semibold text-slate-200/[0.85]">JD MATCH</p>
              <p className="text-lg font-extrabold text-[#6ee7b7] mt-0.5">{analysis.jdScore}/40</p>
            </div>
            <div className="rounded-xl border border-[#7dd3fc]/[0.28] bg-[#0f293d]/[0.66] p-3">
              <p className="font-mono text-xs font-semibold text-slate-200/[0.85]">IMPACT</p>
              <p className="text-lg font-extrabold text-[#7dd3fc] mt-0.5">
                {analysis.impactScore}/30
              </p>
            </div>
            <div className="rounded-xl border border-[#fcd34d]/[0.28] bg-[#0f293d]/[0.66] p-3">
              <p className="font-mono text-xs font-semibold text-slate-200/[0.85]">CHECKLIST</p>
              <p className="text-lg font-extrabold text-[#fde68a] mt-0.5">
                {analysis.structureScore}/30
              </p>
            </div>
          </div>

          <div className="md:col-span-4 rounded-xl border border-[#7dd3fc]/[0.24] bg-[#14354e]/[0.58] p-3">
            <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#7dd3fc] mb-1">
              Why Score Changed
            </p>
            <p className="text-xs text-slate-100/[0.92] leading-relaxed">
              {scoreDelta.reasons.length > 0
                ? scoreDelta.reasons.join(' · ')
                : 'Edit skills, add a metric, or paste a new JD to see live score impact here.'}
            </p>
          </div>
        </div>
      </div>

      {/* Connected Flow Strip */}
      <div className="no-print glass-panel rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="text-[#6ee7b7] font-bold uppercase tracking-wider">
          Workflow Context
        </span>
        <span className="text-slate-100/[0.88]">
          Pull projects from <strong className="text-white">Studio</strong> → tune JD match here →
          apply in <strong className="text-white">Live Jobs</strong> &amp; practice in{' '}
          <strong className="text-white">Prep</strong>.
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Editor Column */}
        <div className="no-print space-y-4">
          <div className="glass-panel rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Resume Details
              </h2>
              <button
                onClick={() => setData(DEFAULT_DATA)}
                className="inline-flex items-center gap-1 rounded-full border border-[#7dd3fc]/[0.24] bg-[#14354e]/[0.62] px-3 py-1 text-xs font-mono text-slate-100 hover:border-[#6ee7b7]/[0.52] hover:text-white transition"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Sample
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={data.name}
                onChange={(e) => setData({ ...data, name: e.target.value })}
                placeholder="Full Name"
                className={INPUT_CLASS}
              />
              <input
                value={data.email}
                onChange={(e) => setData({ ...data, email: e.target.value })}
                placeholder="Email"
                className={INPUT_CLASS}
              />
            </div>

            <input
              value={data.headline}
              onChange={(e) => setData({ ...data, headline: e.target.value })}
              placeholder="Degree & Target Headline"
              className={INPUT_CLASS}
            />
            <input
              value={data.education}
              onChange={(e) => setData({ ...data, education: e.target.value })}
              placeholder="College / University & Degree"
              className={INPUT_CLASS}
            />
            <input
              value={data.links}
              onChange={(e) => setData({ ...data, links: e.target.value })}
              placeholder="GitHub · LinkedIn · Portfolio"
              className={INPUT_CLASS}
            />

            <div>
              <label className="block text-xs font-mono font-semibold text-slate-200/[0.9] mb-1.5">
                SKILLS (comma separated)
              </label>
              <input
                value={data.skills}
                onChange={(e) => setData({ ...data, skills: e.target.value })}
                placeholder="React, TypeScript, Node.js..."
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label className="text-xs font-mono font-semibold text-slate-200/[0.9]">
                  IMPACT BULLETS (one per line · include numbers!)
                </label>
                {analysis.weakFound.length > 0 && (
                  <button
                    onClick={fixWeakVerbs}
                    className="inline-flex items-center gap-1 rounded-full bg-[#f43f5e]/[0.2] border border-[#fb7185]/[0.55] px-3 py-1 text-xs font-semibold text-[#fecdd3] hover:bg-[#f43f5e]/[0.32] transition"
                  >
                    <Wand2 className="h-3.5 w-3.5" /> Auto-Fix Weak Verbs
                  </button>
                )}
              </div>
              <textarea
                rows={4}
                value={data.bullets}
                onChange={(e) => setData({ ...data, bullets: e.target.value })}
                placeholder="Built X using Y reducing latency by 40%..."
                className={`${INPUT_CLASS} leading-relaxed`}
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold text-slate-200/[0.9] mb-1.5">
                TARGET JOB DESCRIPTION (for live keyword match)
              </label>
              <textarea
                rows={3}
                value={data.jd}
                onChange={(e) => setData({ ...data, jd: e.target.value })}
                placeholder="Paste target JD to analyze keyword gaps..."
                className={`${INPUT_CLASS} leading-relaxed`}
              />
            </div>
          </div>

          {/* JD Keyword Match & One-Click Add */}
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold text-[#fde68a]">
                JD KEYWORD MATCH · {analysis.jdPct}%
              </span>
              <span className="text-xs font-mono text-slate-200/[0.85]">
                {analysis.matched.length}/{analysis.matched.length + analysis.missing.length}{' '}
                matched
              </span>
            </div>

            {analysis.matched.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {analysis.matched.slice(0, 12).map((kw) => (
                  <span
                    key={kw}
                    className="rounded-full border border-[#6ee7b7]/[0.45] bg-[#10b981]/[0.18] px-3 py-1 text-xs font-medium text-[#a7f3d0]"
                  >
                    ✓ {kw}
                  </span>
                ))}
              </div>
            )}

            {analysis.missing.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-mono text-slate-200/[0.88]">
                  Missing keywords (tap to add to Skills):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.missing.slice(0, 10).map((kw) => (
                    <button
                      key={kw}
                      onClick={() => addSkillFromJd(kw)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#fb7185]/[0.48] bg-[#f43f5e]/[0.18] px-3 py-1 text-xs font-medium text-[#fecdd3] hover:bg-[#f43f5e]/[0.3] transition"
                    >
                      <Plus className="h-3.5 w-3.5" /> {kw}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {analysis.suggestions.length > 0 && (
              <div className="rounded-xl border border-[#fcd34d]/[0.32] bg-[#f59e0b]/[0.12] p-3.5 space-y-1.5">
                <p className="text-xs font-mono font-bold text-[#fde68a]">NEXT IMPROVEMENTS</p>
                {analysis.suggestions.slice(0, 3).map((s, i) => (
                  <p key={i} className="text-xs text-slate-100/[0.94] leading-relaxed">
                    • {s}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Completeness Checklist */}
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                Completeness Checklist
              </span>
              <span className="text-xs font-mono font-bold text-[#6ee7b7]">
                {analysis.completedChecks}/{analysis.checks.length}
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {analysis.checks.map((c) => (
                <div
                  key={c.id}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                    c.ok
                      ? 'border-[#6ee7b7]/[0.35] bg-[#10b981]/[0.16] text-white'
                      : 'border-[#7dd3fc]/[0.2] bg-[#0f293d]/[0.58] text-slate-200/[0.85]'
                  }`}
                >
                  {c.ok ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6ee7b7]" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-[#fcd34d]" />
                  )}
                  <span className="leading-snug">{c.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Cold DM Generator */}
          <div className="glass-panel rounded-2xl p-5 space-y-3 border border-[#7dd3fc]/[0.32]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#7dd3fc]">
                <Sparkles className="h-4 w-4" /> Cold DM Generator
              </span>
              <input
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                aria-label="Target company"
                className="w-36 rounded-lg border border-[#7dd3fc]/[0.28] bg-[#0f293d]/[0.78] px-3 py-1.5 text-xs text-white outline-none focus:border-[#6ee7b7]/[0.6]"
              />
            </div>
            <p className="text-xs text-slate-100/[0.94] leading-relaxed">{coldDm}</p>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(coldDm);
                setOutMsg('Copied!');
                setTimeout(() => setOutMsg(''), 1500);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#6ee7b7]/[0.38] bg-[#10b981]/[0.16] px-3.5 py-1.5 text-xs font-mono font-semibold text-[#a7f3d0] hover:bg-[#10b981]/[0.28] transition"
            >
              <Copy className="h-3.5 w-3.5" /> {outMsg || 'Copy Cold DM'}
            </button>
          </div>

          {versions.length > 0 && (
            <div className="glass-panel rounded-2xl p-4 space-y-2">
              <p className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-200/[0.85]">
                Saved Snapshots
              </p>
              <div className="flex flex-wrap gap-2">
                {versions.map((v) => (
                  <button
                    key={v.label}
                    onClick={() => setData(v.data)}
                    className="rounded-full border border-[#7dd3fc]/[0.28] bg-[#14354e]/[0.72] px-3 py-1.5 text-xs font-medium text-white hover:border-[#6ee7b7]/[0.55] transition"
                  >
                    Load: {v.label} · {v.score} pts
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Clean White A4 Print Preview (Intentionally white paper, zero text-shadow) */}
        <div
          className="print-area rounded-2xl bg-white p-6 md:p-8 text-neutral-900 shadow-2xl space-y-5 h-fit lg:sticky lg:top-28"
          style={{ textShadow: 'none' }}
        >
          <div className="border-b-2 border-neutral-900 pb-3">
            <h2
              className="text-2xl font-extrabold tracking-tight text-neutral-900"
              style={{ color: '#171717', textShadow: 'none' }}
            >
              {data.name}
            </h2>
            <p
              className="text-sm font-semibold text-neutral-700 mt-0.5"
              style={{ color: '#404040', textShadow: 'none' }}
            >
              {data.headline}
            </p>
            <p
              className="text-xs text-neutral-600 mt-1 break-words"
              style={{ color: '#525252', textShadow: 'none' }}
            >
              {data.email}
              {data.links ? ` · ${data.links}` : ''}
            </p>
          </div>

          <div>
            <h3
              className="text-xs font-extrabold uppercase tracking-widest text-neutral-900 mb-1"
              style={{ color: '#171717', textShadow: 'none' }}
            >
              Education
            </h3>
            <p
              className="text-sm text-neutral-800"
              style={{ color: '#262626', textShadow: 'none' }}
            >
              {data.education}
            </p>
          </div>

          <div>
            <h3
              className="text-xs font-extrabold uppercase tracking-widest text-neutral-900 mb-1"
              style={{ color: '#171717', textShadow: 'none' }}
            >
              Technical Skills
            </h3>
            <p
              className="text-sm leading-relaxed text-neutral-800"
              style={{ color: '#262626', textShadow: 'none' }}
            >
              {data.skills}
            </p>
          </div>

          <div>
            <h3
              className="text-xs font-extrabold uppercase tracking-widest text-neutral-900 mb-1.5"
              style={{ color: '#171717', textShadow: 'none' }}
            >
              Key Projects &amp; Impact
            </h3>
            <ul
              className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed text-neutral-800"
              style={{ color: '#262626', textShadow: 'none' }}
            >
              {data.bullets
                .split('\n')
                .map((b) => b.trim())
                .filter(Boolean)
                .map((b, i) => (
                  <li key={i} style={{ color: '#262626', textShadow: 'none' }}>
                    {b}
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeHub;
