import type { HubId } from './hubs';
import type { ZeyloqState } from './store';

export type MissionPriority = 'P0' | 'P1' | 'P2' | 'P3';

export type MissionCategory = 'dsa' | 'roadmap' | 'prep' | 'career' | 'project' | 'community';

export interface MissionTask {
  id: string;
  priority: MissionPriority;
  priorityLabel: string;
  category: MissionCategory;
  hub: HubId;
  actionLabel: string;
  title: string;
  subtitle: string;
  estimatedMin: number;
  xpReward: number;
  reason: string;
}

export interface SmartInsight {
  id: string;
  tone: 'urgent' | 'warn' | 'good' | 'info';
  message: string;
  ctaLabel: string;
  hub: HubId;
}

export interface DailyMissionPlan {
  tasks: MissionTask[];
  totalMinutes: number;
  completedCount: number;
  remainingCount: number;
  progressPct: number;
  allDone: boolean;
  insights: SmartInsight[];
  tomorrowPreview: string[];
  rolledOverCount: number;
}

const TRACK_ROADMAP_NEXT: Record<string, { title: string; subtitle: string; est: number }> = {
  'Full-Stack / SDE': {
    title: 'ROADMAP — React State & Routing',
    subtitle: 'Complete 1 active roadmap node + add short notes',
    est: 45
  },
  'Software Engineering': {
    title: 'ROADMAP — API Design & Auth Flow',
    subtitle: 'Complete 1 core backend module node',
    est: 45
  },
  'AI / ML': {
    title: 'ROADMAP — Feature Engineering & Evaluation',
    subtitle: 'Finish 1 ML pipeline node + note metrics',
    est: 45
  },
  'Data': {
    title: 'ROADMAP — SQL Window Functions',
    subtitle: 'Practice RANK, LAG, and running totals',
    est: 40
  },
  'Cloud / DevOps': {
    title: 'ROADMAP — Docker Multi-Stage Builds',
    subtitle: 'Containerize 1 small service and shrink image size',
    est: 45
  },
  'Cybersecurity': {
    title: 'ROADMAP — OWASP Top 10 Basics',
    subtitle: 'Trace XSS / CSRF defenses on a safe demo app',
    est: 40
  },
  'Competitive Programming': {
    title: 'ROADMAP — Binary Search on Answer',
    subtitle: 'Master monotonic predicate templates',
    est: 40
  },
  'General Placement': {
    title: 'ROADMAP — Core Placement Foundation',
    subtitle: 'Finish 1 foundational module node',
    est: 40
  }
};

const daysBetween = (isoDate?: string): number | null => {
  if (!isoDate) return null;
  const target = new Date(isoDate);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / 86400000);
};

