import React, { useEffect, useState } from 'react';
import {
  Award,
  Copy,
  Download,
  Calculator,
  Braces,
  RotateCcw,
  Github,
  Linkedin,
  ArrowUpRight,
  ShieldCheck,
  ArrowRight,
  AlertTriangle
} from 'lucide-react';
import { getRank } from '../../core/hubs';
import { useZeyloq } from '../../core/store';
import { isCloudSyncActive } from '../../core/supabase';
import { checkIsFounderAdmin, getCurrentSession } from '../../core/founderApi';
import { FounderPage } from '../../components/FounderPage';

export const IdentityHub: React.FC = () => {
  const { state, resetDemo } = useZeyloq();
  const rank = getRank(state.xp);
  const [copied, setCopied] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [isFounderAdmin, setIsFounderAdmin] = useState(false);

  // Separate Full-Screen Founder Page
  const [founderOpen, setFounderOpen] = useState(false);
  const [founderMode, setFounderMode] = useState<'public' | 'console'>('public');

  useEffect(() => {
    if (!isCloudSyncActive) return;
    let active = true;
    const verifyAdmin = async () => {
      const session = await getCurrentSession();
      if (!session) {
        if (active) setIsFounderAdmin(false);
        return;
      }
      const admin = await checkIsFounderAdmin();
      if (active) setIsFounderAdmin(admin);
    };
    void verifyAdmin();
    return () => {
      active = false;
    };
  }, []);

  // Micro-tool 1: CGPA -> %
  const [cgpa, setCgpa] = useState(8.2);
  const [scale, setScale] = useState<'aktu' | 'cbse'>('aktu');
  const pct = (cgpa * (scale === 'aktu' ? 10 : 9.5)).toFixed(1);

  // Micro-tool 2: CTC -> Monthly In-Hand estimator
  const [ctcLpa, setCtcLpa] = useState(8);
  const monthlyEst = Math.round((ctcLpa * 100000 * 0.78) / 12);

  // Micro-tool 3: JSON Formatter/Validator
  const [jsonIn, setJsonIn] = useState('{"brand":"Zeyloq","lazyLoaded":true,"hubs":10}');
  const [jsonOut, setJsonOut] = useState('');
  const [jsonErr, setJsonErr] = useState('');

  const formatJson = () => {
    try {
      setJsonOut(JSON.stringify(JSON.parse(jsonIn), null, 2));
      setJsonErr('');
    } catch (e) {
      setJsonErr((e as Error).message);
      setJsonOut('');
    }
  };

  const summary = `ZEYLOQ Proof-of-Work · ${rank.label} (${state.xp} XP) | ${state.completedNodes.length} Roadmap Nodes | ${state.solvedDsa.length} DSA Patterns | ${state.kanban.length} Opportunities Tracked | Best Streak: ${state.bestStreak}d`;

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'zeyloq-progress.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Workflow Context Strip */}
      <div className="glass-panel rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-2 text-amber-100/80">
          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/15">Guild</span>
          <ArrowRight className="h-3.5 w-3.5 text-amber-300/70" />
          <span className="px-2.5 py-0.5 rounded-full bg-amber-300/[0.18] border border-amber-200/45 text-amber-100 font-semibold">
            Identity &amp; Proof
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-amber-300/70" />
          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/15">Export / Share</span>
        </div>
        <span className="text-amber-200/75">{rank.label} · {state.xp} XP</span>
      </div>

      {/* Header */}
      <div>
        <p className="font-mono text-xs tracking-[0.26em] text-amber-200 uppercase mb-2 flex items-center gap-2">
          <Award className="h-3.5 w-3.5" /> 10 · Identity, Leadership &amp; Tools
        </p>
        <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white">
          Proof-of-Work &amp; Daily Tools
        </h1>
        <p className="text-sm text-amber-50/75 mt-1.5 max-w-2xl">
          Share your live rank summary, export your progress JSON anytime, and use fast browser-side student calculators.
        </p>
      </div>

      {/* Proof-of-Work Card */}
      <div className="glass-panel rounded-2xl p-6 space-y-5 border-amber-200/35">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest font-bold" style={{ color: rank.color }}>
              Rank · {rank.label}
            </div>
            <div className="text-2xl font-bold text-white mt-1">
              {state.name ? `${state.name} · ` : ''}{state.goal} Builder
            </div>
            <div className="text-xs text-white/75 mt-0.5">
              {state.year} · {state.level} · Best Streak: {state.bestStreak}d
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(summary);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#fcd34d] via-[#fbbf24] to-[#f59e0b] px-4 py-2 text-xs font-bold text-[#141004] shadow-[0_8px_22px_rgba(251,191,36,0.28)] hover:brightness-110 transition"
            >
              <Copy className="h-3.5 w-3.5" /> {copied ? 'Copied!' : 'Copy Summary'}
            </button>
            <button
              type="button"
              onClick={exportJson}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/[0.08] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.15] transition"
            >
              <Download className="h-3.5 w-3.5" /> Export My Data (JSON)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          {[
            { l: 'Total XP', v: state.xp, c: '#4ade80' },
            { l: 'Nodes Done', v: state.completedNodes.length, c: '#38bdf8' },
            { l: 'DSA Solved', v: state.solvedDsa.length, c: '#c084fc' },
            { l: 'Tracked Jobs', v: state.kanban.length, c: '#fcd34d' },
            { l: 'Best Streak', v: `${state.bestStreak}d`, c: '#4ade80' }
          ].map((stat) => (
            <div key={stat.l} className="rounded-xl bg-white/[0.06] border border-white/12 p-3.5">
              <div className="font-mono text-2xl font-bold" style={{ color: stat.c }}>{stat.v}</div>
              <div className="text-xs text-white/80 mt-0.5">{stat.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 3 Browser-Side Micro-Tools */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-sky-300">
            <Calculator className="h-4 w-4" /> CGPA → Percentage
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              aria-label="CGPA value"
              value={cgpa}
              onChange={(e) => setCgpa(Number(e.target.value))}
              className="w-24 rounded-xl border border-white/20 bg-[#1c2333]/[0.72] px-3 py-2 text-sm text-white outline-none focus:border-sky-300"
            />
            <select
              aria-label="CGPA conversion scale"
              value={scale}
              onChange={(e) => setScale(e.target.value as 'aktu' | 'cbse')}
              className="flex-1 rounded-xl border border-white/20 bg-[#1c2333]/[0.85] px-3 py-2 text-xs text-white outline-none focus:border-sky-300"
            >
              <option value="aktu">AKTU (×10)</option>
              <option value="cbse">Standard (×9.5)</option>
            </select>
          </div>
          <div className="text-3xl font-mono font-bold text-emerald-300">{pct}%</div>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-amber-200">
            <Calculator className="h-4 w-4" /> CTC → Monthly In-Hand
          </div>
          <label className="block text-xs text-white/80">
            Annual CTC: <span className="text-white font-mono font-bold">₹{ctcLpa} LPA</span>
            <input
              type="range"
              min={3}
              max={40}
              value={ctcLpa}
              onChange={(e) => setCtcLpa(Number(e.target.value))}
              className="w-full accent-[#fbbf24] mt-2"
            />
          </label>
          <div className="text-3xl font-mono font-bold text-amber-200">
            ~₹{monthlyEst.toLocaleString('en-IN')}/mo
          </div>
          <p className="text-xs text-white/70">Rough estimate assuming ~78% fixed take-home before custom deductions.</p>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-purple-300">
            <Braces className="h-4 w-4" /> JSON Formatter
          </div>
          <textarea
            rows={3}
            aria-label="JSON input"
            value={jsonIn}
            onChange={(e) => setJsonIn(e.target.value)}
            className="w-full rounded-xl border border-white/20 bg-[#1c2333]/[0.72] p-2.5 text-xs font-mono text-white outline-none focus:border-purple-300"
          />
          <button
            type="button"
            onClick={formatJson}
            className="rounded-lg bg-purple-400/[0.2] border border-purple-300/45 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-purple-400/[0.3] transition"
          >
            Validate &amp; Pretty Print
          </button>
          {jsonErr && <div className="text-xs text-rose-300">{jsonErr}</div>}
          {jsonOut && (
            <pre className="rounded-xl border border-emerald-300/25 bg-[#12202f]/[0.85] p-2.5 text-xs font-mono text-emerald-300 max-h-28 overflow-auto">
              {jsonOut}
            </pre>
          )}
        </div>
      </div>

      {/* THE FOUNDER & CEO — Glowing Circular Orbital Card */}
      <section className="pt-4 space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-block px-4 py-1 rounded-full bg-emerald-400/[0.14] border border-emerald-300/40 font-mono text-xs font-bold uppercase tracking-[0.22em] text-emerald-300">
            Leadership · Architect of ZEYLOQ
          </span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            The Founder &amp; CEO
          </h2>
        </div>

        <div className="glass-panel rounded-3xl p-7 sm:p-10 grid md:grid-cols-12 gap-8 items-center border-emerald-300/30">
          {/* Left: Circular Portrait with Glowing Emerald-Cyan Studio Backdrop */}
          <div className="md:col-span-5 flex justify-center">
            <div className="p-3 rounded-full border-2 border-dashed border-emerald-300/70 shadow-[0_0_52px_-8px_rgba(74,255,138,0.5)]">
              <div
                className="w-48 h-48 sm:w-56 sm:h-56 rounded-full overflow-hidden border-2 border-white/25 flex items-center justify-center"
                style={{
                  background:
                    'radial-gradient(circle at 30% 25%, rgba(74,255,138,0.34), rgba(44,243,255,0.18) 46%, rgba(11,26,24,0.96) 100%)'
                }}
              >
                {!imgErr ? (
                  <img
                    src="https://github.com/shauryprime.png?size=400"
                    alt="Shaury Srivastava — Founder & CEO of ZEYLOQ"
                    loading="eager"
                    onError={() => setImgErr(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center select-none">
                    <span className="font-mono text-5xl font-black bg-gradient-to-br from-[#4ade80] via-[#38bdf8] to-white bg-clip-text text-transparent">
                      SS
                    </span>
                    <span className="font-mono text-xs tracking-[0.22em] uppercase text-white/75 mt-1">
                      Founder
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Identity Block */}
          <div className="md:col-span-7 text-center md:text-left space-y-3.5">
            <h3 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Shaury Srivastava
            </h3>
            <div className="text-base sm:text-lg font-bold bg-gradient-to-r from-[#4ade80] via-[#38bdf8] to-white bg-clip-text text-transparent">
              Founder &amp; CEO · B.Tech CSE
            </div>
            <div className="text-sm font-medium text-white/80">
              Dr. A.P.J. Abdul Kalam Technical University, Lucknow
            </div>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed pt-1">
              Most students don&apos;t fail from a lack of effort — they drown in noise. I built <strong className="text-white">ZEYLOQ</strong> to turn scattered preparation into a disciplined execution system: clear daily missions, deployable proof-of-work, and ruthless focus on what actually gets you hired.
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setFounderMode('public');
                  setFounderOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#34d399] to-[#38bdf8] px-5 py-2.5 text-sm font-bold text-[#041824] shadow-[0_0_24px_rgba(52,211,153,0.32)] hover:brightness-110 transition"
              >
                Explore Founder <ArrowUpRight className="h-4 w-4" />
              </button>
              {isFounderAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setFounderMode('console');
                    setFounderOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-sky-300/45 bg-sky-400/[0.14] hover:bg-sky-400/[0.24] px-4 py-2.5 text-sm font-semibold text-sky-200 transition"
                >
                  <ShieldCheck className="h-4 w-4" /> Founder Console
                </button>
              )}
              <a
                href="https://www.linkedin.com/in/shaury-srivastava-808583415/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0A66C2] hover:bg-[#08529C] px-4 py-2.5 text-sm font-semibold text-white transition"
              >
                <Linkedin className="h-4 w-4" /> LinkedIn
              </a>
              <a
                href="https://github.com/shauryprime"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-4 py-2.5 text-sm font-semibold text-white transition"
              >
                <Github className="h-4 w-4" /> GitHub
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Full-Screen Founder Page + Multi-Tab Console */}
      <FounderPage
        open={founderOpen}
        onClose={() => setFounderOpen(false)}
        initialView={founderMode}
      />

      {/* Separated Sensitive Action: Reset Local Workspace */}
      <div className="glass-panel rounded-2xl p-5 border-rose-400/25 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl border border-rose-400/35 bg-rose-400/[0.12] flex items-center justify-center text-rose-300 shrink-0">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Local Workspace Reset</p>
            <p className="text-xs text-white/65">Clears local XP, checklist progress, and tracked items on this device.</p>
          </div>
        </div>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-400/[0.12] px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-400/[0.22] transition"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Local Progress
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-full border border-white/20 px-3.5 py-1.5 text-xs text-white/80 hover:bg-white/10 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                resetDemo();
                setConfirmReset(false);
              }}
              className="rounded-full bg-rose-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-rose-400 transition"
            >
              Confirm Reset
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default IdentityHub;
