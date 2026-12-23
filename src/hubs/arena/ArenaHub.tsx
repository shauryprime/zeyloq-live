import React, { useMemo, useState } from 'react';
import {
  Swords,
  Heart,
  Trophy,
  CheckCircle2,
  AlertTriangle,
  Target,
  ExternalLink,
  Folder,
  ArrowLeft,
  Search,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useZeyloq } from '../../core/store';

interface DsaQ {
  id: string;
  title: string;
  pattern: 'Sliding Window' | 'Binary Search' | 'Trees' | 'DP' | 'Graphs' | 'Two Pointers';
  diff: 'Easy' | 'Medium' | 'Hard';
  url: string;
  platform: 'LeetCode' | 'GFG';
}

const PATTERNS: DsaQ['pattern'][] = [
  'Sliding Window',
  'Two Pointers',
  'Binary Search',
  'Trees',
  'Graphs',
  'DP'
];

const DSA_QS: DsaQ[] = [
  { id: 'sw-1', title: 'Max Sum Subarray of Size K', pattern: 'Sliding Window', diff: 'Easy', url: 'https://www.geeksforgeeks.org/problems/max-sum-subarray-of-size-k5313/1', platform: 'GFG' },
  { id: 'sw-2', title: 'Longest Substring Without Repeat', pattern: 'Sliding Window', diff: 'Medium', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', platform: 'LeetCode' },
  { id: 'sw-3', title: 'Minimum Window Substring', pattern: 'Sliding Window', diff: 'Hard', url: 'https://leetcode.com/problems/minimum-window-substring/', platform: 'LeetCode' },
  { id: 'sw-4', title: 'Permutation in String', pattern: 'Sliding Window', diff: 'Medium', url: 'https://leetcode.com/problems/permutation-in-string/', platform: 'LeetCode' },
  { id: 'tp-1', title: 'Valid Palindrome', pattern: 'Two Pointers', diff: 'Easy', url: 'https://leetcode.com/problems/valid-palindrome/', platform: 'LeetCode' },
  { id: 'tp-2', title: '3Sum', pattern: 'Two Pointers', diff: 'Medium', url: 'https://leetcode.com/problems/3sum/', platform: 'LeetCode' },
  { id: 'tp-3', title: 'Container With Most Water', pattern: 'Two Pointers', diff: 'Medium', url: 'https://leetcode.com/problems/container-with-most-water/', platform: 'LeetCode' },
  { id: 'tp-4', title: 'Trapping Rain Water', pattern: 'Two Pointers', diff: 'Hard', url: 'https://leetcode.com/problems/trapping-rain-water/', platform: 'LeetCode' },
  { id: 'bs-1', title: 'Binary Search Classic', pattern: 'Binary Search', diff: 'Easy', url: 'https://leetcode.com/problems/binary-search/', platform: 'LeetCode' },
  { id: 'bs-2', title: 'Search in Rotated Sorted Array', pattern: 'Binary Search', diff: 'Medium', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', platform: 'LeetCode' },
  { id: 'bs-3', title: 'Koko Eating Bananas', pattern: 'Binary Search', diff: 'Medium', url: 'https://leetcode.com/problems/koko-eating-bananas/', platform: 'LeetCode' },
  { id: 'bs-4', title: 'Median of Two Sorted Arrays', pattern: 'Binary Search', diff: 'Hard', url: 'https://leetcode.com/problems/median-of-two-sorted-arrays/', platform: 'LeetCode' },
  { id: 'tr-1', title: 'Invert Binary Tree', pattern: 'Trees', diff: 'Easy', url: 'https://leetcode.com/problems/invert-binary-tree/', platform: 'LeetCode' },
  { id: 'tr-2', title: 'Level Order Traversal (BFS)', pattern: 'Trees', diff: 'Medium', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', platform: 'LeetCode' },
  { id: 'tr-3', title: 'Validate Binary Search Tree', pattern: 'Trees', diff: 'Medium', url: 'https://leetcode.com/problems/validate-binary-search-tree/', platform: 'LeetCode' },
  { id: 'tr-4', title: 'Lowest Common Ancestor', pattern: 'Trees', diff: 'Medium', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/', platform: 'LeetCode' },
  { id: 'gr-1', title: 'Number of Islands', pattern: 'Graphs', diff: 'Medium', url: 'https://leetcode.com/problems/number-of-islands/', platform: 'LeetCode' },
  { id: 'gr-2', title: 'Course Schedule (Topo Sort)', pattern: 'Graphs', diff: 'Medium', url: 'https://leetcode.com/problems/course-schedule/', platform: 'LeetCode' },
  { id: 'gr-3', title: 'Rotting Oranges', pattern: 'Graphs', diff: 'Medium', url: 'https://leetcode.com/problems/rotting-oranges/', platform: 'LeetCode' },
  { id: 'gr-4', title: 'Dijkstra Shortest Path', pattern: 'Graphs', diff: 'Hard', url: 'https://www.geeksforgeeks.org/problems/implementing-dijkstra-set-1-adjacency-matrix/1', platform: 'GFG' },
  { id: 'dp-1', title: 'Climbing Stairs', pattern: 'DP', diff: 'Easy', url: 'https://leetcode.com/problems/climbing-stairs/', platform: 'LeetCode' },
  { id: 'dp-2', title: 'House Robber', pattern: 'DP', diff: 'Medium', url: 'https://leetcode.com/problems/house-robber/', platform: 'LeetCode' },
  { id: 'dp-3', title: 'Coin Change', pattern: 'DP', diff: 'Medium', url: 'https://leetcode.com/problems/coin-change/', platform: 'LeetCode' },
  { id: 'dp-4', title: 'Longest Common Subsequence', pattern: 'DP', diff: 'Medium', url: 'https://leetcode.com/problems/longest-common-subsequence/', platform: 'LeetCode' }
];

const QUIZ_QS = [
  { q: 'Which SQL clause filters grouped aggregates?', opts: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], ans: 1 },
  { q: 'Average lookup time in a balanced hash map?', opts: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], ans: 0 },
  { q: 'TCP vs UDP: which guarantees ordered delivery?', opts: ['UDP', 'TCP', 'Both', 'Neither'], ans: 1 },
  { q: 'Which OS condition is NOT part of deadlock?', opts: ['Mutual Exclusion', 'Hold & Wait', 'Preemption', 'Circular Wait'], ans: 2 },
  { q: 'Which HTTP status code means Unauthorized?', opts: ['400', '401', '403', '404'], ans: 1 },
  { q: 'Normal form eliminating transitive dependency?', opts: ['1NF', '2NF', '3NF', 'BCNF'], ans: 2 },
  { q: 'Stack follows which ordering?', opts: ['FIFO', 'LIFO', 'Random', 'Priority'], ans: 1 },
  { q: 'Which traversal of BST gives sorted order?', opts: ['Preorder', 'Inorder', 'Postorder', 'BFS'], ans: 1 },
  { q: 'Which OOP feature enables runtime polymorphism?', opts: ['Overloading', 'Overriding', 'Encapsulation', 'Templates'], ans: 1 },
  { q: 'Best DS for Dijkstra priority extraction?', opts: ['Stack', 'Min-Heap', 'Queue', 'Array'], ans: 1 },
  { q: 'ACID: what does "I" stand for?', opts: ['Index', 'Isolation', 'Integrity', 'Instance'], ans: 1 },
  { q: 'Default port for HTTPS?', opts: ['80', '22', '443', '8080'], ans: 2 }
];

const PAGE_SIZE = 10;

export const ArenaHub: React.FC = () => {
  const { state, rateDsa, addXp, updateState } = useZeyloq();
  const [activeFolder, setActiveFolder] = useState<DsaQ['pattern'] | 'ALL' | null>(null);
  const [diffFilter, setDiffFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unsolved' | 'weak' | 'solved'>('all');
  const [searchQ, setSearchQ] = useState('');
  const [page, setPage] = useState(1);

  const [mode, setMode] = useState<'dsa' | 'quiz'>('dsa');
  const [qi, setQi] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const dailyTarget = state.dailyMinutes <= 30 ? 1 : state.dailyMinutes <= 120 ? 2 : 3;

  const todaysPick = useMemo(() => {
    const weak = DSA_QS.filter((q) => state.dsaReviews[q.id]?.level === 'hard');
    const unsolved = DSA_QS.filter((q) => !state.solvedDsa.includes(q.id));
    const combined = [...weak, ...unsolved.filter((q) => !weak.some((w) => w.id === q.id))];
    return combined.slice(0, dailyTarget);
  }, [state.dsaReviews, state.solvedDsa, dailyTarget]);

  const weakAreas = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const q of DSA_QS) {
      if (state.dsaReviews[q.id]?.level === 'hard') {
        counts[q.pattern] = (counts[q.pattern] ?? 0) + 1;
      }
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [state.dsaReviews]);

  const folderStats = useMemo(() => {
    return PATTERNS.map((pat) => {
      const items = DSA_QS.filter((q) => q.pattern === pat);
      const solvedCount = items.filter((q) => state.solvedDsa.includes(q.id)).length;
      const weakCount = items.filter((q) => state.dsaReviews[q.id]?.level === 'hard').length;
      const pct = items.length ? Math.round((solvedCount / items.length) * 100) : 0;
      return { pattern: pat, total: items.length, solvedCount, weakCount, pct };
    });
  }, [state.solvedDsa, state.dsaReviews]);

  const filtered = useMemo(() => {
    const qLower = searchQ.trim().toLowerCase();
    return DSA_QS.filter((q) => {
      if (activeFolder && activeFolder !== 'ALL' && q.pattern !== activeFolder) return false;
      if (diffFilter !== 'All' && q.diff !== diffFilter) return false;
      const solved = state.solvedDsa.includes(q.id);
      const isWeak = state.dsaReviews[q.id]?.level === 'hard';
      if (statusFilter === 'unsolved' && solved) return false;
      if (statusFilter === 'solved' && !solved) return false;
      if (statusFilter === 'weak' && !isWeak) return false;
      if (qLower && !q.title.toLowerCase().includes(qLower) && !q.pattern.toLowerCase().includes(qLower)) {
        return false;
      }
      return true;
    });
  }, [activeFolder, diffFilter, statusFilter, searchQ, state.solvedDsa, state.dsaReviews]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openFolder = (pat: DsaQ['pattern'] | 'ALL') => {
    setActiveFolder(pat);
    setPage(1);
  };

  const showRows = activeFolder !== null || searchQ.trim().length > 0;

  const answerQuiz = (idx: number) => {
    const correct = idx === QUIZ_QS[qi].ans;
    const nextScore = correct ? score + 1 : score;
    const nextLives = correct ? lives : lives - 1;
    setScore(nextScore);
    setLives(nextLives);
    if (correct) addXp(10);
    if (nextLives <= 0 || qi + 1 >= QUIZ_QS.length) {
      setDone(true);
      if (nextScore > state.quizBestScore) updateState('quizBestScore', nextScore);
      if (nextLives > 0) addXp(25);
    } else {
      setQi(qi + 1);
    }
  };

  const resetQuiz = () => {
    setQi(0);
    setLives(3);
    setScore(0);
    setDone(false);
  };

  return (
    <div className="space-y-5 pb-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.28em] text-[#2cf3ff] uppercase mb-1.5 flex items-center gap-2">
            <Swords className="h-3.5 w-3.5" /> 05 · DSA Arena
          </p>
          <h1 className="text-3xl md:text-5xl font-black">Pattern Folders · Zero Scroll Wall</h1>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="rounded-full border border-[#4aff8a]/40 bg-[#4aff8a]/12 px-3.5 py-1.5 text-xs font-mono font-bold text-[#4aff8a] inline-flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5" /> Today: {dailyTarget} Qs
          </div>
          <button
            onClick={() => setMode('dsa')}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold ${mode === 'dsa' ? 'border-[#2cf3ff] bg-[#2cf3ff]/20 text-white' : 'border-white/15 bg-white/5 text-white/75'}`}
          >
            DSA ({state.solvedDsa.length}/{DSA_QS.length})
          </button>
          <button
            onClick={() => setMode('quiz')}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold ${mode === 'quiz' ? 'border-[#4aff8a] bg-[#4aff8a]/20 text-[#4aff8a]' : 'border-white/15 bg-white/5 text-white/75'}`}
          >
            12-Q Quiz
          </button>
        </div>
      </div>

      {mode === 'dsa' ? (
        <>
          {!showRows && todaysPick.length > 0 && (
            <div className="glass-panel rounded-2xl p-4 border border-[#4aff8a]/35 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-[#4aff8a] uppercase">
                <span className="inline-flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5" /> Today's DSA Pick ({todaysPick.length})
                </span>
                <span className="text-white/55 font-normal normal-case">Focused daily set</span>
              </div>
              <div className="divide-y divide-white/10">
                {todaysPick.map((q) => (
                  <div key={q.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <a
                        href={q.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-bold text-white hover:text-[#2cf3ff] inline-flex items-center gap-1.5"
                      >
                        {q.title} <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                      </a>
                      <div className="text-[11px] font-mono text-white/60">
                        {q.pattern} · {q.diff}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={q.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-[#2cf3ff]/45 bg-[#2cf3ff]/15 px-2.5 py-1 text-[11px] font-mono font-bold text-[#7df9ff]"
                      >
                        {q.platform} ↗
                      </a>
                      <button
                        onClick={() => rateDsa(q.id, 'good')}
                        className="rounded-full border border-[#4aff8a]/50 bg-[#4aff8a]/15 px-2.5 py-1 text-[11px] font-mono font-bold text-[#4aff8a]"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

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
                      openFolder(pat as DsaQ['pattern']);
                    }}
                    className="rounded-full border border-[#ff6b81]/50 bg-[#ff6b81]/15 px-3 py-1 text-xs font-semibold text-[#ffccd5]"
                  >
                    {pat} ({cnt})
                  </button>
                ))}
              </div>
            </div>
          )}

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
                className="w-full rounded-full border border-white/20 bg-black/60 pl-9 pr-4 py-2 text-xs text-white outline-none focus:border-[#2cf3ff]"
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
                className="rounded-full border border-[#2cf3ff]/45 bg-[#2cf3ff]/15 px-4 py-2 text-xs font-mono font-bold text-[#7df9ff] hover:bg-[#2cf3ff]/25"
              >
                Browse All ({DSA_QS.length})
              </button>
            )}
          </div>

          {!showRows ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {folderStats.map((f) => (
                <button
                  key={f.pattern}
                  onClick={() => openFolder(f.pattern)}
                  className="glass-panel rounded-2xl p-4 text-left border border-white/15 hover:border-[#2cf3ff]/60 transition space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2cf3ff]/40 bg-[#2cf3ff]/15 text-[#2cf3ff]">
                        <Folder className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-bold text-sm text-white">{f.pattern}</div>
                        <div className="text-[11px] font-mono text-white/60">
                          {f.solvedCount}/{f.total} solved
                        </div>
                      </div>
                    </div>
                    {f.weakCount > 0 && (
                      <span className="rounded-full border border-[#ff6b81]/50 bg-[#ff6b81]/15 px-2 py-0.5 text-[10px] font-mono font-bold text-[#ff9aa9]">
                        {f.weakCount} weak
                      </span>
                    )}
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#4aff8a] transition-all"
                      style={{ width: `${f.pct}%` }}
                    />
                  </div>
                </button>
              ))}
            </div>
          ) : (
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
                      className={`rounded-full border px-3 py-1 text-[11px] font-mono ${diffFilter === d ? 'border-[#ffd479] bg-[#ffd479]/20 text-[#ffd479]' : 'border-white/15 bg-black/40 text-white/70'}`}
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
                      className={`rounded-full border px-3 py-1 text-[11px] font-mono capitalize ${statusFilter === st ? 'border-[#4aff8a] bg-[#4aff8a]/20 text-[#4aff8a]' : 'border-white/15 bg-black/40 text-white/70'}`}
                    >
                      {st === 'weak' ? 'Weak' : st}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] font-mono text-white/60">
                  {filtered.length} Qs · Page {safePage}/{totalPages}
                </span>
              </div>

              {pageItems.length === 0 ? (
                <div className="glass-panel rounded-2xl p-8 text-center text-sm text-white/70">
                  No matching problems in this folder. Try clearing filters.
                </div>
              ) : (
                <div className="glass-panel rounded-2xl divide-y divide-white/10 overflow-hidden">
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
                            className="font-bold text-sm inline-flex items-center gap-1.5 text-white hover:text-[#2cf3ff] transition"
                          >
                            {solved && <CheckCircle2 className="h-4 w-4 text-[#4aff8a] shrink-0" />}
                            <span className="truncate">{q.title}</span>
                            <ExternalLink className="h-3 w-3 opacity-50 shrink-0" />
                          </a>
                          <div className="text-[11px] font-mono text-white/60 mt-0.5 flex flex-wrap gap-2">
                            <span>{q.pattern}</span>
                            <span className={q.diff === 'Easy' ? 'text-[#4aff8a]' : q.diff === 'Medium' ? 'text-[#ffd479]' : 'text-[#ff6b81]'}>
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
                            className="rounded-full border border-[#2cf3ff]/45 bg-[#2cf3ff]/15 px-2.5 py-1 text-[11px] font-mono font-bold text-[#7df9ff]"
                          >
                            {q.platform} ↗
                          </a>
                          {(['hard', 'good', 'easy'] as const).map((lvl) => (
                            <button
                              key={lvl}
                              onClick={() => rateDsa(q.id, lvl)}
                              className={`rounded-lg border px-2 py-1 text-[11px] font-semibold capitalize transition ${
                                rev?.level === lvl
                                  ? lvl === 'hard'
                                    ? 'border-[#ff6b81] bg-[#ff6b81]/25 text-white'
                                    : lvl === 'good'
                                      ? 'border-[#ffd479] bg-[#ffd479]/25 text-white'
                                      : 'border-[#4aff8a] bg-[#4aff8a]/25 text-white'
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
        <div className="glass-panel rounded-2xl p-6 max-w-2xl space-y-4">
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
              <div className="text-3xl font-bold text-[#4aff8a]">Score: {score}/{QUIZ_QS.length}</div>
              <p className="text-sm text-white/75">{lives > 0 ? 'Battle cleared! +25 bonus XP earned.' : 'Out of hearts — review weak CS cards in Prep Bridge.'}</p>
              <button onClick={resetQuiz} className="rounded-full bg-[#2cf3ff] px-5 py-2 text-sm font-bold text-black">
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
                    className="rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-left text-sm font-medium hover:border-[#2cf3ff] hover:bg-[#2cf3ff]/15 transition"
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
