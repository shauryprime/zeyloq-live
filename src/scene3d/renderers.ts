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

interface Vec3 { x: number; y: number; z: number }

const rotY = (p: Vec3, a: number): Vec3 => {
  const c = Math.cos(a), s = Math.sin(a);
  return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
};

const rotX = (p: Vec3, a: number): Vec3 => {
  const c = Math.cos(a), s = Math.sin(a);
  return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c };
};

const proj = (x: number, y: number, z: number, w: number, h: number, fov = 560) => {
  const s = fov / Math.max(0.25, z);
  return { x: w * 0.5 + x * s, y: h * 0.5 + y * s, s, z };
};

// Persistent particles & glass frames for buttery 60 FPS motion
const PARTICLE_COUNT = 320;
const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
  x: (Math.random() - 0.5) * 2.8,
  y: (Math.random() - 0.5) * 2.2,
  z: 0.7 + Math.random() * 2.4,
  vx: (Math.random() - 0.5) * 0.0012,
  vy: (Math.random() - 0.5) * 0.0010,
  s: 0.9 + Math.random() * 2.6,
  phase: Math.random() * Math.PI * 2,
  hue: Math.random()
}));

const glassFrames = Array.from({ length: 14 }, (_, i) => ({
  x: (Math.sin(i * 2.1) * 0.78),
  y: (Math.cos(i * 1.6) * 0.42),
  z: 0.35 + (i / 14) * 2.2,
  w: 0.55 + (i % 3) * 0.18,
  h: 0.36 + (i % 2) * 0.16,
  hue: i % 2 === 0 ? 270 : 185
}));

const constNodes = Array.from({ length: 18 }, (_, i) => ({
  x: Math.sin(i * 2.3) * 1.15,
  y: Math.cos(i * 1.7) * 0.65,
  z: 1.4 + (i % 5) * 0.28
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
  [0, -0.78, 0], [0, 0.78, 0],
  [0.52, -0.18, 0], [-0.52, -0.18, 0], [0, -0.18, 0.52], [0, -0.18, -0.52],
  [0.36, 0.24, 0.36], [-0.36, 0.24, 0.36], [-0.36, 0.24, -0.36], [0.36, 0.24, -0.36]
];
const crystalEdges: [number, number][] = [
  [0,2],[0,3],[0,4],[0,5],[2,4],[4,3],[3,5],[5,2],
  [2,6],[4,6],[4,7],[3,7],[3,8],[5,8],[5,9],[2,9],
  [6,7],[7,8],[8,9],[9,6],[1,6],[1,7],[1,8],[1,9]
];

const drawBackground = (d: DrawCtx, p: number) => {
  const { ctx, w, h, t, mx, my } = d;
  const g1 = ctx.createLinearGradient(0, 0, w, h);
  if (p < 0.25) {
    g1.addColorStop(0, '#050706');
    g1.addColorStop(0.55, '#07180f');
    g1.addColorStop(1, '#040507');
  } else if (p < 0.5) {
    g1.addColorStop(0, '#0b0614');
    g1.addColorStop(0.55, '#190c30');
    g1.addColorStop(1, '#060b16');
  } else if (p < 0.72) {
    g1.addColorStop(0, '#05070c');
    g1.addColorStop(0.5, '#091826');
    g1.addColorStop(1, '#040509');
  } else if (p < 0.88) {
    g1.addColorStop(0, '#040605');
    g1.addColorStop(0.5, '#0a1012');
    g1.addColorStop(1, '#06050b');
  } else {
    g1.addColorStop(0, '#040805');
    g1.addColorStop(0.55, '#0b2412');
    g1.addColorStop(1, '#040507');
  }
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h);

  const gx = w * (0.54 + Math.sin(t * 0.25) * 0.06 + mx * 0.05);
  const gy = h * (0.48 + my * 0.04);
  const rad = ctx.createRadialGradient(gx, gy, 10, gx, gy, Math.max(w, h) * 0.52);
  if (p < 0.25) {
    rad.addColorStop(0, 'rgba(74, 255, 138, 0.20)');
    rad.addColorStop(0.42, 'rgba(44, 243, 255, 0.06)');
  } else if (p < 0.5) {
    rad.addColorStop(0, 'rgba(177, 109, 255, 0.24)');
    rad.addColorStop(0.45, 'rgba(255, 79, 163, 0.08)');
  } else if (p < 0.72) {
    rad.addColorStop(0, 'rgba(44, 243, 255, 0.20)');
    rad.addColorStop(0.5, 'rgba(120, 150, 255, 0.07)');
  } else if (p < 0.88) {
    rad.addColorStop(0, 'rgba(255, 212, 121, 0.14)');
    rad.addColorStop(0.45, 'rgba(74, 255, 138, 0.08)');
  } else {
    rad.addColorStop(0, 'rgba(74, 255, 138, 0.28)');
    rad.addColorStop(0.42, 'rgba(44, 243, 255, 0.09)');
  }
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);
};

