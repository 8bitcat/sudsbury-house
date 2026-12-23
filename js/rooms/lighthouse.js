// Fyren: det runda rummet högst upp under lanternan. Den stora linsen av mässing och glas, det runda fönstret mot
// havet, spiraltrappan av järn, väggklockan, sjökortet och kistan med loggboken. Stengolv.
import * as K from './kit.js';
const { WHITE, INK, mul, mix, hash, qmix, woodPx, BRASS } = K;

export const items = [
  ['can', 'trash'], ['paper', 'trash'], ['wrap', 'trash'], ['core', 'trash'], ['bottle', 'trash'], ['tissue', 'trash'],
  ['hat', 'chest'], ['scarf', 'chest'], ['blanket', 'chest'], ['mittens', 'chest'], ['sweater', 'chest'],
  ['map', 'box'], ['book', 'box'], ['lantern', 'box'], ['candle', 'box'], ['boat', 'box'], ['glasses', 'box'], ['keys', 'box'],
];
export const fixes = [['window', 108, 42], ['clock', 156, 40], ['bulb', 60, 6]];
export const spots = [[98, 86], [142, 86], [120, 86], [20, 112], [140, 116], [104, 116]];
export const lampX = 88;
export const plantX = 160;
export const sun = [92, 22, 38, 40];

