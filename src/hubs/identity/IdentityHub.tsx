import React, { useState } from 'react';
import {
  Award,
  Copy,
  Download,
  Calculator,
  Braces,
  RotateCcw,
  Mail,
  Github,
  Linkedin,
  ArrowUpRight,
  X,
  Sparkles,
  Target,
  Compass
} from 'lucide-react';
import { getRank } from '../../core/hubs';
import { useZeyloq } from '../../core/store';

export const IdentityHub: React.FC = () => {
  const { state, resetDemo } = useZeyloq();
  const rank = getRank(state.xp);
  const [copied, setCopied] = useState(false);
  const [imgErr, setImgErr] = useState(false);

  const [founderOpen, setFounderOpen] = useState(false);
  const [founderTab, setFounderTab] = useState<'story' | 'vision' | 'mission' | 'connect'>('story');

  const [cgpa, setCgpa] = useState(8.2);
  const [scale, setScale] = useState<'aktu' | 'cbse'>('aktu');
  const pct = (cgpa * (scale === 'aktu' ? 10 : 9.5)).toFixed(1);

  const [ctcLpa, setCtcLpa] = useState(8);
  const monthlyEst = Math.round((ctcLpa * 100000 * 0.78) / 12);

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
    <div className="space-y-8 pb-16">
      <div>
        <p className="font-mono text-xs tracking-[0.28em] text-[#ffd479] uppercase mb-2 flex items-center gap-2">
          <Award className="h-3.5 w-3.5" /> 10 · Identity, Leadership &amp; Tools
        </p>
        <h1 className="text-3xl md:text-5xl font-black tracking-tight">Proof-of-Work &amp; Daily Tools</h1>
      </div>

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

      {/* THE FOUNDER & CEO — HorizonStack-Grade Circular Orbital Showcase */}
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
          <div className="md:col-span-5 flex justify-center">
            <div className="p-3 rounded-full border-2 border-dashed border-[#4aff8a]/70 shadow-[0_0_46px_-8px_rgba(74,255,138,0.55)]">
              <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-full overflow-hidden bg-[#070a0f] border-2 border-white/15 flex items-center justify-center">
                {!imgErr ? (
                  <img
                    src="https://github.com/shauryprime.png?size=400"
                    alt="Shaury Srivastava — Founder & CEO of ZEYLOQ"
                    onError={() => setImgErr(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-mono text-4xl font-black text-[#4aff8a]">SS</span>
                )}
              </div>
            </div>
          </div>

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
                  setFounderTab('story');
                  setFounderOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4aff8a] to-[#2cf3ff] px-5 py-2.5 text-sm font-bold text-[#04060a] shadow-[0_0_24px_rgba(74,255,138,0.35)] hover:brightness-110 transition"
              >
                Explore Founder <ArrowUpRight className="h-4 w-4" />
              </button>
              <a
                href="https://www.linkedin.com/in/shaury-srivastava-808583415/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0A66C2] hover:bg-[#08529C] px-5 py-2.5 text-sm font-semibold text-white transition"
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

      {founderOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="glass-panel w-full max-w-2xl rounded-3xl border border-[#4aff8a]/35 p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-[0_30px_100px_rgba(0,0,0,0.75)]">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full overflow-hidden border-2 border-[#4aff8a]/70 shrink-0 bg-[#070a0f] flex items-center justify-center">
                  {!imgErr ? (
                    <img
                      src="https://github.com/shauryprime.png?size=400"
                      alt="Shaury Srivastava"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-mono font-bold text-[#4aff8a]">SS</span>
                  )}
                </div>
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#4aff8a]">
                    Founder Dossier · ZEYLOQ
                  </p>
                  <h3 className="text-2xl font-black text-white">Shaury Srivastava</h3>
                  <p className="text-xs text-white/75">B.Tech CSE · AKTU Lucknow</p>
                </div>
              </div>
              <button
                onClick={() => setFounderOpen(false)}
                aria-label="Close founder profile"
                className="rounded-full border border-white/20 bg-white/5 p-2 text-white/75 hover:text-white hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-white/15 pb-3">
              {(
                [
                  { id: 'story', label: 'Story' },
                  { id: 'vision', label: 'Vision' },
                  { id: 'mission', label: 'Why ZEYLOQ' },
                  { id: 'connect', label: 'Connect' }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFounderTab(tab.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-mono font-bold uppercase tracking-wider transition ${
                    founderTab === tab.id
                      ? 'bg-[#4aff8a] text-[#04060a]'
                      : 'border border-white/15 bg-white/5 text-white/80 hover:bg-white/15'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {founderTab === 'story' && (
              <div className="space-y-3 text-sm sm:text-base text-white/90 leading-relaxed">
                <p>
                  As a <strong className="text-white">B.Tech CSE</strong> student at{' '}
                  <strong className="text-white">Dr. A.P.J. Abdul Kalam Technical University, Lucknow</strong>, I saw the same pattern across every campus hostel and classroom: ambitious students bookmarking hundreds of roadmaps, saving endless playlists, and still freezing every morning at the exact same question —{' '}
                  <span className="text-[#4aff8a] font-semibold">“Aaj mujhe kya karna hai?”</span>
                </p>
                <p>
                  Instead of accepting chaos as normal, I started designing focused software systems that turn raw ambition into daily, measurable momentum. ZEYLOQ is built around one simple conviction: <strong className="text-white">clarity compounds faster than hustle.</strong>
                </p>
              </div>
            )}

            {founderTab === 'vision' && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#2cf3ff]/35 bg-[#2cf3ff]/10 p-4 flex items-start gap-3">
                  <Compass className="h-5 w-5 text-[#2cf3ff] shrink-0 mt-0.5" />
                  <p className="text-sm text-white/90 leading-relaxed">
                    To build India&apos;s sharpest, distraction-free <strong className="text-white">Career Operating System</strong> — where every engineering student moves deliberately from learning fundamentals to shipping real proof-of-work and earning opportunities on merit.
                  </p>
                </div>
                <div className="grid sm:grid-cols-2 gap-3 text-xs text-white/85">
                  <div className="rounded-xl border border-white/15 bg-black/40 p-3.5">
                    <div className="font-mono text-[#4aff8a] font-bold mb-1">NO FAKE HYPE</div>
                    Zero inflated readiness scores, zero empty promises — only honest progress backed by what you actually build and solve.
                  </div>
                  <div className="rounded-xl border border-white/15 bg-black/40 p-3.5">
                    <div className="font-mono text-[#b16dff] font-bold mb-1">SYSTEM OVER NOISE</div>
                    One integrated loop: Learn → Practice → Build → Prepare → Apply → Review → Repeat.
                  </div>
                </div>
              </div>
            )}

            {founderTab === 'mission' && (
              <div className="space-y-3">
                <div className="rounded-2xl border border-[#4aff8a]/35 bg-[#4aff8a]/10 p-4 flex items-start gap-3">
                  <Target className="h-5 w-5 text-[#4aff8a] shrink-0 mt-0.5" />
                  <p className="text-sm text-white/90 leading-relaxed">
                    Replace fragmented tabs with a single calm command center that respects a student&apos;s time — adapting cleanly whether you have 30 focused minutes before exams or 4 deep hours on a weekend.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-black/40 p-4 flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-[#ffd479] shrink-0 mt-0.5" />
                  <p className="text-sm text-white/90 leading-relaxed">
                    Fast, modular, mobile-friendly, and designed to stay lightweight — loading only what you need, right when you open it.
                  </p>
                </div>
              </div>
            )}

            {founderTab === 'connect' && (
              <div className="space-y-4">
                <p className="text-sm text-white/85">
                  Open to sharp feedback, student builder collaborations, and honest conversations about what makes ZEYLOQ genuinely indispensable.
                </p>
                <div className="grid sm:grid-cols-3 gap-3">
                  <a
                    href="https://www.linkedin.com/in/shaury-srivastava-808583415/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-2xl border border-[#2cf3ff]/40 bg-[#2cf3ff]/10 p-4 text-center space-y-1 hover:bg-[#2cf3ff]/20 transition"
                  >
                    <Linkedin className="h-5 w-5 text-[#2cf3ff] mx-auto" />
                    <div className="text-sm font-bold text-white">LinkedIn</div>
                    <div className="text-xs text-white/70">Connect &amp; Message</div>
                  </a>
                  <a
                    href="https://github.com/shauryprime"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-2xl border border-white/25 bg-white/10 p-4 text-center space-y-1 hover:bg-white/20 transition"
                  >
                    <Github className="h-5 w-5 text-white mx-auto" />
                    <div className="text-sm font-bold text-white">GitHub</div>
                    <div className="text-xs text-white/70">@shauryprime</div>
                  </a>
                  <a
                    href="mailto:shaurysrivastava78@gmail.com"
                    className="rounded-2xl border border-[#4aff8a]/40 bg-[#4aff8a]/10 p-4 text-center space-y-1 hover:bg-[#4aff8a]/20 transition"
                  >
                    <Mail className="h-5 w-5 text-[#4aff8a] mx-auto" />
                    <div className="text-sm font-bold text-white">Email</div>
                    <div className="text-xs text-white/70 break-all">shaurysrivastava78@gmail.com</div>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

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
