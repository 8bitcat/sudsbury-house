// Köket: den stora röda spisen med kåpa, kastrull och tekittel, bänken med brödburk och den djupa diskhon under
// fönstret mot havet, kopparpannor och väggklockan, tallrikshyllan med muggar, radion och syltburkarna, och
// frukostbordet med två stolar. Kakel med fogar upp till halva väggen, terrakottagolv och en löpare framför bänken.
import * as K from './kit.js';
const { WHITE, mul, mix, jit, qmix, hash, woodPx, chrome, BRASS } = K;
const W = K.WALL;

// saker att plocka: [sak, ställe]
export const items = [
  ['core', 'trash'], ['banana', 'trash'], ['can', 'trash'], ['carton', 'trash'], ['crisps', 'trash'], ['wrap', 'trash'], ['pizza', 'trash'],
  ['cup', 'sink'], ['plate', 'sink'], ['plate', 'sink'], ['pan', 'sink'], ['mug', 'sink'], ['bowl', 'sink'], ['glass', 'sink'], ['cutlery', 'sink'], ['saucepan', 'sink'],
  ['jar', 'shelf'], ['spice', 'shelf'], ['tin', 'shelf'], ['book', 'shelf'], ['spice', 'shelf'],
];
// trasigt: [typ, x, y] (samma ordning som förut: lådan, klockan)
export const fixes = [['drawer', 70, 87], ['clock', 73, 24]];
// ytor där saker kan ligga: spishällen, kåpans hylla, fönsterbrädan, bänken, hyllan, bordet, stolarna
// fönstret som solen faller in genom
export const sun = [88, 14, 40, 36];
export const spots = [[32, 69], [51, 31], [108, 47], [131, 69], [171, 50], [170, 86], [185, 86], [136, 100], [208, 100]];
// taklampan hänger över frukostbordet (fönstret sitter över diskhon)
export const lampX = 171;

const WOOD = 0x8a5d3b, TOP = 0xc8945c, COPPER = [0xf0b080, 0xd88a5c, 0xb8653a, 0x8a4428, 0x5e2a18];
const ging = (X, Y, col, s = 2) => { const a = Math.floor(X / s) & 1, b = Math.floor(Y / s) & 1; return a && b ? col : a || b ? mix(col, 0xfffaf0, 0.55) : 0xfffaf0; };

// tunnelbanekakel: liggande plattor i förband med fogar, glans uppe till vänster
function subway(P, x, y, w, h, base, dirty, seed) {
  const grout = dirty ? 0x9a8f78 : 0xcfc8b8;
  P.area(x, y, w, h, (X, Y, i, j) => {
    const row = Math.floor(j / 5), yy = j % 5, xx = X + 400 + (row & 1 ? 5 : 0), col = Math.floor(xx / 10), rx = xx % 10;
    if (yy === 4 || rx === 9) return jit(grout, X, Y, seed, 0.06);
    const hh = hash(col, row, seed);
    let c = hh > 0.75 ? mix(base, WHITE, 0.12) : hh < 0.2 ? mul(base, 0.95) : base;
    if (yy === 0) c = mix(c, WHITE, 0.45); else if (yy === 3) c = mul(c, 0.9);
    if (rx === 0) c = mix(c, WHITE, 0.25); else if (rx === 8) c = mul(c, 0.93);
    if (yy === 1 && (rx === 2 || rx === 3)) c = mix(c, WHITE, 0.65);
    if (dirty && hash(col, row, seed + 7) > 0.86) c = mix(c, 0xa89070, 0.35);
    return jit(c, X, Y, seed + 1, 0.035);
  });
}
// hängande kopparpanna sedd underifrån (skaftet upp mot kroken)
function copperPan(P, cx, cy, r, hookY) {
  P.rect(cx - 1, hookY, 2, cy - r - hookY + 1, COPPER[3]); P.vl(cx - 1, hookY, cy - r - hookY + 1, COPPER[1]);
  P.oval(cx + 0.5, cy + 0.5, r, r, (X, Y, t) => {
    if (t > 0.86) return (X < cx && Y < cy) ? COPPER[1] : COPPER[4];
    if (t > 0.7) return COPPER[2];
    const l = ((cx - X) + (cy - Y)) / r;
    return jit(l > 0.7 ? COPPER[0] : l > -0.2 ? COPPER[1] : COPPER[2], X, Y, 61, 0.05);
  });
  P.px(cx - (r >> 1), cy - (r >> 1), 0xfff0d8);
  P.darken(cx + 2, cy + r + 1, r, 1, 0.85);
}
// stege-stol sedd framifrån; by = där benen står
function chair(P, x, by, col, cushion) {
  const sy = by - 18, lo = mul(col, 0.6), hi = mix(col, WHITE, 0.2);
  K.shadow(P, x + 6, by, 9, 2);
  for (const px of [x, x + 10]) { P.rect(px, sy - 22, 2, 22, col); P.vl(px, sy - 22, 22, hi); P.px(px, sy - 23, hi); P.px(px + 1, sy - 23, col); }
  for (const yy of [sy - 19, sy - 13, sy - 7]) { P.area(x + 2, yy, 8, 2, (X, Y, i, j) => (j === 0 ? hi : lo)); }
  K.leg(P, x, sy + 3, 15, col, 2); K.leg(P, x + 10, sy + 3, 15, col, 2); P.hl(x + 2, sy + 11, 8, lo);
  P.area(x - 1, sy, 14, 3, (X, Y, i, j) => (j === 0 ? hi : j === 2 ? mul(col, 0.45) : woodPx(X, Y, col, 88, { h: true })));
  if (cushion) P.area(x, sy - 3, 12, 3, (X, Y, i, j) => ((i === 0 || i === 11) && j === 0 ? null : j === 2 ? mul(cushion, 0.7) : ging(X, Y, cushion, 1)));
}

