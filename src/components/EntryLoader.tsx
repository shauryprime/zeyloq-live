import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface Props {
  onDone: () => void;
  tagline?: string;
  forceReplay?: boolean;
}

const SESSION_KEY = 'zeyloq_entry_seen_v1';
const LETTERS = ['Z', 'E', 'Y', 'L', 'O', 'Q'];

// Built-in Web Audio API cinematic 3.6s intro sound (loud, wide, limiter-protected, zero copyright)
function playZeyloqIntroSynth(ctx: AudioContext): void {
  const now = ctx.currentTime;

  // Soft compressor/limiter so high volume stays clean with zero distortion
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.setValueAtTime(-6, now);
  limiter.knee.setValueAtTime(12, now);
  limiter.ratio.setValueAtTime(6, now);
  limiter.attack.setValueAtTime(0.005, now);
  limiter.release.setValueAtTime(0.18, now);
  limiter.connect(ctx.destination);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.001, now);
  master.gain.linearRampToValueAtTime(0.88, now + 0.1);
  master.gain.setValueAtTime(0.88, now + 2.65);
  master.gain.exponentialRampToValueAtTime(0.001, now + 3.9);
  master.connect(limiter);

  // 1. Sub-bass swell riser (0.0s -> 1.08s) + lock impact drop
  const sub = ctx.createOscillator();
  const subGain = ctx.createGain();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(42, now);
  sub.frequency.exponentialRampToValueAtTime(86, now + 1.02);
  sub.frequency.exponentialRampToValueAtTime(54, now + 1.38);
  sub.frequency.exponentialRampToValueAtTime(46, now + 3.45);

  subGain.gain.setValueAtTime(0.001, now);
  subGain.gain.linearRampToValueAtTime(0.42, now + 0.95);
  subGain.gain.linearRampToValueAtTime(0.78, now + 1.09);
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 3.5);
  sub.connect(subGain);
  subGain.connect(master);
  sub.start(now);
  sub.stop(now + 3.55);

  // 2. Filtered airy noise whoosh (particle swirl in)
  const bufSize = Math.floor(ctx.sampleRate * 1.48);
  const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.85;

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(2.4, now);
  filter.frequency.setValueAtTime(220, now);
  filter.frequency.exponentialRampToValueAtTime(2800, now + 1.05);
  filter.frequency.exponentialRampToValueAtTime(420, now + 1.44);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.001, now);
  nGain.gain.linearRampToValueAtTime(0.3, now + 0.85);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.44);
  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(master);
  noise.start(now);
  noise.stop(now + 1.48);

  // 3. Wide luminous synth pad chord right as Hex Z locks (1.08s)
  const padFreqs = [146.83, 220.0, 261.63, 329.63, 440.0]; // D3, A3, C4, E4, A4 (Dm9 glow)
  padFreqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now + 1.06);
    osc.detune.setValueAtTime((idx - 2) * 5, now + 1.06);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1900, now + 1.06);
    lp.frequency.exponentialRampToValueAtTime(580, now + 3.65);

    g.gain.setValueAtTime(0.001, now + 1.06);
    g.gain.linearRampToValueAtTime(0.22 / (idx * 0.22 + 1), now + 1.24);
    g.gain.exponentialRampToValueAtTime(0.001, now + 3.7);

    osc.connect(lp);
    lp.connect(g);
    g.connect(master);
    osc.start(now + 1.06);
    osc.stop(now + 3.75);
  });

  // 4. Crystal chime arpeggio matching Z-E-Y-L-O-Q letter pops
  const chimes = [587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
  chimes.forEach((freq, i) => {
    const t = now + 1.22 + i * 0.085;
    const bell = ctx.createOscillator();
    const bg = ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(freq, t);

    bg.gain.setValueAtTime(0.001, t);
    bg.gain.linearRampToValueAtTime(0.16, t + 0.02);
    bg.gain.exponentialRampToValueAtTime(0.001, t + 0.92);

    bell.connect(bg);
    bg.connect(master);
    bell.start(t);
    bell.stop(t + 0.96);
  });
}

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

  // Outer hexagon (pointed top/bottom)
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
    pushSegment(a.x, a.y, b.x, b.y, perEdge, 2.2);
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