const drawParticles = (d: DrawCtx, p: number) => {
  const { ctx, w, h, t, mx, my, lite } = d;
  const count = lite ? 140 : PARTICLE_COUNT;
  for (let i = 0; i < count; i++) {
    const pt = particles[i];
    pt.x += pt.vx;
    pt.y += pt.vy;
    if (pt.x > 1.4) pt.x = -1.4;
    if (pt.x < -1.4) pt.x = 1.4;
    if (pt.y > 1.1) pt.y = -1.1;
    if (pt.y < -1.1) pt.y = 1.1;
    const sway = Math.sin(t * 0.6 + pt.phase) * 0.04;
    const pr = proj(pt.x - mx * 0.18 + sway, pt.y - my * 0.12, pt.z, w, h, 540);
    let col = '74,255,138';
    if (p < 0.25) col = pt.hue > 0.3 ? '74,255,138' : '44,243,255';
    else if (p < 0.5) col = pt.hue > 0.45 ? '177,109,255' : '255,79,163';
    else if (p < 0.72) col = pt.hue > 0.4 ? '44,243,255' : '255,255,255';
    else if (p < 0.88) col = pt.hue > 0.5 ? '255,212,121' : '74,255,138';
    ctx.fillStyle = `rgba(${col}, ${Math.min(0.85, (1.15 / pr.z) * 0.55)})`;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, Math.max(0.7, pt.s / pr.z), 0, Math.PI * 2);
    ctx.fill();
  }
};

// 1. HERO — Shimmering Depth-Sorted Particle Torus Sculpture (Exact Preview Quality!)
const drawHeroTorus = (d: DrawCtx) => {
  const { ctx, w, h, t, mx, my, lite } = d;
  const R = 0.62 * 1.06;
  const r = 0.17 * 1.06;
  const rings = lite ? 22 : 34;
  const sides = lite ? 12 : 18;
  const ay = t * 0.42 + mx * 0.45;
  const ax = 0.24 + Math.sin(t * 0.28) * 0.18 + my * 0.35;
  const offsetX = 0.06;

  const pts: { x: number; y: number; z: number; u: number; v: number; light: number }[] = [];
  for (let i = 0; i < rings; i++) {
    const u = (i / rings) * Math.PI * 2;
    const cu = Math.cos(u), su = Math.sin(u);
    for (let j = 0; j < sides; j++) {
      const v = (j / sides) * Math.PI * 2;
      const cv = Math.cos(v), sv = Math.sin(v);
      let p: Vec3 = { x: r * sv, y: (R + r * cv) * cu, z: (R + r * cv) * su };
      p = rotY(p, ay);
      p = rotX(p, ax);
      const pr = proj(p.x + offsetX, p.y, p.z + 2.35, w, h, 580);
      const light = Math.max(0, 0.55 + 0.45 * Math.sin(u * 2 + v + t * 1.1));
      pts.push({ x: pr.x, y: pr.y, z: pr.z, u, v, light });
    }
  }
  pts.sort((a, b) => b.z - a.z);
  for (let k = 0; k < pts.length; k++) {
    const q = pts[k];
    const size = Math.max(1.2, (5.2 / q.z) * (0.7 + q.light * 0.7));
    const hue = 155 + Math.sin(q.u * 2 + t) * 45;
    ctx.fillStyle = `hsla(${hue}, 92%, ${52 + q.light * 38}%, ${0.28 + q.light * 0.56})`;
    ctx.beginPath();
    ctx.arc(q.x, q.y, size, 0, Math.PI * 2);
    ctx.fill();
  }
  // Subtle inner specular glow
  const c = proj(offsetX, 0, 2.35, w, h, 580);
  const halo = ctx.createRadialGradient(c.x, c.y, 12, c.x, c.y, 250);
  halo.addColorStop(0, 'rgba(255,255,255,0.16)');
  halo.addColorStop(0.45, 'rgba(74,255,138,0.14)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(c.x, c.y, 250, 0, Math.PI * 2);
  ctx.fill();

  // Subtle floating refractive frames around Hero just like preview
  glassFrames.slice(0, 4).forEach((f) => {
    const pr = proj(f.x - mx * 0.1, f.y - my * 0.08, f.z + 0.5, w, h, 520);
    const rw = f.w * pr.s, rh = f.h * pr.s;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pr.x - rw * 0.5, pr.y - rh * 0.5, rw, rh, 14);
    ctx.stroke();
  });
};

