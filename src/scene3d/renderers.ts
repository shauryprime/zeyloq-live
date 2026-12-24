import type { SceneMode } from '../core/hubs';

interface DrawCtx {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  t: number;
  mx: number;
  my: number;
  lite: boolean;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Palette {
  bg1: string;
  bg2: string;
  bg3: string;
  glowA: string;
  glowB: string;
  accent: string;
  accent2: string;
  line: string;
}

const PALETTES: Record<SceneMode, Palette> = {
  hero: {
    bg1: '#050b12',
    bg2: '#071620',
    bg3: '#050a14',
    glowA: 'rgba(16, 185, 129, 0.22)',
    glowB: 'rgba(56, 189, 248, 0.16)',
    accent: '52, 211, 153',
    accent2: '56, 189, 248',
    line: 'rgba(110, 231, 183, 0.12)',
  },
  tunnel: {
    bg1: '#070614',
    bg2: '#0e1029',
    bg3: '#060812',
    glowA: 'rgba(129, 140, 248, 0.22)',
    glowB: 'rgba(56, 189, 248, 0.14)',
    accent: '129, 140, 248',
    accent2: '56, 189, 248',
    line: 'rgba(165, 180, 252, 0.13)',
  },
  atlas: {
    bg1: '#060a16',
    bg2: '#0b1830',
    bg3: '#050914',
    glowA: 'rgba(59, 130, 246, 0.22)',
    glowB: 'rgba(45, 212, 191, 0.14)',
    accent: '96, 165, 250',
    accent2: '45, 212, 191',
    line: 'rgba(147, 197, 253, 0.12)',
  },
  roadmaps: {
    bg1: '#040e12',
    bg2: '#081d22',
    bg3: '#050a10',
    glowA: 'rgba(45, 212, 191, 0.22)',
    glowB: 'rgba(16, 185, 129, 0.14)',
    accent: '45, 212, 191',
    accent2: '52, 211, 153',
    line: 'rgba(94, 234, 212, 0.12)',
  },
  studio: {
    bg1: '#040e11',
    bg2: '#082022',
    bg3: '#050c12',
    glowA: 'rgba(16, 185, 129, 0.20)',
    glowB: 'rgba(56, 189, 248, 0.16)',
    accent: '52, 211, 153',
    accent2: '125, 211, 252',
    line: 'rgba(110, 231, 183, 0.12)',
  },
  arena: {
    bg1: '#070718',
    bg2: '#121233',
    bg3: '#060814',
    glowA: 'rgba(99, 102, 241, 0.24)',
    glowB: 'rgba(168, 85, 247, 0.15)',
    accent: '129, 140, 248',
    accent2: '192, 132, 252',
    line: 'rgba(165, 180, 252, 0.13)',
  },
  prep: {
    bg1: '#0a0616',
    bg2: '#190f2e',
    bg3: '#070612',
    glowA: 'rgba(168, 85, 247, 0.22)',
    glowB: 'rgba(236, 72, 153, 0.12)',
    accent: '192, 132, 252',
    accent2: '125, 211, 252',
    line: 'rgba(216, 180, 254, 0.12)',
  },
  resume: {
    bg1: '#0c0b0e',
    bg2: '#17161c',
    bg3: '#090c12',
    glowA: 'rgba(251, 191, 36, 0.16)',
    glowB: 'rgba(148, 163, 184, 0.10)',
    accent: '252, 211, 77',
    accent2: '203, 213, 225',
    line: 'rgba(252, 211, 77, 0.10)',
  },
  radar: {
    bg1: '#050c16',
    bg2: '#091c2e',
    bg3: '#050a14',
    glowA: 'rgba(14, 165, 233, 0.22)',
    glowB: 'rgba(251, 146, 60, 0.12)',
    accent: '56, 189, 248',
    accent2: '251, 146, 60',
    line: 'rgba(125, 211, 252, 0.12)',
  },
  guild: {
    bg1: '#0f0711',
    bg2: '#1f1021',
    bg3: '#090814',
    glowA: 'rgba(244, 63, 94, 0.18)',
    glowB: 'rgba(168, 85, 247, 0.14)',
    accent: '251, 113, 133',
    accent2: '192, 132, 252',
    line: 'rgba(253, 164, 175, 0.11)',
  },
  identity: {
    bg1: '#060e12',
    bg2: '#0d1e26',
    bg3: '#070c14',
    glowA: 'rgba(45, 212, 191, 0.20)',
    glowB: 'rgba(251, 191, 36, 0.14)',
    accent: '94, 234, 212',
    accent2: '252, 211, 77',
    line: 'rgba(153, 246, 228, 0.12)',
  },
};

const rotY = (p: Vec3, a: number): Vec3 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
};

