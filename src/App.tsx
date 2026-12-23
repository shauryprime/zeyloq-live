import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Command, Grid, Globe, Sparkles, Search, X, Layers, Settings } from 'lucide-react';
import { HUBS, type HubId, type SceneMode } from './core/hubs';
import { UI_TEXT } from './core/i18n';
import { useZeyloq } from './core/store';
import { SceneCanvas } from './scene3d/SceneCanvas';
import { OnboardingModal } from './components/OnboardingModal';
import { SettingsModal } from './components/SettingsModal';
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

const LazyViewportHub: React.FC<{
  hubId: HubId;
  accent: string;
  title: string;
  loadingText: string;
  onActive: (id: HubId) => void;
  children: React.ReactNode;
}> = ({ hubId, accent, title, loadingText, onActive, children }) => {
  const ref = useRef<HTMLElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(hubId === 'command');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const loadObs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad(true);
          loadObs.disconnect();
        }
      },
      { rootMargin: '260px 0px' }
    );
    loadObs.observe(el);

    const activeObs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          onActive(hubId);
        }
      },
      { rootMargin: '-40% 0px -45% 0px' }
    );
    activeObs.observe(el);

    return () => {
      loadObs.disconnect();
      activeObs.disconnect();
    };
  }, [hubId, onActive]);

  return (
    <section
      id={`hub-${hubId}`}
      ref={ref}
      className="min-h-[95vh] scroll-mt-28 py-14 flex flex-col justify-center border-b border-white/[0.06] last:border-b-0"
    >
      {shouldLoad ? (
        <Suspense
          fallback={
            <div
              className="glass-panel rounded-2xl p-10 text-center text-sm font-mono animate-pulse"
              style={{ color: accent }}
            >
              {loadingText}
            </div>
          }
        >
          {children}
        </Suspense>
      ) : (
        <div className="glass-panel rounded-2xl p-12 text-center space-y-2">
          <div className="font-mono text-xs tracking-widest uppercase" style={{ color: accent }}>
            {title}
          </div>
          <p className="text-xs text-white/45">Scroll closer to load this module on demand</p>
        </div>
      )}
    </section>
  );
};

export const App: React.FC = () => {
  const { state, updateState } = useZeyloq();
  const [viewMode, setViewMode] = useState<'scroll' | 'single' | 'tunnel'>('scroll');
  const [activeHub, setActiveHub] = useState<HubId>('command');
  const [catFilter, setCatFilter] = useState<string>('All');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQ, setPaletteQ] = useState('');
  const [onboardingOpen, setOnboardingOpen] = useState(false);