// 2. TUNNEL — Floating Refractive Glass Frames
const drawGlassTunnel = (d: DrawCtx) => {
  const { ctx, w, h, t, mx, my } = d;
  glassFrames.forEach((f) => {
    const z = (((f.z - t * 0.14) % 2.2) + 2.2) % 2.2 + 0.35;
    const pr = proj(f.x - mx * 0.12, f.y - my * 0.1, z, w, h, 520);
    const rw = f.w * pr.s, rh = f.h * pr.s;
    const x0 = pr.x - rw * 0.5, y0 = pr.y - rh * 0.5;
    const fade = Math.min(1, Math.max(0, (2.4 - z) * 0.65));
    ctx.strokeStyle = `hsla(${f.hue}, 95%, 72%, ${fade * 0.58})`;
    ctx.fillStyle = `hsla(${f.hue}, 70%, 50%, ${fade * 0.06})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x0, y0, rw, rh, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = `rgba(255,255,255,${fade * 0.08})`;
    ctx.fillRect(x0 + 12, y0 + 12, rw * 0.32, 3);
  });
};

// 3. ATLAS — 3D Constellation Graph
const drawAtlasGraph = (d: DrawCtx) => {
  const { ctx, w, h, t, mx, my } = d;
  const pts = constNodes.map((n, i) =>
    proj(n.x - mx * 0.2 + Math.sin(t * 0.4 + i) * 0.04, n.y - my * 0.14 + Math.cos(t * 0.35 + i) * 0.04, n.z, w, h, 540)
  );
  ctx.lineWidth = 1;
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const dist = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (dist < 170) {
        ctx.strokeStyle = `rgba(44, 243, 255, ${(1 - dist / 170) * 0.28})`;
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[j].x, pts[j].y);
        ctx.stroke();
      }
    }
    ctx.fillStyle = i % 3 === 0 ? 'rgba(74, 255, 138, 0.85)' : 'rgba(44, 243, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(pts[i].x, pts[i].y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
};

// 4. ROADMAPS — Ascending Skill-Tree Lattice
const drawSkillLattice = (d: DrawCtx) => {
  const { ctx, w, h, t, mx, my } = d;
  const levels = 5;
  let prev: { x: number; y: number }[] = [];
  for (let lv = 0; lv < levels; lv++) {
    const count = 2 + lv;
    const y = 0.62 - lv * 0.31;
    const cur: { x: number; y: number }[] = [];
    for (let k = 0; k < count; k++) {
      const x = (k / (count - 1) - 0.5) * (0.9 + lv * 0.34);
      const z = 2.0 + Math.sin(t * 0.35 + lv + k) * 0.12;
      cur.push(proj(x - mx * 0.16, y - my * 0.1, z, w, h, 540));
    }
    if (prev.length) {
      ctx.strokeStyle = 'rgba(74, 255, 138, 0.25)';
      ctx.lineWidth = 1.1;
      prev.forEach((p, idx) => {
        const t1 = cur[Math.min(cur.length - 1, idx)];
        const t2 = cur[Math.min(cur.length - 1, idx + 1)];
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(t1.x, t1.y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(t2.x, t2.y); ctx.stroke();
      });
    }
    cur.forEach((p, k) => {
      ctx.fillStyle = (lv + k) % 2 === 0 ? 'rgba(74, 255, 138, 0.85)' : 'rgba(177, 109, 255, 0.78)';
      ctx.beginPath(); ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2); ctx.fill();
    });
    prev = cur;
  }
};

// 5. STUDIO — Liquid Water Chamber + Cylindrical Beam Cage + Faceted Crystal Core
const drawCrystalChamber = (d: DrawCtx) => {
  const { ctx, w, h, t, mx, my } = d;
  const horizonY = h * 0.64;

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + t * 0.22;
    const x = Math.cos(a) * 0.72;
    const z = Math.sin(a) * 0.72 + 2.4;
    const top = proj(x, -0.78, z, w, h, 560);
    const bot = proj(x, 0.36, z, w, h, 560);
    const g = ctx.createLinearGradient(top.x, top.y, bot.x, bot.y);
    g.addColorStop(0, 'rgba(44, 243, 255, 0.02)');
    g.addColorStop(0.5, 'rgba(210, 245, 255, 0.32)');
    g.addColorStop(1, 'rgba(44, 243, 255, 0.02)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(bot.x, bot.y); ctx.stroke();
  }

  for (let row = 0; row < 20; row++) {
    const frac = row / 20;
    const y = horizonY + frac * (h - horizonY);
    const amp = 2 + frac * 9;
    ctx.strokeStyle = `rgba(44, 243, 255, ${0.04 + (1 - frac) * 0.16})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 24) {
      const wave = Math.sin(x * 0.015 + t * 1.9 + row * 0.7) * amp;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  const ay = t * 0.48 + mx * 0.4;
  const ax = 0.22 + Math.sin(t * 0.4) * 0.16 + my * 0.25;
  const pts = crystalVerts.map(([x, y, z]) => {
    let p = rotY({ x, y: y - 0.14 + Math.sin(t * 1.1) * 0.05, z }, ay);
    p = rotX(p, ax);
    return proj(p.x, p.y, p.z + 2.25, w, h, 580);
  });
  const c = proj(0, -0.14 + Math.sin(t * 1.1) * 0.05, 2.25, w, h, 580);
  const cg = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, 130);
  cg.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
  cg.addColorStop(0.4, 'rgba(44, 243, 255, 0.22)');
  cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.arc(c.x, c.y, 130, 0, Math.PI * 2); ctx.fill();

  ctx.lineWidth = 1.4;
  crystalEdges.forEach(([i, j], k) => {
    ctx.strokeStyle = k % 2 === 0 ? 'rgba(44, 243, 255, 0.78)' : 'rgba(220, 248, 255, 0.58)';
    ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
  });
  pts.forEach((p) => {
    ctx.fillStyle = '#e8fdff';
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2); ctx.fill();
  });
};