const rotX = (p: Vec3, a: number): Vec3 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c };
};

const proj = (x: number, y: number, z: number, w: number, h: number, fov = 560) => {
  const s = fov / Math.max(0.25, z);
  return { x: w * 0.5 + x * s, y: h * 0.5 + y * s, s, z };
};

// Fine atmospheric micro-dust (subtle specks, never big polka dots)
const DUST_COUNT = 130;
const dust = Array.from({ length: DUST_COUNT }, (_, i) => ({
  x: (Math.sin(i * 12.9898) * 43758.5453) % 1,
  y: (Math.sin(i * 78.233) * 19283.412) % 1,
  speed: 0.008 + (i % 7) * 0.0025,
  size: 0.65 + (i % 4) * 0.35,
  alpha: 0.12 + (i % 5) * 0.055,
  phase: i * 0.73,
}));

const constNodes = Array.from({ length: 20 }, (_, i) => ({
  x: Math.sin(i * 2.35) * 1.18,
  y: Math.cos(i * 1.72) * 0.62,
  z: 1.35 + (i % 5) * 0.28,
}));

const cubeVerts: number[][] = [];
for (let i = 0; i < 16; i++) {
  cubeVerts.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
}
const cubeEdges: [number, number][] = [];
for (let i = 0; i < 16; i++) {
  for (let j = i + 1; j < 16; j++) {
    const diff = i ^ j;
    if (diff && !(diff & (diff - 1))) cubeEdges.push([i, j]);
  }
}

const crystalVerts: number[][] = [
  [0, -0.74, 0],
  [0, 0.74, 0],
  [0.5, -0.16, 0],
  [-0.5, -0.16, 0],
  [0, -0.16, 0.5],
  [0, -0.16, -0.5],
  [0.34, 0.22, 0.34],
  [-0.34, 0.22, 0.34],
  [-0.34, 0.22, -0.34],
  [0.34, 0.22, -0.34],
];
const crystalEdges: [number, number][] = [
  [0, 2], [0, 3], [0, 4], [0, 5],
  [2, 4], [4, 3], [3, 5], [5, 2],
  [2, 6], [4, 6], [4, 7], [3, 7],
  [3, 8], [5, 8], [5, 9], [2, 9],
  [6, 7], [7, 8], [8, 9], [9, 6],
  [1, 6], [1, 7], [1, 8], [1, 9],
];

// Clean atmospheric base with dual drifting volumetric glows
const drawAtmosphere = (d: DrawCtx, pal: Palette) => {
  const { ctx, w, h, t, mx, my } = d;

  const base = ctx.createLinearGradient(0, 0, w, h);
  base.addColorStop(0, pal.bg1);
  base.addColorStop(0.52, pal.bg2);
  base.addColorStop(1, pal.bg3);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  const gAx = w * (0.28 + Math.sin(t * 0.16) * 0.08 + mx * 0.04);
  const gAy = h * (0.28 + Math.cos(t * 0.13) * 0.06 + my * 0.03);
  const radA = ctx.createRadialGradient(gAx, gAy, 10, gAx, gAy, Math.max(w, h) * 0.56);
  radA.addColorStop(0, pal.glowA);
  radA.addColorStop(0.55, 'rgba(0,0,0,0)');
  ctx.fillStyle = radA;
  ctx.fillRect(0, 0, w, h);

  const gBx = w * (0.76 + Math.cos(t * 0.14) * 0.08 - mx * 0.04);
  const gBy = h * (0.72 + Math.sin(t * 0.18) * 0.06 - my * 0.03);
  const radB = ctx.createRadialGradient(gBx, gBy, 10, gBx, gBy, Math.max(w, h) * 0.52);
  radB.addColorStop(0, pal.glowB);
  radB.addColorStop(0.6, 'rgba(0,0,0,0)');
  ctx.fillStyle = radB;
  ctx.fillRect(0, 0, w, h);
};

