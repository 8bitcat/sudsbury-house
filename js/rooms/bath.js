// Badrummet: badkaret på tassar med skumbad, duschdraperi och telefonblandare, fönstret mot havet med snäckor på
// brädan, morgonrocken på kroken, tvättkorgen, piedestalhandfatet med den runda spegeln, vägglampor och glashylla,
// väggskåpet, handduksstegen och pallen. Kaklet går i havets blå, ljust upptill och djupt nertill, med en vågbård.
import * as K from './kit.js';
const { WHITE, mul, mix, jit, qmix, hash, clamp, woodPx, chrome, BRASS } = K;
const W = K.WALL;

// saker att plocka: [sak, ställe]
export const items = [
  ['bottle', 'trash'], ['wrap', 'trash'], ['tissue', 'trash'], ['tissue', 'trash'], ['bottle', 'trash'],
  ['towel', 'laundry'], ['towel', 'laundry'], ['sock', 'laundry'], ['sock', 'laundry'], ['shirt', 'laundry'], ['jeans', 'laundry'], ['sweater', 'laundry'],
  ['duck', 'cabinet'], ['brush', 'cabinet'], ['shampoo', 'cabinet'], ['toothbrush', 'cabinet'], ['soap', 'cabinet'], ['toiletroll', 'cabinet'], ['shampoo', 'cabinet'],
];
// trasigt: [typ, x, y] (samma ordning som förut: spegeln, kranen)
export const fixes = [['mirror', 152, 42], ['tap', 152, 76]];
// ytor där saker kan ligga: badkarskanten, fönsterbrädan, tvättkorgens lock, handfatet, glashyllan, hyllan, pallen
// fönstret som solen faller in genom
export const sun = [22, 14, 36, 30];
export const spots = [[22, 79], [86, 79], [40, 41], [114, 87], [141, 74], [154, 55], [202, 44], [175, 98]];
// taklampan flyttas lite åt höger så att den inte hänger i duschstången
export const lampX = 116;

const SEA = [0xc8ecea, 0x8fd0d3, 0x4fa6b3, 0x2f7a8c, 0x22556a], DULL = [0xc8d0c4, 0xaab8b0, 0x8ea29c, 0x748a86, 0x60726e];

// kakel som havet: kvadratiska plattor, ljusa upptill och djupblå nertill, glans uppe till vänster, en fisk här och där
function seaTiles(P, x, y, w, h, dec, seed) {
  const pal = dec ? SEA : DULL, grout = dec ? 0xeaf4f0 : 0x9a9478, rows = h / 8;
  P.area(x, y, w, h, (X, Y, i, j) => {
    const tx = Math.floor((X + 400) / 8), ty = Math.floor(j / 8), rx = (X + 400) % 8, ry = j % 8;
    if (rx === 7 || ry === 7) return jit(!dec && ty >= rows - 2 && hash(X, Y, 3) > 0.6 ? 0x5a5a40 : grout, X, Y, seed, 0.05);
    const f = clamp((ty + 0.5) / rows + (hash(tx, ty, seed) - 0.5) * 0.55, 0, 0.999);
    let c = pal[Math.floor(f * pal.length)];
    if (rx === 0 || ry === 0) c = mix(c, WHITE, 0.3); else if (rx === 6 || ry === 6) c = mul(c, 0.86);
    if (ry === 1 && (rx === 1 || rx === 2)) c = mix(c, WHITE, 0.6);
    const m = hash(tx, ty, seed + 4);
    if (dec && m > 0.93) { // en liten fisk
      if ((ry === 3 && rx >= 2 && rx <= 4) || (ry === 4 && rx >= 1 && rx <= 4) || ((ry === 3 || ry === 5) && rx === 5)) c = m > 0.965 ? 0xf79a86 : 0xfffaf0;
    }
    if (!dec && m > 0.88) c = mix(c, 0x8e7a58, 0.3);
    return jit(c, X, Y, seed + 1, 0.035);
  });
}
// ljus vägglampa med tulpanskärm
function sconce(P, x, y, on) {
  P.rect(x - 1, y, 3, 6, BRASS[2]); P.vl(x - 1, y, 6, BRASS[0]); P.line(x, y + 3, x, y - 2, BRASS[3]);
  P.area(x - 3, y - 8, 7, 6, (X, Y, i, j) => (j === 5 && (i === 0 || i === 6) ? null : Math.abs(i - 3) > 1 + j * 0.5 + 0.5 ? null : j === 5 ? 0xe6d6b8 : jit(on ? 0xfff4d8 : 0xe8e0d0, X, Y, 6, 0.03)));
  if (on) P.ell(x + 0.5, y - 5, 12, 10, 0xfff0b8, 0.2);
}