export function generateDailyMission(state: ZeyloqState): DailyMissionPlan {
  const budget = state.dailyMinutes ?? 120;
  const candidates: MissionTask[] = [];

  const urgentInterview = state.kanban.find((k) => {
    if (k.stage !== 'interview') return false;
    const d = daysBetween(k.interviewDate);
    return d === null || d <= 5;
  });

  if (urgentInterview) {
    const d = daysBetween(urgentInterview.interviewDate);
    candidates.push({
      id: `p0-interview-${urgentInterview.id}`,
      priority: 'P0',
      priorityLabel: 'URGENT',
      category: 'career',
      hub: 'prep',
      actionLabel: 'PREP NOW',
      title: `INTERVIEW — ${urgentInterview.company}`,
      subtitle:
        d !== null && d >= 0
          ? `Prep role-specific Q&A (${d === 0 ? 'today' : `in ${d}d`})`
          : `Revise core Q&A and STAR stories for ${urgentInterview.title}`,
      estimatedMin: 30,
      xpReward: 60,
      reason: 'Active interview stage in Radar'
    });
  }

  const urgentOaOrDeadline = state.kanban.find((k) => {
    if (k.stage === 'offer') return false;
    const d = daysBetween(k.deadline);
    return d !== null && d >= 0 && d <= 4;
  });

  if (urgentOaOrDeadline) {
    const d = daysBetween(urgentOaOrDeadline.deadline) ?? 0;
    candidates.push({
      id: `p0-deadline-${urgentOaOrDeadline.id}`,
      priority: 'P0',
      priorityLabel: 'URGENT',
      category: 'career',
      hub: 'radar',
      actionLabel: 'OPEN RADAR',
      title: `DEADLINE — ${urgentOaOrDeadline.company}`,
      subtitle: `${urgentOaOrDeadline.title} (${d === 0 ? 'due today' : `${d} days left`})`,
      estimatedMin: 15,
      xpReward: 40,
      reason: 'Upcoming application/OA deadline'
    });
  }

  if (state.examMode) {
    candidates.push({
      id: 'p0-exam-lite',
      priority: 'P0',
      priorityLabel: 'STREAK SAFE',
      category: 'prep',
      hub: 'prep',
      actionLabel: 'OPEN PREP',
      title: 'EXAM MODE — 15m Quick Revision',
      subtitle: 'Keep your streak alive without overloading exam week',
      estimatedMin: 15,
      xpReward: 30,
      reason: 'Exam Mode is active'
    });
  }

  const hardEntries = Object.entries(state.dsaReviews).filter(([, r]) => r.level === 'hard');
  const daysSinceDsa = Math.max(0, -(daysBetween(state.lastDsaDate) ?? 0));

  if (!state.examMode) {
    const dsaCount = budget >= 120 ? 2 : 1;
    const dsaMin = budget <= 30 ? 20 : dsaCount === 2 ? 45 : 25;
    candidates.push({
      id: 'dsa-daily',
      priority: daysSinceDsa >= 3 || hardEntries.length > 0 ? 'P0' : 'P1',
      priorityLabel: daysSinceDsa >= 3 ? 'OVERDUE' : 'IMPORTANT',
      category: 'dsa',
      hub: 'arena',
      actionLabel: 'START',
      title: hardEntries.length > 0 ? 'DSA — Revise Weak Patterns' : 'DSA — Pattern Practice',
      subtitle:
        hardEntries.length > 0
          ? `Re-attempt ${Math.min(dsaCount, hardEntries.length)} problem(s) marked Hard`
          : `Solve ${dsaCount} problem${dsaCount > 1 ? 's' : ''} (${state.solvedDsa.length} solved so far)`,
      estimatedMin: dsaMin,
      xpReward: dsaCount === 2 ? 50 : 35,
      reason: daysSinceDsa >= 3 ? `No DSA logged for ${daysSinceDsa} days` : 'Daily problem-solving muscle'
    });
  }

  const nextRoadmap = TRACK_ROADMAP_NEXT[state.goal] ?? TRACK_ROADMAP_NEXT['Full-Stack / SDE'];
  if (!state.examMode) {
    candidates.push({
      id: 'roadmap-next',
      priority: 'P1',
      priorityLabel: 'IMPORTANT',
      category: 'roadmap',
      hub: 'roadmaps',
      actionLabel: 'CONTINUE',
      title: nextRoadmap.title,
      subtitle: nextRoadmap.subtitle,
      estimatedMin: budget <= 30 ? 15 : budget <= 60 ? 30 : nextRoadmap.est,
      xpReward: 45,
      reason: `${state.completedNodes.length} roadmap nodes completed`
    });
  }

  if (!state.examMode && budget >= 120) {
    const subCount = state.studioSubmissions.length;
    candidates.push({
      id: 'project-step',
      priority: subCount === 0 ? 'P1' : 'P2',
      priorityLabel: subCount === 0 ? 'IMPORTANT' : 'GROWTH',
      category: 'project',
      hub: 'studio',
      actionLabel: 'OPEN STUDIO',
      title: subCount === 0 ? 'PROJECT — Start Blueprint #1' : 'PROJECT — Ship Next Milestone',
      subtitle:
        subCount === 0
          ? 'Pick 1 deployable blueprint & push initial repo'
          : `Polish README or deploy update (${subCount} submitted)`,
      estimatedMin: budget >= 240 ? 60 : 40,
      xpReward: 55,
      reason: 'Portfolio proof beats passive watching'
    });
  }

  if (!state.examMode && budget >= 180) {
    candidates.push({
      id: 'prep-core',
      priority: 'P1',
      priorityLabel: 'IMPORTANT',
      category: 'prep',
      hub: 'prep',
      actionLabel: 'START',
      title: 'PREP — CS Core Revision',
      subtitle: 'Revise OOP / DBMS / OS key interview Q&As',
      estimatedMin: 30,
      xpReward: 35,
      reason: 'Prevents last-minute placement panic'
    });
  }

  const pendingFollowUp = state.kanban.find((k) => k.stage === 'applied' || k.stage === 'saved');
  if (pendingFollowUp && budget >= 60 && !state.examMode) {
    candidates.push({
      id: `career-followup-${pendingFollowUp.id}`,
      priority: 'P2',
      priorityLabel: 'GROWTH',
      category: 'career',
      hub: 'radar',
      actionLabel: 'OPEN RADAR',
      title: `CAREER — Review ${pendingFollowUp.company}`,
      subtitle:
        pendingFollowUp.stage === 'saved'
          ? `Decide to apply or remove "${pendingFollowUp.title}"`
          : `Check status & plan follow-up for "${pendingFollowUp.title}"`,
      estimatedMin: 10,
      xpReward: 20,
      reason: `${state.kanban.length} items tracked in Radar`
    });
  }

  if (!state.examMode && budget >= 240) {
    candidates.push({
      id: 'community-sprint',
      priority: 'P3',
      priorityLabel: 'OPTIONAL',
      category: 'community',
      hub: 'guild',
      actionLabel: 'OPEN GUILD',
      title: 'GUILD — Check Weekly Sprint',
      subtitle: 'Post progress update or read 1 placement diary',
      estimatedMin: 15,
      xpReward: 20,
      reason: 'Accountability keeps streaks consistent'
    });
  }

  const maxTasks = state.examMode ? 2 : budget <= 30 ? 2 : budget <= 60 ? 3 : budget <= 180 ? 4 : 5;
  const activeCandidates = candidates.filter((c) => !state.missionSkippedIds.includes(c.id));

  const picked: MissionTask[] = [];
  let runningMin = 0;

  for (const task of activeCandidates) {
    if (picked.length >= maxTasks) break;
    if (picked.length > 0 && runningMin + task.estimatedMin > budget + 15) continue;
    picked.push(task);
    runningMin += task.estimatedMin;
  }

  if (picked.length === 0 && candidates.length > 0) {
    picked.push(candidates[0]);
    runningMin = candidates[0].estimatedMin;
  }

  const completedCount = picked.filter((t) => state.missionCompletedIds.includes(t.id)).length;
  const totalMinutes = picked.reduce((acc, t) => acc + t.estimatedMin, 0);
  const progressPct = picked.length > 0 ? Math.round((completedCount / picked.length) * 100) : 0;

  const insights: SmartInsight[] = [];

  if (urgentInterview) {
    insights.push({
      id: 'ins-int',
      tone: 'urgent',
      message: `Active interview tracked for ${urgentInterview.company}. Prioritize Prep Bridge before new topics.`,
      ctaLabel: 'Open Prep',
      hub: 'prep'
    });
  } else if (urgentOaOrDeadline) {
    const d = daysBetween(urgentOaOrDeadline.deadline) ?? 0;
    insights.push({
      id: 'ins-dl',
      tone: 'urgent',
      message: `${urgentOaOrDeadline.company} deadline is in ${d === 0 ? 'today' : `${d} day${d > 1 ? 's' : ''}`}.`,
      ctaLabel: 'Open Radar',
      hub: 'radar'
    });
  }

  if (daysSinceDsa >= 3) {
    insights.push({
      id: 'ins-dsa-gap',
      tone: 'warn',
      message: `You haven't logged DSA practice for ${daysSinceDsa} days. One quick problem rebuilds momentum.`,
      ctaLabel: 'Open Arena',
      hub: 'arena'
    });
  }

  if (hardEntries.length > 0) {
    insights.push({
      id: 'ins-weak',
      tone: 'warn',
      message: `${hardEntries.length} DSA problem${hardEntries.length > 1 ? 's' : ''} marked Hard — due for revision.`,
      ctaLabel: 'Revise Weak',
      hub: 'arena'
    });
  }

  if (state.studioSubmissions.length === 0) {
    insights.push({
      id: 'ins-proj',
      tone: 'info',
      message: 'Zero project builds submitted yet. Shipping 1 blueprint upgrades your portfolio fast.',
      ctaLabel: 'Open Studio',
      hub: 'studio'
    });
  } else {
    insights.push({
      id: 'ins-proj-good',
      tone: 'good',
      message: `Portfolio progress: ${state.studioSubmissions.length} project build${state.studioSubmissions.length > 1 ? 's' : ''} logged.`,
      ctaLabel: 'View Studio',
      hub: 'studio'
    });
  }

  const tomorrowPreview = [
    `Next DSA slot (${budget <= 30 ? '1 problem' : '1–2 pattern problems'})`,
    `Continue ${state.goal} roadmap`,
    state.kanban.some((k) => k.stage === 'oa' || k.stage === 'interview')
      ? 'Follow up on active Radar opportunities'
      : '15–30m CS Core revision or Studio build'
  ];

  return {
    tasks: picked,
    totalMinutes,
    completedCount,
    remainingCount: picked.length - completedCount,
    progressPct,
    allDone: picked.length > 0 && completedCount === picked.length,
    insights: insights.slice(0, 3),
    tomorrowPreview,
    rolledOverCount: state.rolledOverTaskIds.length
  };
}

export function formatMinutes(mins: number): string {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}