// Ultra-subtle architectural grid overlay (Linear / Vercel / Stripe aesthetic)
const drawSubtleGrid = (d: DrawCtx, pal: Palette) => {
  const { ctx, w, h, mx, my, lite } = d;
  const step = lite ? 84 : 64;
  const ox = ((-mx * 10) % step + step) % step;
  const oy = ((-my * 8) % step + step) % step;

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.026)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = ox; x < w; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = oy; y < h; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  ctx.fillStyle = pal.line;
  for (let x = ox; x < w; x += step * 2) {
    for (let y = oy; y < h; y += step * 2) {
      ctx.fillRect(x - 1, y - 1, 2, 2);
    }
  }
  ctx.restore();
};

const drawMicroDust = (d: DrawCtx, pal: Palette) => {
  const { ctx, w, h, t, mx, my, lite } = d;
  const count = lite ? 55 : DUST_COUNT;
  for (let i = 0; i < count; i++) {
    const pt = dust[i];
    const nx = ((Math.abs(pt.x) + t * pt.speed * 0.14 + mx * 0.015) % 1 + 1) % 1;
    const ny = ((Math.abs(pt.y) - t * pt.speed * 0.22 + my * 0.012) % 1 + 1) % 1;
    const twinkle = 0.55 + 0.45 * Math.sin(t * 1.4 + pt.phase);
    const col = i % 3 === 0 ? pal.accent2 : pal.accent;
    ctx.fillStyle = `rgba(${col}, ${pt.alpha * twinkle})`;
    ctx.beginPath();
    ctx.arc(nx * w, ny * h, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
};

// 1. HERO — Volumetric Flowing Silk Aurora Ribbons + Perspective Floor Grid
const drawHeroRibbons = (d: DrawCtx, pal: Palette) => {
  const { ctx, w, h, t, mx, my, lite } = d;

  const horizonY = h * 0.62 + my * 10;
  ctx.save();
  ctx.lineWidth = 1;
  const vLines = lite ? 12 : 20;
  for (let i = -vLines; i <= vLines; i++) {
    const spread = i / vLines;
    const topX = w * 0.5 + spread * w * 0.12 - mx * 14;
    const botX = w * 0.5 + spread * w * 1.15 - mx * 36;
    const fade = 1 - Math.abs(spread) * 0.85;
    ctx.strokeStyle = `rgba(${pal.accent}, ${0.09 * fade})`;
    ctx.beginPath();
    ctx.moveTo(topX, horizonY);
    ctx.lineTo(botX, h);
    ctx.stroke();
  }
  const hLines = lite ? 8 : 13;
  for (let r = 0; r < hLines; r++) {
    const frac = (r / hLines) + ((t * 0.06) % (1 / hLines));
    const depth = frac * frac;
    const y = horizonY + depth * (h - horizonY);
    ctx.strokeStyle = `rgba(${pal.accent2}, ${0.02 + depth * 0.10})`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();

  const ribbonCount = lite ? 4 : 7;
  const segs = lite ? 42 : 76;
  ctx.save();
  for (let r = 0; r < ribbonCount; r++) {
    const frac = r / Math.max(1, ribbonCount - 1);
    const baseY = h * (0.34 + frac * 0.28) + my * (8 + r * 2);
    const amp = 26 + Math.sin(r * 1.4 + 0.5) * 18;
    const speed = 0.28 + r * 0.05;
    const phase = r * 0.85;

    ctx.beginPath();
    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const x = u * w;
      const y =
        baseY +
        Math.sin(u * Math.PI * 2.2 + t * speed + phase + mx * 0.6) * amp +
        Math.cos(u * Math.PI * 3.8 - t * speed * 0.7 + phase) * (amp * 0.32);
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    const grad = ctx.createLinearGradient(0, baseY - amp, w, baseY + amp);
    grad.addColorStop(0, `rgba(${pal.accent}, 0)`);
    grad.addColorStop(0.28, `rgba(${pal.accent}, ${0.22 - frac * 0.08})`);
    grad.addColorStop(0.55, `rgba(${pal.accent2}, ${0.26 - frac * 0.09})`);
    grad.addColorStop(0.8, `rgba(${pal.accent}, ${0.14 - frac * 0.05})`);
    grad.addColorStop(1, `rgba(${pal.accent2}, 0)`);
    ctx.strokeStyle = grad;
    ctx.lineWidth = r === 2 ? 2.2 : 1.15;
    ctx.stroke();
  }
  ctx.restore();
};

// 2. TUNNEL — Architectural Perspective Depth Beams
const drawGlassTunnel = (d: DrawCtx, pal: Palette) => {
  const { ctx, w, h, t, mx, my } = d;
  const cx = w * 0.5 - mx * 18;
  const cy = h * 0.5 - my * 12;
  for (let i = 0; i < 8; i++) {
    const prog = (i / 8 + t * 0.06) % 1;
    const scale = 0.22 + prog * 1.15;
    const rw = w * 0.52 * scale;
    const rh = h * 0.52 * scale;
    const alpha = Math.sin(prog * Math.PI) * 0.24;
    ctx.strokeStyle = i % 2 === 0 ? `rgba(${pal.accent}, ${alpha})` : `rgba(${pal.accent2}, ${alpha})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(cx - rw * 0.5, cy - rh * 0.5, rw, rh, 18);
    ctx.stroke();
  }
};

// 3. ATLAS — Crisp Geometric Constellation Network
const drawAtlasGraph = (d: DrawCtx, pal: Palette) => {
  const { ctx, w, h, t, mx, my } = d;
  const pts = constNodes.map((n, i) =>
    proj(
      n.x - mx * 0.18 + Math.sin(t * 0.35 + i) * 0.035,
      n.y - my * 0.12 + Math.cos(t * 0.3 + i) * 0.035,
      n.z,
      w,
      h,
      540
    )
  );
  ctx.lineWidth = 1;
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const dist = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (dist < 185) {
        ctx.strokeStyle = `rgba(${pal.accent}, ${(1 - dist / 185) * 0.24})`;
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[j].x, pts[j].y);
        ctx.stroke();
      }
    }
    ctx.fillStyle = i % 3 === 0 ? `rgba(${pal.accent2}, 0.72)` : `rgba(${pal.accent}, 0.65)`;
    ctx.beginPath();
    ctx.arc(pts[i].x, pts[i].y, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
};

// 4. ROADMAPS — Ascending Isometric Skill-Tree Lattice
const drawSkillLattice = (d: DrawCtx, pal: Palette) => {
  const { ctx, w, h, t, mx, my } = d;
  const levels = 5;
  let prev: { x: number; y: number }[] = [];
  for (let lv = 0; lv < levels; lv++) {
    const count = 2 + lv;
    const y = 0.58 - lv * 0.29;
    const cur: { x: number; y: number }[] = [];
    for (let k = 0; k < count; k++) {
      const x = (k / (count - 1) - 0.5) * (0.95 + lv * 0.34);
      const z = 2.05 + Math.sin(t * 0.32 + lv + k) * 0.08;
      cur.push(proj(x - mx * 0.14, y - my * 0.09, z, w, h, 540));
    }
    if (prev.length) {
      ctx.strokeStyle = `rgba(${pal.accent}, 0.22)`;
      ctx.lineWidth = 1;
      prev.forEach((p, idx) => {
        const t1 = cur[Math.min(cur.length - 1, idx)];
        const t2 = cur[Math.min(cur.length - 1, idx + 1)];
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(t1.x, t1.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(t2.x, t2.y);
        ctx.stroke();
      });
    }
    cur.forEach((p, k) => {
      ctx.fillStyle = (lv + k) % 2 === 0 ? `rgba(${pal.accent}, 0.72)` : `rgba(${pal.accent2}, 0.65)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    });
    prev = cur;
  }
};

// 5. STUDIO — Clean Horizon Waves + Faceted Prism Core
const drawCrystalChamber = (d: DrawCtx, pal: Palette) => {
  const { ctx, w, h, t, mx, my } = d;
  const horizonY = h * 0.66;

  for (let row = 0; row < 12; row++) {
    const frac = row / 12;
    const y = horizonY + frac * (h - horizonY);
    const amp = 2 + frac * 7;
    ctx.strokeStyle = `rgba(${pal.accent2}, ${0.03 + (1 - frac) * 0.12})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 28) {
      const wave = Math.sin(x * 0.012 + t * 1.4 + row * 0.65) * amp;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  const ay = t * 0.36 + mx * 0.35;
  const ax = 0.2 + Math.sin(t * 0.3) * 0.12 + my * 0.2;
  const pts = crystalVerts.map(([x, y, z]) => {
    let p = rotY({ x, y: y - 0.1 + Math.sin(t * 0.9) * 0.04, z }, ay);
    p = rotX(p, ax);
    return proj(p.x, p.y, p.z + 2.35, w, h, 560);
  });
  ctx.lineWidth = 1.2;
  crystalEdges.forEach(([i, j], k) => {
    ctx.strokeStyle = k % 2 === 0 ? `rgba(${pal.accent}, 0.55)` : `rgba(${pal.accent2}, 0.38)`;
    ctx.beginPath();
    ctx.moveTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[j].x, pts[j].y);
    ctx.stroke();
  });
};

// 6. ARENA — Precision 4D→3D Wireframe Tesseract
const drawTesseract = (d: DrawCtx, pal: Palette) => {
  const { ctx, w, h, t, mx, my } = d;
  const a1 = t * 0.26 + mx * 0.35;
  const a2 = t * 0.18 + my * 0.25;
  const pts = cubeVerts.map(([x, y, z, ww]) => {
    const x1 = x * Math.cos(a1) - ww * Math.sin(a1);
    const w1 = x * Math.sin(a1) + ww * Math.cos(a1);
    const y1 = y * Math.cos(a2) - z * Math.sin(a2);
    const z1 = y * Math.sin(a2) + z * Math.cos(a2);
    const persp4 = 2.1 / (3.3 - w1);
    return proj(x1 * persp4 * 0.65, y1 * persp4 * 0.65, z1 * persp4 * 0.55 + 2.2, w, h, 560);
  });
  ctx.lineWidth = 1.1;
  cubeEdges.forEach(([i, j], k) => {
    ctx.strokeStyle = k % 2 === 0 ? `rgba(${pal.accent}, 0.40)` : `rgba(${pal.accent2}, 0.28)`;
    ctx.beginPath();
    ctx.moveTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[j].x, pts[j].y);
    ctx.stroke();
  });
};

// 7. PREP — Sleek Signal Wave Ribbons
const drawPrepWaves = (d: DrawCtx, pal: Palette) => {
  const { ctx, w, h, t, mx, my, lite } = d;
  const count = lite ? 4 : 6;
  const segs = lite ? 40 : 72;
  for (let i = 0; i < count; i++) {
    const baseY = h * (0.28 + i * 0.09) + my * 10;
    ctx.beginPath();
    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const y = baseY + Math.sin(u * Math.PI * 3 + t * (0.5 + i * 0.08) + mx * 0.5 + i) * 34;
      if (s === 0) ctx.moveTo(u * w, y);
      else ctx.lineTo(u * w, y);
    }
    ctx.strokeStyle = i % 2 === 0 ? `rgba(${pal.accent}, 0.22)` : `rgba(${pal.accent2}, 0.16)`;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }
};

// 8. RESUME — Precision Architectural Hairline Frames
const drawBlueprintPlanes = (d: DrawCtx, pal: Palette) => {
  const { ctx, w, h, t, mx, my } = d;
  for (let i = 0; i < 4; i++) {
    const z = 1.45 + i * 0.52 + Math.sin(t * 0.24 + i) * 0.05;
    const pr = proj(mx * -0.12, my * -0.07 + (i - 1.5) * 0.11, z, w, h, 540);
    const rw = 1.1 * pr.s * 0.72;
    const rh = 0.68 * pr.s * 0.72;
    const x0 = pr.x - rw * 0.5;
    const y0 = pr.y - rh * 0.5;
    ctx.strokeStyle = `rgba(${pal.accent}, ${0.22 - i * 0.04})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x0, y0, rw, rh, 12);
    ctx.stroke();
    ctx.strokeStyle = `rgba(${pal.accent2}, ${0.26 - i * 0.04})`;
    ctx.beginPath();
    ctx.moveTo(x0, y0 + 18);
    ctx.lineTo(x0, y0);
    ctx.lineTo(x0 + 18, y0);
    ctx.moveTo(x0 + rw - 18, y0 + rh);
    ctx.lineTo(x0 + rw, y0 + rh);
    ctx.lineTo(x0 + rw, y0 + rh - 18);
    ctx.stroke();
  }
};

