import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { Lang } from './i18n';
import { isCloudSyncActive, supabase } from './supabase';
export type KanbanStage = 'saved' | 'applied' | 'oa' | 'interview' | 'offer';

export interface KanbanItem {
  id: string;
  title: string;
  company: string;
  type: 'Internship' | 'Full-Time' | 'Hackathon' | 'Update';
  stage: KanbanStage;
  url?: string;
  deadline?: string;
  interviewDate?: string;
  followUpDate?: string;
  priority?: 'high' | 'medium' | 'low';
  notes?: string;
  source?: string;
  lastUpdated?: string;
}

export type CareerLevel = 'Beginner' | 'Intermediate' | 'Placement Ready';

export interface ZeyloqState {
  name: string;
  level: CareerLevel;
  onboardingDone: boolean;
  year: string;
  goal: string;
  dailyHours: number;
  dailyMinutes: 30 | 60 | 120 | 180 | 240;

  xp: number;
  streak: number;
  bestStreak: number;
  examMode: boolean;

  missionDate: string;
  missionCompletedIds: string[];
  missionSkippedIds: string[];
  rolledOverTaskIds: string[];
  lastActiveDate: string;
  lastDsaDate: string;
  todayXpEarned: number;

  completedNodes: string[];
  solvedDsa: string[];
  dsaReviews: Record<string, { level: 'hard' | 'good' | 'easy'; nextDue: string }>;
  joinedSquads: string[];
  kanban: KanbanItem[];
  roadmapNotes: Record<string, string>;
  studioSubmissions: { id: string; blueprintId: string; url: string; date: string }[];
  microDone: [boolean, boolean, boolean];
  quizBestScore: number;

  lang: Lang;
  quality3d: 'full' | 'lite';
  reducedMotion: boolean;
}

export const getTodayKey = () => new Date().toISOString().slice(0, 10);

const getRelativeDate = (offsetDays: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
};

const DEFAULT_STATE: ZeyloqState = {
  name: '',
  level: 'Beginner',
  onboardingDone: false,
  year: '2nd Year',
  goal: 'Full-Stack / SDE',
  dailyHours: 2,
  dailyMinutes: 120,

  xp: 120,
  streak: 4,
  bestStreak: 4,
  examMode: false,

  missionDate: getTodayKey(),
  missionCompletedIds: [],
  missionSkippedIds: [],
  rolledOverTaskIds: [],
  lastActiveDate: getTodayKey(),
  lastDsaDate: getRelativeDate(-2),
  todayXpEarned: 0,

  completedNodes: ['fs-1-1', 'fs-1-2'],
  solvedDsa: ['sw-1'],
  dsaReviews: {},
  joinedSquads: ['sq-1'],
  kanban: [
    {
      id: 'rad-1',
      title: 'SDE Intern (Summer)',
      company: 'Razorpay',
      type: 'Internship',
      stage: 'saved',
      deadline: getRelativeDate(5),
      priority: 'high'
    },
    {
      id: 'rad-2',
      title: 'Smart India Hackathon',
      company: 'MoE India',
      type: 'Hackathon',
      stage: 'applied',
      followUpDate: getRelativeDate(2),
      priority: 'medium'
    },
    {
      id: 'rad-3',
      title: 'Associate Engineer',
      company: 'Zoho',
      type: 'Full-Time',
      stage: 'oa',
      deadline: getRelativeDate(3),
      priority: 'high'
    }
  ],
  roadmapNotes: {},
  studioSubmissions: [],
  microDone: [true, false, false],
  quizBestScore: 0,
  lang: 'en',
  quality3d: 'full',
  reducedMotion: false
};

const STORAGE_KEY = 'zeyloq_os_state_v1';

interface ZeyloqContextValue {
  state: ZeyloqState;
  addXp: (amount: number) => void;
  updateState: <K extends keyof ZeyloqState>(key: K, value: ZeyloqState[K]) => void;
  completeOnboarding: (payload: {
    name: string;
    goal: string;
    level: CareerLevel;
    year: string;
    dailyMinutes: 30 | 60 | 120 | 180 | 240;
  }) => void;
  setDailyMinutes: (mins: 30 | 60 | 120 | 180 | 240) => void;
  completeMissionTask: (taskId: string, xpReward: number, category?: 'dsa' | 'roadmap' | 'prep' | 'career' | 'project' | 'community') => void;
  skipMissionTask: (taskId: string) => void;
  keepRolledOverTask: (taskId: string) => void;
  dismissRolledOverTask: (taskId: string) => void;
  toggleNode: (nodeId: string) => void;
  toggleDsa: (qId: string) => void;
  rateDsa: (qId: string, level: 'hard' | 'good' | 'easy') => void;
  toggleSquad: (squadId: string) => void;
  addOrMoveKanban: (item: Omit<KanbanItem, 'stage'> & { stage?: KanbanStage }) => void;
  removeKanban: (id: string) => void;
  setRoadmapNote: (trackId: string, text: string) => void;
  addStudioSubmission: (blueprintId: string, url: string) => void;
  toggleMicro: (index: 0 | 1 | 2) => void;
  resetDemo: () => void;
}

