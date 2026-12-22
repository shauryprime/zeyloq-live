import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Command, Grid, Globe, Sparkles, Search, X, Layers } from 'lucide-react';
import { HUBS, type HubId, type SceneMode } from './core/hubs';
import { UI_TEXT } from './core/i18n';
import { useZeyloq } from './core/store';
import { SceneCanvas } from './scene3d/SceneCanvas';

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
      { rootMargin: '220px 0px' }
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
      className="min-h-[82vh] scroll-mt-28 py-8 border-b border-white/[0.06] last:border-b-0"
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
        <div className="glass-panel rounded-2xl p-10 text-center space-y-2">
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

  const t = UI_TEXT[state.lang];
  const activeMeta = HUBS.find((h) => h.id === activeHub) ?? HUBS[0];
  const sceneMode: SceneMode = viewMode === 'tunnel' ? 'tunnel' : activeMeta.scene;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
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

  const renderHubById = (id: HubId) => {
    switch (id) {
      case 'command':
        return (
          <CommandHub
            onOpenHub={jumpToHub}
            onOpenTunnel={() => {
              setViewMode('tunnel');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        );
      case 'atlas': return <AtlasHub />;
      case 'roadmaps': return <RoadmapsHub />;
      case 'studio': return <StudioHub />;
      case 'arena': return <ArenaHub />;
      case 'prep': return <PrepHub />;
      case 'resume': return <ResumeHub />;
      case 'radar': return <RadarHub />;
      case 'guild': return <GuildHub />;
      case 'identity': return <IdentityHub />;
    }
  };

  const filteredPalette = HUBS.filter(
    (h) =>
      h.title.toLowerCase().includes(paletteQ.toLowerCase()) ||
      h.tagline.toLowerCase().includes(paletteQ.toLowerCase())
  );

  return (
    <div className="min-h-screen text-white selection:bg-[#4aff8a]/30 selection:text-white">
      <SceneCanvas mode={sceneMode} quality={state.quality3d} />

      <header className="no-print sticky top-0 z-30 border-b border-white/10 bg-[#050507]/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <button
            onClick={() => jumpToHub('command')}
            className="flex items-center gap-2 font-bold tracking-[0.18em] text-sm"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[#4aff8a] shadow-[0_0_12px_#4aff8a]" />
            ZEYLOQ
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setViewMode((m) => (m === 'scroll' ? 'single' : 'scroll'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition ${
                viewMode === 'scroll'
                  ? 'border-[#4aff8a]/50 bg-[#4aff8a]/15 text-[#4aff8a]'
                  : 'border-white/15 bg-white/5 text-white/80 hover:bg-white/10'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{viewMode === 'scroll' ? 'Scroll Mode' : 'Tab Mode'}</span>
            </button>
            <button
              onClick={() => {
                setViewMode('tunnel');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition ${
                viewMode === 'tunnel'
                  ? 'border-[#b16dff] bg-[#b16dff]/20 text-white'
                  : 'border-white/15 bg-white/5 text-white/80 hover:bg-white/10'
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.backToHubs}</span>
            </button>
            <button
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:bg-white/10"
            >
              <Command className="h-3.5 w-3.5" />
              <span className="hidden md:inline font-mono text-[11px]">Ctrl+K</span>
            </button>
            <button
              onClick={() => updateState('lang', state.lang === 'en' ? 'hi' : 'en')}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-mono text-white/80 hover:bg-white/10"
            >
              <Globe className="h-3.5 w-3.5" />
              {state.lang.toUpperCase()}
            </button>
            <button
              onClick={() => updateState('quality3d', state.quality3d === 'full' ? 'lite' : 'full')}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-mono text-[#4aff8a] hover:bg-white/10"
            >
              <Sparkles className="h-3 w-3" />
              <span className="hidden sm:inline">{state.quality3d === 'full' ? t.fullMode : t.liteMode}</span>
            </button>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 pb-2.5 scrollbar-none">
          {HUBS.map((h) => (
            <button
              key={h.id}
              onClick={() => jumpToHub(h.id)}
              className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-mono transition ${
                activeHub === h.id && viewMode !== 'tunnel'
                  ? 'border-white/45 bg-white/15 text-white'
                  : 'border-white/10 bg-transparent text-white/55 hover:text-white'
              }`}
            >
              <span style={{ color: h.accent }}>{h.num}</span> {h.title}
            </button>
          ))}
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
          <div className="space-y-6 pb-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs tracking-[0.28em] text-[#b16dff] uppercase mb-2">
                  All 10 Modular Worlds
                </p>
                <h1 className="text-3xl md:text-5xl font-bold">Zeyloq Glass Tunnel</h1>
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
              {(catFilter === 'All' ? HUBS : HUBS.filter((h) => h.category === catFilter)).map((h) => (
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
              <LazyViewportHub
                key={h.id}
                hubId={h.id}
                accent={h.accent}
                title={`${h.num} · ${h.title}`}
                loadingText={t.loadingHub}
                onActive={setActiveHub}
              >
                {renderHubById(h.id)}
              </LazyViewportHub>
            ))}
          </div>
        )}
      </main>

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
