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