export function paint(P, k) {
  const dec = !!k.decor.wall, x0 = P.x0, x1 = P.x1, ww = x1 - x0;
  K.wall(P, k.decor.wall, 2);
  // ---- kaklet upp till halva väggen, med en rad blå bårdplattor överst ----
  subway(P, x0, 60, ww, W - 66, dec ? 0xf6f2e6 : 0xd9d0b8, !dec, 3);
  const blue = dec ? 0x2f6f9c : 0x5a7a8c;
  P.area(x0, 56, ww, 4, (X, Y, i, j) => {
    if (j === 0) return mix(blue, WHITE, 0.45); if (j === 3) return mul(blue, 0.55);
    const m = (X + 400) % 8; if (m === 7) return mul(blue, 0.7);
    return (m === 3 || m === 4) && j === 1 ? 0xfffaf0 : (m === 2 || m === 5) && j === 2 ? mix(blue, WHITE, 0.6) : jit(blue, X, Y, 4, 0.05);
  });
  P.darken(x0, 60, ww, 1, 0.82);
  K.skirting(P, dec ? 0xc0473c : 0x9a7a6a, 6);
  if (!dec) {
    // flottfläckar ovanför spisen, spruckna och saknade plattor
    P.ell(32, 64, 26, 8, 0x6e5a3a, 0.32); P.ell(20, 60, 8, 5, 0x5f513a, 0.25);
    P.line(150, 62, 156, 72, 0x7d6e55); P.line(156, 72, 153, 80, 0x7d6e55); P.line(208, 88, 214, 96, 0x7d6e55);
    P.area(180, 85, 9, 4, (X, Y) => jit(0xc4b598, X, Y, 9, 0.1)); P.hl(180, 89, 9, 0x7d6e55);
  }

  // ---- golvet: terrakotta och kräm, löparen framför bänken, ljuset från fönstret ----
  K.floor(P, 'check', dec ? { a: 0xb85a40, b: 0xf0dcc0, ts: 14 } : { a: 0x9a6050, b: 0xd8c8a8, ts: 14 });
  K.rug(P, k.decor.rug, 98, 142, 46, 10);
  K.lightPool(P, 108, 132, 44, 9, 0.12, 0xfff4d0);

  // ---- kåpan över spisen med skorsten och en hylla ovanpå ----
  const hood = dec ? 0xf0e2c4 : 0xcfc4ad;
  P.area(22, 5, 20, 33, (X, Y, i, j) => (i === 0 ? mix(hood, WHITE, 0.4) : i === 19 ? mul(hood, 0.6) : i > 15 ? mul(jit(hood, X, Y, 5, 0.04), 0.9) : jit(hood, X, Y, 5, 0.04)));
  P.darken(42, 7, 2, 31, 0.82);
  if (!dec) P.ell(32, 30, 8, 7, 0x5f513a, 0.3);
  P.area(1, 40, 62, 16, (X, Y, i, j) => {
    const dx = X - 32, half = 22 + j * 0.6; if (Math.abs(dx) > half) return null;
    if (j >= 12) { const cj = j - 12; return cj === 0 ? COPPER[0] : cj === 3 ? COPPER[4] : jit(cj === 1 ? COPPER[1] : COPPER[2], X, Y, 6, 0.05); }
    let c = jit(hood, X, Y, 7, 0.04);
    if (dx < -half + 2) c = mix(c, WHITE, 0.35); else if (dx > half - 4) c = mul(c, 0.82);
    if (j === 0) c = mix(c, WHITE, 0.3);
    return c;
  });
  P.area(6, 37, 52, 3, (X, Y, i, j) => (j === 0 ? mix(WOOD, WHITE, 0.3) : j === 2 ? mul(WOOD, 0.5) : woodPx(X, Y, WOOD, 8, { h: true })));
  K.jarRow(P, 9, 37, 2, 12);
  // almanacka på spiken till vänster om skorstenen
  P.px(11, 8, 0x5e3d25);
  P.area(4, 10, 15, 19, (X, Y, i, j) => (j < 5 ? (j === 0 ? 0xf79a86 : 0xe0645a) : i === 14 || j === 18 ? 0xc9b38f : ((i - 1) % 3 === 0 && (j - 7) % 3 === 0 && i < 13 && j < 17) ? (i === 7 && j === 10 ? 0xe0645a : 0x8a87a8) : dec ? 0xfffaf0 : 0xe6dcc4));
  P.rect(6, 12, 9, 1, 0xfffaf0); P.darken(5, 29, 15, 1, 0.8); P.darken(19, 11, 1, 18, 0.8);
  P.oval(19.5, 34, 2, 3, (X, Y, t) => (t > 0.8 ? 0x5e3d25 : X < 19 ? 0xd9ab79 : 0xb5835a)); // pepparkvarn
  // mässingsräcke under kåpan med slev och stekspade
  P.hl(2, 57, 60, BRASS[2]); P.hl(2, 58, 60, BRASS[4]);
  P.vl(4, 58, 8, 0x98a2ae); P.oval(4.5, 67, 2, 1.6, 0x6a747e);
  P.vl(60, 58, 7, 0x5e3d25); P.rect(59, 65, 3, 4, 0x8a5d3b);

  // ---- väggklockan och kopparpannorna ----
  P.oval(73.5, 24.5, 9, 9, (X, Y, t) => {
    if (t > 0.82) return (X < 73 && Y < 24) ? 0xb5835a : 0x5e3d25;
    if (t > 0.74) return BRASS[2];
    return jit(dec ? 0xfffaf0 : 0xe6dcc4, X, Y, 9, 0.03);
  });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; P.px(73 + Math.round(Math.cos(a) * 5.6), 24 + Math.round(Math.sin(a) * 5.6), i % 3 ? 0x8a87a8 : 0x412d36); }
  P.darken(75, 34, 8, 1, 0.82);
  if (k.broken.has('clock')) { P.line(68, 19, 77, 29, WHITE, 0.8); P.line(77, 29, 79, 25, WHITE, 0.6); P.line(72, 23, 67, 27, 0xdff4f2, 0.7); }
  P.hl(63, 38, 21, BRASS[2]); P.hl(63, 39, 21, BRASS[4]);
  copperPan(P, 68, 51, 6, 40); copperPan(P, 79, 48, 4, 40);

  // ---- fönstret mot havet över diskhon, gardinkappa och örter på brädan ----
  K.seaWindow(P, 88, 14, 40, 36);
  const cur = dec ? 0xe0645a : 0xb9b2a0;
  for (const [cx, dir] of [[84, 1], [132, -1]]) {
    P.area(cx - 4, 12, 8, 36, (X, Y, i, j) => {
      const tie = j > 22 ? (j - 22) * 0.18 : 0, ii = dir > 0 ? i : 7 - i;
      if (ii > 7 - tie || (j > 30 && ii > 5)) return null;
      let c = dec ? ging(X, Y, cur) : jit(cur, X, Y, 12, 0.07);
      if (ii === 0 || (i + (j >> 3)) % 4 === 0) c = mul(c, 0.86);
      return c;
    });
    P.hl(cx - 4, 34, 7, dec ? 0xf2c14e : 0x8e806a);
  }
  P.area(82, 9, 52, 7, (X, Y, i, j) => {
    const sc = Math.abs(((i + 3) % 8) - 4); if (j >= 5 && sc > 2 - (j - 5)) return null;
    if (!dec && hash(X, 0, 4) > 0.82 && j > 3) return null;
    return j === 0 ? mix(cur, WHITE, 0.3) : dec ? ging(X, Y, cur) : jit(cur, X, Y, 13, 0.07);
  });
  P.hl(80, 8, 56, 0x5e3d25); P.px(79, 8, BRASS[1]); P.px(136, 8, BRASS[1]);
  K.plant(P, 93, 53, 0.55, 3, { dry: !dec, pot: 0xd06a4a });
  K.plant(P, 123, 53, 0.5, 5, { pot: 0x4fa6b3, flowers: dec ? 0xf2c14e : undefined, dry: !dec });

  // ---- tallrikshyllan med muggar, hyllan med burkar och radion, tavlan ----
  K.wallShelf(P, 138, 36, 70, WOOD);
  const pc = [0x2f6f9c, 0xe0645a, 0x2f6f9c, 0x3f8f6e, 0x2f6f9c, 0xe0645a];
  for (let i = 0; i < 6; i++) {
    const cx = 145 + i * 11, rim = pc[i];
    P.oval(cx + 0.5, 30.5, 5, 5, (X, Y, t) => (t > 0.86 ? mul(rim, 0.6) : t > 0.62 ? ((X + Y) % 3 === 0 ? 0xfffaf0 : rim) : t < 0.25 ? mix(rim, 0xfffaf0, 0.5) : (X < cx && Y < 30 ? WHITE : 0xf6ecd8)));
  }
  P.hl(138, 33, 70, mul(WOOD, 0.8)); P.hl(138, 32, 70, mix(WOOD, WHITE, 0.2));
  const mc = [0xf2c14e, 0x4fa6b3, 0xe0645a, 0xfffaf0, 0x6dbf98];
  for (let i = 0; i < 5; i++) {
    const mx = 149 + i * 11, col = mc[i];
    P.px(mx + 2, 39, BRASS[2]); P.px(mx + 2, 40, BRASS[3]);
    P.area(mx, 41, 5, 6, (X, Y, ii, j) => (ii === 0 ? mix(col, WHITE, 0.4) : ii === 4 ? mul(col, 0.7) : j === 5 ? mul(col, 0.8) : col));
    P.vl(mx + 5, 42, 3, mul(col, 0.75)); P.px(mx + 6, 43, mul(col, 0.75));
  }
  K.wallShelf(P, 138, 56, 70, WOOD);
  K.jarRow(P, 141, 56, 3, 7);
  // radion: trälåda med rundat lock, tygklädd högtalare, ratt och skala
  P.area(182, 42, 22, 14, (X, Y, i, j) => {
    if ((j === 0 && (i < 2 || i > 19)) || (j === 1 && (i === 0 || i === 21))) return null;
    if (i === 0 || j <= 1) return 0xd9ab79; if (i === 21 || j === 13) return 0x3a2414;
    if (i >= 3 && i <= 11 && j >= 3 && j <= 11) return (i + j) % 2 ? 0xe6d6b8 : 0xc9b38f;
    return woodPx(X, Y, 0x8a5d3b, 14);
  });
  P.rect(196, 45, 5, 3, 0xfff4c9); P.vl(198, 45, 3, 0xe0645a); P.oval(198.5, 51.5, 2, 2, (X, Y, t) => (t > 0.6 ? 0x3a2414 : BRASS[1]));
  P.line(186, 42, 181, 33, 0x76746f);
  K.painting(P, 172, 76, 26, 16, 'sea');

  // ---- spisen: röd emalj, häll, kontrollrad, två ugnsluckor och en kökshandduk ----
  const en = dec ? 0xc0473c : 0x9a6058;
  K.shadow(P, 32, 118, 30, 2.5, 0.35);
  K.cabinet(P, 6, 80, 52, 38, en, { paint: true });
  P.area(4, 75, 56, 5, (X, Y, i, j) => (j === 0 ? 0xc4ccd4 : j === 4 ? 0x2a1c1e : i === 0 ? 0x98a2ae : jit(0x34343c, X, Y, 15, 0.1)));
  P.area(8, 81, 48, 5, (X, Y, i, j) => (j === 0 ? 0xfffaf0 : j === 4 ? 0x8a7a60 : jit(0xf3e6cd, X, Y, 16, 0.03)));
  for (let i = 0; i < 5; i++) { const kx = 12 + i * 9; P.rect(kx, 82, 3, 3, 0x412d36); P.px(kx, 82, 0x79636c); P.px(kx + 1, 82, WHITE); }
  for (const dx of [9, 33]) {
    P.area(dx, 88, 22, 24, (X, Y, i, j) => (i === 0 || j === 0 ? mix(en, WHITE, 0.3) : i === 21 || j === 23 ? mul(en, 0.55) : jit(mix(en, WHITE, 0.05), X, Y, 17, 0.04)));
    P.area(dx + 2, 90, 18, 2, (X, Y, i, j) => chrome(i, 18)); P.rect(dx + 2, 92, 1, 1, 0x4a525c); P.rect(dx + 19, 92, 1, 1, 0x4a525c);
  }
  P.area(13, 95, 14, 11, (X, Y, i, j) => (i === 0 || j === 0 ? 0x2a1c1e : i === 13 || j === 10 ? mix(en, WHITE, 0.2) : qmix(0x3a3a48, 0x2a1c1e, j / 10, X, Y, 3)));
  P.line(15, 104, 20, 97, WHITE, 0.25); if (k.on && dec) P.rect(16, 103, 8, 1, 0xe0645a, 0.6);
  P.oval(44, 101, 3, 3, (X, Y, t) => (t > 0.7 ? BRASS[3] : X < 44 ? BRASS[0] : BRASS[1]));
  P.area(6, 113, 52, 5, (X, Y, i, j) => (j === 0 ? 0x79636c : jit(0x412d36, X, Y, 18, 0.06)));
  // kökshandduk över ugnshandtaget
  P.area(38, 90, 9, 14, (X, Y, i, j) => (j === 13 ? (i % 2 ? null : 0xfffaf0) : j < 2 ? 0xfffaf0 : dec ? ging(X, Y, 0x2f6f9c, 1) : jit(0xc9c2b0, X, Y, 19, 0.08)));
  P.darken(47, 92, 1, 11, 0.75);
  // stor kastrull och tekittel på hällen
  P.area(8, 63, 17, 12, (X, Y, i, j) => (j === 11 ? 0x4a525c : chrome(i, 17)));
  P.area(7, 61, 19, 2, (X, Y, i, j) => (j === 0 ? 0xeef3f6 : 0x7a848e)); P.rect(15, 59, 3, 2, 0x412d36);
  P.rect(5, 65, 3, 2, 0x4a525c); P.rect(25, 65, 3, 2, 0x4a525c);
  const ket = dec ? 0x4fa6b3 : 0x6e8a8a;
  P.oval(47, 70.5, 7, 5.5, (X, Y, t) => (t > 0.86 ? mul(ket, 0.5) : ((X - 47) + (Y - 70)) < -4 ? mix(ket, WHITE, 0.45) : (X - 47) > 3 ? mul(ket, 0.78) : jit(ket, X, Y, 20, 0.04)));
  P.hl(41, 75, 13, 0x412d36);
  P.line(53, 70, 57, 66, mul(ket, 0.7), 1, 2); P.px(57, 65, mix(ket, WHITE, 0.3));
  P.line(42, 66, 44, 61, 0x412d36); P.line(44, 61, 50, 61, 0x412d36); P.line(50, 61, 52, 66, 0x412d36);
  P.rect(46, 64, 3, 1, 0x412d36);

  // ---- bänken: lådan (kan hänga ute), skåpdörrar, diskhon med förkläde och gardin ----
  const cab = dec ? 0x7fb59a : 0x9aa48c;
  K.shadow(P, 98, 118, 42, 2.5);
  K.cabinet(P, 58, 80, 80, 38, cab, { paint: true });
  P.area(56, 75, 84, 5, (X, Y, i, j) => (j === 0 ? mix(TOP, WHITE, 0.3) : j === 4 ? mul(TOP, 0.5) : j === 3 ? mul(TOP, 0.75) : woodPx(X, Y, TOP, 44, { h: true })));
  P.darken(57, 80, 82, 1, 0.75);
  K.panelIn(P, 60, 92, 21, 20, cab); K.knob(P, 77, 101);
  K.panelIn(P, 121, 82, 15, 30, cab); K.knob(P, 123, 96);
  P.area(58, 113, 80, 5, (X, Y, i, j) => (j === 0 ? mul(cab, 0.5) : jit(mul(cab, 0.42), X, Y, 21, 0.05)));
  if (k.broken.has('drawer')) {
    // lådan hänger ute, sned, med sleven och en handduk som sticker upp
    P.rect(60, 82, 21, 8, 0x412d36);
    P.area(59, 83, 23, 4, (X, Y, i, j) => (j === 0 ? 0xd9ab79 : woodPx(X, Y, 0xb5835a, 22)));
    P.line(64, 85, 70, 74, 0xd9ab79, 1, 2); P.oval(70.5, 73, 2, 2.5, 0xd9ab79);
    P.area(73, 79, 6, 8, (X, Y, i, j) => (j < 1 && i > 3 ? null : ging(X, Y, 0xe0645a, 1)));
    P.area(58, 87, 25, 9, (X, Y, i, j) => { const sk = i > 12 ? 1 : 0; if (j === 8 && sk === 0) return null; return i === 0 || j === 0 ? mix(cab, WHITE, 0.3) : i === 24 || j === 8 ? mul(cab, 0.5) : jit(cab, X, Y, 23, 0.04); });
    P.rect(67, 91, 7, 2, BRASS[3]); P.hl(67, 91, 7, BRASS[1]);
    K.shadow(P, 70, 100, 13, 2, 0.4);
  } else {
    K.panelIn(P, 60, 82, 21, 8, cab);
    P.rect(67, 85, 7, 2, BRASS[3]); P.hl(67, 85, 7, BRASS[1]);
  }
  // den djupa diskhon: kant, skugga i hon, porslinsförklädet och gardinen under
  P.area(84, 75, 35, 6, (X, Y, i, j) => (j === 0 ? WHITE : j >= 4 ? (j === 4 ? WHITE : 0xd8dde0) : qmix(0x6a747e, 0xb4bec8, (j - 1) / 2, X, Y, 2)));
  P.area(83, 81, 37, 16, (X, Y, i, j) => (i === 0 || j === 0 ? WHITE : i === 36 || j === 15 ? 0x98a2ae : i > 31 ? 0xd4dade : jit(dec ? 0xf6f8f6 : 0xe0dcd0, X, Y, 24, 0.03)));
  P.darken(84, 97, 36, 1, 0.75);
  const sk = dec ? 0xe0645a : 0xa8a090;
  P.area(83, 98, 37, 15, (X, Y, i, j) => {
    let c = dec ? ging(X, Y, sk) : jit(sk, X, Y, 25, 0.08);
    const f = Math.sin(i * 0.75); if (f > 0.6) c = mix(c, WHITE, 0.15); else if (f < -0.6) c = mul(c, 0.8);
    if (j === 14) c = mul(c, 0.7);
    return c;
  });
  P.hl(83, 98, 37, mul(sk, 0.6));
  if (!dec) P.ell(100, 90, 10, 4, 0x8e7a58, 0.25);
  // blandaren i mässing/krom
  P.area(95, 73, 15, 2, (X, Y, i, j) => (j === 0 ? 0xeef3f6 : 0x7a848e));
  for (const tx of [97, 107]) { P.rect(tx - 1, 68, 3, 5, 0xb4bec8); P.vl(tx - 1, 68, 5, WHITE); P.hl(tx - 2, 67, 5, 0xfffaf0); P.px(tx, 66, 0xe0645a); }
  P.hl(98, 70, 9, 0x98a2ae);
  P.vl(102, 60, 10, 0xc4ccd4); P.vl(103, 60, 10, 0x6a747e); P.line(102, 60, 105, 59, 0xc4ccd4); P.line(105, 59, 106, 63, 0x98a2ae); P.px(106, 64, 0x4a525c);
  P.rect(119, 68, 4, 7, 0x6dbf98); P.vl(119, 68, 7, 0xa8dcc0); P.rect(120, 65, 2, 3, 0xfffaf0); P.px(121, 64, 0xfffaf0);
  P.rect(85, 72, 6, 3, 0xf2c14e); P.hl(85, 72, 6, 0xffe08a); P.hl(85, 74, 6, 0x3f8f6e); // disksvamp
  // brödburken och slevkrukan
  P.area(59, 65, 13, 10, (X, Y, i, j) => { if (j === 0 && (i < 2 || i > 10)) return null; const c = dec ? 0xf3e6cd : 0xd8cfbc; return i === 0 || j === 0 ? WHITE : i === 12 ? mul(c, 0.7) : j === 9 ? mul(c, 0.75) : j >= 4 && j <= 5 ? 0x2f6f9c : jit(c, X, Y, 26, 0.03); });
  P.rect(64, 66, 3, 1, 0x412d36);
  P.line(75, 68, 73, 60, 0xd9ab79); P.line(77, 68, 78, 58, 0xb5835a); P.oval(78.5, 58, 1.5, 2, 0xb5835a);
  P.area(73, 67, 7, 8, (X, Y, i, j) => (j === 0 ? 0xe8a070 : i === 0 ? 0xd88a5c : i === 6 ? 0x7a3a22 : jit(0xb86a44, X, Y, 27, 0.06)));

  // ---- frukostbordet med två stolar, tekanna och en vas ----
  chair(P, 130, 124, WOOD, dec ? 0x4fa6b3 : null);
  chair(P, 202, 124, WOOD, dec ? 0x4fa6b3 : null);
  K.shadow(P, 172, 124, 30, 2.5);
  K.leg(P, 147, 96, 28, WOOD, 3); K.leg(P, 194, 96, 28, WOOD, 3); P.hl(150, 116, 44, mul(WOOD, 0.6));
  if (dec) {
    P.area(142, 92, 60, 13, (X, Y, i, j) => {
      if (j >= 11 && ((i + 2) % 6 > 3 - (j - 11))) return null;
      let c = j === 0 ? 0xfffaf0 : ging(X, Y, 0xe0645a);
      if (j >= 3 && i % 10 === 0) c = mul(c, 0.85); if (i < 2) c = mix(c, WHITE, 0.15); if (i > 57) c = mul(c, 0.85);
      return c;
    });
  } else {
    K.tableTop(P, 143, 92, 58, 3, WOOD);
    P.oval(176, 93.5, 3, 1, (X, Y, t) => (t > 0.6 ? 0x5e3d25 : null)); P.oval(160, 93.5, 2, 1, (X, Y, t) => (t > 0.5 ? 0x5e3d25 : null));
  }
  // tekanna
  const tp = dec ? 0x2f6f9c : 0x7a6a5a;
  P.oval(152.5, 88, 6, 4.6, (X, Y, t) => (t > 0.86 ? mul(tp, 0.5) : (X - 152) + (Y - 88) < -4 ? mix(tp, WHITE, 0.45) : X > 155 ? mul(tp, 0.78) : jit(tp, X, Y, 28, 0.04)));
  P.line(147, 88, 144, 84, mul(tp, 0.8), 1, 2); P.line(158, 85, 161, 88, mul(tp, 0.6)); P.line(161, 88, 158, 91, mul(tp, 0.6));
  P.rect(150, 82, 5, 2, mix(tp, WHITE, 0.2)); P.px(152, 81, 0xfffaf0);
  if (dec) { P.px(150, 88, 0xfffaf0); P.px(153, 87, 0xfffaf0); P.px(155, 89, 0xfffaf0); }
  K.shadow(P, 153, 93, 7, 1.2, 0.3);
  if (dec) K.vase(P, 195, 93, 0xfffaf0, 0xf2c14e);
  else { P.rect(193, 86, 4, 7, 0x9a968e); P.line(194, 86, 191, 80, 0x8a6a2a); P.line(195, 86, 198, 81, 0x8a6a2a); }

  // ---- grönsakslådan i vänstra hörnet ----
  K.shadow(P, 11, 133, 11, 2);
  P.area(1, 121, 20, 12, (X, Y, i, j) => (j % 4 === 3 ? 0x5e3d25 : i === 0 || i === 19 ? 0x8a5d3b : j % 4 === 0 ? 0xe8c08a : woodPx(X, Y, 0xc8945c, 29, { h: true })));
  for (const [ox, oy, col] of [[5, 119, 0xd4a040], [10, 118, 0xc48d2b], [15, 119, 0xd4a040]]) P.oval(ox + 0.5, oy + 0.5, 2.6, 2.4, (X, Y, t) => (t > 0.8 ? mul(col, 0.6) : X < ox && Y < oy ? mix(col, WHITE, 0.4) : col));
  P.line(18, 120, 22, 112, 0xe08a3a, 1, 2); P.line(22, 112, 23, 109, 0x6dbf98); P.line(3, 120, 0, 111, 0x6dbf98, 1, 2);

  // ---- bredare skärmar: kylskåp till höger, skafferihylla till vänster ----
  if (x1 > 216) {
    K.shadow(P, 228, 118, 13, 2);
    P.area(216, 34, 24, 84, (X, Y, i, j) => { if (j < 2 && (i < 2 || i > 21)) return null; const c = 0xf3e6cd; return i === 0 || j === 0 ? WHITE : i === 23 ? mul(c, 0.7) : j === 30 ? mul(c, 0.7) : jit(c, X, Y, 30, 0.03); });
    P.area(219, 40, 2, 14, (X, Y, i) => chrome(i, 2)); P.area(219, 70, 2, 20, (X, Y, i) => chrome(i, 2));
  }
  if (x0 < 0) {
    K.wallShelf(P, -22, 50, 20, WOOD); K.jarRow(P, -20, 50, 2, 9);
    K.wallShelf(P, -22, 72, 20, WOOD); K.jarRow(P, -19, 72, 2, 4);
  }
}

