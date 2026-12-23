// Strandboden: en blåmålad bod på stranden. Stort fönster mot havet, livbojen och fisknätet på väggen, surfbrädan i
// hörnet, hyllan med snäckor och burkar, bänken med dynor, hinken och spaden på golvet. Sand som blåst in.
import * as K from './kit.js';
const { WHITE, INK, mul, mix, woodPx, hash } = K;

// saker att plocka: [sak, ställe]
export const items = [
  ['can', 'trash'], ['wrap', 'trash'], ['bottle', 'trash'], ['crisps', 'trash'], ['paper', 'trash'], ['takeaway', 'trash'],
  ['towel', 'laundry'], ['towel', 'laundry'], ['shirt', 'laundry'], ['sock', 'laundry'], ['hat', 'laundry'], ['sweater', 'laundry'],
  ['shell', 'box'], ['shell', 'box'], ['boat', 'box'], ['ball', 'box'], ['map', 'box'], ['glasses', 'box'], ['duck', 'box'],
];
// trasigt: [typ, x, y]
export const fixes = [['window', 46, 46], ['frame', 118, 40], ['bulb', 108, 6]];
// ytor där saker kan ligga: byrån, hyllan, bänken
export const spots = [[24, 86], [66, 86], [106, 60], [132, 60], [128, 104], [154, 104]];
export const sun = [20, 24, 52, 44];

const SEA = 0x4fa6b3, ROPE = 0xc9a878, CORAL = 0xd9564e;
// rep: tvinnat, ljust och mörkt varannan bildpunkt
const rope = (P, x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; P.px(x, y, k % 3 === 2 ? 0x8a6a44 : ROPE); P.px(x, y + 1, k % 3 === 1 ? 0x7a5a3a : 0xa8865a); } };
// en flötesboj i trä med ränder
const float = (P, x, y, a, b) => P.area(x - 3, y, 7, 13, (X, Y, i, j) => { const h = j < 2 ? 1.5 : j > 10 ? 1.8 : 3.4, d = i - 3; if (Math.abs(d) > h) return null; const c = j > 3 && j < 7 ? b : a; return d < -1 ? mix(c, WHITE, 0.4) : d > 1 ? mul(c, 0.68) : j === 12 ? mul(c, 0.6) : c; });
// handduk på krok: veck och ränder
const towel = (P, x, y, w, h, a, b) => { P.darken(x + 2, y + 2, w, h, 0.8); P.area(x, y, w, h, (X, Y, i, j) => { if (j === h - 1 && i % 2) return null; if (j < 3 && (i < 3 - j || i > w - 4 + j)) return null; const c = j % 9 === 5 || j % 9 === 7 ? b : a, f = (i + (j >> 4)) % 5; return f === 0 ? mul(c, 0.78) : f === 2 ? mix(c, WHITE, 0.3) : c; }); };
const board = (P, cx, top, h, rx, a, b, c2) => { K.shadow(P, cx + 2, top + h, rx + 3, 2, 0.4); P.oval(cx + 3, top + h / 2 + 1, rx, h / 2, () => null); P.area(cx - rx, top, rx * 2 + 1, h, (X, Y, i, j) => { const v = j / h, half = rx * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.93)), 0.55), d = X - cx; if (Math.abs(d) > half) return null; if (Math.abs(d) > half - 1) return mix(mul(a, 0.42), INK, 0.3); let c = Math.abs(d) < 1 ? 0xf6e6c8 : v > 0.3 && v < 0.42 ? b : v > 0.44 && v < 0.47 ? c2 : v > 0.86 ? b : a; return d < -half + 3 ? mix(c, WHITE, 0.45) : d > half - 3 ? mul(c, 0.8) : c; }); };

