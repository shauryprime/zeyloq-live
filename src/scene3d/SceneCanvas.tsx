import React, { useEffect, useRef } from 'react';
import type { SceneMode } from '../core/hubs';
import { renderScene } from './renderers';

interface Props {
  mode: SceneMode;
  nextMode?: SceneMode;
  blend?: number; // 0 = pure mode, 1 = pure nextMode
  quality: 'full' | 'lite';
  reducedMotion?: boolean;
}

export const SceneCanvas: React.FC<Props> = ({
  mode,
  nextMode,
  blend = 0,
  quality,
  reducedMotion = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const modeRef = useRef(mode);
  const nextModeRef = useRef(nextMode);
  const blendRef = useRef(blend);
  const smoothBlendRef = useRef(blend);
  const qualityRef = useRef(quality);
  const reducedRef = useRef(reducedMotion);
  const resizeFnRef = useRef<(() => void) | null>(null);

  modeRef.current = mode;
  nextModeRef.current = nextMode;
  blendRef.current = blend;
  qualityRef.current = quality;
  reducedRef.current = reducedMotion;

  // Keep canvas DPR in sync when user toggles FULL / LITE quality
  useEffect(() => {
    resizeFnRef.current?.();
  }, [quality]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = qualityRef.current === 'lite' ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeFnRef.current = resize;

    const onMove = (e: PointerEvent) => {
      pointerRef.current.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });

    let raf = 0;
    let isRunning = false;
    let start = performance.now();
    let hiddenAt: number | null = null;

    const drawFrame = (now: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const t = reducedRef.current ? 0 : (now - start) * 0.001;

      // Smooth pointer parallax easing
      const p = pointerRef.current;
      p.x += (p.tx - p.x) * 0.07;
      p.y += (p.ty - p.y) * 0.07;

      // Smooth scroll crossfade interpolation
      const targetBlend = Math.max(0, Math.min(1, blendRef.current));
      smoothBlendRef.current += (targetBlend - smoothBlendRef.current) * 0.12;
      const b = smoothBlendRef.current;

      const lite = qualityRef.current === 'lite' || reducedRef.current;
      const baseCtx = { ctx, w, h, t, mx: p.x, my: p.y, lite };

      ctx.save();
      ctx.globalAlpha = 1;
      renderScene(modeRef.current, baseCtx);

      // Continuous crossfade: smoothly blend incoming 3D world over outgoing world
      const incoming = nextModeRef.current;
      if (incoming && incoming !== modeRef.current && b > 0.02) {
        ctx.globalAlpha = b;
        renderScene(incoming, baseCtx);
      }
      ctx.restore();
    };

    const tick = (now: number) => {
      if (document.hidden) {
        isRunning = false;
        return;
      }
      drawFrame(now);
      raf = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (isRunning || document.hidden) return;
      isRunning = true;
      raf = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      isRunning = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        hiddenAt = performance.now();
        stopLoop();
      } else {
        // Shift start timestamp forward so animation resumes smoothly with zero jump
        if (hiddenAt !== null) {
          start += performance.now() - hiddenAt;
          hiddenAt = null;
        }
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    startLoop();

    return () => {
      stopLoop();
      resizeFnRef.current = null;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="no-print fixed inset-0 z-0 h-full w-full pointer-events-none"
    />
  );
};