export function paint(P, k) {
  const dec = !!k.decor.wall, x0 = P.x0, x1 = P.x1, ww = x1 - x0;
  K.wall(P, k.decor.wall, 3);
  // ---- kaklet med vågbården ----
  seaTiles(P, x0, 56, ww, 56, dec, 5);
  P.area(x0, 51, ww, 5, (X, Y, i, j) => {
    const u = (X + 400) % 12, crest = 2 + Math.round(Math.sin((u / 12) * Math.PI * 2) * 1.4);
    if (j === 0) return dec ? 0xfffaf0 : 0xd8d0bc; if (j === 4) return mul(dec ? 0x22556a : 0x60726e, 0.8);
    return j === crest ? (dec ? 0xfffaf0 : 0xd8d0bc) : j > crest ? jit(dec ? 0x2f7a8c : 0x748a86, X, Y, 8, 0.05) : jit(dec ? 0x8fd0d3 : 0xaab8b0, X, Y, 8, 0.05);
  });
  P.darken(x0, 56, ww, 1, 0.8);
  K.skirting(P, dec ? 0xfffaf0 : 0xc9bda4, 6);
  if (!dec) { P.line(124, 60, 129, 70, 0x5a5a40); P.line(129, 70, 126, 78, 0x5a5a40); P.area(200, 72, 7, 7, (X, Y) => jit(0xc4b598, X, Y, 9, 0.1)); P.ell(56, 88, 30, 8, 0x5f513a, 0.28); }

  // ---- golvet och badmattan ----
  K.floor(P, 'check', dec ? { a: 0x3f8f8c, b: 0xf0ece0, ts: 12 } : { a: 0x6e8a88, b: 0xd0c8b4, ts: 12 });
  K.rug(P, k.decor.rug, 54, 142, 38, 9);
  K.lightPool(P, 40, 132, 36, 8, 0.1, 0xfff4d0);

  // ---- fönstret med snäckor och en växt på brädan ----
  K.seaWindow(P, 22, 14, 36, 30);
  K.plant(P, 27, 47, 0.6, 8, { dry: !dec, pot: 0xfffaf0 });
  P.area(52, 42, 9, 5, (X, Y, i, j) => (Math.abs(i - 4) > 1 + j ? null : ((i + 1) % 2 === 0 ? 0xc96f87 : j === 0 ? 0xffd8ca : 0xf2a7b8)));
  P.rect(62, 41, 2, 6, 0x4fa6b3); P.px(62, 40, 0xfffaf0);

  // ---- morgonrocken på kroken och en hängande växt ----
  const robe = dec ? 0xf2a7b8 : 0xb8aca0;
  P.rect(72, 20, 3, 2, BRASS[2]); P.px(72, 20, BRASS[0]);
  P.area(65, 22, 17, 40, (X, Y, i, j) => {
    const half = j < 2 ? 1.5 : j < 4 ? 4 + (j - 2) * 1.5 : Math.min(8.5, 7 + (j - 4) * 0.05), dx = i - 8; if (Math.abs(dx) > half) return null;
    let c = K.fabricPx(X, Y, robe, 31);
    const lap = 1 + Math.max(0, j - 2) * 0.17;                                                    // slagen i ett V ner till skärpet
    if (j < 2) return mul(robe, 0.6);
    if (Math.abs(dx) > half - 2.6 && j >= 6 && j < 29) c = mul(c, dx < 0 ? 0.88 : 0.72);           // ärmarna
    else if (dx < -half + 4) c = mix(c, WHITE, 0.12);
    if (j >= 27 && j <= 28 && Math.abs(dx) > half - 2.6) c = mix(robe, WHITE, 0.45);              // ärmmuddar
    if (j < 22 && Math.abs(Math.abs(dx) - lap) < 0.7) c = mix(robe, WHITE, 0.5);
    if (j < 22 && Math.abs(dx) < lap - 0.7) c = mul(robe, 0.78);
    if (j >= 22 && Math.abs(dx - 0.5) < 0.6) c = mul(robe, 0.7);                                   // framkanten
    if (j === 21 || j === 22) c = j === 21 ? mix(robe, WHITE, 0.2) : mul(robe, 0.66);              // skärpet
    if (j > 22 && j < 31 && (Math.abs(dx - 2) < 0.6 || (j < 29 && Math.abs(dx - 3.5) < 0.6))) c = mul(robe, 0.7);
    if (j >= 38) c = mul(c, 0.78);
    return c;
  });
  P.darken(82, 26, 2, 34, 0.84);
  P.vl(93, 5, 18, 0x8a7a60);
  P.area(89, 23, 9, 7, (X, Y, i, j) => (Math.abs(i - 4) > 4 - (j >> 2) ? null : j === 0 ? 0xe8a070 : i < 3 ? 0xd88a5c : jit(0xb86a44, X, Y, 32, 0.06)));
  K.leaves(P, 93, 23, 6, 3, 40, 0x265c47, 0x3f8f6e, 0x6dbf98, 0.6);
  for (let i = 0; i < 9; i++) { K.leaves(P, 89 + (i % 3 === 0 ? 0 : 1) - (i >> 2), 28 + i * 2.4, 1.9, 1.5, 41 + i, 0x265c47, 0x3f8f6e, 0x6dbf98, 0.7); K.leaves(P, 98 + ((i + 1) % 2), 28 + i * 2, 1.8, 1.4, 60 + i, 0x265c47, 0x3f8f6e, 0x6dbf98, 0.7); }
  if (!dec) for (let i = 0; i < 4; i++) P.px(88 + i * 3, 30 + i * 5, 0xc48d2b);

  // ---- badkaret på tassar: duschstång och draperi, skumbad, telefonblandaren ----
  P.hl(2, 20, 100, 0xc4ccd4); P.hl(2, 21, 100, 0x6a747e); P.vl(101, 5, 16, 0x98a2ae);
  const cur = dec ? 0x4fa6b3 : 0xb0b4a8;
  for (let i = 0; i < 4; i++) P.oval(4.5 + i * 3, 21.5, 1.2, 1.2, (X, Y, t) => (t > 0.5 ? 0x98a2ae : null));
  P.area(1, 22, 15, 64, (X, Y, i, j) => {
    const sw = j > 40 ? (j - 40) * 0.1 : 0; if (i > 14 - (j < 6 ? 0 : 1) + sw) return null;
    let c = dec ? ((i >> 1) & 1 ? 0xfffaf0 : cur) : jit(cur, X, Y, 33, 0.08);
    const f = Math.sin(i * 1.4); if (f > 0.6) c = mix(c, WHITE, 0.2); else if (f < -0.6) c = mul(c, 0.82);
    if (!dec && hash(X >> 1, Y >> 2, 4) > 0.9) c = mix(c, 0x8e7a58, 0.3);
    return c;
  });
  const tub = dec ? 0x4fa6b3 : 0xc9c4b4;
  K.shadow(P, 53, 126, 46, 3, 0.36);
  for (const fx of [16, 88]) {   // tassarna i mässing
    P.area(fx - 4, 116, 9, 10, (X, Y, i, j) => {
      if (j < 5) return Math.abs(i - 4) > 2 ? null : i < 4 ? BRASS[1] : BRASS[3];
      if (j < 8) return Math.abs(i - 4) > 3 ? null : i < 3 ? BRASS[0] : i > 5 ? BRASS[4] : BRASS[2];
      return i % 3 === 1 ? null : j === 9 ? BRASS[4] : BRASS[2];
    });
  }
  P.area(8, 90, 90, 30, (X, Y, i, j) => {
    const ins = j > 17 ? Math.round((j - 17) * (j - 17) * 0.22) : 0; if (i < ins || i >= 90 - ins) return null;
    const u = (i - ins) / (90 - 2 * ins);
    let c = qmix(mix(tub, WHITE, 0.15), mul(tub, 0.72), u * 0.8 + j / 80, X, Y, 3);
    if (i === ins || j === 29 || (i === 89 - ins)) c = mul(tub, 0.45);
    else if (i === ins + 1 || j === 0) c = mix(tub, WHITE, 0.4);
    if (dec && (j === 4 || (j === 23 && i > ins + 3 && i < 86 - ins))) c = j === 4 ? BRASS[1] : BRASS[2];   // guldlinjer
    if (!dec && hash(X >> 2, Y >> 1, 6) > 0.95) c = hash(X, Y, 2) > 0.5 ? 0x8e806a : 0xe6e0d0;            // flagnad emalj
    return jit(c, X, Y, 34, 0.03);
  });
  // skum eller smutsig vattenlinje ovanför kanten
  if (dec) {
    for (let i = 0; i < 26; i++) { const bx = 14 + hash(i, 1, 7) * 74, by = 85 - hash(i, 2, 7) * 5, r = 1.6 + hash(i, 3, 7) * 2.4; P.oval(bx, by, r, r * 0.85, (X, Y, t) => (t > 0.85 ? 0xc8ecea : X < bx && Y < by ? WHITE : 0xeef6f6)); }
  } else { P.area(10, 83, 86, 3, (X, Y, i, j) => (j === 0 ? 0x8e806a : jit(0x6e8a88, X, Y, 35, 0.08))); }
  P.area(5, 86, 96, 5, (X, Y, i, j) => {
    if ((i === 0 || i === 95) && (j === 0 || j === 4)) return null;
    const c = dec ? 0xfaf8f2 : 0xd8d2c0;
    return j === 0 ? WHITE : j === 4 ? mul(c, 0.62) : j === 3 ? mul(c, 0.82) : i === 0 ? WHITE : i === 95 ? mul(c, 0.7) : jit(c, X, Y, 36, 0.02);
  });
  P.darken(8, 91, 90, 1, 0.8);
  // telefonblandaren
  P.area(50, 77, 7, 9, (X, Y, i) => chrome(i, 7));
  P.area(46, 74, 15, 3, (X, Y, i, j) => (j === 0 ? 0xeef3f6 : chrome(i, 15)));
  P.area(48, 71, 11, 2, (X, Y, i, j) => (j === 0 ? WHITE : 0x7a848e)); P.rect(47, 70, 2, 3, 0xc4ccd4); P.rect(58, 70, 2, 3, 0xc4ccd4);
  P.px(46, 77, 0xfffaf0); P.px(60, 77, 0xfffaf0); P.px(46, 78, 0xe0645a); P.px(60, 78, 0x4fa6b3);
  P.line(58, 72, 64, 80, 0x98a2ae); P.line(64, 80, 66, 85, 0x98a2ae);
  if (!dec) P.ell(53, 94, 3, 6, 0xa06a3a, 0.45);   // rostrand under kranen
  // borste och svamp i badkarshyllan
  P.area(34, 84, 14, 2, (X, Y, i, j) => (j === 0 ? 0xd9ab79 : 0x8a5d3b));
  P.rect(36, 81, 5, 3, 0xf2c14e); P.hl(36, 81, 5, 0xffe08a);
  P.rect(42, 80, 1, 4, 0xb5835a); P.rect(43, 82, 4, 2, 0x8a5d3b);

  // ---- tvättkorgen ----
  K.shadow(P, 114, 120, 12, 2);
  const wk = dec ? 0xd4a868 : 0xa8946e;
  P.area(104, 96, 21, 24, (X, Y, i, j) => {
    const ins = j > 18 ? 1 : 0; if (i < ins || i > 20 - ins) return null;
    let c = ((X + (Y >> 1)) % 3 === 0) !== ((Y >> 1) % 2 === 0) ? mul(wk, 0.82) : wk;
    if (j % 4 === 3) c = mul(c, 0.78);
    if (i === ins) c = mix(c, WHITE, 0.25); else if (i === 20 - ins) c = mul(c, 0.62);
    if (j === 6 || j === 7) c = dec ? 0xe0645a : 0x8e806a;   // bandet
    return jit(c, X, Y, 37, 0.05);
  });
  if (!dec) { P.area(106, 91, 6, 6, (X, Y, i, j) => (i > 3 && j < 2 ? null : jit(0x8a87a8, X, Y, 38, 0.06))); }
  P.area(102, 93, 25, 4, (X, Y, i, j) => ((i === 0 || i === 24) && j === 0 ? null : j === 0 ? mix(wk, WHITE, 0.35) : j === 3 ? mul(wk, 0.5) : woodPx(X, Y, mul(wk, 0.95), 39, { h: true })));
  P.rect(112, 91, 4, 2, mul(wk, 0.6)); P.hl(112, 91, 4, mix(wk, WHITE, 0.3));

  // ---- handfatet på pelare, spegeln, glashyllan och vägglamporna ----
  sconce(P, 130, 36, k.on); sconce(P, 174, 36, k.on);
  const fog = k.broken.has('mirror');
  P.oval(152.5, 42.5, 15, 15, (X, Y, t) => {
    if (t > 0.86) { const a = Math.atan2(Y - 42, X - 152), bump = Math.round(a * 6 / Math.PI + 12) % 2; return (X < 152 && Y < 42) ? (bump ? BRASS[0] : BRASS[1]) : bump ? BRASS[2] : BRASS[3]; }
    if (t > 0.8) return BRASS[4];
    let c = qmix(0xd6f2f0, 0x8fd0d3, (Y - 28) / 28, X, Y, 3);
    const d = (X - 152) + (Y - 42); if (Math.abs(d + 9) < 1.2 || Math.abs(d + 3) < 0.7) c = mix(c, WHITE, 0.7);
    if (fog) { c = mix(c, 0xe6e4dc, 0.62); if (hash(X, Y, 8) > 0.7) c = mix(c, WHITE, 0.25); if (hash(X >> 1, Y >> 2, 9) > 0.85) c = mix(c, 0x8e806a, 0.35); }
    return jit(c, X, Y, 40, 0.025);
  });
  if (fog) { // ett hjärta någon ritat i imman
    P.map(148, 38, ['.##.##.', '#######', '.#####.', '..###..', '...#...'], { '#': 0x8fd0d3 });
  }
  P.darken(155, 58, 14, 1, 0.82);
  P.area(138, 61, 30, 2, (X, Y, i, j) => (j === 0 ? 0xeef6f6 : 0x8fd0d3)); P.darken(139, 63, 29, 1, 0.8);
  P.px(141, 63, 0x98a2ae); P.px(164, 63, 0x98a2ae);
  P.rect(140, 56, 4, 5, 0xc8ecea); P.vl(140, 56, 5, WHITE); P.vl(141, 52, 4, 0xe0645a); P.vl(142, 53, 3, 0x4fa6b3); P.px(141, 51, 0xfffaf0);
  P.rect(163, 56, 4, 5, 0xc4b6e6); P.vl(163, 56, 5, 0xece6f8); P.rect(164, 54, 2, 2, BRASS[2]);
  // handfatet
  K.shadow(P, 152, 118, 10, 2);
  P.area(145, 88, 15, 30, (X, Y, i, j) => {
    const half = 4 + (j > 24 ? (j - 24) * 0.6 : 0) + (j < 3 ? (3 - j) : 0); if (Math.abs(i - 7) > half) return null;
    const u = (i - 7 + half) / (2 * half);
    return jit(qmix(WHITE, dec ? 0xb4c4c8 : 0xa8a090, u, X, Y, 3), X, Y, 41, 0.02);
  });
  P.area(136, 80, 33, 10, (X, Y, i, j) => {
    const ins = j > 5 ? Math.round((j - 5) * (j - 5) * 0.4) : 0; if (i < ins || i > 32 - ins) return null;
    if ((i === 0 || i === 32) && j === 0) return null;
    if (j === 0) return WHITE; if (j === 1) return qmix(0x98a2ae, 0xc4ccd4, i / 32, X, Y, 2);
    const c = dec ? 0xf8f8f4 : 0xdcd6c6;
    return i === ins ? WHITE : i === 32 - ins || j === 9 ? mul(c, 0.7) : qmix(c, mul(c, 0.84), (i - ins) / (33 - 2 * ins), X, Y, 3);
  });
  if (k.broken.has('tap')) { P.ell(152, 82, 4, 1.5, 0xa06a3a, 0.6); P.ell(150, 124, 7, 2, 0x8fd0d3, 0.45); }
  // kranen
  P.area(149, 72, 7, 8, (X, Y, i) => chrome(i, 7));
  P.area(150, 70, 6, 3, (X, Y, i, j) => (j === 0 ? WHITE : chrome(i, 6))); P.rect(151, 73, 3, 3, 0x98a2ae); P.px(152, 75, 0x4a525c);
  for (const hx of [145, 159]) { P.rect(hx - 1, 76, 3, 3, 0xc4ccd4); P.px(hx - 1, 76, WHITE); P.hl(hx - 2, 75, 5, 0xfffaf0); P.px(hx, 74, hx < 152 ? 0xe0645a : 0x4fa6b3); }
  // tvål i en snäckskål
  P.area(161, 78, 7, 2, (X, Y, i, j) => (j === 0 ? 0xffd8ca : 0xc96f87)); P.rect(163, 76, 3, 2, dec ? 0xf2a7b8 : 0xe6d6b8);

  // ---- väggskåpet, hyllan med flaskor, handduksstegen och pallen ----
  const cc = dec ? 0xfffaf0 : 0xd8cfbc;
  K.cabinet(P, 182, 14, 26, 28, cc, { paint: true });
  K.panelIn(P, 185, 17, 20, 22, cc); K.knob(P, 186, 28);
  P.area(188, 20, 14, 16, (X, Y, i, j) => (i === 0 || j === 0 ? 0x98a2ae : qmix(0xd6f2f0, 0x8fd0d3, j / 16, X, Y, 3)));
  P.line(190, 33, 197, 22, WHITE, 0.6);
  P.darken(208, 16, 2, 28, 0.85); P.darken(184, 42, 26, 1, 0.82);
  K.wallShelf(P, 180, 50, 30, 0x8a5d3b);
  for (const [bx, h, col] of [[182, 9, 0x6dbf98], [187, 7, 0xe0645a], [191, 11, 0xc4b6e6]]) { P.rect(bx, 50 - h, 3, h, col); P.vl(bx, 50 - h, h, mix(col, WHITE, 0.45)); P.rect(bx, 50 - h - 2, 3, 2, 0xfffaf0); }
  // handduksstegen
  for (const rx of [184, 205]) { P.area(rx, 58, 2, 56, (X, Y, i) => chrome(i * 5, 10)); P.px(rx, 57, WHITE); }
  for (let ry = 62; ry < 112; ry += 8) P.hl(186, ry, 19, 0xc4ccd4);
  P.rect(183, 114, 4, 4, 0x6a747e); P.rect(204, 114, 4, 4, 0x6a747e);
  K.shadow(P, 195, 118, 13, 2);
  const tw = dec ? 0xe0645a : 0xa8a090, tw2 = dec ? 0x8fd0d3 : 0xb8b4a6;
  P.area(186, 60, 19, 30, (X, Y, i, j) => {
    if (j > 26 && ((i + 1) % 3 === 0)) return null;
    let c = K.fabricPx(X, Y, j % 9 < 2 ? 0xfffaf0 : tw, 42);
    if (i === 0) c = mix(c, WHITE, 0.2); if (i === 18) c = mul(c, 0.75); if (j === 0) c = mix(c, WHITE, 0.3);
    if (j > 4 && j < 7) c = mul(c, 0.8);
    return c;
  });
  P.area(188, 96, 15, 12, (X, Y, i, j) => (j === 11 && i % 2 ? null : K.fabricPx(X, Y, i === 0 ? mix(tw2, WHITE, 0.2) : i === 14 ? mul(tw2, 0.75) : tw2, 43)));
  P.darken(205, 62, 1, 46, 0.8);
  // pallen
  K.shadow(P, 175, 124, 9, 2);
  K.leg(P, 168, 107, 17, 0x8a5d3b, 2); K.leg(P, 180, 107, 17, 0x8a5d3b, 2); P.hl(170, 116, 10, 0x5e3d25);
  P.area(166, 104, 17, 3, (X, Y, i, j) => (j === 0 ? 0xd9ab79 : j === 2 ? 0x5e3d25 : woodPx(X, Y, 0xb5835a, 44, { h: true })));

  // ---- bredare skärmar: en toarulle på väggen och en hög handdukar ----
  if (x1 > 216) {
    P.rect(220, 80, 10, 2, 0xc4ccd4); P.oval(225, 86, 4, 4, (X, Y, t) => (t < 0.3 ? 0xc9b38f : X < 224 ? WHITE : 0xe6e0d4));
    K.shadow(P, 228, 118, 9, 2);
    for (let i = 0; i < 3; i++) P.area(220, 106 - i * 4, 16, 4, (X, Y, ii, j) => K.fabricPx(X, Y, j === 0 ? mix([0xf2a7b8, 0xfffaf0, 0x8fd0d3][i], WHITE, 0.2) : [0xf2a7b8, 0xfffaf0, 0x8fd0d3][i], 45));
  }
  if (x0 < 0) { K.plant(P, -12, 118, 1.2, 46, { dry: !dec, pot: 0x4fa6b3 }); }
}