export function paint(P, k) {
  const nice = !!k.decor.wall, x1 = P.x1, sea = nice ? SEA : 0x7a9a96;
  K.wall(P, k.decor.wall, 21);
  K.wainscot(P, 82, nice ? 0x9fd6d4 : 0x9ab0a6, { pw: 10 });
  K.skirting(P, nice ? 0xfffaf0 : 0xcbbd9f);
  K.floor(P, 'planks', { col: nice ? 0xdcb07a : 0xc09a6c });
  // sanddrivor längs väggen och i hörnen
  for (const [sx, sw, sh] of nice ? [[P.x0 + 2, 26, 3]] : [[P.x0, 46, 6], [96, 54, 4], [x1 - 50, 52, 7]]) P.area(sx, K.WALL + 8 - sh, sw, sh, (X, Y, i, j) => { const t = Math.sin((i / sw) * Math.PI) * sh; return sh - j > t ? null : sh - j > t - 1 ? 0xf6e2b4 : hash(X, Y, 3) > 0.9 ? 0xc09a64 : 0xe6c88e; });
  K.rug(P, k.decor.rug, 104, 166, 50, 15);

  // ---- fönstret mot havet med randig kappa ----
  K.seaWindow(P, 20, 24, 52, 42, { crack: k.broken.has('window'), frame: nice ? 0xfffaf0 : 0xe2d6c0 });
  P.area(14, 15, 64, 12, (X, Y, i, j) => { const e = 9 + (((i >> 2) & 1) ? 2 : 1) - ((i % 8 === 0) ? 1 : 0); if (j > e) return null; const a = (i >> 3) & 1 ? 0xfffaf0 : nice ? CORAL : 0xb0786c; return j === 0 ? 0x8a5a3c : j === 1 ? mix(a, WHITE, 0.4) : j >= e - 1 ? mul(a, 0.72) : i % 8 === 7 ? mul(a, 0.86) : a; });
  P.darken(16, 27, 61, 2, 0.82);

  // ---- byrån i drivved under fönstret: emaljfat, tvålflaskor och en lykta ----
  K.shadow(P, 46, 119, 38, 3, 0.4);
  K.cabinet(P, 14, 92, 64, 26, nice ? 0xe8dcc4 : 0xb8aa90, { top: 0xb07a4c, paint: true });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { K.panelIn(P, 17 + i * 20, 95 + j * 10, 18, 9, nice ? 0xe8dcc4 : 0xb8aa90); K.knob(P, 25 + i * 20, 98 + j * 10); }
  P.area(36, 82, 22, 7, (X, Y, i, j) => { const h = 11 - j * 0.9, d = i - 10.5; return Math.abs(d) > h ? null : j === 0 ? 0x33708a : d < -4 ? WHITE : d > 5 ? 0xcabfb4 : 0xf4ece0; });
  // lyktan
  P.area(16, 74, 10, 15, (X, Y, i, j) => (j < 3 ? (i > 2 && i < 7 ? 0x8a6a30 : null) : j === 3 || j === 13 ? 0xd2a647 : j === 14 ? 0x7a5a26 : i === 0 || i === 9 ? 0xb08a34 : i === 4 || i === 5 ? (j > 7 ? 0xfffaf0 : k.on ? 0xffd070 : 0x9ab8b4) : k.on ? 0xffeeb8 : 0xbcd6d0));
  P.line(17, 74, 21, 70, 0x8a6a30); P.line(21, 70, 24, 74, 0x8a6a30);
  K.vase(P, 66, 89, 0x8fd0d3, 0xf0937c);

  // ---- tavlan, hyllan med snäckor och flaskpost ----
  K.painting(P, 118, 36, 32, 20, 'boat', k.broken.has('frame') ? 6 : 0);
  K.wallShelf(P, 92, 66, 54, 0xa06c44);
  P.area(95, 57, 15, 8, (X, Y, i, j) => (j === 0 || j === 7 ? (i > 0 && i < 12 ? 0x6aa89a : null) : i > 11 ? (j > 2 && j < 5 ? (i > 13 ? 0xb07a4c : 0x9fd0bc) : null) : i === 0 ? 0x6aa89a : j === 1 ? 0xf0fbf4 : i > 3 && i < 9 && j > 2 && j < 6 ? (j === 4 ? 0xd9b98a : 0xf6e6c8) : 0xb4dfcc)); P.hl(94, 65, 16, 0x7a4a2e);
  const shell = (x, y, a) => P.map(x, y, ['..aba..', '.ababa.', 'abababa', '.bcbcb.', '..ccc..'], { a: mix(a, WHITE, 0.5), b: a, c: mul(a, 0.72) });
  shell(113, 61, 0xf0a08a); shell(122, 61, 0xe8c896);
  P.map(131, 58, ['....a....', '...aab...', '...aab...', 'aaaaabbbb', '.aaacbbb.', '..aabbb..', '.aab.bbb.', '.ab...bb.'], { a: 0xf6b088, b: 0xd9804e, c: 0xffd8b0 });   // sjöstjärnan

  // ---- klädlisten med handdukar, hatt och livboj ----
  P.rows(152, 24, x1 - 152, [0xfff0d8, 0xb07a4c, 0x9a683e, 0x5e3d25]);
  for (const hx of [160, 180, 200]) { P.rect(hx, 27, 2, 4, 0xd2a647); P.px(hx + 1, 30, 0x7a5a26); }
  towel(P, 153, 31, 14, 34, nice ? 0xfffaf0 : 0xcabda4, nice ? CORAL : 0xa87468);
  towel(P, 172, 31, 16, 40, sea, nice ? 0xfffaf0 : 0xc4bca8);
  P.darken(188, 50, 24, 20, 0.86);
  P.oval(199, 45, 12, 12, (X, Y, t) => { if (t < 0.45) return null; const a = Math.atan2(Y - 45, X - 199), q = (a + Math.PI) / (Math.PI / 2) % 1, c = q > 0.36 && q < 0.64 ? CORAL : 0xfffaf0, l = (199 - X) + (45 - Y); return t > 0.93 || t < 0.52 ? mix(mul(c, 0.5), INK, 0.25) : l > 7 ? mix(c, WHITE, 0.4) : l < -8 ? mul(c, 0.76) : c; });
  for (let a = 0; a < 40; a++) { const q = a / 40 * Math.PI * 2, r = 12.5 + Math.abs(Math.sin(q * 2)) * 1.6; P.px(199 + Math.cos(q) * r, 45 + Math.sin(q) * r, a % 3 ? ROPE : 0x8a6a44); }

  // ---- bänken med dynor ----
  K.shadow(P, 137, 121, 40, 3, 0.4);
  P.area(98, 86, 72, 5, (X, Y, i, j) => (j === 0 ? 0xfff0d8 : j === 4 ? 0x5e3d25 : woodPx(X, Y, 0xb07a4c, 5, { h: true })));   // ryggen
  P.area(98, 94, 72, 4, (X, Y, i, j) => (j === 0 ? 0xf0cfa0 : j === 3 ? 0x5e3d25 : woodPx(X, Y, 0xa87248, 6, { h: true })));
  for (const lx of [100, 165]) K.leg(P, lx, 84, 36, 0xa06c44, 4);
  for (const [dx, a, b] of [[106, nice ? sea : 0x7f9490, 0xfffaf0], [128, nice ? 0xf0bf54 : 0xb09a68, 0xfff0c0], [146, nice ? CORAL : 0xa87468, 0xfffaf0]]) P.area(dx, 91, 16, 14, (X, Y, i, j) => { if ((i === 0 || i === 15) && (j === 0 || j === 13)) return null; if (i === 0 || j === 0 || i === 15 || j === 13) return mul(a, 0.55); return i === 1 || j === 1 ? mix(a, WHITE, 0.4) : j > 10 ? mul(a, 0.78) : (i + j) % 6 < 2 ? b : a; });
  K.tableTop(P, 96, 104, 76, 5, 0xb07a4c);

  // ---- surfbrädorna mot väggen till höger ----
  board(P, x1 - 26 > 196 ? 204 : 190, 66, 84, 8, nice ? 0xf0937c : 0xb8887a, 0xfffaf0, SEA);
  board(P, x1 - 26 > 196 ? 188 : 176, 78, 76, 7, nice ? 0x8fd0d3 : 0x90aaa6, 0xf0bf54, CORAL);

  // ---- hinken med spade, repet och bojarna ----
  K.shadow(P, 22, 146, 12, 2, 0.42);
  P.line(28, 134, 34, 118, 0xb07a4c, 1, 2); P.rect(32, 115, 5, 3, 0x8a5a3c);
  P.area(13, 130, 18, 16, (X, Y, i, j) => { const inset = Math.floor(j / 4), q = (i - inset) / (17 - 2 * inset); if (q < 0 || q > 1) return null; if (j < 3) return j === 0 ? mix(sea, WHITE, 0.6) : j === 1 ? 0x22526a : 0xe8d0a0; const c = j > 8 && j < 11 ? 0xfffaf0 : sea; return q < 0.1 ? mul(c, 0.8) : q < 0.34 ? mix(c, WHITE, 0.4) : q > 0.84 ? mul(c, 0.62) : q > 0.66 ? mul(c, 0.82) : c; });
  P.line(13, 131, 20, 138, 0xb0a49c); P.line(20, 138, 30, 131, 0xb0a49c);
  for (let r = 3; r >= 0; r--) P.oval(186, 162 - r * 2, 13 - r, 4.4, (X, Y, t) => (t < 0.45 ? (r === 0 ? null : 0x7a5a3a) : t > 0.92 ? 0x7a5a3a : (X + r) % 3 === 0 ? 0x9a7a50 : Y < 162 - r * 2 ? 0xe6c896 : ROPE));   // repringen
  rope(P, P.x0, 14, 14, 20); float(P, P.x0 + 6, 20, 0xfffaf0, CORAL); if (P.x0 < -6) float(P, P.x0 + 16, 24, sea, 0xf0bf54);
}
export function anim(c, t, k) { void c; void t; void k; }
