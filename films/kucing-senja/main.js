// Kucing Senja — a Silhouette Rhythm film, drawn live in Canvas 2D.
// One black cat against a sinking sun; every pose lands on the beat, and on the
// key beat the world freezes while the sky keeps moving.
import { clamp, lerp, seg, ss, back, hash, TAU } from '/core/lib.js';
import {
  DUR, BEAT, SECS, CUES, TITLE, FOOTFALLS, FISH_LEAP, CATCH_T, SPLASH_T, HIT_T,
} from './timeline.js';

const W = 1920, H = 1080;
const HOR = Math.round(H * 0.60);          // the waterline, and the cat's road
const FIG = '#090307';                      // near-black with a trace of violet
const CREAM = '#FFF6DC';

const canvas = document.getElementById('c');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const scene = document.createElement('canvas');   // sky + sun + cat, reflected below
scene.width = W; scene.height = H;
const sctx = scene.getContext('2d');
const measureCtx = document.createElement('canvas').getContext('2d');

// —— colour ————————————————————————————————————————————————
const mixc = (a, b, t) => [0, 1, 2].map(i => Math.round(lerp(a[i], b[i], t)));
const css = c => `rgb(${c[0]},${c[1]},${c[2]})`;
const SKY = {
  top: [[59, 17, 99], [26, 8, 61]],
  mid: [[224, 36, 92], [178, 24, 84]],
  hor: [[255, 179, 71], [252, 77, 43]],
};
function skyPhase(t) {
  for (let i = 0; i < SECS.length; i++) {
    const [, a, b, p] = SECS[i];
    if (t <= b || i === SECS.length - 1) {
      const n = SECS[i + 1];
      const u = (t - a) / (b - a || 1);
      return n ? lerp(p, n[3], clamp(u, 0, 1)) : p;
    }
  }
  return 0;
}
const sunPos = p => ({ x: W * 0.66, y: lerp(H * 0.335, H * 0.455, p), r: H * 0.205 });

// —— the cat ————————————————————————————————————————————————
// Local units: origin on the ground under the body, y down, facing +x.
function tapered(g, pts, w0, w1) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i];
    const [px, py] = pts[Math.max(0, i - 1)];
    const [nx, ny] = pts[Math.min(n - 1, i + 1)];
    let dx = nx - px, dy = ny - py; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = (w0 + (w1 - w0) * (i / (n - 1))) / 2;
    L.push([x - dy * w, y + dx * w]); R.push([x + dy * w, y - dx * w]);
  }
  g.beginPath(); g.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < n; i++) g.lineTo(L[i][0], L[i][1]);
  for (let i = n - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
  g.closePath(); g.fill();
}