const IRON = 0x5f5a6e, G = BRASS;
const brassAt = (f) => G[f < 0.18 ? 1 : f < 0.36 ? 0 : f < 0.6 ? 2 : f < 0.84 ? 3 : 4];
export function paint(P, k) {
  const nice = !!k.decor.wall, x0 = P.x0, x1 = P.x1;
  K.wall(P, k.decor.wall, 31);
  K.wainscot(P, 86, nice ? 0xf6ecda : 0xb6a994, { pw: 24 });
  K.skirting(P, nice ? 0xfffaf0 : 0xa89a84);
  K.floor(P, 'stone');
  // runt rum: väggen mörknar i band ut mot kanterna
  for (const [w, f] of [[24, 0.92], [15, 0.88], [7, 0.82]]) { P.darken(x0, 6, w, K.WALL - 6, f); P.darken(x1 - w, 6, w, K.WALL - 6, f); }
  // kompassrosen i golvet
  P.oval(104, 166, 60, 19, (X, Y, t) => { if (t > 0.97) return 0x9a7a44; if (t > 0.9) return 0xd8b878; if (t > 0.86) return 0x9a7a44; const a = Math.atan2((Y - 166) / 19, (X - 104) / 60) / (Math.PI * 2) * 8 + 8.5, arm = Math.floor(a) % 8, q = a % 1 - 0.5, lim = arm % 2 ? 0.5 : 0.82; return t < lim * (1 - Math.abs(q) * 1.75) ? (q < 0 ? (arm % 2 ? 0x8fb4bc : 0xd9786a) : (arm % 2 ? 0x5f8f9c : 0xb8504c)) : null; });
  K.rug(P, k.decor.rug, 104, 166, 50, 15);

  // ---- det stora runda fönstret i mässing ----
  const cx = 108, cy = 42, R = 21;
  P.oval(cx + 2.5, cy + 2.5, R + 1, R + 1, (X, Y) => mul(P.get(X, Y) < 0 ? 0xc0b090 : P.get(X, Y), 0.8));
  P.oval(cx + 0.5, cy + 0.5, R, R, (X, Y, t) => {
    const l = (cx - X) + (cy - Y);
    if (t > 0.95) return l > 0 ? G[1] : G[4]; if (t > 0.87) return l > 12 ? G[0] : l > -8 ? G[2] : G[3]; if (t > 0.82) return l > 0 ? G[4] : G[1];
    if (Y < cy + 4) { const d = Math.hypot(X - cx - 7, Y - cy + 7); if (d < 3) return 0xfff4c9; if (d < 4.2) return 0xffdf90; const cl = Math.hypot((X - cx + 7) / 6, (Y - cy + 5) / 2.6); if (cl < 1) return Y < cy - 4 ? 0xfffaf0 : 0xc8e4ea; return qmix(0x74c0e0, 0xdff3ea, (Y - cy + R) / R, X, Y, 4); }
    if (Y === cy + 4) return 0xa9dbe0; if (hash(X >> 2, Y, 9) > (Math.abs(X - cx - 7) < 3 ? 0.4 : 0.88)) return Math.abs(X - cx - 7) < 3 ? 0xffeeb8 : 0x9fd6d4;
    return qmix(0x4aa6b8, 0x1f5a74, (Y - cy - 4) / 14, X, Y, 3);
  });
  for (let a = 0; a < 12; a++) { const q = a / 12 * Math.PI * 2; P.px(cx + 0.5 + Math.cos(q) * (R - 2), cy + 0.5 + Math.sin(q) * (R - 2), WHITE); P.px(cx + 1.5 + Math.cos(q) * (R - 2), cy + 1.5 + Math.sin(q) * (R - 2), G[4]); }
  P.vl(cx, cy - 17, 35, G[2]); P.vl(cx + 1, cy - 17, 35, G[4]); P.hl(cx - 17, cy, 35, G[1]); P.hl(cx - 17, cy + 1, 35, G[4]);
  P.line(cx - 13, cy + 8, cx - 4, cy - 13, WHITE, 0.4);
  if (k.broken.has('window')) for (const [a, b] of [[-11, -9], [-3, -15], [10, -10], [14, 4], [4, 14], [-10, 10]]) { P.line(cx - 3, cy - 2, cx - 3 + (a + 3) * 0.5 + 2, cy - 2 + (b + 2) * 0.5, WHITE); P.line(cx - 1 + (a + 3) * 0.5, cy - 2 + (b + 2) * 0.5, cx + a, cy + b, 0xdff0ec); }

  // ---- väggklockan i mässing ----
  const qx = 156, qy = 40;
  P.oval(qx + 2, qy + 2, 11, 11, (X, Y) => mul(P.get(X, Y) < 0 ? 0xc0b090 : P.get(X, Y), 0.8));
  P.oval(qx + 0.5, qy + 0.5, 11, 11, (X, Y, t) => { const l = (qx - X) + (qy - Y); return t > 0.92 ? (l > 0 ? G[1] : G[4]) : t > 0.76 ? (l > 5 ? G[0] : l > -4 ? G[2] : G[3]) : t > 0.68 ? G[4] : l > 4 ? WHITE : 0xf6ecd8; });
  for (let h = 0; h < 12; h++) { const a = h / 12 * Math.PI * 2; P.px(qx + Math.round(Math.cos(a) * 6), qy + Math.round(Math.sin(a) * 6), h % 3 ? 0xa8979c : INK); }
  if (k.broken.has('clock')) { P.line(qx, qy, qx - 3, qy + 4, INK); P.line(qx, qy, qx + 1, qy + 5, INK); P.line(qx - 6, qy - 5, qx, qy - 1, 0xffffff); P.line(qx, qy - 1, qx + 6, qy - 4, 0xffffff); }
  else { P.line(qx, qy, qx + 4, qy - 2, INK); P.line(qx, qy, qx, qy - 5, INK); P.px(qx, qy, 0xd9564e); }

  // ---- lampan: Fresnellinsen på sin mässingspelare ----
  K.shadow(P, 45, 142, 30, 4, 0.42);
  const lx = 44, ly = 62, H = 78;
  P.area(lx - 20, 34, 41, H, (X, Y, i, j) => {   // glaset: prismaband runt en brännlins i mitten
    const v = (j - H / 2) / (H / 2), half = 20 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(v), 2.6))), d = X - lx; if (Math.abs(d) > half || half < 6) return null;
    const f = (d / half + 1) / 2, ce = Math.hypot(d, (Y - 73) * 0.95), rib = Math.abs(d) === Math.round(half * 0.55) || Math.abs(d) >= half - 1;
    if (rib) return brassAt(f); if (j % 7 === 0 && ce > 12) return brassAt(f);
    if (ce < 12.5) { const r = Math.floor(ce / 2.5); return ce > 11.3 ? G[2] : k.on ? [0xfffdf0, 0xfff4c9, 0xffe8a0, 0xffdc80, 0xf6cc70][r] : [0xeaf6f2, 0xcfe9e6, 0xb2d8d8, 0x9ac8cc, 0x88b8c0][r]; }
    const b = j % 7; let c = b < 2 ? 0xf0fbf6 : b < 4 ? 0xbfe4e4 : b < 6 ? 0x8cc4cc : 0x629fae; if (k.on) c = mix(c, 0xffeaa8, Math.max(0, 0.6 - ce / 70)); return f > 0.72 ? mul(c, 0.84) : c;
  });
  P.area(lx - 8, 27, 17, 8, (X, Y, i, j) => (Math.abs(i - 8) > 2 + j ? null : brassAt(i / 16))); P.oval(lx + 0.5, 26, 2.5, 2.5, (X, Y) => (X < lx && Y < 26 ? G[0] : G[2]));   // kupan överst
  P.area(lx - 22, 110, 45, 5, (X, Y, i, j) => (j === 0 ? G[0] : j === 4 ? G[4] : brassAt(i / 44)));
  P.area(lx - 12, 115, 25, 18, (X, Y, i, j) => { const h = 12 - Math.sin(j / 17 * Math.PI) * 5, d = i - 12; return Math.abs(d) > h ? null : brassAt((d / h + 1) / 2); });
  for (let a = -4; a <= 4; a += 4) { P.px(lx + a, 124, 0xfff8ec); P.px(lx + a + 1, 125, G[4]); }
  P.area(lx - 24, 133, 49, 9, (X, Y, i, j) => (j === 0 ? 0xf0cfa0 : j === 8 ? 0x3a2418 : j === 3 ? 0x5e3d25 : i === 0 ? 0xc08a5a : i === 48 ? 0x5e3d25 : woodPx(X, Y, 0x8a5a3c, 31, { h: true })));

  // ---- bordet med loggboken, kikaren och bläckhornet ----
  K.shadow(P, 120, 121, 34, 3, 0.4);
  P.area(133, 57, 34, 22, (X, Y, i, j) => { const e = Math.min(i, j, 33 - i, 21 - j); if (e === 0) return 0x8a6a44; const land = 9 + Math.sin(i * 0.45) * 3 + Math.sin(i * 0.17) * 3; return e === 1 ? 0xfbeed2 : j > land + 1 ? ((i + j) % 6 === 0 ? 0xb8dcd8 : 0xcfe9e2) : j > land - 0.6 ? 0xb08a5a : (i * 7 + j * 3) % 17 === 0 ? 0x7fae74 : 0xf0deb8; });   // sjökortet
  P.darken(135, 79, 33, 2, 0.82); for (const [a, b] of [[134, 58], [165, 58]]) P.rect(a, b, 2, 2, 0xd9564e); for (let q = 0; q < 8; q++) P.px(140 + q * 3, 75 - q * 1.4, 0xd9564e); P.line(160, 62, 163, 65, 0xb8464a); P.line(163, 62, 160, 65, 0xb8464a);
  K.tableTop(P, 86, 92, 66, 5, 0xa06c44);
  P.area(89, 99, 60, 7, (X, Y, i, j) => (j === 6 ? 0x4a2e1c : i % 30 === 0 || i === 59 ? 0x5e3d25 : woodPx(X, Y, 0x8a5a3c, 33, { h: true }))); K.knob(P, 103, 101); K.knob(P, 133, 101);
  K.leg(P, 89, 106, 14, 0x8a5a3c, 4); K.leg(P, 145, 106, 14, 0x8a5a3c, 4);
  P.area(108, 85, 26, 8, (X, Y, i, j) => { const m = Math.abs(i - 12.5), top = m < 1 ? 2 : m < 5 ? 0 : m < 11 ? 1 : 2; if (j < top) return null; return j === 7 ? 0x9a3a3c : m < 1 ? 0xc9b48e : i === 0 || i === 25 ? 0x9a3a3c : j === top ? WHITE : j % 2 && m > 2 && m < 10 ? 0xa89a94 : i > 13 ? 0xe8d8bc : 0xf8eeda; });   // loggboken
  P.area(88, 86, 17, 5, (X, Y, i, j) => (i < 6 ? (j > 0 && j < 4 ? brassAt(j / 4) : null) : i === 6 || i === 16 ? G[0] : [0x9a5a3c, 0xc8845a, 0x8a4a30, 0x6a3622, 0x4a2618][j]));   // kikaren
  P.area(139, 85, 7, 7, (X, Y, i, j) => (j < 2 ? (i > 1 && i < 5 ? 0x33486a : null) : i < 2 ? 0x6a86a8 : i > 5 ? 0x22304a : 0x33486a)); P.line(143, 85, 149, 74, 0xfffaf0); P.line(144, 85, 150, 75, 0xc9bfb0);

  // ---- kistan ----
  K.shadow(P, 122, 132, 24, 2, 0.36);
  P.area(100, 112, 42, 20, (X, Y, i, j) => { if ((i === 0 || i === 41) && j === 0) return null; if (i === 0 || i === 41 || j === 19) return 0x3a2418; const c = j < 8 ? 0x33708a : 0x2a5f78; if (i === 6 || i === 7 || i === 34 || i === 35) return i % 2 ? G[4] : G[1]; if (j === 0) return 0x7ab4c4; if (j === 8) return G[1]; if (j === 9) return G[4]; if (i > 38) return mul(c, 0.72); return (j === 4 || j === 14) ? mul(c, 0.86) : c; });
  P.rect(118, 119, 6, 6, G[2]); P.hl(118, 119, 6, G[0]); P.vl(123, 120, 5, G[4]); P.rect(120, 121, 2, 2, 0x3a2418);

  // ---- spiraltrappan i järn ----
  const px = 192;
  K.shadow(P, px + 2, 152, 26, 4, 0.42);
  const step = (i) => { const y = 146 - i * 13, a = i * 0.95, reach = Math.cos(a) * 24, back = Math.sin(a) < 0, sx = Math.round(reach < 0 ? px + reach : px), w = Math.max(6, Math.round(Math.abs(reach))), c = back ? mul(IRON, 0.7) : IRON; if (sx > x1) return; P.area(sx, y, w, back ? 3 : 5, (X, Y, ii, j) => (j === 0 ? mix(c, WHITE, back ? 0.24 : 0.46) : j === 1 ? c : j === (back ? 2 : 4) ? mul(c, 0.45) : (X & 1 ? mul(c, 0.66) : mul(c, 0.86)))); P.darken(sx + 1, y + (back ? 3 : 5), w - 1, 2, 0.84); const ex = px + reach; P.vl(ex, y - 19, 19, mul(c, 0.9)); P.px(ex, y - 20, G[1]); return [ex, y - 20]; };
  const pts = []; for (let i = 0; i < 12; i++) if (Math.sin(i * 0.95) < 0) pts[i] = step(i);
  P.area(px - 3, 0, 6, 152, (X, Y, i) => [mul(IRON, 0.6), mix(IRON, WHITE, 0.45), mix(IRON, WHITE, 0.2), IRON, mul(IRON, 0.78), mul(IRON, 0.5)][i]);
  for (let i = 0; i < 12; i++) if (!(Math.sin(i * 0.95) < 0)) pts[i] = step(i);
  for (let i = 0; i < 11; i++) if (pts[i] && pts[i + 1]) for (let q = 0; q <= 26; q++) { const a = (i + q / 26) * 0.95, X = px + Math.cos(a) * 24, Y = 126 - (i + q / 26) * 13; P.px(X, Y, Math.sin(a) < 0 ? G[4] : G[1]); P.px(X, Y + 1, Math.sin(a) < 0 ? 0x5a4420 : G[3]); }
  P.area(px - 7, 148, 14, 4, (X, Y, i, j) => (j === 0 ? 0xa8a0b0 : j === 3 ? 0x2a2430 : IRON));

  // livlinan och oljekannan till vänster
  P.area(8, 122, 12, 14, (X, Y, i, j) => { const inset = j < 4 ? 3 - j : 0; if (i < inset || i > 11 - inset) return null; const c = 0xb8504c; return j === 13 ? mul(c, 0.5) : i < 3 ? mix(c, WHITE, 0.36) : i > 8 ? mul(c, 0.68) : j === 8 ? 0xf0cf7c : c; }); P.line(19, 128, 25, 120, 0xb8504c, 1, 2); P.rect(12, 118, 4, 4, 0x8a3438); K.shadow(P, 14, 136, 9, 2, 0.36);
}
export function anim(c, t, k) {
  // ljuset sveper: linsen lyser till och en ljuskägla går över rummet
  if (!k.on) return;
  const q = t % 5; if (q > 0.9) return;
  c.globalAlpha = Math.sin(q / 0.9 * Math.PI) * 0.28; c.fillStyle = '#ffeeb0';
  for (let y = 0; y < 22; y++) { const w = 120 * (q / 0.9); c.fillRect(58, 62 + y + Math.round(0), Math.round(w), 1); }
  c.globalAlpha = 1;
}