const [settingsOpen, setSettingsOpen] = useState(false);
  const [sceneBlend, setSceneBlend] = useState<{
    mode: SceneMode;
    nextMode?: SceneMode;
    blend: number;
  }>({ mode: 'hero', nextMode: 'tunnel', blend: 0 });

  const t = UI_TEXT[state.lang];
  const activeMeta = HUBS.find((h) => h.id === activeHub) ?? HUBS[0];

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
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const jumpToHub = (id: HubId) => {
    setActiveHub(id);
    setPaletteOpen(false);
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
        return <AtlasHub />;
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

  const filteredPalette = HUBS.filter(
    (h) =>
      h.title.toLowerCase().includes(paletteQ.toLowerCase()) ||
      h.tagline.toLowerCase().includes(paletteQ.toLowerCase())
  );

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
      <SceneCanvas
        mode={canvasMode}
        nextMode={canvasNext}
        blend={canvasBlend}
        quality={state.quality3d}
        reducedMotion={state.reducedMotion}
      />

      <NeonCursor disabled={state.reducedMotion || state.quality3d === 'lite'} />
<header className="no-print sticky top-0 z-30 border-b border-white/15 bg-[#04060a]/85 backdrop-blur-2xl shadow-[0_8px_40px_rgba(0,0,0,0.55)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5">
          {/* Bold Glowing Brand Mark */}
          <button
            onClick={() => jumpToHub('command')}
            className="flex items-center gap-3 group"
          >
            <span className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#4aff8a]/80 bg-[#4aff8a]/15 shadow-[0_0_20px_rgba(74,255,138,0.45)] group-hover:scale-105 transition">
              <span className="h-2.5 w-2.5 rounded-full bg-[#4aff8a]" />
            </span>
            <span className="text-lg sm:text-xl font-black tracking-[0.22em] text-white">
              ZEY<span className="text-[#4aff8a]">LOQ</span>
            </span>
            <span className="hidden sm:inline-block rounded-full border border-[#4aff8a]/35 bg-[#4aff8a]/10 px-2 py-0.5 font-mono text-[10px] font-bold tracking-widest text-[#4aff8a] uppercase">
              OS v2
            </span>
          </button>

          {/* Crisp High-Contrast Action Pills */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setViewMode((m) => (m === 'scroll' ? 'single' : 'scroll'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                viewMode === 'scroll'
                  ? 'border-[#4aff8a]/70 bg-[#4aff8a]/20 text-[#4aff8a] shadow-[0_0_16px_rgba(74,255,138,0.2)]'
                  : 'border-white/20 bg-white/10 text-white hover:bg-white/15'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{viewMode === 'scroll' ? 'Scroll Mode' : 'Tab Mode'}</span>
            </button>
            <button
              onClick={scrollToTunnel}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                viewMode === 'tunnel'
                  ? 'border-[#b16dff] bg-[#b16dff]/25 text-white'
                  : 'border-white/20 bg-white/10 text-white hover:bg-white/15'
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.backToHubs}</span>
            </button>
            <button
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15"
              title="Command Palette (Ctrl+K)"
            >
              <Command className="h-3.5 w-3.5" />
              <span className="hidden md:inline font-mono text-[11px]">Ctrl+K</span>
            </button>
            <button
              onClick={() => updateState('lang', state.lang === 'en' ? 'hi' : 'en')}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-mono font-bold text-white hover:bg-white/15"
            >
              <Globe className="h-3.5 w-3.5" />
              {state.lang.toUpperCase()}
            </button>
            <button
              onClick={() => updateState('quality3d', state.quality3d === 'full' ? 'lite' : 'full')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#4aff8a]/50 bg-[#4aff8a]/15 px-3.5 py-2 text-xs font-mono font-bold text-[#4aff8a] hover:bg-[#4aff8a]/25"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{state.quality3d === 'full' ? t.fullMode : t.liteMode}</span>
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20 transition"
              title="Central Settings"
              aria-label="Open Settings"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Bolder, Brighter Hub Chip Bar */}
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-5 pb-3 scrollbar-none">
          {HUBS.map((h) => {
            const isAct = activeHub === h.id && viewMode !== 'tunnel';
            return (
              <button
                key={h.id}
                onClick={() => jumpToHub(h.id)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-mono font-semibold tracking-wide transition ${
                  isAct
                    ? 'bg-white/15 text-white border-white/60 shadow-[0_0_16px_rgba(255,255,255,0.12)]'
                    : 'border-white/15 bg-black/40 text-white/75 hover:text-white hover:border-white/35'
                }`}
              >
                <span style={{ color: h.accent }}>{h.num}</span> {h.title}
              </button>
            );
          })}
        </div>
      </header>

      {viewMode === 'scroll' && (
        <nav
          aria-label="World Navigation Rail"
          className="no-print fixed right-3 top-1/2 -translate-y-1/2 z-30 hidden xl:flex flex-col items-end gap-2.5"
        >
          {HUBS.map((h) => {
            const isAct = activeHub === h.id;
            return (
              <button
                key={h.id}
                onClick={() => jumpToHub(h.id)}
                className="group flex items-center gap-2 focus:outline-none"
                title={`${h.num} · ${h.title}`}
              >
                <span
                  className={`font-mono text-[10px] tracking-widest transition ${
                    isAct ? 'opacity-100 text-white' : 'opacity-0 group-hover:opacity-80 text-white/60'
                  }`}
                >
                  {h.num} {h.title}
                </span>
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isAct ? 'h-3 w-3' : 'h-1.5 w-1.5 bg-white/25 group-hover:bg-white/60'
                  }`}
                  style={
                    isAct
                      ? { backgroundColor: h.accent, boxShadow: `0 0 14px ${h.accent}` }
                      : undefined
                  }
                />
              </button>
            );
          })}
        </nav>
      )}

      <main className="relative z-10 mx-auto max-w-7xl px-4 pt-6 xl:pr-12">
        {viewMode === 'tunnel' && (
          <div className="space-y-6 pb-16 min-h-[85vh]">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs tracking-[0.28em] text-[#b16dff] uppercase mb-2">
                  02 // Glass Showcase Tunnel
                </p>
                <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight">
                  10 HUBS. ONE OS.
                </h1>
              </div>
              <div className="flex flex-wrap gap-2">
                {['All', 'Core', 'Build', 'Career', 'Community'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setCatFilter(c)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs ${
                      catFilter === c
                        ? 'border-[#b16dff] bg-[#b16dff]/20 text-white'
                        : 'border-white/15 bg-white/5 text-white/65'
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
                    setViewMode('scroll');
                    requestAnimationFrame(() => {
                      document.getElementById(`hub-${h.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    });
                  }}
                  className="glass-panel rounded-2xl p-5 text-left transition hover:-translate-y-1 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span style={{ color: h.accent }}>{h.num} · {h.category}</span>
                    <span className="text-white/40">Lazy Chunk</span>
                  </div>
                  <div className="text-xl font-bold">
                    {state.lang === 'hi' ? h.titleHi : h.title}
                  </div>
                  <p className="text-xs text-white/65">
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
          <div>
            {HUBS.map((h) => (
              <React.Fragment key={h.id}>
                <LazyViewportHub
                  hubId={h.id}
                  accent={h.accent}
                  title={`${h.num} · ${h.title}`}
                  loadingText={t.loadingHub}
                  onActive={setActiveHub}
                >
                  {renderHubById(h.id)}
                </LazyViewportHub>

                {h.id === 'command' && (
                  <section
                    id="glass-tunnel-inline"
                    className="min-h-[95vh] scroll-mt-24 py-16 flex flex-col justify-center space-y-8 border-b border-white/[0.06]"
                  >
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div className="space-y-2">
                        <p className="font-mono text-[11px] tracking-[0.28em] text-[#b16dff] uppercase">
                          02 // Glass Showcase Tunnel
                        </p>
                        <h2 className="text-4xl sm:text-5xl xl:text-6xl font-black uppercase tracking-tight leading-[0.95]">
                          10 HUBS.<br />ONE OS.
                        </h2>
                      </div>
                      <p className="max-w-sm text-xs sm:text-sm text-white/65 leading-relaxed">
                        Every room loads lazily inside one connected platform — clean daily focus on the surface, deep career tooling underneath.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {['All', 'Core', 'Build', 'Career', 'Community'].map((c) => (
                        <button
                          key={c}
                          onClick={() => setCatFilter(c)}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-mono transition ${
                            catFilter === c
                              ? 'border-[#b16dff] bg-[#b16dff]/20 text-white'
                              : 'border-white/15 bg-black/35 text-white/60 hover:text-white'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {filteredTunnelHubs.map((hub) => (
                        <button
                          key={hub.id}
                          onClick={() => jumpToHub(hub.id)}
                          className="glass-panel rounded-2xl p-5 text-left transition hover:-translate-y-1 space-y-2"
                        >
                          <div className="font-mono text-[10px] tracking-widest uppercase" style={{ color: hub.accent }}>
                            HUB {hub.num}
                          </div>
                          <div className="text-lg font-bold tracking-tight">
                            {state.lang === 'hi' ? hub.titleHi : hub.title}
                          </div>
                          <p className="text-xs text-white/60 leading-relaxed">
                            {state.lang === 'hi' ? hub.taglineHi : hub.tagline}
                          </p>
                        </button>
                      ))}
                    </div>
                  </section>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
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

      {paletteOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm p-4 pt-24">
          <div className="glass-panel w-full max-w-lg rounded-2xl p-4 space-y-3 border-white/25">
            <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
              <Search className="h-4 w-4 text-white/50" />
              <input
                autoFocus
                value={paletteQ}
                onChange={(e) => setPaletteQ(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="flex-1 bg-transparent text-sm outline-none"
              />
              <button onClick={() => setPaletteOpen(false)} className="text-white/50 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto space-y-1">
              {filteredPalette.map((h) => (
                <button
                  key={h.id}
                  onClick={() => jumpToHub(h.id)}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm hover:bg-white/10 transition"
                >
                  <span>
                    <span className="font-mono text-xs mr-2" style={{ color: h.accent }}>{h.num}</span>
                    {h.title}
                  </span>
                  <span className="text-xs text-white/45 truncate max-w-[55%]">{h.tagline}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