const ZeyloqContext = createContext<ZeyloqContextValue | null>(null);

function migrateState(parsed: Partial<ZeyloqState>): ZeyloqState {
  const today = getTodayKey();
  const merged: ZeyloqState = { ...DEFAULT_STATE, ...parsed };

  if (!parsed.dailyMinutes && parsed.dailyHours) {
    const h = parsed.dailyHours;
    merged.dailyMinutes = h <= 0.5 ? 30 : h <= 1 ? 60 : h <= 2 ? 120 : h <= 3 ? 180 : 240;
  }

  merged.bestStreak = Math.max(merged.bestStreak ?? 0, merged.streak ?? 0);

  if (parsed.missionDate && parsed.missionDate !== today) {
    merged.missionDate = today;
    merged.todayXpEarned = 0;
    merged.missionCompletedIds = [];
    merged.missionSkippedIds = [];
    if ((parsed.missionCompletedIds?.length ?? 0) === 0 && !merged.examMode) {
      merged.rolledOverTaskIds = parsed.rolledOverTaskIds?.length
        ? parsed.rolledOverTaskIds.slice(0, 2)
        : ['dsa-daily', 'roadmap-next'];
    }
  }

  return merged;
}

export const ZeyloqProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ZeyloqState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return migrateState(JSON.parse(raw) as Partial<ZeyloqState>);
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);
  const cloudUserIdRef = useRef<string | null>(null);
  const skipNextUploadRef = useRef(false);

  // Pull cloud progress on login / initial load
  useEffect(() => {
    if (!isCloudSyncActive || !supabase) return;
    let active = true;

    const loadForSession = async (userId: string | null) => {
      cloudUserIdRef.current = userId;
      if (!userId || !supabase) return;

      const { data, error } = await supabase
        .from('student_state')
        .select('state')
        .eq('user_id', userId)
        .maybeSingle();

      if (!active || error) return;

      if (data?.state && typeof data.state === 'object') {
        skipNextUploadRef.current = true;
        setState(migrateState(data.state as Partial<ZeyloqState>));
      } else {
        await supabase
          .from('student_state')
          .upsert({ user_id: userId, state, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
      }
    };

    void supabase.auth.getSession().then(({ data }) => {
      void loadForSession(data.session?.user?.id ?? null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      void loadForSession(session?.user?.id ?? null);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced cloud auto-save (1.2s after any state change)
  useEffect(() => {
    const userId = cloudUserIdRef.current;
    if (!isCloudSyncActive || !supabase || !userId) return;
    if (skipNextUploadRef.current) {
      skipNextUploadRef.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      void supabase
        ?.from('student_state')
        .upsert({ user_id: userId, state, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [state]);

  const value = useMemo<ZeyloqContextValue>(
    () => ({
      state,
      addXp: (amount) =>
        setState((prev) => ({
          ...prev,
          xp: Math.max(0, prev.xp + amount),
          todayXpEarned: Math.max(0, prev.todayXpEarned + amount)
        })),
      updateState: (key, val) =>
        setState((prev) => ({ ...prev, [key]: val })),
      completeOnboarding: ({ name, goal, level, year, dailyMinutes }) =>
        setState((prev) => ({
          ...prev,
          name: name.trim(),
          goal,
          level,
          year,
          dailyMinutes,
          dailyHours: Math.max(0.5, dailyMinutes / 60),
          onboardingDone: true,
          xp: prev.onboardingDone ? prev.xp : prev.xp + 25
        })),
      setDailyMinutes: (mins) =>
        setState((prev) => ({
          ...prev,
          dailyMinutes: mins,
          dailyHours: Math.max(0.5, mins / 60)
        })),
      completeMissionTask: (taskId, xpReward, category) =>
        setState((prev) => {
          if (prev.missionCompletedIds.includes(taskId)) return prev;
          const today = getTodayKey();
          const streakBump = prev.lastActiveDate !== today ? prev.streak + 1 : prev.streak;
          return {
            ...prev,
            missionCompletedIds: [...prev.missionCompletedIds, taskId],
            missionSkippedIds: prev.missionSkippedIds.filter((id) => id !== taskId),
            rolledOverTaskIds: prev.rolledOverTaskIds.filter((id) => id !== taskId),
            xp: prev.xp + xpReward,
            todayXpEarned: prev.todayXpEarned + xpReward,
            streak: streakBump,
            bestStreak: Math.max(prev.bestStreak, streakBump),
            lastActiveDate: today,
            lastDsaDate: category === 'dsa' ? today : prev.lastDsaDate
          };
        }),
      skipMissionTask: (taskId) =>
        setState((prev) => ({
          ...prev,
          missionSkippedIds: prev.missionSkippedIds.includes(taskId)
            ? prev.missionSkippedIds
            : [...prev.missionSkippedIds, taskId],
          rolledOverTaskIds: prev.rolledOverTaskIds.filter((id) => id !== taskId)
        })),
      keepRolledOverTask: (taskId) =>
        setState((prev) => ({
          ...prev,
          rolledOverTaskIds: prev.rolledOverTaskIds.filter((id) => id !== taskId),
          missionSkippedIds: prev.missionSkippedIds.filter((id) => id !== taskId)
        })),
      dismissRolledOverTask: (taskId) =>
        setState((prev) => ({
          ...prev,
          rolledOverTaskIds: prev.rolledOverTaskIds.filter((id) => id !== taskId),
          missionSkippedIds: prev.missionSkippedIds.includes(taskId)
            ? prev.missionSkippedIds
            : [...prev.missionSkippedIds, taskId]
        })),
      toggleNode: (nodeId) =>
        setState((prev) => {
          const exists = prev.completedNodes.includes(nodeId);
          return {
            ...prev,
            completedNodes: exists
              ? prev.completedNodes.filter((n) => n !== nodeId)
              : [...prev.completedNodes, nodeId],
            xp: Math.max(0, prev.xp + (exists ? -25 : 25))
          };
        }),
      toggleDsa: (qId) =>
        setState((prev) => {
          const exists = prev.solvedDsa.includes(qId);
          return {
            ...prev,
            solvedDsa: exists
              ? prev.solvedDsa.filter((q) => q !== qId)
              : [...prev.solvedDsa, qId],
            lastDsaDate: exists ? prev.lastDsaDate : getTodayKey(),
            xp: Math.max(0, prev.xp + (exists ? -30 : 30))
          };
        }),
      rateDsa: (qId, level) => {
        const days = level === 'hard' ? 1 : level === 'good' ? 3 : 7;
        const due = new Date(Date.now() + days * 86400000).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short'
        });
        setState((prev) => ({
          ...prev,
          dsaReviews: { ...prev.dsaReviews, [qId]: { level, nextDue: due } },
          solvedDsa: prev.solvedDsa.includes(qId) ? prev.solvedDsa : [...prev.solvedDsa, qId],
          lastDsaDate: getTodayKey(),
          xp: prev.xp + (prev.solvedDsa.includes(qId) ? 5 : 30)
        }));
      },
      toggleSquad: (squadId) =>
        setState((prev) => {
          const exists = prev.joinedSquads.includes(squadId);
          return {
            ...prev,
            joinedSquads: exists
              ? prev.joinedSquads.filter((s) => s !== squadId)
              : [...prev.joinedSquads, squadId],
            xp: Math.max(0, prev.xp + (exists ? -20 : 20))
          };
        }),
      addOrMoveKanban: (item) =>
        setState((prev) => {
          const now = getTodayKey();
          const idx = prev.kanban.findIndex((k) => k.id === item.id);
          if (idx >= 0) {
            const copy = [...prev.kanban];
            copy[idx] = {
              ...copy[idx],
              ...item,
              stage: item.stage ?? copy[idx].stage,
              lastUpdated: now
            };
            return { ...prev, kanban: copy };
          }
          return {
            ...prev,
            kanban: [{ ...item, stage: item.stage ?? 'saved', lastUpdated: now }, ...prev.kanban],
            xp: prev.xp + 10
          };
        }),
      removeKanban: (id) =>
        setState((prev) => ({
          ...prev,
          kanban: prev.kanban.filter((k) => k.id !== id)
        })),
      setRoadmapNote: (trackId, text) =>
        setState((prev) => ({
          ...prev,
          roadmapNotes: { ...prev.roadmapNotes, [trackId]: text }
        })),
      addStudioSubmission: (blueprintId, url) =>
        setState((prev) => ({
          ...prev,
          studioSubmissions: [
            {
              id: `sub-${Date.now()}`,
              blueprintId,
              url,
              date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
            },
            ...prev.studioSubmissions
          ],
          xp: prev.xp + 40
        })),
      toggleMicro: (index) =>
        setState((prev) => {
          const next = [...prev.microDone] as [boolean, boolean, boolean];
          next[index] = !next[index];
          return {
            ...prev,
            microDone: next,
            xp: Math.max(0, prev.xp + (next[index] ? 15 : -15))
          };
        }),
      resetDemo: () => setState(DEFAULT_STATE)
    }),
    [state]
  );

  return <ZeyloqContext.Provider value={value}>{children}</ZeyloqContext.Provider>;
};

export const useZeyloq = () => {
  const ctx = useContext(ZeyloqContext);
  if (!ctx) throw new Error('useZeyloq must be used inside ZeyloqProvider');
  return ctx;
};