// 6. ARENA — 4D→3D Wireframe Tesseract Hypercube
const drawTesseract = (d: DrawCtx) => {
  const { ctx, w, h, t, mx, my } = d;
  const a1 = t * 0.34 + mx * 0.4;
  const a2 = t * 0.23 + my * 0.3;
  const pts = cubeVerts.map(([x, y, z, ww]) => {
    const x1 = x * Math.cos(a1) - ww * Math.sin(a1);
    const w1 = x * Math.sin(a1) + ww * Math.cos(a1);
    const y1 = y * Math.cos(a2) - z * Math.sin(a2);
    const z1 = y * Math.sin(a2) + z * Math.cos(a2);
    const persp4 = 2.1 / (3.3 - w1);
    return proj(x1 * persp4 * 0.62, y1 * persp4 * 0.62, z1 * persp4 * 0.55 + 2.1, w, h, 560);
  });
  ctx.lineWidth = 1.25;
  cubeEdges.forEach(([i, j], k) => {
    ctx.strokeStyle = k % 3 === 0 ? 'rgba(177, 109, 255, 0.55)' : k % 2 === 0 ? 'rgba(44, 243, 255, 0.45)' : 'rgba(255, 79, 163, 0.38)';
    ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
  });
  pts.forEach((p) => {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2); ctx.fill();
  });
};

