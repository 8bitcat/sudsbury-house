// Hallen: ytterdörren med runt fönster, trappan med löpare, klädhängaren med rockar och hattar, skobänken,
// konsolbordet med lampa och nyckelskål, paraplystället, elementet och dörrmattan. Mallrummet för de andra.
import * as K from './kit.js';
const { C, WHITE, mul, mix, jit, woodPx, fabricPx, hash } = K;

// saker att plocka: [sak, ställe]
export const items = [
  ['paper', 'trash'], ['banana', 'trash'], ['wrap', 'trash'], ['takeaway', 'trash'], ['crisps', 'trash'], ['tissue', 'trash'],
  ['sock', 'laundry'], ['scarf', 'laundry'], ['sweater', 'laundry'], ['sock', 'laundry'], ['jeans', 'laundry'],
  ['shoe', 'box'], ['umbrella', 'box'], ['letter', 'box'], ['letter', 'box'], ['slipper', 'box'], ['glasses', 'box'], ['ball', 'box'],
];
// trasigt: [typ, x, y] (x, y = där man trycker)
export const fixes = [['frame', 64, 46], ['bulb', 108, 6]];
// ytor på möblerna där saker kan ligga (mitten av saken)
export const spots = [[66, 80], [14, 98], [32, 98], [170, 95], [186, 77], [202, 59], [110, 124]];

