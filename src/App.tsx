import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  Menu,
  Search,
  X,
  Settings,
  Sparkles,
  Layers,
  Grid,
  UserCircle2,
  ShieldCheck,
  Bell,
  ArrowRight
} from 'lucide-react';
import { HUBS, type HubId, type SceneMode } from './core/hubs';
import { UI_TEXT } from './core/i18n';
import { useZeyloq } from './core/store';
import { isCloudSyncActive, supabase } from './core/supabase';
import {
  checkIsFounderAdmin,
  fetchFounderSettings,
  getCurrentSession
} from './core/founderApi';
import { SceneCanvas } from './scene3d/SceneCanvas';
import { OnboardingModal } from './components/OnboardingModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SettingsModal } from './components/SettingsModal';
import { FounderPage } from './components/FounderPage';
import { ZeyloqChatbot } from './components/ZeyloqChatbot';
import { LegalFooter } from './components/LegalFooter';
import { Hand } from 'lucide-react';
import { PalmControl } from './components/PalmControl';
import { EntryLoader } from './components/EntryLoader';
const CommandHub = lazy(() => import('./hubs/command/CommandHub'));
const AtlasHub = lazy(() => import('./hubs/atlas/AtlasHub'));
const RoadmapsHub = lazy(() => import('./hubs/roadmaps/RoadmapsHub'));
const StudioHub = lazy(() => import('./hubs/studio/StudioHub'));
const ArenaHub = lazy(() => import('./hubs/arena/ArenaHub'));
const PrepHub = lazy(() => import('./hubs/prep/PrepHub'));
const ResumeHub = lazy(() => import('./hubs/resume/ResumeHub'));
const RadarHub = lazy(() => import('./hubs/radar/RadarHub'));
const GuildHub = lazy(() => import('./hubs/guild/GuildHub'));
const IdentityHub = lazy(() => import('./hubs/identity/IdentityHub'));

const SCROLL_ORDER: { key: string; scene: SceneMode }[] = [
  { key: 'hub-command', scene: 'hero' },
  { key: 'glass-tunnel-inline', scene: 'tunnel' },
  { key: 'hub-atlas', scene: 'atlas' },
  { key: 'hub-roadmaps', scene: 'roadmaps' },
  { key: 'hub-studio', scene: 'studio' },
  { key: 'hub-arena', scene: 'arena' },
  { key: 'hub-prep', scene: 'prep' },
  { key: 'hub-resume', scene: 'resume' },
  { key: 'hub-radar', scene: 'radar' },
  { key: 'hub-guild', scene: 'guild' },
  { key: 'hub-identity', scene: 'identity' }
];

const PRIMARY_NAV: { id: HubId; label: string }[] = [
  { id: 'command', label: 'Home' },
  { id: 'roadmaps', label: 'Roadmaps' },
  { id: 'arena', label: 'DSA' },
  { id: 'radar', label: 'Jobs' }
];

type SearchCategory = 'Hubs' | 'DSA' | 'Roadmaps' | 'Actions';

interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  category: SearchCategory;
  accent: string;
  hub?: HubId;
  action?: 'settings' | 'account' | 'tunnel' | 'onboarding' | 'quality';
}