// det som rör sig: ånga från kitteln och kastrullen, glitter på havet, klockans visare
export function anim(c, t, k) {
  c.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 4; i++) {
    const q = (t * 0.7 + i / 4) % 1, x = 57 + q * 4 + Math.sin(t * 3 + i * 2) * 1.5, y = 64 - q * 18;
    c.globalAlpha = 0.6 * (1 - q); c.fillRect(Math.round(x), Math.round(y), q > 0.4 ? 2 : 1, 1);
    const q2 = (t * 0.45 + i / 4 + 0.13) % 1, x2 = 16 + Math.sin(t * 2 + i * 1.7) * 3, y2 = 58 - q2 * 16;
    c.globalAlpha = 0.45 * (1 - q2); c.fillRect(Math.round(x2), Math.round(y2), 2, 1);
  }
  c.globalAlpha = 1;
  // glitter på havet i fönstret (havet börjar vid y 35)
  c.fillStyle = '#c8ecea';
  for (let i = 0; i < 4; i++) { const q = (t * 0.25 + i * 0.37) % 1, gx = 90 + ((i * 11 + Math.floor(t * 3)) % 36), gy = 37 + i * 3; if (q < 0.5) c.fillRect(gx, gy, q < 0.25 ? 3 : 2, 1); }
  // klockans visare (stannade om klockan är trasig)
  const br = k.broken.has('clock'), a1 = br ? -2.4 : t * 0.6 - 1.57, a2 = br ? 0.6 : t * 0.05 - 0.5;
  c.fillStyle = '#2b2a3f';
  for (let r = 0; r <= 5; r++) c.fillRect(Math.round(73 + Math.cos(a1) * r), Math.round(24 + Math.sin(a1) * r), 1, 1);
  c.fillStyle = '#a83f44';
  for (let r = 0; r <= 3; r++) c.fillRect(Math.round(73 + Math.cos(a2) * r), Math.round(24 + Math.sin(a2) * r), 1, 1);
  c.fillStyle = '#c48d2b'; c.fillRect(73, 24, 1, 1);
}