export function paint(P, k) {
  const pc = k.decor.wall ? 0xe6d6b8 : 0xb3a68d;
  K.wall(P, k.decor.wall, 1);
  K.wainscot(P, 78, k.decor.wall ? 0xfffaf0 : 0xcfc4ad);
  K.skirting(P, k.decor.wall ? 0xfffaf0 : 0xc9bda4);
  K.floor(P, 'check', { a: 0x6e6270, b: 0xe8dcc4, ts: 14 });
  K.rug(P, k.decor.rug, 100, 162, 52, 17);
  void pc;

  // ---- trappan till höger (steg uppåt mot höger) med löpare och räcke ----
  const x1 = P.x1;
  for (let i = 0; i < 10; i++) {
    const sx = 146 + i * 8, sy = WALL_Y - (i + 1) * 9;
    P.area(sx, sy, x1 - sx, 9, (X, Y, ii, j) => {
      if (j === 0) return mix(0xd9ab79, WHITE, 0.25);
      if (j <= 2) return K.woodPx(X, Y, 0xb5835a, 12, { h: true });
      if (j === 3) return 0x5e3d25;
      let c = K.woodPx(X, Y, 0x8a5d3b, 13, { h: true });
      // löparen
      if (ii >= 6 && ii <= 26 && X < x1) { c = jit(0xa83f44, X, Y, 14, 0.06); if (ii === 7 || ii === 25) c = 0xf2c14e; }
      return c;
    });
    if (true) P.area(sx + 6, sy + 1, 21, 2, (X, Y, ii, j) => jit(j ? 0xa83f44 : 0xc85a5e, X, Y, 15, 0.05));
    P.rect(sx + 5, sy + 3, 23, 1, 0xd4b050);   // trappstång av mässing
    P.darken(sx, sy + 9, x1 - sx, 1, 0.7);
  }
  // räcket: spjälor och handledare
  for (let i = 0; i < 10; i++) { const bx = 150 + i * 8, by = WALL_Y - (i + 1) * 9; P.rect(bx, by - 24, 2, 24, 0xfffaf0); P.vl(bx + 1, by - 24, 24, 0xc9b38f); }
  P.line(146, 90, 230, 3, 0x5e3d25, 1, 3); P.line(146, 89, 230, 2, 0x8a5d3b, 1, 1);
  // stolpen längst ner
  P.area(142, 82, 8, 36, (X, Y, i, j) => (i === 0 ? 0xd9ab79 : i === 7 ? 0x3a2414 : K.woodPx(X, Y, 0x8a5d3b, 16)));
  P.oval(146, 81, 5, 4, (X, Y, t) => (t > 0.8 ? 0x3a2414 : X < 145 && Y < 81 ? 0xd9ab79 : 0x8a5d3b));
  K.shadow(P, 146, 118, 7, 2);

  // ---- ytterdörren ----
  const dx = 86, dy = 30, dw = 44, dh = 88;
  P.area(dx - 5, dy - 5, dw + 10, dh + 5, (X, Y, i, j) => (i < 5 || i >= dw + 5 || j < 5 ? (i === 0 || j === 0 ? 0xfffaf0 : i === dw + 9 ? 0x8a7a60 : jit(0xf3e6cd, X, Y, 17, 0.03)) : null));
  P.area(dx, dy, dw, dh, (X, Y, i, j) => {
    let c = K.woodPx(X, Y, 0x2f7a8c, 18, { amt: 0.05 });
    const pan = (px0, py0, pw, ph) => i >= px0 && i < px0 + pw && j >= py0 && j < py0 + ph ? (i === px0 || j === py0 ? 0x183a4a : i === px0 + pw - 1 || j === py0 + ph - 1 ? 0x6fb6c0 : mul(c, 0.94)) : null;
    c = pan(5, 34, 15, 22) ?? pan(24, 34, 15, 22) ?? pan(5, 60, 15, 24) ?? pan(24, 60, 15, 24) ?? c;
    if (i === 0) c = 0x6fb6c0; if (i === dw - 1) c = 0x183a4a;
    return c;
  });
  // runt fönster i dörren
  P.oval(108, 48, 10, 10, (X, Y, t) => (t > 0.82 ? (X < 108 ? 0xf2c14e : 0x9a7428) : Y < 48 ? K.qmix(0x8fd0e6, 0xd6f2f0, (Y - 38) / 10, X, Y, 3) : K.qmix(0x3a8ea0, 0x22556a, (Y - 48) / 10, X, Y, 3)));
  P.hl(99, 48, 19, 0xf2c14e); P.vl(108, 39, 19, 0xf2c14e); P.line(102, 53, 106, 42, WHITE, 0.4);
  // ringklocka, brevinkast och handtag
  P.rect(98, 92, 20, 4, 0xb08a34); P.hl(98, 92, 20, 0xfff0a8); P.hl(99, 94, 18, 0x5e3d25);
  P.oval(124, 78, 2, 2, (X, Y, t) => (t > 0.6 ? 0x7a5c1e : 0xfff0a8)); P.rect(122, 80, 5, 2, 0xd4b050);
  P.darken(dx + dw, dy, 3, dh, 0.85);
  // dörrmattan
  P.area(94, 120, 30, 8, (X, Y, i, j) => (i === 0 || j === 0 || i === 29 || j === 7 ? 0x5e3d25 : (i + j) % 3 === 0 ? 0xa06c3c : jit(0xc48d2b, X, Y, 19, 0.08)));

  // ---- element under trappan / bredvid dörren ----
  P.area(132, 92, 12, 20, (X, Y, i, j) => (i % 3 === 0 ? 0x8a8690 : i % 3 === 1 ? 0xf2f0ea : 0xc8c4be));
  P.hl(132, 91, 12, 0xfffaf0); P.rect(133, 112, 2, 5, 0x76746f); P.rect(141, 112, 2, 5, 0x76746f);
  // paraplyställ
  P.area(132, 104, 11, 14, (X, Y, i, j) => (i === 0 ? 0x6a747e : i === 10 ? 0x3a4048 : K.chrome(i, 11)));
  P.line(134, 104, 130, 86, 0x22556a, 1, 2); P.line(140, 104, 143, 88, 0xa83f44, 1, 2); P.oval(129, 85, 2, 2, 0x5e3d25);
  K.shadow(P, 137, 118, 8, 2);

  // ---- klädhängaren med rockar, skobänken under ----
  P.area(4, 34, 40, 5, (X, Y, i, j) => (j === 0 ? 0xd9ab79 : j === 4 ? 0x3a2414 : K.woodPx(X, Y, 0x8a5d3b, 20, { h: true })));
  for (let i = 0; i < 4; i++) { const hx = 8 + i * 10; P.rect(hx, 39, 2, 3, 0xd4b050); P.px(hx + 2, 41, 0xb08a34); }
  P.darken(5, 39, 40, 2, 0.8);
  // rock: krage, axlar, ärmar längs sidorna, knappar och fickor; vidgar sig nedåt
  const coat = (cx, col, len, w) => {
    P.area(cx - (w >> 1) - 2, 41, w + 4, len, (X, Y, i, j) => {
      const m = (w + 4) / 2 - 0.5, half = j < 3 ? 2 + j * 1.5 : Math.min(w / 2 + 1, 5 + j * 0.9) + (j > len - 8 ? (j - len + 8) * 0.25 : 0), dx = i - m;
      if (Math.abs(dx) > half) return null;
      let c = fabricPx(X, Y, col, 21 + cx);
      if (j < 4 && Math.abs(dx) < 2) return mul(col, 0.55);                                   // kroken/kragen
      if (Math.abs(dx) > half - 2.2 && j > 4) c = mul(c, dx < 0 ? 0.86 : 0.7);                 // ärmarna
      else if (dx < -half + 3.5) c = mix(c, WHITE, 0.14);
      if (Math.abs(dx) < 0.6 && j > 5) c = mul(col, 0.62);                                     // mittsömmen
      if (Math.abs(dx - 1.5) < 0.6 && j > 7 && j % 6 === 2) c = 0xf2c14e;                      // knappar
      if (j === Math.round(len * 0.62) && Math.abs(Math.abs(dx) - 3.5) < 2) c = mul(col, 0.6);   // fickorna
      if (j >= len - 2) c = mul(c, 0.7);
      return c;
    });
    P.darken(cx + (w >> 1) + 1, 46, 2, len - 6, 0.82);
  };
  coat(13, 0xe0645a, 40, 12); coat(30, 0x4fa6b3, 34, 11);
  P.area(34, 36, 11, 6, (X, Y, i, j) => (j === 5 ? (i < 1 || i > 9 ? null : 0x3a2414) : Math.abs(i - 5) > 2 + (j >> 1) ? null : jit(j === 3 ? 0xa83f44 : 0x5e3d25, X, Y, 22, 0.05)));   // hatt
  for (let i = 0; i < 6; i++) P.rect(40 + (i & 1), 42 + i * 5, 3, 5, i % 2 ? 0xffe08a : 0x6dbf98);   // randig halsduk
  P.rect(39, 72, 1, 3, 0x6dbf98); P.rect(42, 72, 1, 3, 0xffe08a);
  // skobänken
  K.cabinet(P, 4, 106, 40, 12, 0x8a5d3b, { top: true });
  for (let i = 0; i < 3; i++) K.panelIn(P, 7 + i * 12, 109, 10, 7, 0x8a5d3b);
  P.area(6, 112, 9, 6, (X, Y, i, j) => (j < 2 && i > 4 ? null : jit(0x5e3d25, X, Y, 23, 0.06)));
  K.shadow(P, 24, 118, 22, 2);
  // stövlar bredvid
  P.area(46, 104, 6, 14, (X, Y, i, j) => (j > 9 && i < 0 ? null : i === 0 ? 0x6dbf98 : jit(0x3f8f6e, X, Y, 24, 0.06)));
  P.area(46, 114, 9, 4, (X, Y) => jit(0x265c47, X, Y, 25, 0.06));
  K.shadow(P, 50, 118, 6, 2);

  // ---- konsolbordet med lampa, skål och vas; tavlan ovanför ----
  K.painting(P, 64, 46, 28, 22, 'boat', k.broken.has('frame') ? 6 : 0);
  K.tableTop(P, 40, 86, 44, 3, 0x8a5d3b);
  P.area(42, 91, 40, 7, (X, Y, i, j) => (j === 6 ? 0x3a2414 : i === 19 || i === 20 ? 0x5e3d25 : K.woodPx(X, Y, 0x8a5d3b, 26, { h: true })));
  K.knob(P, 30 + 20, 94); K.knob(P, 70, 94);
  K.leg(P, 43, 98, 20, 0x8a5d3b, 3); K.leg(P, 78, 98, 20, 0x8a5d3b, 3); P.hl(45, 110, 33, 0x5e3d25);
  K.shadow(P, 62, 118, 22, 2);
  // bordslampa
  P.area(44, 66, 14, 10, (X, Y, i, j) => (Math.abs(i - 6.5) > 3 + j * 0.4 ? null : j === 9 ? 0xc9b38f : jit(k.on ? 0xfff0c0 : 0xf3e6cd, X, Y, 27, 0.03)));
  P.rect(50, 76, 2, 6, 0xb08a34); P.area(46, 82, 10, 3, (X, Y, i, j) => K.BRASS[j + 1]);
  if (k.on) P.ell(51, 74, 18, 14, 0xfff0b8, 0.18);
  K.vase(P, 78, 86, 0xc8ecea, 0xf2a7b8);
  P.oval(64, 84, 6, 2, (X, Y, t) => (t > 0.75 ? 0x76746f : 0xa9a6a1)); P.px(62, 83, 0xf2c14e); P.px(65, 83, 0xd4b050);   // nyckelskål
}
const WALL_Y = K.WALL;

// det som rör sig (ritas varje bild på ctx, i rummets koordinater)
export function anim(c, t, k) { void c; void t; void k; }