// 7. PREP BRIDGE — Holographic Dot-Matrix Ribbon + Double Helix
const drawPrepMatrix = (d: DrawCtx) => {
  const { ctx, w, h, t, mx, my, lite } = d;
  const cols = lite ? 20 : 34;
  const rows = lite ? 10 : 15;
  for (let i = 0; i < cols; i++) {
    const u = (i / cols - 0.5) * 3.2;
    for (let j = 0; j < rows; j++) {
      const v = (j / rows - 0.5) * 1.4;
      const z = 1.7 + Math.cos(u * 1.4 + t * 0.5) * 0.5 + Math.abs(v) * 0.6;
      const y = v + Math.sin(u * 2.1 + t * 0.9) * 0.24;
      const pr = proj(u - mx * 0.22, y - my * 0.14, z, w, h, 520);
      const hue = (i * 9 + j * 14 + t * 42) % 360;
      ctx.fillStyle = `hsla(${hue}, 92%, 64%, 0.42)`;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, Math.max(1.0, 2.5 / pr.z), 0, Math.PI * 2); ctx.fill();
    }
  }
  const steps = lite ? 18 : 28;
  for (let i = 0; i < steps; i++) {
    const frac = i / (steps - 1);
    const x = (frac - 0.5) * 2.6;
    const ang = frac * Math.PI * 4.5 + t * 1.1;
    const p1 = proj(x - mx * 0.14, Math.sin(ang) * 0.36 - my * 0.08, 2.0 + Math.cos(ang) * 0.36, w, h, 540);
    const p2 = proj(x - mx * 0.14, Math.sin(ang + Math.PI) * 0.36 - my * 0.08, 2.0 + Math.cos(ang + Math.PI) * 0.36, w, h, 540);
    ctx.strokeStyle = 'rgba(74, 255, 138, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    ctx.fillStyle = 'rgba(74, 255, 138, 0.88)';
    ctx.beginPath(); ctx.arc(p1.x, p1.y, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(177, 109, 255, 0.88)';
    ctx.beginPath(); ctx.arc(p2.x, p2.y, 2.8, 0, Math.PI * 2); ctx.fill();
  }
};

// 8. RESUME — Floating Architectural Blueprint Glass Planes
const drawBlueprintPlanes = (d: DrawCtx) => {
  const { ctx, w, h, t, mx, my } = d;
  for (let i = 0; i < 4; i++) {
    const z = 1.3 + i * 0.55 + Math.sin(t * 0.28 + i) * 0.06;
    const pr = proj(mx * -0.14, my * -0.08 + (i - 1.5) * 0.12, z, w, h, 540);
    const rw = 1.15 * pr.s * 0.72, rh = 0.7 * pr.s * 0.72;
    const x0 = pr.x - rw * 0.5, y0 = pr.y - rh * 0.5;
    ctx.strokeStyle = `rgba(44, 243, 255, ${0.28 - i * 0.045})`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(x0, y0, rw, rh, 10); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(74, 255, 138, 0.38)';
    ctx.beginPath();
    ctx.moveTo(x0, y0 + 18); ctx.lineTo(x0, y0); ctx.lineTo(x0 + 18, y0);
    ctx.moveTo(x0 + rw - 18, y0 + rh); ctx.lineTo(x0 + rw, y0 + rh); ctx.lineTo(x0 + rw, y0 + rh - 18);
    ctx.stroke();
  }
};