// 9. RADAR — Clean Telemetry Sonar Arcs
const drawRadarGyro = (d: DrawCtx, pal: Palette) => {
  const { ctx, w, h, t } = d;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const baseR = Math.min(w, h) * 0.3;

  for (let r = 1; r <= 4; r++) {
    ctx.strokeStyle = `rgba(${pal.accent}, ${0.14 - r * 0.025})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * (r * 0.36), 0, Math.PI * 2);
    ctx.stroke();
  }
  const pulse = (t * 0.25) % 1;
  ctx.strokeStyle = `rgba(${pal.accent}, ${(1 - pulse) * 0.32})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, baseR * (0.2 + pulse * 1.35), 0, Math.PI * 2);
  ctx.stroke();

  const sweepA = t * 0.65;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(sweepA);
  ctx.strokeStyle = `rgba(${pal.accent2}, 0.28)`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(baseR * 1.25, 0);
  ctx.stroke();
  ctx.restore();
};

// 10. GUILD — Minimal Orbital Constellation
const drawSquadPods = (d: DrawCtx, pal: Palette) => {
  const { ctx, w, h, t } = d;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const pods: { x: number; y: number }[] = [];
  for (let i = 0; i < 6; i++) {
    const a = t * 0.18 + i * (Math.PI / 3);
    const rx = Math.min(w, h) * (0.28 + (i % 2) * 0.12);
    const ry = Math.min(w, h) * 0.18;
    pods.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  }
  ctx.lineWidth = 1;
  for (let i = 0; i < pods.length; i++) {
    const next = pods[(i + 1) % pods.length];
    ctx.strokeStyle = `rgba(${pal.accent}, 0.20)`;
    ctx.beginPath();
    ctx.moveTo(pods[i].x, pods[i].y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
  }
  pods.forEach((p, idx) => {
    ctx.fillStyle = idx % 2 === 0 ? `rgba(${pal.accent}, 0.65)` : `rgba(${pal.accent2}, 0.60)`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
    ctx.fill();
  });
};

// 11. IDENTITY — Minimal Diamond Refraction Lines
const drawPrismHalo = (d: DrawCtx, pal: Palette) => {
  const { ctx, w, h, t } = d;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const rad = Math.min(w, h) * 0.28;
  for (let k = 0; k < 3; k++) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4 + t * (0.10 - k * 0.03) * (k % 2 ? -1 : 1));
    const sz = rad * (0.7 + k * 0.22);
    ctx.strokeStyle = k === 0 ? `rgba(${pal.accent}, 0.34)` : `rgba(${pal.accent2}, 0.22)`;
    ctx.lineWidth = 1.1;
    ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
    ctx.restore();
  }
};

export const renderScene = (mode: SceneMode, d: DrawCtx) => {
  const pal = PALETTES[mode] ?? PALETTES.hero;
  drawAtmosphere(d, pal);
  drawSubtleGrid(d, pal);
  drawMicroDust(d, pal);
  switch (mode) {
    case 'hero':
      drawHeroRibbons(d, pal);
      break;
    case 'tunnel':
      drawGlassTunnel(d, pal);
      break;
    case 'atlas':
      drawAtlasGraph(d, pal);
      break;
    case 'roadmaps':
      drawSkillLattice(d, pal);
      break;
    case 'studio':
      drawCrystalChamber(d, pal);
      break;
    case 'arena':
      drawTesseract(d, pal);
      break;
    case 'prep':
      drawPrepWaves(d, pal);
      break;
    case 'resume':
      drawBlueprintPlanes(d, pal);
      break;
    case 'radar':
      drawRadarGyro(d, pal);
      break;
    case 'guild':
      drawSquadPods(d, pal);
      break;
    case 'identity':
      drawPrismHalo(d, pal);
      break;
  }
};
