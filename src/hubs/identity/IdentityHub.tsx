import React, { useState } from 'react';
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
  ShieldCheck
} from 'lucide-react';
import { getRank } from '../../core/hubs';
import { useZeyloq } from '../../core/store';
import { FounderPage } from '../../components/FounderPage';

export const IdentityHub: React.FC = () => {
  const { state, resetDemo } = useZeyloq();
  const rank = getRank(state.xp);
  const [copied, setCopied] = useState(false);
  const [imgErr, setImgErr] = useState(false);

  // Separate Full-Screen Founder Page
  const [founderOpen, setFounderOpen] = useState(false);
  const [founderMode, setFounderMode] = useState<'public' | 'console'>('public');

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
      <div>
        <p className="font-mono text-xs tracking-[0.28em] text-[#ffd479] uppercase mb-2 flex items-center gap-2">
          <Award className="h-3.5 w-3.5" /> 10 · Identity, Leadership &amp; Tools
        </p>
        <h1 className="text-3xl md:text-5xl font-black tracking-tight">Proof-of-Work &amp; Daily Tools</h1>
      </div>

      {/* Proof-of-Work Card */}
      <div className="glass-panel rounded-2xl p-6 space-y-4 border-[#ffd479]/35">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest" style={{ color: rank.color }}>
              Rank · {rank.label}
            </div>
            <div className="text-2xl font-bold mt-1">
              {state.name ? `${state.name} · ` : ''}{state.goal} Builder
            </div>
            <div className="text-xs text-white/75 mt-0.5">
              {state.year} · {state.level} · Best Streak: {state.bestStreak}d
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                navigator.clipboard?.writeText(summary);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ffd479] px-4 py-2 text-xs font-bold text-black"
            >
              <Copy className="h-3.5 w-3.5" /> {copied ? 'Copied!' : 'Copy Summary'}
            </button>
            <button
              onClick={exportJson}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold hover:bg-white/15"
            >
              <Download className="h-3.5 w-3.5" /> Export My Data (JSON)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          {[
            { l: 'Total XP', v: state.xp, c: '#4aff8a' },
            { l: 'Nodes Done', v: state.completedNodes.length, c: '#2cf3ff' },
            { l: 'DSA Solved', v: state.solvedDsa.length, c: '#b16dff' },
            { l: 'Tracked Jobs', v: state.kanban.length, c: '#ffd479' },
            { l: 'Best Streak', v: `${state.bestStreak}d`, c: '#4aff8a' }
          ].map((stat) => (
            <div key={stat.l} className="rounded-xl bg-white/5 border border-white/10 p-3">
              <div className="font-mono text-2xl font-bold" style={{ color: stat.c }}>{stat.v}</div>
              <div className="text-xs text-white/75 mt-0.5">{stat.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 3 Browser-Side Micro-Tools */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#2cf3ff]">
            <Calculator className="h-4 w-4" /> CGPA → Percentage
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              value={cgpa}
              onChange={(e) => setCgpa(Number(e.target.value))}
              className="w-24 rounded-xl border border-white/20 bg-black/60 px-3 py-2 text-sm outline-none"
            />
            <select
              value={scale}
              onChange={(e) => setScale(e.target.value as 'aktu' | 'cbse')}
              className="flex-1 rounded-xl border border-white/20 bg-black/60 px-3 py-2 text-xs outline-none"
            >
              <option value="aktu">AKTU (×10)</option>
              <option value="cbse">Standard (×9.5)</option>
            </select>
          </div>
          <div className="text-3xl font-mono font-bold text-[#4aff8a]">{pct}%</div>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#ffd479]">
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
              className="w-full accent-[#ffd479] mt-2"
            />
          </label>
          <div className="text-3xl font-mono font-bold text-[#ffd479]">
            ~₹{monthlyEst.toLocaleString('en-IN')}/mo
          </div>
          <p className="text-xs text-white/70">Rough estimate assuming ~78% fixed take-home before custom deductions.</p>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#b16dff]">
            <Braces className="h-4 w-4" /> JSON Formatter
          </div>
          <textarea
            rows={3}
            value={jsonIn}
            onChange={(e) => setJsonIn(e.target.value)}
            className="w-full rounded-xl border border-white/20 bg-black/60 p-2 text-xs font-mono outline-none"
          />
          <button
            onClick={formatJson}
            className="rounded-lg bg-[#b16dff]/25 border border-[#b16dff]/50 px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#b16dff]/35"
          >
            Validate &amp; Pretty Print
          </button>
          {jsonErr && <div className="text-xs text-[#ff6b81]">{jsonErr}</div>}
          {jsonOut && (
            <pre className="rounded-lg bg-black/70 p-2 text-[11px] font-mono text-[#4aff8a] max-h-24 overflow-auto">
              {jsonOut}
            </pre>
          )}
        </div>
      </div>

      {/* THE FOUNDER & CEO — Glowing Circular Orbital Card */}
      <section className="pt-4 space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-block px-4 py-1 rounded-full bg-[#4aff8a]/12 border border-[#4aff8a]/40 font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-[#4aff8a]">
            Leadership · Architect of ZEYLOQ
          </span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            The Founder &amp; CEO
          </h2>
        </div>

        <div className="glass-panel rounded-3xl p-7 sm:p-10 grid md:grid-cols-12 gap-8 items-center border-[#4aff8a]/30">
          {/* Left: Circular Portrait with Glowing Emerald-Cyan Studio Backdrop */}
          <div className="md:col-span-5 flex justify-center">
            <div className="p-3 rounded-full border-2 border-dashed border-[#4aff8a]/75 shadow-[0_0_52px_-8px_rgba(74,255,138,0.55)]">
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
                    <span className="font-mono text-5xl font-black bg-gradient-to-br from-[#4aff8a] via-[#2cf3ff] to-white bg-clip-text text-transparent">
                      SS
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-white/75 mt-1">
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
            <div className="text-base sm:text-lg font-bold bg-gradient-to-r from-[#4aff8a] via-[#2cf3ff] to-white bg-clip-text text-transparent">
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
                onClick={() => {
                  setFounderMode('public');
                  setFounderOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4aff8a] to-[#2cf3ff] px-5 py-2.5 text-sm font-bold text-[#04060a] shadow-[0_0_24px_rgba(74,255,138,0.35)] hover:brightness-110 transition"
              >
                Explore Founder <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  setFounderMode('console');
                  setFounderOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[#2cf3ff]/40 bg-[#2cf3ff]/12 hover:bg-[#2cf3ff]/22 px-4 py-2.5 text-sm font-semibold text-[#2cf3ff] transition"
              >
                <ShieldCheck className="h-4 w-4" /> Founder Console
              </button>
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

      {/* Reset Local Workspace */}
      <div className="flex justify-end">
        <button
          onClick={resetDemo}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs text-white/75 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Local Progress
        </button>
      </div>
    </div>
  );
};

export default IdentityHub;