// 9. RADAR — Orbital Gyroscope Sphere + Sweep Pulse
const drawRadarGyro = (d: DrawCtx) => {
  const { ctx, w, h, t } = d;
  const cx = w * 0.52, cy = h * 0.48;
  const baseR = Math.min(w, h) * 0.24;

  for (let r = 1; r <= 3; r++) {
    ctx.strokeStyle = `rgba(74, 255, 138, ${0.18 - r * 0.035})`;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, baseR * (r * 0.48), 0, Math.PI * 2); ctx.stroke();
  }
  const pulseFrac = (t * 0.35) % 1;
  ctx.strokeStyle = `rgba(74, 255, 138, ${(1 - pulseFrac) * 0.55})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(cx, cy, baseR * (0.2 + pulseFrac * 1.45), 0, Math.PI * 2); ctx.stroke();

  for (let g = 0; g < 3; g++) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * (0.3 + g * 0.14) + g * 1.05);
    ctx.strokeStyle = g === 0 ? 'rgba(74, 255, 138, 0.65)' : g === 1 ? 'rgba(255, 212, 121, 0.5)' : 'rgba(44, 243, 255, 0.52)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, 0, baseR * 0.92, baseR * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  const sweepA = t * 1.1;
  const sg = ctx.createRadialGradient(cx, cy, 2, cx, cy, baseR * 1.4);
  sg.addColorStop(0, 'rgba(74, 255, 138, 0.32)');
  sg.addColorStop(1, 'rgba(74, 255, 138, 0.0)');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, baseR * 1.4, sweepA, sweepA + 0.52); ctx.closePath(); ctx.fill();
  for (let b = 0; b < 5; b++) {
    const ba = b * 1.3 + 0.4;
    const br = baseR * (0.35 + (b % 3) * 0.3);
    ctx.fillStyle = '#4aff8a';
    ctx.beginPath(); ctx.arc(cx + Math.cos(ba) * br, cy + Math.sin(ba) * br, 3, 0, Math.PI * 2); ctx.fill();
  }
};

// 10. GUILD — Orbiting Squad Pod Network
const drawSquadPods = (d: DrawCtx) => {
  const { ctx, w, h, t } = d;
  const cx = w * 0.5, cy = h * 0.5;
  const pods: { x: number; y: number }[] = [];
  for (let i = 0; i < 6; i++) {
    const a = t * 0.28 + i * (Math.PI / 3);
    const rx = Math.min(w, h) * (0.28 + (i % 2) * 0.14);
    const ry = Math.min(w, h) * 0.17;
    pods.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  }
  ctx.lineWidth = 1.1;
  for (let i = 0; i < pods.length; i++) {
    const next = pods[(i + 1) % pods.length];
    const across = pods[(i + 3) % pods.length];
    ctx.strokeStyle = 'rgba(255, 212, 121, 0.26)';
    ctx.beginPath(); ctx.moveTo(pods[i].x, pods[i].y); ctx.lineTo(next.x, next.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(177, 109, 255, 0.16)';
    ctx.beginPath(); ctx.moveTo(pods[i].x, pods[i].y); ctx.lineTo(across.x, across.y); ctx.stroke();
  }
  pods.forEach((p, idx) => {
    const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 32);
    g.addColorStop(0, idx % 2 === 0 ? 'rgba(255,212,121,0.85)' : 'rgba(177,109,255,0.85)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(p.x, p.y, 32, 0, Math.PI * 2); ctx.fill();
  });
};

// 11. IDENTITY — Luminous Solar Prism Diamond Halo
const drawPrismHalo = (d: DrawCtx) => {
  const { ctx, w, h, t } = d;
  const cx = w * 0.5, cy = h * 0.48;
  const rad = Math.min(w, h) * 0.28;
  const pg = ctx.createRadialGradient(cx, cy, 8, cx, cy, rad * 1.4);
  pg.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
  pg.addColorStop(0.45, 'rgba(74, 255, 138, 0.18)');
  pg.addColorStop(0.78, 'rgba(44, 243, 255, 0.08)');
  pg.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = pg;
  ctx.beginPath(); ctx.arc(cx, cy, rad * 1.4, 0, Math.PI * 2); ctx.fill();

  for (let k = 0; k < 3; k++) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4 + t * (0.14 - k * 0.04) * (k % 2 ? -1 : 1));
    const sz = rad * (0.72 + k * 0.22);
    ctx.strokeStyle = k === 0 ? 'rgba(74,255,138,0.52)' : k === 1 ? 'rgba(44,243,255,0.42)' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.25;
    ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
    ctx.restore();
  }
};

const MODE_PROGRESS: Record<SceneMode, number> = {
  hero: 0.05,
  tunnel: 0.30,
  atlas: 0.60,
  roadmaps: 0.65,
  studio: 0.55,
  arena: 0.38,
  prep: 0.42,
  resume: 0.78,
  radar: 0.92,
  guild: 0.45,
  identity: 0.95
};

export const renderScene = (mode: SceneMode, d: DrawCtx) => {
  const p = MODE_PROGRESS[mode] ?? 0.05;
  drawBackground(d, p);
  drawParticles(d, p);
  switch (mode) {
    case 'hero': drawHeroTorus(d); break;
    case 'tunnel': drawGlassTunnel(d); break;
    case 'atlas': drawAtlasGraph(d); break;
    case 'roadmaps': drawSkillLattice(d); break;
    case 'studio': drawCrystalChamber(d); break;
    case 'arena': drawTesseract(d); break;
    case 'prep': drawPrepMatrix(d); break;
    case 'resume': drawBlueprintPlanes(d); break;
    case 'radar': drawRadarGyro(d); break;
    case 'guild': drawSquadPods(d); break;
    case 'identity': drawPrismHalo(d); break;
  }
};