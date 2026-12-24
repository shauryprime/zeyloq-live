import React, { useEffect, useRef, useState } from 'react';

interface Props {
  onDone: () => void;
  tagline?: string;
}

const SESSION_KEY = 'zeyloq_entry_seen_v1';
const LETTERS = ['Z', 'E', 'Y', 'L', 'O', 'Q'];

// Target coordinates (normalized around center 0,0) forming the Hex + Circuit-Node Z
function buildLogoTargets(count: number, scale: number): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];

  const pushSegment = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    n: number,
    jitter = 1.6
  ) => {
    for (let i = 0; i < n; i++) {
      const t = n <= 1 ? 0.5 : i / (n - 1);
      pts.push({
        x: (x1 + (x2 - x1) * t) * scale + (Math.random() - 0.5) * jitter,
        y: (y1 + (y2 - y1) * t) * scale + (Math.random() - 0.5) * jitter
      });
    }
  };

  // Outer hexagon (flat sides left/right, pointed top/bottom)
  const hexR = 1.0;
  const hexPts: { x: number; y: number }[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 90);
    hexPts.push({ x: Math.cos(angle) * hexR, y: Math.sin(angle) * hexR });
  }
  const perEdge = Math.floor((count * 0.62) / 6);
  for (let i = 0; i < 6; i++) {
    const a = hexPts[i];
    const b = hexPts[(i + 1) % 6];
    pushSegment(a.x, a.y, b.x, b.y, perEdge, 2.4);
  }

  // Inner circuit-node Z
  const zSeg = Math.floor((count * 0.34) / 3);
  pushSegment(-0.42, -0.34, 0.42, -0.34, zSeg, 1.8);
  pushSegment(0.42, -0.34, -0.42, 0.34, zSeg, 1.8);
  pushSegment(-0.42, 0.34, 0.42, 0.34, zSeg, 1.8);

  // Fill remaining around the Z glow nodes
  while (pts.length < count) {
    const isTop = Math.random() > 0.5;
    const cx = isTop ? 0.42 : -0.42;
    const cy = isTop ? -0.34 : 0.34;
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 0.14;
    pts.push({ x: (cx + Math.cos(a) * r) * scale, y: (cy + Math.sin(a) * r) * scale });
  }

  return pts.slice(0, count);
}

