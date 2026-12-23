import React, { useEffect, useRef } from 'react';
import type { SceneMode } from '../core/hubs';
import { renderScene } from './renderers';

interface Props {
  mode: SceneMode;
  nextMode?: SceneMode;
  blend?: number;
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

  modeRef.current = mode;
  nextModeRef.current = nextMode;
  blendRef.current = blend;
  qualityRef.current = quality;
  reducedRef.current = reducedMotion;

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

    const onMove = (e: PointerEvent) => {
      pointerRef.current.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });

    let raf = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const t = reducedRef.current ? 0 : (now - start) * 0.001;

      const p = pointerRef.current;
      p.x += (p.tx - p.x) * 0.07;
      p.y += (p.ty - p.y) * 0.07;

      const targetBlend = Math.max(0, Math.min(1, blendRef.current));
      smoothBlendRef.current += (targetBlend - smoothBlendRef.current) * 0.12;
      const b = smoothBlendRef.current;

      const lite = qualityRef.current === 'lite' || reducedRef.current;
      const baseCtx = { ctx, w, h, t, mx: p.x, my: p.y, lite };

      ctx.save();
      ctx.globalAlpha = 1;
      renderScene(modeRef.current, baseCtx);

      const incoming = nextModeRef.current;
      if (incoming && incoming !== modeRef.current && b > 0.02) {
        ctx.globalAlpha = b;
        renderScene(incoming, baseCtx);
      }
      ctx.restore();

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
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
