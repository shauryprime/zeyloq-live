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

type PatternName =
  | 'Arrays & Hashing'
  | 'Two Pointers'
  | 'Sliding Window'
  | 'Stack & Queue'
  | 'Binary Search'
  | 'Linked List'
  | 'Trees'
  | 'Graphs'
  | 'Greedy & Heaps'
  | 'DP';

interface DsaQ {
  id: string;
  title: string;
  pattern: PatternName;
  diff: 'Easy' | 'Medium' | 'Hard';
  url: string;
  platform: 'LeetCode' | 'GFG';
}

const PATTERNS: PatternName[] = [
  'Arrays & Hashing',
  'Two Pointers',
  'Sliding Window',
  'Stack & Queue',
  'Binary Search',
  'Linked List',
  'Trees',
  'Graphs',
  'Greedy & Heaps',
  'DP'
];

const DSA_QS: DsaQ[] = [
  // Arrays & Hashing (12)
  { id: 'ar-1', title: 'Two Sum', pattern: 'Arrays & Hashing', diff: 'Easy', url: 'https://leetcode.com/problems/two-sum/', platform: 'LeetCode' },
  { id: 'ar-2', title: 'Contains Duplicate', pattern: 'Arrays & Hashing', diff: 'Easy', url: 'https://leetcode.com/problems/contains-duplicate/', platform: 'LeetCode' },
  { id: 'ar-3', title: 'Valid Anagram', pattern: 'Arrays & Hashing', diff: 'Easy', url: 'https://leetcode.com/problems/valid-anagram/', platform: 'LeetCode' },
  { id: 'ar-4', title: 'Best Time to Buy & Sell Stock', pattern: 'Arrays & Hashing', diff: 'Easy', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', platform: 'LeetCode' },
  { id: 'ar-5', title: 'Majority Element', pattern: 'Arrays & Hashing', diff: 'Easy', url: 'https://leetcode.com/problems/majority-element/', platform: 'LeetCode' },
  { id: 'ar-6', title: 'Maximum Subarray (Kadane)', pattern: 'Arrays & Hashing', diff: 'Medium', url: 'https://leetcode.com/problems/maximum-subarray/', platform: 'LeetCode' },
  { id: 'ar-7', title: 'Group Anagrams', pattern: 'Arrays & Hashing', diff: 'Medium', url: 'https://leetcode.com/problems/group-anagrams/', platform: 'LeetCode' },
  { id: 'ar-8', title: 'Top K Frequent Elements', pattern: 'Arrays & Hashing', diff: 'Medium', url: 'https://leetcode.com/problems/top-k-frequent-elements/', platform: 'LeetCode' },
  { id: 'ar-9', title: 'Product of Array Except Self', pattern: 'Arrays & Hashing', diff: 'Medium', url: 'https://leetcode.com/problems/product-of-array-except-self/', platform: 'LeetCode' },
  { id: 'ar-10', title: 'Longest Consecutive Sequence', pattern: 'Arrays & Hashing', diff: 'Medium', url: 'https://leetcode.com/problems/longest-consecutive-sequence/', platform: 'LeetCode' },
  { id: 'ar-11', title: 'Subarray Sum Equals K', pattern: 'Arrays & Hashing', diff: 'Medium', url: 'https://leetcode.com/problems/subarray-sum-equals-k/', platform: 'LeetCode' },
  { id: 'ar-12', title: 'Sort Colors (Dutch Flag)', pattern: 'Arrays & Hashing', diff: 'Medium', url: 'https://leetcode.com/problems/sort-colors/', platform: 'LeetCode' },

  // Two Pointers (8) — preserves tp-1..4
  { id: 'tp-1', title: 'Valid Palindrome', pattern: 'Two Pointers', diff: 'Easy', url: 'https://leetcode.com/problems/valid-palindrome/', platform: 'LeetCode' },
  { id: 'tp-5', title: 'Move Zeroes', pattern: 'Two Pointers', diff: 'Easy', url: 'https://leetcode.com/problems/move-zeroes/', platform: 'LeetCode' },
  { id: 'tp-6', title: 'Two Sum II (Sorted)', pattern: 'Two Pointers', diff: 'Medium', url: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/', platform: 'LeetCode' },
  { id: 'tp-2', title: '3Sum', pattern: 'Two Pointers', diff: 'Medium', url: 'https://leetcode.com/problems/3sum/', platform: 'LeetCode' },
  { id: 'tp-7', title: '4Sum', pattern: 'Two Pointers', diff: 'Medium', url: 'https://leetcode.com/problems/4sum/', platform: 'LeetCode' },
  { id: 'tp-3', title: 'Container With Most Water', pattern: 'Two Pointers', diff: 'Medium', url: 'https://leetcode.com/problems/container-with-most-water/', platform: 'LeetCode' },
  { id: 'tp-8', title: 'Remove Duplicates from Sorted Array', pattern: 'Two Pointers', diff: 'Easy', url: 'https://leetcode.com/problems/remove-duplicates-from-sorted-array/', platform: 'LeetCode' },
  { id: 'tp-4', title: 'Trapping Rain Water', pattern: 'Two Pointers', diff: 'Hard', url: 'https://leetcode.com/problems/trapping-rain-water/', platform: 'LeetCode' },

  // Sliding Window (8) — preserves sw-1..4
  { id: 'sw-1', title: 'Max Sum Subarray of Size K', pattern: 'Sliding Window', diff: 'Easy', url: 'https://www.geeksforgeeks.org/problems/max-sum-subarray-of-size-k5313/1', platform: 'GFG' },
  { id: 'sw-2', title: 'Longest Substring Without Repeat', pattern: 'Sliding Window', diff: 'Medium', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', platform: 'LeetCode' },
  { id: 'sw-4', title: 'Permutation in String', pattern: 'Sliding Window', diff: 'Medium', url: 'https://leetcode.com/problems/permutation-in-string/', platform: 'LeetCode' },
  { id: 'sw-5', title: 'Longest Repeating Char Replacement', pattern: 'Sliding Window', diff: 'Medium', url: 'https://leetcode.com/problems/longest-repeating-character-replacement/', platform: 'LeetCode' },
  { id: 'sw-6', title: 'Fruit Into Baskets', pattern: 'Sliding Window', diff: 'Medium', url: 'https://leetcode.com/problems/fruit-into-baskets/', platform: 'LeetCode' },
  { id: 'sw-7', title: 'Max Consecutive Ones III', pattern: 'Sliding Window', diff: 'Medium', url: 'https://leetcode.com/problems/max-consecutive-ones-iii/', platform: 'LeetCode' },
  { id: 'sw-8', title: 'Sliding Window Maximum', pattern: 'Sliding Window', diff: 'Hard', url: 'https://leetcode.com/problems/sliding-window-maximum/', platform: 'LeetCode' },
  { id: 'sw-3', title: 'Minimum Window Substring', pattern: 'Sliding Window', diff: 'Hard', url: 'https://leetcode.com/problems/minimum-window-substring/', platform: 'LeetCode' },

  // Stack & Queue (8)
  { id: 'sq-1', title: 'Valid Parentheses', pattern: 'Stack & Queue', diff: 'Easy', url: 'https://leetcode.com/problems/valid-parentheses/', platform: 'LeetCode' },
  { id: 'sq-2', title: 'Min Stack', pattern: 'Stack & Queue', diff: 'Medium', url: 'https://leetcode.com/problems/min-stack/', platform: 'LeetCode' },
  { id: 'sq-3', title: 'Next Greater Element I', pattern: 'Stack & Queue', diff: 'Easy', url: 'https://leetcode.com/problems/next-greater-element-i/', platform: 'LeetCode' },
  { id: 'sq-4', title: 'Daily Temperatures', pattern: 'Stack & Queue', diff: 'Medium', url: 'https://leetcode.com/problems/daily-temperatures/', platform: 'LeetCode' },
  { id: 'sq-5', title: 'Evaluate Reverse Polish Notation', pattern: 'Stack & Queue', diff: 'Medium', url: 'https://leetcode.com/problems/evaluate-reverse-polish-notation/', platform: 'LeetCode' },
  { id: 'sq-6', title: 'Implement Queue using Stacks', pattern: 'Stack & Queue', diff: 'Easy', url: 'https://leetcode.com/problems/implement-queue-using-stacks/', platform: 'LeetCode' },
  { id: 'sq-7', title: 'Asteroid Collision', pattern: 'Stack & Queue', diff: 'Medium', url: 'https://leetcode.com/problems/asteroid-collision/', platform: 'LeetCode' },
  { id: 'sq-8', title: 'Largest Rectangle in Histogram', pattern: 'Stack & Queue', diff: 'Hard', url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/', platform: 'LeetCode' },

  // Binary Search (8) — preserves bs-1..4
  { id: 'bs-1', title: 'Binary Search Classic', pattern: 'Binary Search', diff: 'Easy', url: 'https://leetcode.com/problems/binary-search/', platform: 'LeetCode' },
  { id: 'bs-5', title: 'Search Insert Position', pattern: 'Binary Search', diff: 'Easy', url: 'https://leetcode.com/problems/search-insert-position/', platform: 'LeetCode' },
  { id: 'bs-6', title: 'Find Minimum in Rotated Array', pattern: 'Binary Search', diff: 'Medium', url: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/', platform: 'LeetCode' },
  { id: 'bs-2', title: 'Search in Rotated Sorted Array', pattern: 'Binary Search', diff: 'Medium', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', platform: 'LeetCode' },
  { id: 'bs-7', title: 'Search a 2D Matrix', pattern: 'Binary Search', diff: 'Medium', url: 'https://leetcode.com/problems/search-a-2d-matrix/', platform: 'LeetCode' },
  { id: 'bs-3', title: 'Koko Eating Bananas', pattern: 'Binary Search', diff: 'Medium', url: 'https://leetcode.com/problems/koko-eating-bananas/', platform: 'LeetCode' },
  { id: 'bs-8', title: 'Find Peak Element', pattern: 'Binary Search', diff: 'Medium', url: 'https://leetcode.com/problems/find-peak-element/', platform: 'LeetCode' },
  { id: 'bs-4', title: 'Median of Two Sorted Arrays', pattern: 'Binary Search', diff: 'Hard', url: 'https://leetcode.com/problems/median-of-two-sorted-arrays/', platform: 'LeetCode' },

  // Linked List (8)
  { id: 'll-1', title: 'Reverse Linked List', pattern: 'Linked List', diff: 'Easy', url: 'https://leetcode.com/problems/reverse-linked-list/', platform: 'LeetCode' },
  { id: 'll-2', title: 'Middle of the Linked List', pattern: 'Linked List', diff: 'Easy', url: 'https://leetcode.com/problems/middle-of-the-linked-list/', platform: 'LeetCode' },
  { id: 'll-3', title: 'Merge Two Sorted Lists', pattern: 'Linked List', diff: 'Easy', url: 'https://leetcode.com/problems/merge-two-sorted-lists/', platform: 'LeetCode' },
  { id: 'll-4', title: 'Linked List Cycle', pattern: 'Linked List', diff: 'Easy', url: 'https://leetcode.com/problems/linked-list-cycle/', platform: 'LeetCode' },
  { id: 'll-5', title: 'Remove Nth Node From End', pattern: 'Linked List', diff: 'Medium', url: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/', platform: 'LeetCode' },
  { id: 'll-6', title: 'Add Two Numbers', pattern: 'Linked List', diff: 'Medium', url: 'https://leetcode.com/problems/add-two-numbers/', platform: 'LeetCode' },
  { id: 'll-7', title: 'LRU Cache', pattern: 'Linked List', diff: 'Medium', url: 'https://leetcode.com/problems/lru-cache/', platform: 'LeetCode' },
  { id: 'll-8', title: 'Merge K Sorted Lists', pattern: 'Linked List', diff: 'Hard', url: 'https://leetcode.com/problems/merge-k-sorted-lists/', platform: 'LeetCode' },

  // Trees (12) — preserves tr-1..4
  { id: 'tr-1', title: 'Invert Binary Tree', pattern: 'Trees', diff: 'Easy', url: 'https://leetcode.com/problems/invert-binary-tree/', platform: 'LeetCode' },
  { id: 'tr-5', title: 'Maximum Depth of Binary Tree', pattern: 'Trees', diff: 'Easy', url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/', platform: 'LeetCode' },
  { id: 'tr-6', title: 'Diameter of Binary Tree', pattern: 'Trees', diff: 'Easy', url: 'https://leetcode.com/problems/diameter-of-binary-tree/', platform: 'LeetCode' },
  { id: 'tr-7', title: 'Balanced Binary Tree', pattern: 'Trees', diff: 'Easy', url: 'https://leetcode.com/problems/balanced-binary-tree/', platform: 'LeetCode' },
  { id: 'tr-8', title: 'Same Tree', pattern: 'Trees', diff: 'Easy', url: 'https://leetcode.com/problems/same-tree/', platform: 'LeetCode' },
  { id: 'tr-2', title: 'Level Order Traversal (BFS)', pattern: 'Trees', diff: 'Medium', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', platform: 'LeetCode' },
  { id: 'tr-9', title: 'Binary Tree Right Side View', pattern: 'Trees', diff: 'Medium', url: 'https://leetcode.com/problems/binary-tree-right-side-view/', platform: 'LeetCode' },
  { id: 'tr-3', title: 'Validate Binary Search Tree', pattern: 'Trees', diff: 'Medium', url: 'https://leetcode.com/problems/validate-binary-search-tree/', platform: 'LeetCode' },
  { id: 'tr-10', title: 'Kth Smallest Element in a BST', pattern: 'Trees', diff: 'Medium', url: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/', platform: 'LeetCode' },
  { id: 'tr-4', title: 'Lowest Common Ancestor', pattern: 'Trees', diff: 'Medium', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/', platform: 'LeetCode' },
  { id: 'tr-11', title: 'Construct Tree (Preorder + Inorder)', pattern: 'Trees', diff: 'Medium', url: 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/', platform: 'LeetCode' },
  { id: 'tr-12', title: 'Binary Tree Maximum Path Sum', pattern: 'Trees', diff: 'Hard', url: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/', platform: 'LeetCode' },

  // Graphs (10) — preserves gr-1..4
  { id: 'gr-1', title: 'Number of Islands', pattern: 'Graphs', diff: 'Medium', url: 'https://leetcode.com/problems/number-of-islands/', platform: 'LeetCode' },
  { id: 'gr-3', title: 'Rotting Oranges', pattern: 'Graphs', diff: 'Medium', url: 'https://leetcode.com/problems/rotting-oranges/', platform: 'LeetCode' },
  { id: 'gr-5', title: 'Flood Fill', pattern: 'Graphs', diff: 'Easy', url: 'https://leetcode.com/problems/flood-fill/', platform: 'LeetCode' },
  { id: 'gr-6', title: 'Number of Provinces', pattern: 'Graphs', diff: 'Medium', url: 'https://leetcode.com/problems/number-of-provinces/', platform: 'LeetCode' },
  { id: 'gr-7', title: 'Clone Graph', pattern: 'Graphs', diff: 'Medium', url: 'https://leetcode.com/problems/clone-graph/', platform: 'LeetCode' },
  { id: 'gr-2', title: 'Course Schedule (Topo Sort)', pattern: 'Graphs', diff: 'Medium', url: 'https://leetcode.com/problems/course-schedule/', platform: 'LeetCode' },
  { id: 'gr-8', title: 'Course Schedule II', pattern: 'Graphs', diff: 'Medium', url: 'https://leetcode.com/problems/course-schedule-ii/', platform: 'LeetCode' },
  { id: 'gr-9', title: 'Is Graph Bipartite?', pattern: 'Graphs', diff: 'Medium', url: 'https://leetcode.com/problems/is-graph-bipartite/', platform: 'LeetCode' },
  { id: 'gr-4', title: 'Dijkstra Shortest Path', pattern: 'Graphs', diff: 'Hard', url: 'https://www.geeksforgeeks.org/problems/implementing-dijkstra-set-1-adjacency-matrix/1', platform: 'GFG' },
  { id: 'gr-10', title: 'Word Ladder', pattern: 'Graphs', diff: 'Hard', url: 'https://leetcode.com/problems/word-ladder/', platform: 'LeetCode' },

  // Greedy & Heaps (10)
  { id: 'gh-1', title: 'Assign Cookies', pattern: 'Greedy & Heaps', diff: 'Easy', url: 'https://leetcode.com/problems/assign-cookies/', platform: 'LeetCode' },
  { id: 'gh-2', title: 'Kth Largest Element in Array', pattern: 'Greedy & Heaps', diff: 'Medium', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', platform: 'LeetCode' },
  { id: 'gh-3', title: 'Last Stone Weight', pattern: 'Greedy & Heaps', diff: 'Easy', url: 'https://leetcode.com/problems/last-stone-weight/', platform: 'LeetCode' },
  { id: 'gh-4', title: 'Jump Game', pattern: 'Greedy & Heaps', diff: 'Medium', url: 'https://leetcode.com/problems/jump-game/', platform: 'LeetCode' },
  { id: 'gh-5', title: 'Jump Game II', pattern: 'Greedy & Heaps', diff: 'Medium', url: 'https://leetcode.com/problems/jump-game-ii/', platform: 'LeetCode' },
  { id: 'gh-6', title: 'Gas Station', pattern: 'Greedy & Heaps', diff: 'Medium', url: 'https://leetcode.com/problems/gas-station/', platform: 'LeetCode' },
  { id: 'gh-7', title: 'Task Scheduler', pattern: 'Greedy & Heaps', diff: 'Medium', url: 'https://leetcode.com/problems/task-scheduler/', platform: 'LeetCode' },
  { id: 'gh-8', title: 'Merge Intervals', pattern: 'Greedy & Heaps', diff: 'Medium', url: 'https://leetcode.com/problems/merge-intervals/', platform: 'LeetCode' },
  { id: 'gh-9', title: 'N Meetings in One Room', pattern: 'Greedy & Heaps', diff: 'Easy', url: 'https://www.geeksforgeeks.org/problems/n-meetings-in-one-room-1587115620/1', platform: 'GFG' },
  { id: 'gh-10', title: 'Find Median from Data Stream', pattern: 'Greedy & Heaps', diff: 'Hard', url: 'https://leetcode.com/problems/find-median-from-data-stream/', platform: 'LeetCode' },

  // Dynamic Programming (12) — preserves dp-1..4
  { id: 'dp-1', title: 'Climbing Stairs', pattern: 'DP', diff: 'Easy', url: 'https://leetcode.com/problems/climbing-stairs/', platform: 'LeetCode' },
  { id: 'dp-5', title: 'Min Cost Climbing Stairs', pattern: 'DP', diff: 'Easy', url: 'https://leetcode.com/problems/min-cost-climbing-stairs/', platform: 'LeetCode' },
  { id: 'dp-2', title: 'House Robber', pattern: 'DP', diff: 'Medium', url: 'https://leetcode.com/problems/house-robber/', platform: 'LeetCode' },
  { id: 'dp-6', title: 'House Robber II', pattern: 'DP', diff: 'Medium', url: 'https://leetcode.com/problems/house-robber-ii/', platform: 'LeetCode' },
  { id: 'dp-3', title: 'Coin Change', pattern: 'DP', diff: 'Medium', url: 'https://leetcode.com/problems/coin-change/', platform: 'LeetCode' },
  { id: 'dp-7', title: 'Longest Increasing Subsequence', pattern: 'DP', diff: 'Medium', url: 'https://leetcode.com/problems/longest-increasing-subsequence/', platform: 'LeetCode' },
  { id: 'dp-4', title: 'Longest Common Subsequence', pattern: 'DP', diff: 'Medium', url: 'https://leetcode.com/problems/longest-common-subsequence/', platform: 'LeetCode' },
  { id: 'dp-8', title: 'Partition Equal Subset Sum', pattern: 'DP', diff: 'Medium', url: 'https://leetcode.com/problems/partition-equal-subset-sum/', platform: 'LeetCode' },
  { id: 'dp-9', title: 'Unique Paths', pattern: 'DP', diff: 'Medium', url: 'https://leetcode.com/problems/unique-paths/', platform: 'LeetCode' },
  { id: 'dp-10', title: '0/1 Knapsack Problem', pattern: 'DP', diff: 'Medium', url: 'https://www.geeksforgeeks.org/problems/0-1-knapsack-problem0945/1', platform: 'GFG' },
  { id: 'dp-11', title: 'Word Break', pattern: 'DP', diff: 'Medium', url: 'https://leetcode.com/problems/word-break/', platform: 'LeetCode' },
  { id: 'dp-12', title: 'Edit Distance', pattern: 'DP', diff: 'Hard', url: 'https://leetcode.com/problems/edit-distance/', platform: 'LeetCode' }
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
  const [activeFolder, setActiveFolder] = useState<PatternName | 'ALL' | null>(null);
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

  // Pinned Today's Pick so users never feel overwhelmed by ~100 Qs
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

  const openFolder = (pat: PatternName | 'ALL') => {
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