export const EntryLoader: React.FC<Props> = ({ onDone, tagline = 'CAREER OS' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const doneRef = useRef(false);
  const [phase, setPhase] = useState<'particles' | 'lock' | 'exit'>('particles');

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
    setPhase('exit');
    window.setTimeout(onDone, 520);
  };

  useEffect(() => {
    // Skip if already seen in this tab session or user prefers reduced motion
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      alreadySeen = false;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (alreadySeen || reduced) {
      onDone();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const isMobile = width < 640;
    const COUNT = isMobile ? 360 : 620;
    const logoScale = isMobile ? 54 : 68;
    const targets = buildLogoTargets(COUNT, logoScale);

    const colors = ['#6ee7b7', '#34d399', '#2dd4bf', '#38bdf8', '#d1fae5'];

    const particles = targets.map((t) => {
      const angle = Math.random() * Math.PI * 2;
      const spread = Math.max(width, height) * (0.28 + Math.random() * 0.45);
      return {
        sx: Math.cos(angle) * spread,
        sy: Math.sin(angle) * spread,
        tx: t.x,
        ty: t.y,
        size: 0.9 + Math.random() * 1.9,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 0.28,
        twinkle: Math.random() * Math.PI * 2
      };
    });

    const start = performance.now();
    let locked = false;

    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2 - (isMobile ? 42 : 48);

      // Subtle emerald center aura
      const auraAlpha = Math.min(0.28, Math.max(0, (elapsed - 0.3) * 0.28));
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, logoScale * 3.4);
      grad.addColorStop(0, `rgba(45, 212, 191, ${auraAlpha})`);
      grad.addColorStop(0.55, `rgba(16, 185, 129, ${auraAlpha * 0.35})`);
      grad.addColorStop(1, 'rgba(3, 12, 16, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Particle convergence into hex Z
      const fadeOut = elapsed > 1.35 ? Math.max(0, 1 - (elapsed - 1.35) / 0.55) : 1;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const rawT = Math.max(0, Math.min(1, (elapsed - p.delay) / 1.05));
        // Smooth cubic ease-out with slight swirl decay
        const ease = 1 - Math.pow(1 - rawT, 3);
        const swirl = (1 - ease) * 0.55;
        const rx = p.sx + (p.tx - p.sx) * ease;
        const ry = p.sy + (p.ty - p.sy) * ease;
        const px = cx + rx * Math.cos(swirl) - ry * Math.sin(swirl);
        const py = cy + rx * Math.sin(swirl) + ry * Math.cos(swirl);

        const flicker = 0.72 + 0.28 * Math.sin(elapsed * 5 + p.twinkle);
        ctx.globalAlpha = Math.min(1, (0.35 + ease * 0.65) * flicker * fadeOut);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (elapsed >= 1.18 && !locked) {
        locked = true;
        setPhase('lock');
      }

      if (elapsed < 2.2) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const exitTimer = window.setTimeout(() => finish(), 2950);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      window.removeEventListener('resize', resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      onClick={finish}
      role="presentation"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#020a0d] transition-all duration-500 ease-out cursor-pointer select-none ${
        phase === 'exit' ? 'opacity-0 scale-[1.04] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <style>{`
        @keyframes zlq-letter-in {
          0% {
            opacity: 0;
            transform: translateY(22px) rotate(-6deg) scale(0.85);
            filter: blur(6px);
          }
          100% {
            opacity: 1;
            transform: translateY(0) rotate(0deg) scale(1);
            filter: blur(0);
          }
        }
        @keyframes zlq-tagline-in {
          0% {
            opacity: 0;
            letter-spacing: 0.55em;
            transform: translateY(8px);
          }
          100% {
            opacity: 1;
            letter-spacing: 0.34em;
            transform: translateY(0);
          }
        }
        @keyframes zlq-hex-snap {
          0% {
            opacity: 0;
            transform: scale(0.88);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        .zlq-letter {
          display: inline-block;
          opacity: 0;
          animation: zlq-letter-in 0.52s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .zlq-tagline {
          opacity: 0;
          animation: zlq-tagline-in 0.6s ease-out forwards;
        }
        .zlq-hex-svg {
          opacity: 0;
          animation: zlq-hex-snap 0.48s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      {/* Live Particle Convergence Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      {/* Center Lockup: Hex Circuit-Node Z + ZEYLOQ + CAREER OS */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6">
        {/* Crisp Vector Hex Z snaps in right as particles converge */}
        <div
          className={`relative flex items-center justify-center mb-7 ${
            phase === 'lock' || phase === 'exit' ? 'zlq-hex-svg' : 'opacity-0'
          }`}
          style={{ width: 136, height: 136 }}
        >
          <div className="absolute inset-0 rounded-full bg-emerald-400/[0.16] blur-2xl" />
          <svg
            viewBox="0 0 120 120"
            className="relative h-full w-full drop-shadow-[0_0_24px_rgba(45,212,191,0.55)]"
            fill="none"
          >
            <defs>
              <linearGradient id="zlqEntryGrad" x1="16" y1="12" x2="104" y2="108" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#6ee7b7" />
                <stop offset="50%" stopColor="#2dd4bf" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>
            {/* Outer Hexagon */}
            <polygon
              points="60,8 105,34 105,86 60,112 15,86 15,34"
              stroke="url(#zlqEntryGrad)"
              strokeWidth="7"
              strokeLinejoin="round"
            />
            {/* Inner Circuit Z */}
            <path
              d="M39 41 H81 L39 79 H81"
              stroke="url(#zlqEntryGrad)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Glowing circuit nodes matching the intro video */}
            <circle cx="81" cy="41" r="5" fill="#ecfeff" />
            <circle cx="39" cy="79" r="5" fill="#6ee7b7" />
          </svg>
        </div>

        {/* Staggered ZEYLOQ Letter Reveal */}
        <div
          aria-label="ZEYLOQ"
          className="flex items-center justify-center font-mono text-4xl sm:text-6xl font-black text-white tracking-[0.26em] pl-[0.26em] min-h-[1.2em]"
        >
          {(phase === 'lock' || phase === 'exit') &&
            LETTERS.map((ch, idx) => (
              <span
                key={ch}
                className={`zlq-letter ${idx >= 3 ? 'bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent' : 'text-white'}`}
                style={{ animationDelay: `${0.14 + idx * 0.065}s` }}
              >
                {ch}
              </span>
            ))}
        </div>

        {/* Tagline locked by user: CAREER OS */}
        <div
          className={`mt-4 font-mono text-xs sm:text-sm font-bold uppercase text-emerald-200/90 pl-[0.34em] ${
            phase === 'lock' || phase === 'exit' ? 'zlq-tagline' : 'opacity-0'
          }`}
          style={{ animationDelay: '0.68s' }}
        >
          {tagline}
        </div>
      </div>

      {/* Subtle Skip Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
        className="absolute bottom-6 right-6 z-20 rounded-full border border-white/20 bg-white/[0.06] backdrop-blur-md px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-white/70 hover:text-white hover:border-emerald-300/50 transition"
      >
        Skip →
      </button>
    </div>
  );
};

export default EntryLoader;