function drawCat(g, p, t) {
  const s = p.s, cr = p.crouch, st = p.stretch;
  g.save();
  g.translate(p.x, p.feetY + p.bob);
  g.scale(s, s);
  g.fillStyle = FIG;

  const backY = -1.12 + 0.44 * cr + 0.10 * st;
  const bellyY = -0.42 + 0.28 * cr - 0.02 * st;
  const x0 = -1.02 - 0.24 * cr - 0.34 * st;
  const x1 = 0.82 + 0.24 * cr + 0.38 * st;

  // body, shoulder, rump — three soft blobs that read as one mass
  g.beginPath(); g.ellipse((x0 + x1) / 2, (backY + bellyY) / 2, (x1 - x0) / 2, (bellyY - backY) / 2, -0.03, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(x1 - 0.30, backY + 0.18, 0.42, 0.46, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(x0 + 0.22, backY + 0.16, 0.40, 0.42, 0, 0, TAU); g.fill();

  // legs — a four-beat walk, frozen wherever the pose holds still
  const amp = 0.30 * (1 - 0.72 * cr) * (1 - 0.45 * st);
  const liftH = 0.34 * (1 - 0.70 * cr);
  const hipY = bellyY - 0.02;
  const legs = [
    { hx: x1 - 0.34, ph: p.legPhase, bend: 0.14, far: 1 },
    { hx: x0 + 0.30, ph: p.legPhase + Math.PI * 0.5, bend: -0.12, far: 1 },
    { hx: x1 - 0.26, ph: p.legPhase + Math.PI, bend: 0.14, far: 0 },
    { hx: x0 + 0.22, ph: p.legPhase + Math.PI * 1.5, bend: -0.12, far: 0 },
  ];
  for (const L of legs) {
    const px = L.hx + amp * Math.sin(L.ph) + (L.far ? 0.05 : 0);
    const py = -Math.max(0, Math.sin(L.ph + 1.1)) * liftH;
    const kx = (L.hx + px) / 2 + L.bend, ky = (hipY + py) / 2 + 0.02;
    tapered(g, [[L.hx, hipY], [kx, ky], [px, py]], 0.165, 0.085);
  }

  // tail — a tapered curve; 0 = straight back, 1 = curled high
  const tb = [x0 + 0.02, backY + 0.02];
  const sway = 0.07 * Math.sin(t * 1.7) * (1 - p.tail * 0.5);
  const tip = [lerp(x0 - 1.05, x0 - 0.55, p.tail) + sway, lerp(backY + 0.05, backY - 0.95, p.tail)];
  const c1 = [tb[0] - 0.35, tb[1] - 0.15], c2 = [tip[0] + 0.30, tip[1] + 0.25];
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10, v = 1 - u;
    pts.push([
      v * v * v * tb[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * tip[0],
      v * v * v * tb[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * tip[1],
    ]);
  }
  tapered(g, pts, 0.135, 0.05);

  // head, ears, muzzle
  const neckX = x1 - 0.22, neckY = backY + 0.02;
  const hx = neckX + 0.30 + 0.16 * cr + 0.10 * st;
  const hy = neckY - 0.46 + 0.62 * cr + 0.12 * st;
  g.save(); g.translate(hx, hy); g.rotate(p.headPitch);
  g.beginPath(); g.arc(0, 0, 0.40, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(0.30, 0.14, 0.20, 0.15, 0, 0, TAU); g.fill();
  const ear = (ex, ey, rot) => {
    g.save(); g.translate(ex, ey); g.rotate(rot);
    g.beginPath(); g.moveTo(-0.13, 0.06); g.lineTo(0.13, 0.06); g.lineTo(0.02, -0.32); g.closePath(); g.fill();
    g.restore();
  };
  ear(-0.17, -0.28, -0.45); ear(0.15, -0.31, 0.22);
  if (p.carry > 0) {                                     // the fish, hanging from the mouth
    g.globalAlpha = p.carry;
    g.beginPath(); g.ellipse(0.52, 0.24, 0.30, 0.13, 0.5, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(0.28, 0.32); g.lineTo(0.10, 0.18); g.lineTo(0.10, 0.40); g.closePath(); g.fill();
    g.globalAlpha = 1;
  }
  g.restore();
  g.restore();
}

function drawFishLeap(g, t) {
  const u = (t - FISH_LEAP.t0) / (FISH_LEAP.t1 - FISH_LEAP.t0);
  if (u < 0 || u > 1) return;
  const x = W * FISH_LEAP.x + 70 * Math.sin(u * Math.PI);
  const y = HOR - 200 * Math.sin(u * Math.PI);
  g.save(); g.translate(x, y); g.rotate(-0.7 + 1.5 * u); g.fillStyle = FIG;
  g.beginPath(); g.ellipse(0, 0, 27, 10, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(-22, 0); g.lineTo(-40, -12); g.lineTo(-40, 12); g.closePath(); g.fill();
  g.restore();
}

// —— the pose over time ——————————————————————————————————————
function poseAt(t) {
  const P = {
    x: -0.2 * W, feetY: HOR, s: 250, crouch: 0.15, stretch: 0, headPitch: 0.12,
    tail: 0.7, legPhase: 0, carry: 0, bob: 0, visible: false,
  };
  if (t < 2.4) return P;
  P.visible = true;
  if (t < 9.6) {                                    // walk the waterline
    const u = (t - 2.4) / 7.2;
    P.x = (-0.15 + 0.45 * u) * W;
    P.legPhase = TAU * (t - 2.4) / 1.2;
    P.bob = 0.035 * Math.sin(2 * P.legPhase);
  } else if (t < 13.2) {                            // stalk, lower and lower
    const u = (t - 9.6) / 3.6;
    P.x = (0.30 + 0.045 * u) * W;
    P.crouch = lerp(0.15, 0.9, ss(u));
    P.s = lerp(250, 232, u);
    P.headPitch = lerp(0.12, 0.55, ss(u));
    P.tail = lerp(0.7, 0.12, u);
    P.legPhase = TAU * (t - 9.6) / 2.4;
    P.bob = 0.02 * Math.sin(2 * P.legPhase);
  } else if (t < 14.4) {                            // the freeze
    P.x = 0.345 * W; P.crouch = 0.9; P.s = 232; P.headPitch = 0.55; P.tail = 0.12;
    P.legPhase = TAU * 3.6 / 2.4;
  } else if (t < 15.6) {                            // the pounce
    const u = (t - 14.4) / 1.2;
    P.x = (0.345 + 0.175 * ss(u)) * W;
    P.feetY = HOR - 190 * Math.sin(Math.PI * u);
    P.crouch = lerp(0.9, 0.05, ss(Math.min(1, u * 1.5)));
    P.stretch = Math.sin(Math.PI * u);
    P.s = 230; P.headPitch = lerp(0.55, -0.18, ss(u)); P.tail = lerp(0.12, 0, u);
    P.legPhase = TAU * 3.6 / 2.4;
    P.carry = seg(t, CATCH_T, CATCH_T + 0.25);
  } else if (t < 16.8) {                            // land, splash
    const u = (t - 15.6) / 1.2;
    P.x = 0.52 * W; P.crouch = lerp(0.8, 0.25, ss(u)); P.stretch = lerp(0.25, 0, u);
    P.s = 245; P.headPitch = lerp(-0.1, 0.35, ss(u)); P.tail = lerp(0, 0.5, u); P.carry = 1;
  } else if (t < 18.6) {                            // lift the fish
    const u = (t - 16.8) / 1.8;
    P.x = 0.52 * W; P.crouch = lerp(0.25, 0.12, u); P.s = 245;
    P.headPitch = lerp(0.35, -0.05, ss(Math.min(1, u * 1.4)));
    P.tail = lerp(0.5, 0.65, u); P.carry = 1;
  } else if (t < 22.8) {                            // across the sun
    const u = (t - 18.6) / 4.2;
    P.x = (0.52 + 0.58 * u) * W;
    P.crouch = 0.12; P.s = 250; P.tail = 0.65; P.headPitch = -0.05; P.carry = 1;
    P.legPhase = TAU * (t - 18.6) / 1.2;
    P.bob = 0.035 * Math.sin(2 * P.legPhase);
  } else {                                          // off into the dark
    const u = (t - 22.8) / 1.2;
    P.x = (1.10 + 0.20 * u) * W;
    P.crouch = 0.12; P.s = 250; P.tail = 0.65; P.headPitch = -0.05; P.carry = 1;
    P.legPhase = TAU * (t - 18.6) / 1.2;
    P.bob = 0.035 * Math.sin(2 * P.legPhase);
  }
  if (P.x > 1.28 * W) P.visible = false;
  return P;
}

// —— the sky ————————————————————————————————————————————————
const CLOUDS = [
  { y: 0.16, w: 0.34, h: 0.022, sp: 0.006, a: 0.16, ph: 0.3 },
  { y: 0.26, w: 0.26, h: 0.016, sp: 0.009, a: 0.13, ph: 2.1 },
  { y: 0.36, w: 0.42, h: 0.026, sp: 0.004, a: 0.12, ph: 4.4 },
  { y: 0.10, w: 0.20, h: 0.012, sp: 0.012, a: 0.10, ph: 1.2 },
  { y: 0.44, w: 0.30, h: 0.018, sp: 0.007, a: 0.09, ph: 5.6 },
];

function drawScene(g, t) {
  const p = skyPhase(t);
  const gr = g.createLinearGradient(0, 0, 0, HOR);
  gr.addColorStop(0, css(mixc(SKY.top[0], SKY.top[1], p)));
  gr.addColorStop(0.62, css(mixc(SKY.mid[0], SKY.mid[1], p)));
  gr.addColorStop(1, css(mixc(SKY.hor[0], SKY.hor[1], p)));
  g.fillStyle = gr; g.fillRect(0, 0, W, HOR + 1);

  // perspective cloud streaks, lit on the sun-facing edge
  const sun = sunPos(p);
  for (const c of CLOUDS) {
    const cx = ((c.ph + t * c.sp) % 1.3 - 0.15) * W;
    const cy = c.y * H, cw = c.w * W, ch = c.h * H;
    const cg = g.createLinearGradient(cx - cw / 2, 0, cx + cw / 2, 0);
    const lit = clamp(1 - Math.abs(cx - sun.x) / (W * 0.5), 0, 1);
    cg.addColorStop(0, 'rgba(255,196,150,0)');
    cg.addColorStop(lit > 0.5 ? 0.72 : 0.28, `rgba(255,206,160,${c.a * (0.4 + 0.6 * lit)})`);
    cg.addColorStop(1, 'rgba(255,196,150,0)');
    g.fillStyle = cg;
    g.beginPath(); g.ellipse(cx, cy, cw / 2, ch / 2, 0, 0, TAU); g.fill();
  }

  // the sun: glow, disc, horizontal flare
  const glow = g.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, sun.r * 3.1);
  glow.addColorStop(0, `rgba(255,236,190,${0.55 - 0.12 * p})`);
  glow.addColorStop(0.35, `rgba(255,190,120,${0.22 - 0.06 * p})`);
  glow.addColorStop(1, 'rgba(255,180,110,0)');
  g.fillStyle = glow; g.fillRect(sun.x - sun.r * 3.1, sun.y - sun.r * 3.1, sun.r * 6.2, sun.r * 6.2);
  g.fillStyle = CREAM;
  g.beginPath(); g.arc(sun.x, sun.y, sun.r, 0, TAU); g.fill();
  const flare = g.createLinearGradient(sun.x - sun.r * 2.4, 0, sun.x + sun.r * 2.4, 0);
  flare.addColorStop(0, 'rgba(255,220,160,0)');
  flare.addColorStop(0.5, `rgba(255,232,180,${0.30 - 0.08 * p})`);
  flare.addColorStop(1, 'rgba(255,220,160,0)');
  g.fillStyle = flare;
  g.fillRect(sun.x - sun.r * 2.4, sun.y - sun.r * 0.10, sun.r * 4.8, sun.r * 0.20);

  // a warm halo behind the cat when it crosses the disc
  const cat = poseAt(t);
  if (cat.visible) {
    const cx = cat.x, cy = cat.feetY - cat.s * 1.05;
    const k = clamp(1 - Math.hypot(cx - sun.x, cy - sun.y) / (sun.r * 3.2), 0, 1);
    if (k > 0) {
      const hg = g.createRadialGradient(cx, cy, 0, cx, cy, cat.s * 2.6);
      hg.addColorStop(0, `rgba(255,196,120,${0.20 * k})`);
      hg.addColorStop(1, 'rgba(255,196,120,0)');
      g.fillStyle = hg; g.fillRect(cx - cat.s * 2.6, cy - cat.s * 2.6, cat.s * 5.2, cat.s * 5.2);
    }
  }

  drawFishLeap(g, t);
  if (cat.visible) drawCat(g, cat, t);

  // the bright band where the sky meets the water
  const hb = g.createLinearGradient(0, HOR - 46, 0, HOR + 2);
  hb.addColorStop(0, 'rgba(255,220,160,0)');
  hb.addColorStop(1, `rgba(255,226,170,${0.34 + 0.14 * p})`);
  g.fillStyle = hb; g.fillRect(0, HOR - 46, W, 48);
}

// —— the water ——————————————————————————————————————————————
function drawWater(g, t) {
  const p = skyPhase(t);
  const sun = sunPos(p);
  g.save();
  g.beginPath(); g.rect(0, HOR, W, H - HOR); g.clip();

  // the reflection: the sky canvas flipped about the waterline, in wobbly strips
  g.globalAlpha = 0.52;
  const strips = 46;
  for (let i = 0; i < strips; i++) {
    const y0 = HOR + (H - HOR) * i / strips;
    const y1 = HOR + (H - HOR) * (i + 1) / strips + 1;
    const sy = Math.max(0, 2 * HOR - y1);
    const sh = Math.min(H - sy, y1 - y0);
    const depth = (y0 - HOR) / (H - HOR);
    const dx = Math.sin(y0 * 0.021 + t * 1.25) * (1.5 + 9 * depth);
    g.drawImage(scene, 0, sy, W, sh, dx, y0, W, y1 - y0);
  }
  g.globalAlpha = 1;

  const dg = g.createLinearGradient(0, HOR, 0, H);
  dg.addColorStop(0, 'rgba(20,6,30,0.10)');
  dg.addColorStop(1, 'rgba(8,2,18,0.74)');
  g.fillStyle = dg; g.fillRect(0, HOR, W, H - HOR);

  // the glitter column under the sun
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 120; i++) {
    const d = hash(i * 1.71);
    const y = HOR + 6 + d * (H - HOR - 10);
    const spread = lerp(26, 200, d);
    const x = sun.x + (hash(i * 3.13) - 0.5) * 2 * spread;
    const tw = Math.max(0, Math.sin(t * (1.4 + hash(i * 0.97) * 2.6) + i * 2.3));
    const a = tw * 0.55 * (1 - d * 0.45);
    if (a <= 0.01) continue;
    g.fillStyle = `rgba(255,240,200,${a})`;
    g.beginPath(); g.arc(x, y, 0.8 + 2.4 * hash(i * 5.31), 0, TAU); g.fill();
  }
  g.globalCompositeOperation = 'source-over';

  // ripples from every footfall
  for (const e of window.EV) {
    if (e.type !== 'step' || t < e.t) continue;
    const age = t - e.t; if (age > 1.5) continue;
    const r = 14 + age * 150, a = 1 - age / 1.5;
    g.strokeStyle = `rgba(255,240,210,${0.34 * a})`; g.lineWidth = 2;
    g.beginPath(); g.ellipse(e.x, HOR + 2, r, r * 0.20, 0, 0, TAU); g.stroke();
    g.strokeStyle = `rgba(10,4,20,${0.30 * a})`;
    g.beginPath(); g.ellipse(e.x, HOR + 3, r * 0.78, r * 0.155, 0, 0, TAU); g.stroke();
  }

  // the splash
  const su = t - SPLASH_T;
  if (su >= 0 && su < 0.9) {
    const sx = W * 0.52;
    for (let i = 0; i < 18; i++) {
      const a = -Math.PI * (0.15 + 0.7 * hash(i * 3.3));
      const sp = 260 + 340 * hash(i * 7.1);
      const x = sx + Math.cos(a) * sp * su;
      const y = HOR - 40 - Math.sin(a) * sp * su + 900 * su * su;
      if (y < HOR) continue;
      g.fillStyle = `rgba(255,244,214,${0.75 * (1 - su / 0.9)})`;
      g.beginPath(); g.arc(x, y, 2 + 2.5 * hash(i), 0, TAU); g.fill();
    }
    const r = 20 + su * 260;
    g.strokeStyle = `rgba(255,240,210,${0.4 * (1 - su / 0.9)})`; g.lineWidth = 3;
    g.beginPath(); g.ellipse(sx, HOR + 3, r, r * 0.18, 0, 0, TAU); g.stroke();
  }
  g.restore();
}

// —— the words ———————————————————————————————————————————————
function drawTexts(g, t) {
  g.save();
  g.textBaseline = 'alphabetic';
  for (const w of TITLE) {
    if (t < w.t0 || t >= w.t1) continue;
    const u = seg(t, w.t0, w.t0 + 0.16);
    const over = back(u, 1.6);
    g.globalAlpha = Math.min(1, u * 1.5);
    g.font = '110px "Lilita One"';
    g.fillStyle = CREAM;
    g.save(); g.translate(W * 0.045, w.id === 't1' ? H * 0.70 : H * 0.82); g.scale(over, over);
    g.fillText(w.text, 0, 0); g.restore();
  }
  g.globalAlpha = 1;
  g.font = '600 42px Fredoka';
  for (const c of CUES) {
    if (t < c.t0 || t >= c.t1) continue;
    g.globalAlpha = Math.min(1, seg(t, c.t0, c.t0 + 0.25)) * (1 - seg(t, c.t1 - 0.3, c.t1));
    g.fillStyle = CREAM;
    g.fillText(c.text, W * 0.045, H * 0.92);
  }
  g.globalAlpha = 1;
  if (t >= 22.6) {
    g.globalAlpha = Math.min(1, seg(t, 22.6, 23.0));
    g.font = '110px "Lilita One"'; g.fillStyle = CREAM;
    g.fillText('KUCING SENJA', W * 0.045, H * 0.40);
    g.font = '500 34px Fredoka';
    g.fillText('sebuah film yang digambar dengan kode', W * 0.045, H * 0.40 + 54);
  }
  g.restore();
}

// —— the page contract ————————————————————————————————————————
// ?sheet=walk|stalk|pounce|carry — a flat model sheet, for checking the silhouette itself
const SHEET = new URLSearchParams(location.search).get('sheet');
const SHEET_POSE = {
  walk: { x: 0.5 * W, feetY: H * 0.86, s: 320, crouch: 0.15, stretch: 0, headPitch: 0.12, tail: 0.7, legPhase: 0.7, carry: 0, bob: 0 },
  stalk: { x: 0.5 * W, feetY: H * 0.86, s: 300, crouch: 0.9, stretch: 0, headPitch: 0.55, tail: 0.12, legPhase: 0, carry: 0, bob: 0 },
  pounce: { x: 0.5 * W, feetY: H * 0.62, s: 300, crouch: 0.18, stretch: 1, headPitch: -0.18, tail: 0, legPhase: 0, carry: 0, bob: 0 },
  carry: { x: 0.5 * W, feetY: H * 0.86, s: 320, crouch: 0.12, stretch: 0, headPitch: -0.05, tail: 0.65, legPhase: 0.7, carry: 1, bob: 0 },
};

window.DUR = DUR;
window.render = t => {
  t = +t || 0;
  if (SHEET) {
    const p = SHEET_POSE[SHEET] || SHEET_POSE.walk;
    ctx.fillStyle = '#e8e4da'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#c9c3b6'; ctx.fillRect(0, p.feetY + 2, W, 3);
    drawCat(ctx, p, 0);
    return;
  }
  drawScene(sctx, t);
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(scene, 0, 0);
  drawWater(ctx, t);
  drawTexts(ctx, t);
};
window.EV = [
  ...FOOTFALLS.map(t => ({ t: +t.toFixed(3), type: 'step', x: Math.round(poseAt(t).x) })),
  { t: FISH_LEAP.t0, type: 'flesh', x: Math.round(W * FISH_LEAP.x) },
  { t: CATCH_T, type: 'plop', x: Math.round(W * 0.52) },
  { t: SPLASH_T, type: 'splash', x: Math.round(W * 0.52) },
  { t: HIT_T, type: 'hit' },
];
window.TEXTS = t => {
  const out = [];
  for (const w of TITLE) {
    if (t < w.t0 || t >= w.t1) continue;
    measureCtx.font = '110px "Lilita One"';
    const m = measureCtx.measureText(w.text);
    const y = w.id === 't1' ? H * 0.70 : H * 0.82;
    out.push({ id: w.id, text: w.text, x0: W * 0.045, y0: y - 110, x1: W * 0.045 + m.width, y1: y + 26 });
  }
  measureCtx.font = '600 42px Fredoka';
  for (const c of CUES) {
    if (t < c.t0 || t >= c.t1) continue;
    const m = measureCtx.measureText(c.text);
    out.push({ id: c.id, text: c.text, x0: W * 0.045, y0: H * 0.92 - 42, x1: W * 0.045 + m.width, y1: H * 0.92 + 12 });
  }
  if (t >= 22.6) {
    measureCtx.font = '110px "Lilita One"';
    const m1 = measureCtx.measureText('KUCING SENJA');
    out.push({ id: 'e1', text: 'KUCING SENJA', x0: W * 0.045, y0: H * 0.40 - 110, x1: W * 0.045 + m1.width, y1: H * 0.40 + 26, pass: true });
    const s = 'sebuah film yang digambar dengan kode';
    measureCtx.font = '500 34px Fredoka';
    const m2 = measureCtx.measureText(s);
    out.push({ id: 'e2', text: s, x0: W * 0.045, y0: H * 0.40 + 20, x1: W * 0.045 + m2.width, y1: H * 0.40 + 64, pass: true });
  }
  return out;
};

Promise.all([
  document.fonts.load('110px "Lilita One"'),
  document.fonts.load('600 42px Fredoka'),
  document.fonts.load('500 34px Fredoka'),
]).then(() => { window.READY = true; });