const STATIC_SEARCH_ENTRIES: SearchEntry[] = [
  // Quick Actions
  { id: 'act-settings', title: 'Settings & Language (English / हिन्दी)', subtitle: 'Daily budget, 3D quality, Exam Mode, Reset', category: 'Actions', accent: '#7dd3fc', action: 'settings' },
  { id: 'act-account', title: 'Sign In / Account / Admin Console', subtitle: 'Student login or Founder Console (Supabase)', category: 'Actions', accent: '#4aff8a', action: 'account' },
  { id: 'act-tunnel', title: 'Explore All 10 Hubs Grid', subtitle: 'Overview grid of every Zeyloq module', category: 'Actions', accent: '#2cf3ff', action: 'tunnel' },
  { id: 'act-onboarding', title: 'Edit Career Goal & Onboarding', subtitle: 'Update target role & study hours', category: 'Actions', accent: '#ffd479', action: 'onboarding' },
  { id: 'act-quality', title: 'Toggle 3D Engine (FULL / LITE)', subtitle: 'Switch WebGL quality for smoother phone speed', category: 'Actions', accent: '#b16dff', action: 'quality' },

  // DSA Patterns (jumps to ArenaHub)
  { id: 'dsa-ar', title: 'Arrays & Hashing (12 Qs)', subtitle: 'Two Sum, Kadane, Group Anagrams, Top K', category: 'DSA', accent: '#2cf3ff', hub: 'arena' },
  { id: 'dsa-tp', title: 'Two Pointers (8 Qs)', subtitle: '3Sum, Trapping Rain Water, Container Water', category: 'DSA', accent: '#2cf3ff', hub: 'arena' },
  { id: 'dsa-sw', title: 'Sliding Window (8 Qs)', subtitle: 'Longest Substring, Minimum Window, Max K', category: 'DSA', accent: '#2cf3ff', hub: 'arena' },
  { id: 'dsa-sq', title: 'Stack & Queue (8 Qs)', subtitle: 'Valid Parentheses, Min Stack, Histogram', category: 'DSA', accent: '#2cf3ff', hub: 'arena' },
  { id: 'dsa-bs', title: 'Binary Search (8 Qs)', subtitle: 'Rotated Array, Koko Bananas, Median', category: 'DSA', accent: '#2cf3ff', hub: 'arena' },
  { id: 'dsa-ll', title: 'Linked List (8 Qs)', subtitle: 'Reverse, Cycle, LRU Cache, Merge K Lists', category: 'DSA', accent: '#2cf3ff', hub: 'arena' },
  { id: 'dsa-tr', title: 'Trees & BST (12 Qs)', subtitle: 'Invert, Level Order, Validate BST, LCA', category: 'DSA', accent: '#2cf3ff', hub: 'arena' },
  { id: 'dsa-gr', title: 'Graphs (10 Qs)', subtitle: 'Islands, Course Schedule, Dijkstra, Word Ladder', category: 'DSA', accent: '#2cf3ff', hub: 'arena' },
  { id: 'dsa-gh', title: 'Greedy & Heaps (10 Qs)', subtitle: 'Merge Intervals, Jump Game, Gas Station', category: 'DSA', accent: '#2cf3ff', hub: 'arena' },
  { id: 'dsa-dp', title: 'Dynamic Programming (12 Qs)', subtitle: 'Coin Change, LIS, LCS, Knapsack, Edit Distance', category: 'DSA', accent: '#2cf3ff', hub: 'arena' },

  // Roadmaps & Projects (Hindi-first)
  { id: 'rm-fe', title: 'Frontend Developer Roadmap', subtitle: 'HTML, CSS, JS, React, TypeScript (Hindi-first)', category: 'Roadmaps', accent: '#4aff8a', hub: 'roadmaps' },
  { id: 'rm-be', title: 'Backend Developer Roadmap', subtitle: 'Node.js, Express, SQL, APIs, Auth', category: 'Roadmaps', accent: '#4aff8a', hub: 'roadmaps' },
  { id: 'rm-fs', title: 'Full-Stack MERN Roadmap', subtitle: 'End-to-end deployable web apps', category: 'Roadmaps', accent: '#4aff8a', hub: 'roadmaps' },
  { id: 'rm-sd', title: 'Project Blueprints & Studio', subtitle: 'Build portfolio-ready projects step by step', category: 'Roadmaps', accent: '#ffd479', hub: 'studio' },
  { id: 'rm-cv', title: 'Resume & ATS Checker', subtitle: 'Placement-ready resume score & tweaks', category: 'Roadmaps', accent: '#ffd479', hub: 'resume' },
  { id: 'rm-pr', title: 'CS Fundamentals & Prep Bridge', subtitle: 'OS, DBMS, CN, OOPs quick revision', category: 'Roadmaps', accent: '#b16dff', hub: 'prep' },
  { id: 'rm-jb', title: 'Live Founder Jobs & Kanban', subtitle: 'Fresh roles + application tracker', category: 'Roadmaps', accent: '#6ee7b7', hub: 'radar' }
];

