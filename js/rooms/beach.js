// Strandboden: en blåmålad bod på stranden. Stort fönster mot havet, livbojen och fisknätet på väggen, surfbrädan i
// hörnet, hyllan med snäckor och burkar, bänken med dynor, hinken och spaden på golvet. Sand som blåst in.
import * as K from './kit.js';
const { WHITE, mul, mix, jit, woodPx, hash } = K;

// saker att plocka: [sak, ställe]
export const items = [
  ['can', 'trash'], ['wrap', 'trash'], ['bottle', 'trash'], ['crisps', 'trash'], ['paper', 'trash'], ['takeaway', 'trash'],
  ['towel', 'laundry'], ['towel', 'laundry'], ['shirt', 'laundry'], ['sock', 'laundry'], ['hat', 'laundry'], ['sweater', 'laundry'],
  ['shell', 'box'], ['shell', 'box'], ['boat', 'box'], ['ball', 'box'], ['map', 'box'], ['glasses', 'box'], ['duck', 'box'],
];
// trasigt: [typ, x, y]
export const fixes = [['window', 46, 46], ['frame', 118, 40], ['bulb', 108, 6]];
// ytor där saker kan ligga: bänken, hyllan, fönsterbrädan, hinken
export const spots = [[150, 108], [176, 108], [106, 58], [128, 58], [46, 76], [36, 140]];

const BLUE = 0x4fa6b3, ROPE = 0x8a7350;
export function paint(P, k) {
  const nice = !!k.decor.wall;
  K.wall(P, k.decor.wall, 21);
  K.wainscot(P, 84, nice ? 0xa9dcdc : 0x8fb0aa, { pw: 12 });
  K.skirting(P, nice ? 0xfffaf0 : 0xc9bda4);
  K.floor(P, 'planks', { col: 0xd9b07a });
  // sand som blåst in längs väggen
  if (!nice) P.area(P.x0, K.WALL + 1, P.x1 - P.x0, 5, (X, Y, i, j) => (hash(X, Y, 23) > 0.35 + j * 0.12 ? jit(0xe8d4a8, X, Y, 24, 0.06) : null));
  K.rug(P, k.decor.rug, 104, 166, 50, 15);

  // ---- fönstret mot havet till vänster ----
  K.seaWindow(P, 20, 24, 52, 44, { crack: k.broken.has('window'), frame: nice ? 0xfffaf0 : 0xe6dccb });
  // fisknätet i hörnet uppe till vänster
  for (let i = 0; i < 7; i++) { P.line(P.x0, 8 + i * 4, P.x0 + 16 + i * 3, 6, ROPE, 0.8); P.line(P.x0 + 2 + i * 4, 6, P.x0, 22 + i * 2, ROPE, 0.7); }
  P.oval(P.x0 + 10, 18, 2, 2, (X, Y, t) => (t > 0.7 ? 0xa83f44 : 0xe0645a));

  // ---- tavlan med en båt ----
  K.painting(P, 118, 40, 26, 18, 'boat', k.broken.has('frame') ? 6 : 0);

  // ---- livbojen på väggen ----
  P.oval(158, 38, 11, 11, (X, Y, t) => {
    if (t < 0.45) return null;
    const a = Math.atan2(Y - 38, X - 158), seg = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 8) % 2;
    let c = seg ? 0xfffaf0 : 0xe0645a; if (t > 0.92) c = mul(c, 0.6); else if (X < 156 && Y < 36) c = mix(c, WHITE, 0.3);
    return c;
  });
  P.line(149, 30, 167, 46, ROPE, 0.6);

  // ---- hyllan med snäckor och burkar ----
  K.wallShelf(P, 96, 62, 44, 0x8a5d3b);
  K.jarRow(P, 98, 62, 3, 5);
  for (const [sx, col] of [[122, 0xffd8ca], [128, 0xf2a7b8], [134, 0xfffaf0]]) { P.oval(sx + 0.5, 59, 2.5, 2, (X, Y, t) => (t > 0.8 ? mul(col, 0.7) : (X + Y) % 2 ? col : mix(col, WHITE, 0.4))); }

  // ---- surfbrädan i hörnet till höger ----
  K.shadow(P, 200, 150, 8, 2, 0.3);
  P.oval(200, 96, 8, 52, (X, Y, t) => { let c = t > 0.9 ? 0x7a2f3a : X < 198 ? 0xf79a86 : 0xe0645a; if (Math.abs(X - 200) < 1 && t < 0.85) c = 0xfffaf0; if (Y > 120 && Y < 124 && t < 0.9) c = 0xf2c14e; return c; });

  // ---- bänken med dynor under hyllan ----
  K.shadow(P, 162, 128, 30, 3, 0.3);
  K.tableTop(P, 134, 110, 56, 4, 0x8a5d3b);
  for (const lx of [137, 185]) K.leg(P, lx, 116, 12, 0x8a5d3b, 3);
  for (const [dx, col] of [[140, 0x4fa6b3], [160, 0xf2c14e]]) P.area(dx, 103, 16, 7, (X, Y, i, j) => (i === 0 || i === 15 || j === 0 ? mul(col, 0.65) : j === 1 ? mix(col, WHITE, 0.3) : (i + j) % 5 === 0 ? mul(col, 0.85) : col));

  // ---- hinken och spaden ----
  K.shadow(P, 36, 150, 9, 2, 0.32);
  P.area(29, 136, 15, 13, (X, Y, i, j) => { const inset = Math.floor(j / 5); if (i < inset || i > 14 - inset) return null; return j === 0 ? mix(BLUE, WHITE, 0.4) : i < 4 ? mix(BLUE, WHITE, 0.2) : i > 10 ? mul(BLUE, 0.65) : BLUE; });
  P.line(29, 136, 36, 130, 0x5d5a7d); P.line(36, 130, 43, 136, 0x5d5a7d);
  P.line(50, 148, 58, 126, 0x8a5d3b, 1, 2); P.area(46, 145, 7, 6, (X, Y, i, j) => (j > 3 && (i === 0 || i === 6) ? null : j === 0 ? 0xf2c14e : 0xd4a020));
}
export function anim(c, t, k) { void c; void t; void k; }