export const EntryLoader: React.FC<Props> = ({
  onDone,
  tagline = 'CAREER OPERATING SYSTEM',
  forceReplay = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioPlayedRef = useRef(false);
  const doneRef = useRef(false);
  const [phase, setPhase] = useState<'particles' | 'lock' | 'exit'>('particles');
  const [soundOn, setSoundOn] = useState(false);

  const triggerAudio = (forceReplay = false) => {
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return false;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtor();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume().then(() => {
          if (ctx.state === 'running') {
            setSoundOn(true);
            if (!audioPlayedRef.current || forceReplay) {
              audioPlayedRef.current = true;
              playZeyloqIntroSynth(ctx);
            }
          }
        });
        return false;
      }
      if (!audioPlayedRef.current || forceReplay) {
        audioPlayedRef.current = true;
        playZeyloqIntroSynth(ctx);
      }
      setSoundOn(true);
      return true;
    } catch {
      setSoundOn(false);
      return false;
    }
  };

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const ctx = audioCtxRef.current;
      if (soundOn && ctx) {
        void ctx.suspend();
        setSoundOn(false);
      } else {
        triggerAudio(true);
      }
    } catch {
      // ignore
    }
  };

  const handleOverlayClick = () => {
    // Tapping anywhere only unlocks sound — never skips the intro
    if (!soundOn) {
      triggerAudio(true);
    }
  };

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
    setPhase('exit');
    window.setTimeout(() => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
      onDone();
    }, 650);
  };

  useEffect(() => {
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

  if (!forceReplay && (alreadySeen || reduced)) {
      onDone();
      return;
    }

    // Attempt immediate autoplay (works in browsers that allow it)
    triggerAudio(false);

    // Unlock audio on the very first user gesture anywhere on screen (browser security requirement)
    const onFirstGesture = () => {
      if (!audioPlayedRef.current || audioCtxRef.current?.state === 'suspended') {
        triggerAudio(false);
      }
    };
    window.addEventListener('pointerdown', onFirstGesture, { once: true });
    window.addEventListener('touchstart', onFirstGesture, { once: true });
    window.addEventListener('keydown', onFirstGesture, { once: true });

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
    const COUNT = isMobile ? 380 : 680;
    const logoScale = isMobile ? 54 : 68;
    const targets = buildLogoTargets(COUNT, logoScale);
    const colors = ['#6ee7b7', '#34d399', '#2dd4bf', '#38bdf8', '#d1fae5'];

    const particles = targets.map((t) => {
      const angle = Math.random() * Math.PI * 2;
      const spread = Math.max(width, height) * (0.28 + Math.random() * 0.48);
      return {
        sx: Math.cos(angle) * spread,
        sy: Math.sin(angle) * spread,
        tx: t.x,
        ty: t.y,
        size: 0.9 + Math.random() * 2.0,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 0.25,
        twinkle: Math.random() * Math.PI * 2
      };
    });

    const start = performance.now();
    let locked = false;

    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2 - (isMobile ? 48 : 56);

      // Emerald + cyan radial energy aura
      const auraAlpha = Math.min(0.32, Math.max(0, (elapsed - 0.25) * 0.32));
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, logoScale * 3.9);
      grad.addColorStop(0, `rgba(45, 212, 191, ${auraAlpha})`);
      grad.addColorStop(0.5, `rgba(16, 185, 129, ${auraAlpha * 0.38})`);
      grad.addColorStop(1, 'rgba(2, 10, 13, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Particle convergence into hex Z
      const fadeOut = elapsed > 1.3 ? Math.max(0, 1 - (elapsed - 1.3) / 0.55) : 1;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const rawT = Math.max(0, Math.min(1, (elapsed - p.delay) / 0.98));
        const ease = 1 - Math.pow(1 - rawT, 3);
        const swirl = (1 - ease) * 0.65;
        const rx = p.sx + (p.tx - p.sx) * ease;
        const ry = p.sy + (p.ty - p.sy) * ease;
        const px = cx + rx * Math.cos(swirl) - ry * Math.sin(swirl);
        const py = cy + rx * Math.sin(swirl) + ry * Math.cos(swirl);

        const flicker = 0.72 + 0.28 * Math.sin(elapsed * 5.5 + p.twinkle);
        ctx.globalAlpha = Math.min(1, (0.35 + ease * 0.65) * flicker * fadeOut);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Dual energy shockwave pulse rings right as particles lock into Z
      if (elapsed > 1.05 && elapsed < 2.25) {
        const pt = (elapsed - 1.05) / 1.2;
        const radius = logoScale * (0.95 + pt * 4.5);
        const alpha = (1 - pt) * 0.55;
        ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
        ctx.lineWidth = Math.max(0.5, 3 * (1 - pt));
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();

        if (pt > 0.14) {
          const pt2 = (pt - 0.14) / 0.86;
          ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - pt2) * 0.42})`;
          ctx.lineWidth = Math.max(0.4, 2 * (1 - pt2));
          ctx.beginPath();
          ctx.arc(cx, cy, logoScale * (0.9 + pt2 * 3.1), 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      if (elapsed >= 1.08 && !locked) {
        locked = true;
        setPhase('lock');
      }

      if (elapsed < 2.4) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    // 4.15 seconds total before smooth iris reveal
    const exitTimer = window.setTimeout(() => finish(), 4150);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('touchstart', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      onClick={handleOverlayClick}
      role="presentation"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#020a0d] cursor-pointer select-none ${
        phase === 'exit' ? 'zlq-iris-exit pointer-events-none' : 'opacity-100'
      }`}
    >
      <style>{`
        @keyframes zlq-letter-in {
          0% {
            opacity: 0;
            transform: translateY(24px) rotate(-6deg) scale(0.84);
            filter: blur(7px);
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
            letter-spacing: 0.48em;
            transform: translateY(10px);
          }
          100% {
            opacity: 1;
            letter-spacing: 0.24em;
            transform: translateY(0);
          }
        }
        @keyframes zlq-draw-hex {
          0% { stroke-dashoffset: 320; opacity: 0.2; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes zlq-draw-z {
          0% { stroke-dashoffset: 160; opacity: 0; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes zlq-node-pop {
          0% { transform: scale(0); opacity: 0; }
          70% { transform: scale(1.35); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes zlq-scan-line {
          0% { transform: scaleX(0); opacity: 0; }
          35% { opacity: 1; }
          100% { transform: scaleX(1); opacity: 0.85; }
        }
        @keyframes zlq-iris-out {
          0% {
            opacity: 1;
            transform: scale(1);
            clip-path: circle(150% at 50% 50%);
          }
          100% {
            opacity: 0;
            transform: scale(1.06);
            clip-path: circle(0% at 50% 50%);
          }
        }
        .zlq-letter {
          display: inline-block;
          opacity: 0;
          animation: zlq-letter-in 0.56s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .zlq-tagline {
          opacity: 0;
          animation: zlq-tagline-in 0.72s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .zlq-hex-stroke {
          stroke-dasharray: 320;
          stroke-dashoffset: 320;
          animation: zlq-draw-hex 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .zlq-z-stroke {
          stroke-dasharray: 160;
          stroke-dashoffset: 160;
          animation: zlq-draw-z 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.18s forwards;
        }
        .zlq-node {
          transform-box: fill-box;
          transform-origin: center;
          opacity: 0;
          animation: zlq-node-pop 0.4s cubic-bezier(0.22, 1, 0.36, 1) 0.58s forwards;
        }
        .zlq-scan {
          transform-origin: center;
          transform: scaleX(0);
          opacity: 0;
          animation: zlq-scan-line 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.78s forwards;
        }
        .zlq-iris-exit {
          animation: zlq-iris-out 0.65s cubic-bezier(0.7, 0, 0.3, 1) forwards;
        }
      `}</style>

      {/* Live Particle + Shockwave Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      {/* Center Lockup: Laser-Drawn Hex Circuit-Node Z + ZEYLOQ + CAREER OPERATING SYSTEM */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 text-center">
        <div
          className="relative flex items-center justify-center mb-7"
          style={{ width: 140, height: 140 }}
        >
          {(phase === 'lock' || phase === 'exit') && (
            <>
              <div className="absolute inset-0 rounded-full bg-emerald-400/[0.2] blur-2xl animate-pulse" />
              <svg
                viewBox="0 0 120 120"
                className="relative h-full w-full drop-shadow-[0_0_28px_rgba(45,212,191,0.6)]"
                fill="none"
              >
                <defs>
                  <linearGradient id="zlqEntryGrad" x1="16" y1="12" x2="104" y2="108" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#6ee7b7" />
                    <stop offset="50%" stopColor="#2dd4bf" />
                    <stop offset="100%" stopColor="#38bdf8" />
                  </linearGradient>
                </defs>
                {/* Laser-drawn Outer Hexagon */}
                <polygon
                  className="zlq-hex-stroke"
                  points="60,8 105,34 105,86 60,112 15,86 15,34"
                  stroke="url(#zlqEntryGrad)"
                  strokeWidth="7"
                  strokeLinejoin="round"
                />
                {/* Laser-drawn Inner Circuit Z */}
                <path
                  className="zlq-z-stroke"
                  d="M39 41 H81 L39 79 H81"
                  stroke="url(#zlqEntryGrad)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Popping Circuit Nodes */}
                <circle className="zlq-node" cx="81" cy="41" r="5.2" fill="#ecfeff" />
                <circle className="zlq-node" cx="39" cy="79" r="5.2" fill="#6ee7b7" />
              </svg>
            </>
          )}
        </div>

        {/* Staggered ZEYLOQ Letter Reveal */}
        <div
          aria-label="ZEYLOQ"
          className="flex items-center justify-center font-mono text-4xl sm:text-6xl font-black tracking-[0.26em] pl-[0.26em] min-h-[1.2em]"
        >
          {(phase === 'lock' || phase === 'exit') &&
            LETTERS.map((ch, idx) => (
              <span
                key={ch}
                className={`zlq-letter ${
                  idx >= 3
                    ? 'bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent'
                    : 'text-white'
                }`}
                style={{ animationDelay: `${0.14 + idx * 0.065}s` }}
              >
                {ch}
              </span>
            ))}
        </div>

        {/* Full Form Tagline: CAREER OPERATING SYSTEM */}
        <div
          className={`mt-4 font-mono text-xs sm:text-base font-bold uppercase text-emerald-100/95 pl-[0.24em] ${
            phase === 'lock' || phase === 'exit' ? 'zlq-tagline' : 'opacity-0'
          }`}
          style={{ animationDelay: '0.66s' }}
        >
          {tagline}
        </div>

        {/* Razor-thin glowing light sweep beneath tagline */}
        <div
          className={`mt-3 h-px w-52 sm:w-72 bg-gradient-to-r from-transparent via-cyan-300 to-transparent ${
            phase === 'lock' || phase === 'exit' ? 'zlq-scan' : 'opacity-0'
          }`}
        />
      </div>

      {/* Bottom Copyright Line */}
      <div className="pointer-events-none absolute bottom-16 sm:bottom-7 inset-x-0 z-10 text-center font-mono text-[10px] sm:text-[11px] tracking-[0.18em] text-white/45 px-4">
        © 2026–2027 ZEYLOQ · All rights reserved.
      </div>

      {/* Sound On / Tap for Sound Toggle */}
      <button
        type="button"
        onClick={toggleSound}
        aria-label={soundOn ? 'Mute intro sound' : 'Play intro sound'}
        className={`absolute bottom-5 left-5 z-20 inline-flex items-center gap-1.5 rounded-full border backdrop-blur-md px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest transition ${
          soundOn
            ? 'border-emerald-300/60 bg-emerald-400/[0.18] text-emerald-100'
            : 'border-cyan-300/55 bg-cyan-400/[0.14] text-white animate-pulse hover:bg-cyan-400/[0.24]'
        }`}
      >
        {soundOn ? (
          <>
            <Volume2 className="h-3.5 w-3.5 text-emerald-300" /> Sound On
          </>
        ) : (
          <>
            <VolumeX className="h-3.5 w-3.5 text-cyan-200" /> Tap for Sound
          </>
        )}
      </button>

      {/* Subtle Skip Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
        className="absolute bottom-5 right-5 z-20 rounded-full border border-white/20 bg-white/[0.06] backdrop-blur-md px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-white/75 hover:text-white hover:border-emerald-300/50 transition"
      >
        Skip →
      </button>
    </div>
  );
};

export default EntryLoader;