const NeonCursor: React.FC<{ disabled: boolean }> = ({ disabled }) => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (disabled || typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let tx = -100, ty = -100, rx = -100, ry = -100;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${tx - 3}px, ${ty - 3}px, 0)`;
      }
    };

    const tick = () => {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx - 15}px, ${ry - 15}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <div className="no-print hidden lg:block pointer-events-none fixed inset-0 z-40">
      <div
        ref={dotRef}
        className="h-1.5 w-1.5 rounded-full bg-[#4aff8a] shadow-[0_0_12px_#4aff8a]"
        style={{ position: 'fixed', top: 0, left: 0, transform: 'translate3d(-100px,-100px,0)' }}
      />
      <div
        ref={ringRef}
        className="h-[30px] w-[30px] rounded-full border border-[#4aff8a]/40"
        style={{ position: 'fixed', top: 0, left: 0, transform: 'translate3d(-100px,-100px,0)' }}
      />
    </div>
  );
};

export const App: React.FC = () => {
  const { state, updateState } = useZeyloq();
  const [viewMode, setViewMode] = useState<'scroll' | 'single' | 'tunnel'>('single');
  const [activeHub, setActiveHub] = useState<HubId>('command');
  const [palmActive, setPalmActive] = useState(false);
  const [palmHistory, setPalmHistory] = useState<HubId[]>([]);
  const [entryReplay, setEntryReplay] = useState(false);

  const stepHubByWave = (dir: 1 | -1) => {
    setActiveHub((prev) => {
      const idx = HUBS.findIndex((h) => h.id === prev);
      const nextIdx = (idx + dir + HUBS.length) % HUBS.length;
      setPalmHistory((hist) => [...hist.slice(-11), prev]);
      return HUBS[nextIdx].id;
    });
  };

  const goBackByPalm = () => {
    setPalmHistory((hist) => {
      if (hist.length === 0) {
        setActiveHub('command');
        return hist;
      }
      const lastId = hist[hist.length - 1];
      setActiveHub(lastId);
      return hist.slice(0, -1);
    });
  };

  const replayIntroByFist = () => {
    setEntryReplay(true);
    setShowEntry(true);
  };
  const [catFilter, setCatFilter] = useState<string>('All');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQ, setPaletteQ] = useState('');
  const [paletteCat, setPaletteCat] = useState<'All' | SearchCategory>('All');
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [isFounderAdmin, setIsFounderAdmin] = useState(false);
  const [liveBanner, setLiveBanner] = useState('');
  const [showEntry, setShowEntry] = useState(true);
  const [sceneBlend, setSceneBlend] = useState<{
    mode: SceneMode;
    nextMode?: SceneMode;
    blend: number;
  }>({ mode: 'hero', nextMode: 'tunnel', blend: 0 });

  const t = UI_TEXT[state.lang];
  const activeMeta = HUBS.find((h) => h.id === activeHub) ?? HUBS[0];

  useEffect(() => {
    if (!isCloudSyncActive) return;

    const loadHeaderStatus = async () => {
      const [settings, session] = await Promise.all([
        fetchFounderSettings(),
        getCurrentSession()
      ]);
      setLiveBanner(settings.broadcast_banner);
      setIsSignedIn(Boolean(session));
      if (session) {
        const admin = await checkIsFounderAdmin();
        setIsFounderAdmin(admin);
      } else {
        setIsFounderAdmin(false);
      }
    };

    void loadHeaderStatus();

    if (!supabase) return;
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      void loadHeaderStatus();
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [accountOpen]);

  useEffect(() => {
    if (viewMode !== 'scroll') return;

    let raf = 0;
    const measure = () => {
      const mid = window.innerHeight * 0.45;
      const centers: { scene: SceneMode; dist: number; y: number }[] = [];

      for (const item of SCROLL_ORDER) {
        const el = document.getElementById(item.key);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height * 0.5;
        centers.push({ scene: item.scene, dist: center - mid, y: center });
      }

      if (centers.length === 0) return;

      let idx = 0;
      for (let i = 0; i < centers.length - 1; i++) {
        if (centers[i].y <= mid && centers[i + 1].y >= mid) {
          idx = i;
          break;
        }
        if (mid > centers[centers.length - 1].y) {
          idx = centers.length - 1;
        }
      }

      const curr = centers[idx];
      const next = centers[idx + 1];
      if (!next) {
        setSceneBlend({ mode: curr.scene, blend: 0 });
        return;
      }

      const span = Math.max(1, next.y - curr.y);
      const raw = (mid - curr.y) / span;
      const clamped = Math.max(0, Math.min(1, raw));
      setSceneBlend({ mode: curr.scene, nextMode: next.scene, blend: clamped });
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [viewMode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
        setOnboardingOpen(false);
        setSettingsOpen(false);
        setMenuOpen(false);
        setAccountOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const jumpToHub = (id: HubId) => {
    setActiveHub(id);
    setPaletteOpen(false);
    setMenuOpen(false);
    setPaletteQ('');
    if (viewMode === 'scroll') {
      requestAnimationFrame(() => {
        document.getElementById(`hub-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      setViewMode('single');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToTunnel = () => {
    setMenuOpen(false);
    if (viewMode === 'scroll') {
      document.getElementById('glass-tunnel-inline')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setViewMode('tunnel');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderHubById = (id: HubId) => {
    switch (id) {
      case 'command':
        return (
          <CommandHub
            onOpenHub={jumpToHub}
            onOpenTunnel={scrollToTunnel}
            onOpenOnboarding={() => setOnboardingOpen(true)}
          />
        );
      case 'atlas':
      return <AtlasHub onOpenHub={(id) => { setActiveHub(id); setViewMode('single'); }} />;
      case 'roadmaps':
        return <RoadmapsHub />;
      case 'studio':
        return <StudioHub />;
      case 'arena':
        return <ArenaHub />;
      case 'prep':
        return <PrepHub />;
      case 'resume':
        return <ResumeHub />;
      case 'radar':
        return <RadarHub />;
      case 'guild':
        return <GuildHub />;
      case 'identity':
        return <IdentityHub />;
    }
  };

  const filteredTunnelHubs = useMemo(
    () => (catFilter === 'All' ? HUBS : HUBS.filter((h) => h.category === catFilter)),
    [catFilter]
  );

  const allSearchEntries = useMemo<SearchEntry[]>(() => {
    const hubEntries: SearchEntry[] = HUBS.map((h) => ({
      id: `hub-${h.id}`,
      title: `${h.num} · ${state.lang === 'hi' ? h.titleHi : h.title}`,
      subtitle: state.lang === 'hi' ? h.taglineHi : h.tagline,
      category: 'Hubs',
      accent: h.accent,
      hub: h.id
    }));
    return [...hubEntries, ...STATIC_SEARCH_ENTRIES];
  }, [state.lang]);

  const filteredPalette = useMemo(() => {
    const q = paletteQ.trim().toLowerCase();
    return allSearchEntries.filter((item) => {
      if (paletteCat !== 'All' && item.category !== paletteCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [allSearchEntries, paletteCat, paletteQ]);

  const runSearchEntry = (entry: SearchEntry) => {
    setPaletteOpen(false);
    setPaletteQ('');
    setPaletteCat('All');
    if (entry.hub) {
      jumpToHub(entry.hub);
      return;
    }
    switch (entry.action) {
      case 'settings':
        setSettingsOpen(true);
        break;
      case 'account':
        setAccountOpen(true);
        break;
      case 'tunnel':
        scrollToTunnel();
        break;
      case 'onboarding':
        setOnboardingOpen(true);
        break;
      case 'quality':
        updateState('quality3d', state.quality3d === 'full' ? 'lite' : 'full');
        break;
    }
  };

  const canvasMode: SceneMode =
    viewMode === 'tunnel'
      ? 'tunnel'
      : viewMode === 'single'
        ? activeMeta.scene
        : sceneBlend.mode;

  const canvasNext: SceneMode | undefined = viewMode === 'scroll' ? sceneBlend.nextMode : undefined;
  const canvasBlend: number = viewMode === 'scroll' ? sceneBlend.blend : 0;

  return (
    <div className="min-h-screen text-white selection:bg-[#4aff8a]/30 selection:text-white">
     <button
        type="button"
        onClick={() => setPalmActive((v) => !v)}
        className="fixed bottom-4 left-4 z-30 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#040a12]/85 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/15 transition"
      >
        <Hand className="h-3.5 w-3.5 text-emerald-300" />
        <span>{palmActive ? 'Stop Palm' : 'Palm Control'}</span>
      </button>

      <PalmControl
        active={palmActive}
        onToggle={setPalmActive}
        onStepHub={stepHubByWave}
        onBackHub={goBackByPalm}
        onScrollTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onReplayLogo={replayIntroByFist}
      />

      {showEntry && (
        <EntryLoader
          key={entryReplay ? 'replay' : 'initial'}
          tagline="CAREER OS"
          forceReplay={entryReplay}
          onDone={() => {
            setShowEntry(false);
            setEntryReplay(false);
          }}
        />
      )}
      {/* Full-sharpness 3D background — NO dimming scrim! */}
      <SceneCanvas
        mode={canvasMode}
        nextMode={canvasNext}
        blend={canvasBlend}
        quality={state.quality3d}
        reducedMotion={state.reducedMotion}
      />

      <NeonCursor disabled={state.reducedMotion || state.quality3d === 'lite'} />

      {/* Sleek Dark-Glass Header matched natively to the 3D world */}
      <header className="no-print sticky top-0 z-30 border-b border-[#7dd3fc]/15 bg-[#091622]/[0.78] backdrop-blur-2xl shadow-[0_8px_36px_rgba(0,0,0,0.45)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-5 py-3.5">
          {/* Left: Menu + Glowing Zeyloq Brand */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open All 10 Hubs Menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/15 transition"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              onClick={() => jumpToHub('command')}
              className="flex items-center gap-2.5 group"
              aria-label="Zeyloq Home"
            >
              <svg
                viewBox="0 0 40 40"
                className="h-9 w-9 shrink-0 drop-shadow-[0_0_14px_rgba(74,255,138,0.45)] transition-transform duration-200 group-hover:scale-105"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id="zlq-ring" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="50%" stopColor="#4aff8a" />
                    <stop offset="100%" stopColor="#2cf3ff" />
                  </linearGradient>
                  <linearGradient id="zlq-core" x1="8" y1="8" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#0f1722" />
                    <stop offset="100%" stopColor="#05080d" />
                  </linearGradient>
                </defs>
                <path
                  d="M20 2.5L35.2 11.2V28.8L20 37.5L4.8 28.8V11.2L20 2.5Z"
                  fill="url(#zlq-core)"
                  stroke="url(#zlq-ring)"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M12.5 13.5H27.5L14.5 26.5H27.5"
                  stroke="url(#zlq-ring)"
                  strokeWidth="3.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="27.5" cy="13.5" r="1.9" fill="#ffffff" />
                <circle cx="12.5" cy="26.5" r="1.9" fill="#4aff8a" />
              </svg>
              <span className="flex items-baseline gap-0.5 text-lg sm:text-xl font-black tracking-[0.22em] text-white">
                ZEY<span className="bg-gradient-to-r from-white via-[#4aff8a] to-[#2cf3ff] bg-clip-text text-transparent">LOQ</span>
              </span>
            </button>
          </div>

          {/* Right: 5 Clean Links + Search Icon + Settings Icon + Unified Sign In / Console */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1 mr-1">
              {PRIMARY_NAV.map((item) => {
                const isAct = viewMode !== 'tunnel' && activeHub === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => jumpToHub(item.id)}
                    className={`rounded-xl px-3.5 py-2 text-[15px] font-semibold transition ${
                      isAct
                        ? 'bg-[#4aff8a]/[0.18] text-[#4aff8a] border border-[#4aff8a]/45'
                        : 'text-white/90 hover:text-white hover:bg-white/10 border border-transparent'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <button
              onClick={() => setPaletteOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/15 transition"
              title="Search"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/15 transition"
              title="Settings"
              aria-label="Open Settings"
            >
              <Settings className="h-5 w-5" />
            </button>
            <button
              onClick={() => setAccountOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                isFounderAdmin
                  ? 'bg-[#4aff8a] text-[#04060a] shadow-[0_0_20px_rgba(74,255,138,0.35)] hover:brightness-110'
                  : 'bg-gradient-to-r from-[#e6f6f2] to-[#dceef7] text-[#081c26] shadow-[0_4px_16px_rgba(125,211,252,0.18)] hover:brightness-105'
              }`}
              title="Student / Founder Account"
            >
              {isFounderAdmin ? (
                <ShieldCheck className="h-4 w-4" />
              ) : (
                <UserCircle2 className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {isFounderAdmin ? 'Console' : isSignedIn ? 'Account' : 'Sign In'}
              </span>
            </button>
          </div>
        </div>

        {/* Live Broadcast Banner — sleek navy-teal-emerald frosted glass matched to 3D */}
        {liveBanner.trim() && (
          <div className="border-t border-[#7dd3fc]/20 bg-gradient-to-r from-[#0d2233]/[0.88] via-[#133339]/[0.88] to-[#0d2233]/[0.88] backdrop-blur-xl text-[#eef6f9] px-4 py-2 text-center text-xs sm:text-sm font-semibold flex items-center justify-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6ee7b7]/35 bg-[#6ee7b7]/[0.14] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#a7f3d0] uppercase shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4aff8a] animate-pulse" />
              Live
            </span>
            <Bell className="h-3.5 w-3.5 text-[#bae6fd] shrink-0" />
            <span className="text-[#f0f9ff] font-medium tracking-wide">{liveBanner}</span>
          </div>
        )}
      </header>

      {/* Dark-Glass Slide-out All 10 Hubs Menu */}
      {menuOpen && (
        <div className="no-print fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-80 max-w-[88vw] flex-col border-r border-white/15 bg-[#060b10]/[0.96] backdrop-blur-2xl text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
              <span className="text-xl font-black tracking-tight">All 10 Hubs</span>
              <button
                onClick={() => setMenuOpen(false)}
                aria-label="Close Menu"
                className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {HUBS.map((h) => {
                const isAct = activeHub === h.id && viewMode !== 'tunnel';
                return (
                  <button
                    key={h.id}
                    onClick={() => jumpToHub(h.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                      isAct
                        ? 'bg-[#4aff8a]/20 text-[#4aff8a] border border-[#4aff8a]/40'
                        : 'text-white/90 hover:bg-white/10 border border-transparent'
                    }`}
                  >
                    <span>
                      <span className="mr-2 font-mono text-xs" style={{ color: h.accent }}>{h.num}</span>
                      {state.lang === 'hi' ? h.titleHi : h.title}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-white/15 p-4 space-y-2 bg-black/40">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setViewMode((m) => (m === 'scroll' ? 'single' : 'scroll'));
                    setMenuOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15"
                >
                  <Layers className="h-3.5 w-3.5" />
                  {viewMode === 'scroll' ? 'Tab Mode' : 'Overview'}
                </button>
                <button
                  onClick={scrollToTunnel}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15"
                >
                  <Grid className="h-3.5 w-3.5" /> Grid View
                </button>
              </div>
              <button
                onClick={() => updateState('quality3d', state.quality3d === 'full' ? 'lite' : 'full')}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#4aff8a]/40 bg-[#4aff8a]/[0.12] px-3 py-2 text-xs font-bold text-[#4aff8a] hover:bg-[#4aff8a]/20"
              >
                <Sparkles className="h-3.5 w-3.5" /> 3D Engine: {state.quality3d.toUpperCase()}
              </button>
            </div>
          </aside>
        </div>
      )}

      <main data-hub={activeHub} className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 pt-7 pb-24 md:pb-12">
        {viewMode === 'tunnel' && (
          <div className="space-y-6 pb-16 min-h-[85vh]">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-bold tracking-[0.22em] text-[#4aff8a] uppercase mb-2">
                  All Modules
                </p>
                <h1 className="text-4xl md:text-5xl font-black tracking-tight">
                  10 Hubs. One OS.
                </h1>
              </div>
              <div className="flex flex-wrap gap-2">
                {['All', 'Core', 'Build', 'Career', 'Community'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setCatFilter(c)}
                    className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                      catFilter === c
                        ? 'border-[#4aff8a] bg-[#4aff8a]/20 text-[#4aff8a]'
                        : 'border-white/20 bg-black/50 text-white/85 hover:bg-white/10'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTunnelHubs.map((h) => (
                <button
                  key={h.id}
                  onClick={() => {
                    setActiveHub(h.id);
                    setViewMode('single');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="glass-panel rounded-2xl p-6 text-left transition hover:-translate-y-1 space-y-2"
                >
                  <div className="text-xs font-mono font-bold" style={{ color: h.accent }}>
                    {h.num} · {h.category}
                  </div>
                  <div className="text-xl font-bold text-white">
                    {state.lang === 'hi' ? h.titleHi : h.title}
                  </div>
                  <p className="text-sm text-white/80 leading-relaxed">
                    {state.lang === 'hi' ? h.taglineHi : h.tagline}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {viewMode === 'single' && (
          <Suspense
            fallback={
              <div className="glass-panel rounded-2xl p-10 text-center text-sm font-mono text-[#4aff8a] animate-pulse">
                {t.loadingHub}
              </div>
            }
          >
            {renderHubById(activeHub)}
          </Suspense>
        )}

        {viewMode === 'scroll' && (
          <div className="space-y-4">
            {HUBS.map((h) => (
              <section key={h.id} id={`hub-${h.id}`} className="scroll-mt-24">
                <div className="glass-panel rounded-2xl p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="font-mono text-xs font-bold tracking-[0.2em] uppercase" style={{ color: h.accent }}>
                      {h.num} · {h.category}
                    </div>
                    <h2 className="text-2xl font-bold text-white">
                      {state.lang === 'hi' ? h.titleHi : h.title}
                    </h2>
                    <p className="text-sm text-white/85 leading-relaxed">
                      {state.lang === 'hi' ? h.taglineHi : h.tagline}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setActiveHub(h.id);
                      setViewMode('single');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="rounded-xl px-5 py-2.5 text-sm font-bold text-[#04060a] transition hover:brightness-110"
                    style={{ backgroundColor: h.accent }}
                  >
                    Open Hub →
                  </button>
                </div>
              </section>
            ))}
          </div>
        )}
        <LegalFooter />
      </main>

      <OnboardingModal open={onboardingOpen} onClose={() => setOnboardingOpen(false)} />
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onEditProfile={() => {
          setSettingsOpen(false);
          setOnboardingOpen(true);
        }}
      />
      <FounderPage
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        initialView="console"
      />
      <MobileBottomNav
        activeHub={activeHub}
        viewMode={viewMode}
        onJump={(id) => {
          setActiveHub(id);
          setViewMode('single');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAll={() => {
          setViewMode('tunnel');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
      <ZeyloqChatbot
        onJumpHub={jumpToHub}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {paletteOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm p-4 pt-20 sm:pt-24"
          onClick={() => setPaletteOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-[#7dd3fc]/25 bg-[#0a1a27]/[0.96] backdrop-blur-2xl p-4 space-y-3 shadow-[0_24px_80px_rgba(0,0,0,0.72)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-white/15 pb-3">
              <Search className="h-4 w-4 text-[#7dd3fc]" />
              <input
                autoFocus
                value={paletteQ}
                onChange={(e) => setPaletteQ(e.target.value)}
                placeholder="Search hubs, DSA patterns, roadmaps, settings..."
                className="flex-1 bg-transparent text-sm text-white placeholder:text-white/50 outline-none"
              />
              <button
                onClick={() => setPaletteOpen(false)}
                aria-label="Close Search"
                className="rounded-lg p-1 text-white/60 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Hubs', 'DSA', 'Roadmaps', 'Actions'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setPaletteCat(cat)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    paletteCat === cat
                      ? 'border-[#6ee7b7]/50 bg-[#6ee7b7]/[0.18] text-[#a7f3d0]'
                      : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="max-h-80 overflow-y-auto space-y-1 pr-1">
              {filteredPalette.length === 0 ? (
                <div className="py-8 text-center text-sm text-white/60">
                  No matches found. Try searching "DSA", "Jobs", "Settings", or "Roadmap".
                </div>
              ) : (
                filteredPalette.map((entry) => (
                  <button
                    key={entry.id}
                    onClick={() => runSearchEntry(entry)}
                    className="group flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left hover:bg-white/10 transition"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: entry.accent }}
                        />
                        <span className="text-sm font-semibold text-white truncate">
                          {entry.title}
                        </span>
                      </div>
                      <div className="text-xs text-white/60 truncate pl-4 mt-0.5">
                        {entry.subtitle}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-white/70">
                        {entry.category}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-white/40 group-hover:text-[#4aff8a] group-hover:translate-x-0.5 transition" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
