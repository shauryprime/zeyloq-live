return (
    <div className="space-y-5 pb-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.28em] text-[#7dd3fc] uppercase mb-1.5 flex items-center gap-2">
            <Swords className="h-3.5 w-3.5" /> 05 · DSA Arena
          </p>
          <h1 className="text-3xl md:text-5xl font-black">96 Placement Qs · 10 Patterns</h1>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="rounded-full border border-[#6ee7b7]/40 bg-[#10b981]/[0.12] px-3.5 py-1.5 text-xs font-mono font-bold text-[#6ee7b7] inline-flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5" /> Today: {dailyTarget} Qs
          </div>
          <button
            onClick={() => setMode('dsa')}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${mode === 'dsa' ? 'border-[#7dd3fc] bg-[#38bdf8]/20 text-white' : 'border-white/15 bg-white/5 text-white/75'}`}
          >
            DSA ({state.solvedDsa.length}/{DSA_QS.length})
          </button>
          <button
            onClick={() => setMode('quiz')}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${mode === 'quiz' ? 'border-[#6ee7b7] bg-[#10b981]/20 text-[#6ee7b7]' : 'border-white/15 bg-white/5 text-white/75'}`}
          >
            12-Q Quiz
          </button>
        </div>
      </div>

      {/* Connected Workflow Strip */}
      <div className="glass-panel rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="text-[#6ee7b7] font-bold uppercase tracking-wider">
          Workflow Context
        </span>
        <span className="text-slate-100/[0.88]">
          Learn patterns in <strong className="text-white">Roadmaps</strong> → solve daily picks here → build proof in <strong className="text-white">Studio</strong>.
        </span>
      </div>

      {mode === 'dsa' ? (
        <>
          {/* Today's Pinned Pick */}
          {!showRows && todaysPick.length > 0 && (
            <div className="rounded-2xl p-4 border border-[#6ee7b7]/35 bg-gradient-to-br from-[#18405c]/[0.76] to-[#113148]/[0.74] backdrop-blur-xl space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-[#a7f3d0] uppercase">
                <span className="inline-flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5 text-[#6ee7b7]" /> Today's DSA Pick ({todaysPick.length})
                </span>
                <span className="text-white/65 font-normal normal-case">Focused daily set</span>
              </div>
              <div className="divide-y divide-white/10">
                {todaysPick.map((q) => (
                  <div key={q.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <a
                        href={q.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-bold text-white hover:text-[#7dd3fc] inline-flex items-center gap-1.5"
                      >
                        {q.title} <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                      </a>
                      <div className="text-xs font-mono text-white/65">
                        {q.pattern} · {q.diff}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={q.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-[#7dd3fc]/40 bg-[#7dd3fc]/[0.14] px-2.5 py-1 text-xs font-mono font-bold text-[#bae6fd]"
                      >
                        {q.platform} ↗
                      </a>
                      <button
                        onClick={() => rateDsa(q.id, 'good')}
                        className="rounded-full border border-[#6ee7b7]/50 bg-[#10b981]/15 px-2.5 py-1 text-xs font-mono font-bold text-[#6ee7b7]"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Weak Areas Quick Jump */}
          {weakAreas.length > 0 && !showRows && (
            <div className="glass-panel rounded-2xl p-3.5 border border-[#ff6b81]/40 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#ff8fa3] uppercase">
                <AlertTriangle className="h-4 w-4" /> Weak Areas:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {weakAreas.map(([pat, cnt]) => (
                  <button
                    key={pat}
                    onClick={() => {
                      setStatusFilter('weak');
                      openFolder(pat as PatternName);
                    }}
                    className="rounded-full border border-[#ff6b81]/50 bg-[#ff6b81]/15 px-3 py-1 text-xs font-semibold text-[#ffccd5]"
                  >
                    {pat} ({cnt})
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search + Quick "View All" Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="h-3.5 w-3.5 text-white/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchQ}
                onChange={(e) => {
                  setSearchQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Search any DSA problem or pattern..."
                className="w-full rounded-full border border-[#7dd3fc]/25 bg-[#0f293d]/[0.74] pl-9 pr-4 py-2 text-xs text-white placeholder:text-slate-300/[0.6] outline-none focus:border-[#7dd3fc]"
              />
            </div>
            {showRows ? (
              <button
                onClick={() => {
                  setActiveFolder(null);
                  setSearchQ('');
                  setStatusFilter('all');
                  setDiffFilter('All');
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> All Folders
              </button>
            ) : (
              <button
                onClick={() => openFolder('ALL')}
                className="rounded-full border border-[#7dd3fc]/40 bg-[#7dd3fc]/[0.14] px-4 py-2 text-xs font-mono font-bold text-[#bae6fd] hover:bg-[#7dd3fc]/25 transition"
              >
                Browse All ({DSA_QS.length})
              </button>
            )}
          </div>

          {!showRows ? (
            /* === COMPACT PATTERN FOLDERS VIEW === */
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {folderStats.map((f) => (
                <button
                  key={f.pattern}
                  onClick={() => openFolder(f.pattern)}
                  className="rounded-2xl border border-[#7dd3fc]/22 bg-gradient-to-br from-[#173c56]/[0.74] to-[#102d42]/[0.72] backdrop-blur-xl p-4 text-left hover:border-[#6ee7b7]/55 transition space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#7dd3fc]/35 bg-[#7dd3fc]/[0.14] text-[#bae6fd]">
                        <Folder className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-bold text-sm text-white">{f.pattern}</div>
                        <div className="text-xs font-mono text-white/65">
                          {f.solvedCount}/{f.total} solved
                        </div>
                      </div>
                    </div>
                    {f.weakCount > 0 && (
                      <span className="rounded-full border border-[#ff6b81]/50 bg-[#ff6b81]/15 px-2 py-0.5 text-xs font-mono font-bold text-[#ff9aa9]">
                        {f.weakCount} weak
                      </span>
                    )}
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#10b981] transition-all"
                      style={{ width: `${f.pct}%` }}
                    />
                  </div>
                </button>
              ))}
            </div>
          ) : (
            /* === COMPACT PAGINATED ROW VIEW (10 per page) === */
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['All', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
                    <button
                      key={d}
                      onClick={() => {
                        setDiffFilter(d);
                        setPage(1);
                      }}
                      className={`rounded-full border px-3 py-1 text-xs font-mono ${diffFilter === d ? 'border-[#ffd479] bg-[#ffd479]/20 text-[#ffd479]' : 'border-white/15 bg-[#0f293d]/[0.68] text-white/75'}`}
                    >
                      {d}
                    </button>
                  ))}
                  <span className="text-white/25">|</span>
                  {(['all', 'unsolved', 'weak', 'solved'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => {
                        setStatusFilter(st);
                        setPage(1);
                      }}
                      className={`rounded-full border px-3 py-1 text-xs font-mono capitalize ${statusFilter === st ? 'border-[#6ee7b7] bg-[#10b981]/20 text-[#6ee7b7]' : 'border-white/15 bg-[#0f293d]/[0.68] text-white/75'}`}
                    >
                      {st === 'weak' ? 'Weak' : st}
                    </button>
                  ))}
                </div>
                <span className="text-xs font-mono text-white/65">
                  {filtered.length} Qs · Page {safePage}/{totalPages}
                </span>
              </div>

              {pageItems.length === 0 ? (
                <div className="glass-panel rounded-2xl p-8 text-center text-sm text-white/70">
                  No matching problems in this folder. Try clearing filters.
                </div>
              ) : (
                <div className="glass-panel rounded-2xl divide-y divide-white/10 overflow-hidden bg-[#123147]/[0.72]">
                  {pageItems.map((q) => {
                    const rev = state.dsaReviews[q.id];
                    const solved = state.solvedDsa.includes(q.id);
                    return (
                      <div key={q.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="min-w-0">
                          <a
                            href={q.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-sm inline-flex items-center gap-1.5 text-white hover:text-[#7dd3fc] transition"
                          >
                            {solved && <CheckCircle2 className="h-4 w-4 text-[#6ee7b7] shrink-0" />}
                            <span className="truncate">{q.title}</span>
                            <ExternalLink className="h-3 w-3 opacity-50 shrink-0" />
                          </a>
                          <div className="text-xs font-mono text-white/60 mt-0.5 flex flex-wrap gap-2">
                            <span>{q.pattern}</span>
                            <span className={q.diff === 'Easy' ? 'text-[#6ee7b7]' : q.diff === 'Medium' ? 'text-[#ffd479]' : 'text-[#ff6b81]'}>
                              {q.diff}
                            </span>
                            {rev && <span className="text-[#ffd479]">Due {rev.nextDue}</span>}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <a
                            href={q.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-full border border-[#7dd3fc]/40 bg-[#7dd3fc]/[0.14] px-2.5 py-1 text-xs font-mono font-bold text-[#bae6fd]"
                          >
                            {q.platform} ↗
                          </a>
                          {(['hard', 'good', 'easy'] as const).map((lvl) => (
                            <button
                              key={lvl}
                              onClick={() => rateDsa(q.id, lvl)}
                              className={`rounded-lg border px-2 py-1 text-xs font-semibold capitalize transition ${
                                rev?.level === lvl
                                  ? lvl === 'hard'
                                    ? 'border-[#ff6b81] bg-[#ff6b81]/25 text-white'
                                    : lvl === 'good'
                                      ? 'border-[#ffd479] bg-[#ffd479]/25 text-white'
                                      : 'border-[#6ee7b7] bg-[#10b981]/25 text-white'
                                  : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/15'
                              }`}
                            >
                              {lvl}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-1">
                  <button
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Prev
                  </button>
                  <span className="font-mono text-xs text-white/70">
                    Page {safePage} of {totalPages}
                  </span>
                  <button
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="glass-panel rounded-2xl p-6 max-w-2xl space-y-4 bg-[#123147]/[0.72]">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="flex items-center gap-1 text-[#ff6b81]">
              {Array.from({ length: 3 }).map((_, i) => (
                <Heart key={i} className={`h-4 w-4 ${i < lives ? 'fill-current' : 'opacity-25'}`} />
              ))}
            </span>
            <span>Q {qi + 1}/{QUIZ_QS.length}</span>
            <span className="flex items-center gap-1 text-[#ffd479]">
              <Trophy className="h-3.5 w-3.5" /> Best: {state.quizBestScore}/{QUIZ_QS.length}
            </span>
          </div>

          {done ? (
            <div className="text-center py-6 space-y-3">
              <div className="text-3xl font-bold text-[#6ee7b7]">Score: {score}/{QUIZ_QS.length}</div>
              <p className="text-sm text-white/75">{lives > 0 ? 'Battle cleared! +25 bonus XP earned.' : 'Out of hearts — review weak CS cards in Prep Bridge.'}</p>
              <button onClick={resetQuiz} className="rounded-full bg-gradient-to-r from-[#6ee7b7] via-[#5eead4] to-[#38bdf8] px-5 py-2 text-sm font-extrabold text-[#06202b] hover:brightness-105 transition">
                Play Again
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <h2 className="text-lg font-bold">{QUIZ_QS[qi].q}</h2>
              <div className="grid gap-2 sm:grid-cols-2">
                {QUIZ_QS[qi].opts.map((opt, idx) => (
                  <button
                    key={opt}
                    onClick={() => answerQuiz(idx)}
                    className="rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-left text-sm font-medium hover:border-[#7dd3fc] hover:bg-[#38bdf8]/15 transition"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ArenaHub;