// det som rör sig: droppande kran, ånga från badet, glitter på havet
export function anim(c, t, k) {
  if (k.broken.has('tap')) {
    const q = (t * 1.3) % 1;
    c.fillStyle = '#4fa6b3';
    if (q < 0.7) { const y = 76 + (q < 0.35 ? 0 : (q - 0.35) / 0.35 * 7); c.fillRect(152, Math.round(y), 1, q < 0.35 ? 1 : 2); c.fillStyle = '#c8ecea'; c.fillRect(152, Math.round(y), 1, 1); }
    else { c.fillStyle = '#c8ecea'; c.fillRect(150, 82, 1, 1); c.fillRect(154, 82, 1, 1); }
  }
  if (k.decor.wall) {
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) { const q = (t * 0.35 + i / 5) % 1, x = 18 + i * 15 + Math.sin(t * 1.6 + i * 2) * 3, y = 80 - q * 22; c.globalAlpha = 0.35 * Math.sin(q * Math.PI); c.fillRect(Math.round(x), Math.round(y), 2, 1); }
    c.globalAlpha = 1;
  }
  c.fillStyle = '#c8ecea';
  for (let i = 0; i < 3; i++) { const q = (t * 0.25 + i * 0.37) % 1, gx = 24 + ((i * 11 + Math.floor(t * 3)) % 30), gy = 33 + i * 3; if (q < 0.5) c.fillRect(gx, gy, q < 0.25 ? 3 : 2, 1); }
}
