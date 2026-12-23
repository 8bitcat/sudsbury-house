// Gästrummet: garderoben med resväska och hattask, fönstret mot hamnen med gardiner, byrån med spegel och
// parfymflaskor, nattduksbordet med lampa och väckarklocka, den mjuka sängen med lapptäcke och kuddar och tavlan
// ovanför. Ljuset kommer från vänster; allt som står får en skugga.
import * as K from './kit.js';
const { WHITE, mul, mix, jit, woodPx, fabricPx, hash, qmix, clamp } = K;
const WALL = K.WALL;

// saker att plocka: [sak, ställe]
export const items = [
  ['paper', 'trash'], ['core', 'trash'], ['tissue', 'trash'], ['takeaway', 'trash'], ['crisps', 'trash'],
  ['shirt', 'laundry'], ['sock', 'laundry'], ['towel', 'laundry'], ['sock', 'laundry'], ['dress', 'laundry'], ['sweater', 'laundry'], ['blanket', 'laundry'],
  ['teddy', 'box'], ['book', 'box'], ['letter', 'box'], ['glasses', 'box'], ['brush', 'box'], ['comic', 'box'], ['slipper', 'box'],
];
// trasigt: [typ, x, y] (samma ordning som förr: tavlan, gardinen, glödlampan)
export const fixes = [['frame', 170, 36], ['curtain', 72, 34], ['bulb', 118, 6]];
export const lampX = 118;
// ytor där saker kan ligga: byrån, fönsterbrädan, nattduksbordet, täcket, kuddarna
// fönstret som solen faller in genom
export const sun = [52, 20, 36, 46];
export const spots = [[62, 85], [91, 85], [72, 66], [124, 86], [150, 106], [190, 106], [170, 115], [146, 116], [196, 117]];

const OUT = 0x2a1c1e;
// liten ram med bild (foto, broderi)
function photo(P, x, y, w, h, fcol, pic, seed) {
  P.darken(x + 1, y + h, w, 1, 0.8); P.darken(x + w, y + 1, 1, h, 0.82);
  P.area(x, y, w, h, (X, Y, i, j) => {
    if (i === 0 || j === 0) return mix(fcol, WHITE, 0.35);
    if (i === w - 1 || j === h - 1) return mul(fcol, 0.5);
    if (i === 1 || j === 1 || i === w - 2 || j === h - 2) return fcol;
    const u = (i - 2) / (w - 4), v = (j - 2) / (h - 4);
    let c;
    if (pic === 'face') { c = 0xd8cdb8; const d = Math.hypot((u - 0.5) * 1.3, v - 0.4); if (d < 0.22) c = 0xc49a7a; if (v > 0.7) c = 0x6a5a4a; c = mix(c, 0x8e7a58, 0.25); }
    else if (pic === 'sampler') { c = 0xfffaf0; if ((i + j) % 2 === 0 && Math.abs(u - 0.5) + Math.abs(v - 0.5) < 0.3) c = 0xe0645a; if (j === 3 || j === h - 4) c = 0x6dbf98; }
    else { c = v < 0.55 ? 0x8fd0e6 : 0x2f7a8c; if (Math.abs(v - 0.55) < 0.08) c = 0xfffaf0; }
    return jit(c, X, Y, seed, 0.06);
  });
}
// gardin: x0..x0+w, top(X) = överkant, tie = y för omknytningen (0 = hänger rakt), right = högra gardinen
function curtain(P, x0, w, top, bot, tie, right, col, seed) {
  const t0 = Math.min(top(x0), top(x0 + w - 1));
  for (let Y = Math.floor(t0); Y < bot; Y++) {
    let f = 1;
    if (tie) f = Y < tie ? 1 - 0.55 * clamp((Y - t0) / (tie - t0), 0, 1) : 0.45 + 0.55 * Math.pow(clamp((Y - tie) / (bot - tie), 0, 1), 0.7);
    const ww = Math.max(3, Math.round(w * f));
    for (let k = 0; k < ww; k++) {
      const X = right ? x0 + w - 1 - k : x0 + k;
      if (Y < top(X)) continue;
      const fold = Math.sin((k / ww) * w * 0.95 + seed);
      let c = col;
      if (fold > 0.55) c = mix(c, WHITE, 0.2); else if (fold < -0.55) c = mul(c, 0.8);
      if ((X + 400 + (((Y / 6) | 0) & 1) * 3) % 6 === 0 && Y % 6 === 2) c = mix(c, WHITE, 0.7);   // prickar
      if (k === ww - 1) c = mul(c, 0.6); else if (k === 0) c = mul(c, right ? 0.75 : 1.05);
      if (Y >= bot - 2) c = mix(c, WHITE, Y === bot - 1 ? 0 : 0.5);                              // spetskant
      if (Y === bot - 1 && (X & 1)) continue;
      P.px(X, Y, jit(c, X, Y, seed, 0.04));
    }
    if (tie && Y >= tie && Y < tie + 2) { const x = right ? x0 + w - ww : x0; P.hl(x, Y, ww, Y === tie ? 0xf2c14e : 0xc48d2b); }
  }
}
// fönstret mot hamnen: himmel, moln, kullarna, de färgglada husen på kajen, bryggan och en båt
function harbour(P, x, y, w, h) {
  const sky = Math.round(h * 0.5);
  P.area(x, y, w, h, (X, Y, i, j) => {
    if (j < sky) {
      let c = qmix(0x8fd0e6, 0xe4f6f0, j / sky, X, Y, 4);
      const cl = Math.sin(i * 0.33 + 1) * 1.6 + Math.sin(i * 0.9) * 0.7 - (j - 6) * 0.9; if (j > 2 && j < 10 && Math.abs(cl) < 1.4) c = mix(c, WHITE, 0.75);
      const hill = sky - 5 - Math.sin(i * 0.12 + 0.5) * 3 - Math.sin(i * 0.31) * 1.2;
      if (j > hill) c = jit(j - hill < 1.5 ? 0x8ab89a : 0x6a9a7e, X, Y, 3, 0.05);
      return c;
    }
    let c = qmix(0x4fa6b3, 0x22556a, (j - sky) / (h - sky), X, Y, 3);
    if (j < sky + 5 && hash(X, Y >> 1, 6) > 0.6) c = mix(c, [0xe0645a, 0xf2c14e, 0xfffaf0, 0x6dbf98][(X >> 2) & 3], 0.35);   // husens spegling
    if (hash(X >> 1, Y, 7) > 0.9) c = mix(c, 0xc8ecea, 0.5);
    return c;
  });
  const hc = [0xe0645a, 0xf2c14e, 0xfffaf0, 0x4fa6b3, 0xf79a86, 0x6dbf98, 0xffd8ca];
  let hx = x + 1;
  for (let n = 0; hx < x + w - 3; n++) {
    const hw = 4 + (hash(n, 1, 5) * 3 | 0), hh = 4 + (hash(n, 2, 5) * 4 | 0), c = hc[n % hc.length], by = y + sky;
    const ww = Math.min(hw, x + w - hx);
    P.rect(hx, by - hh, ww, hh, c); P.vl(hx + ww - 1, by - hh, hh, mul(c, 0.75));
    P.hl(hx, by - hh - 1, ww, 0xa83f44); if (ww > 2) P.hl(hx + 1, by - hh - 2, ww - 2, 0x7a2e30);
    P.px(hx + 1, by - hh + 1, 0x22556a); if (hh > 5) P.px(hx + 1, by - 3, 0x22556a);
    hx += hw + 1;
  }
  P.hl(x, y + sky, w, 0x8e826c);
  // brygga med pålar
  const py = y + sky + 9;
  P.rect(x, py, 15, 2, 0x8a5d3b); P.hl(x, py, 15, 0xd9ab79);
  for (const bx of [x + 2, x + 8, x + 13]) { P.vl(bx, py + 2, 4, 0x3a2414); P.px(bx, py + 6, 0x183a4a); }
  // båt vid bryggan
  const bx = x + 17, by2 = py + 3;
  P.area(bx, by2, 11, 3, (X, Y, i, j) => (i < j || i > 10 - j ? null : j === 0 ? 0xfffaf0 : j === 1 ? 0xe0645a : 0xa83f44));
  P.vl(bx + 5, by2 - 10, 10, 0x5e3d25);
  P.area(bx + 6, by2 - 9, 5, 8, (X, Y, i, j) => (i > j * 0.6 ? null : jit(0xfffaf0, X, Y, 8, 0.04)));
  P.px(bx + 5, by2 - 11, 0xe0645a);
}
function bar(P, bx, by, bw, bh, fr) {
  P.area(bx, by, bw, bh, (X, Y, i, j) => (i === 0 || j === 0 ? mix(fr, WHITE, 0.4) : i === bw - 1 || j === bh - 1 ? mul(fr, 0.72) : jit(fr, X, Y, 3, 0.03)));
}

export function paint(P, k) {
  const deco = !!k.decor.wall, broken = k.broken;
  K.wall(P, k.decor.wall, 4);
  K.wainscot(P, 88, deco ? 0xbfe0da : 0xbdb39c, { pw: 26 });
  K.skirting(P, deco ? 0xfffaf0 : 0xc9bda4);
  K.floor(P, 'planks', { col: 0xb5835a });
  K.rug(P, k.decor.rug, 84, 160, 50, 15);

  // ---- vänster utanför (bredare skärmar): hylla med snäckor, hattaskar ----
  const sx = P.x0;
  if (sx < -6) {
    K.wallShelf(P, sx + 2, 60, -6 - sx);
    P.oval(sx + 8, 57, 3, 2.5, (X, Y, t) => (t > 0.8 ? 0xc96f87 : (X & 1) ? 0xffd8ca : 0xf79a86)); P.rect(sx + 13, 52, 4, 8, 0x8fd0d3); P.hl(sx + 13, 52, 4, 0xc8ecea);
    for (const [hy, hr, hc] of [[118, 9, 0x4fa6b3], [105, 7, 0xf2a7b8]]) {
      const cx = sx + 12;
      P.area(cx - hr, hy - 11, hr * 2, 11, (X, Y, i, j) => (j < 2 ? (j ? hc : mix(hc, WHITE, 0.4)) : i === 0 ? mix(hc, WHITE, 0.2) : i === hr * 2 - 1 ? mul(hc, 0.65) : (i % 5 === 2 ? mix(hc, WHITE, 0.5) : jit(hc, X, Y, 9, 0.05))));
      P.hl(cx - hr, hy - 9, hr * 2, mul(hc, 0.55));
    }
    K.shadow(P, sx + 12, 118, 11, 2);
  }

  // ---- garderoben med resväska och hattask ----
  const wx = 2, wy = 26, ww = 38, wood = 0x9a6a42;
  P.darken(wx + ww, wy + 2, 3, WALL - wy - 2, 0.82);
  K.cabinet(P, wx, wy, ww, 84, wood);
  // krönlist
  P.area(wx - 2, wy - 5, ww + 4, 5, (X, Y, i, j) => (j === 0 ? 0xd9ab79 : j === 4 ? mul(wood, 0.45) : i === 0 || i === ww + 3 ? mul(wood, 0.6) : woodPx(X, Y, j === 2 ? mul(wood, 0.85) : wood, 34, { h: true })));
  // två dörrar med fält, spegel i den vänstra
  for (const dx of [wx + 3, wx + 20]) { K.panelIn(P, dx, wy + 3, 15, 60, wood); K.panelIn(P, dx + 2, wy + 6, 11, 22, mul(wood, 0.9)); K.panelIn(P, dx + 2, wy + 33, 11, 26, mul(wood, 0.9)); }
  P.oval(wx + 10.5, wy + 33, 4.5, 13, (X, Y, t) => (t > 0.82 ? 0xc49a3a : (((X * 2 + Y) % 11) < 2 ? 0xeef6f6 : qmix(0xc8ecea, 0x8fb8c0, (Y - wy - 20) / 26, X, Y, 3))));
  K.knob(P, wx + 17, wy + 36); K.knob(P, wx + 21, wy + 36);
  P.px(wx + 19, wy + 34, 0x3a2414); P.px(wx + 19, wy + 35, 0xd4b050);   // nyckeln
  // lådan nertill
  K.panelIn(P, wx + 3, wy + 66, 32, 11, wood); K.knob(P, wx + 12, wy + 71); K.knob(P, wx + 25, wy + 71);
  // sockel och fötter
  P.area(wx, wy + 84, ww, 4, (X, Y, i, j) => (j === 0 ? mul(wood, 0.5) : woodPx(X, Y, mul(wood, 0.8), 35, { h: true })));
  P.rect(wx + 2, wy + 88, 4, 4, 0x3a2414); P.rect(wx + ww - 6, wy + 88, 4, 4, 0x3a2414);
  K.shadow(P, wx + ww / 2, 118, 22, 2);
  // en klänning på galge på högra dörren
  P.line(wx + 27, wy + 1, wx + 27, wy + 6, 0xb08a34); P.line(wx + 22, wy + 8, wx + 27, wy + 5, 0xb08a34); P.line(wx + 32, wy + 8, wx + 27, wy + 5, 0xb08a34);
  P.area(wx + 20, wy + 8, 15, 34, (X, Y, i, j) => {
    const half = j < 6 ? 4 + j * 0.4 : j < 12 ? 3.2 : 3.2 + (j - 12) * 0.22, dx = i - 7;
    if (Math.abs(dx) > half) return null;
    let c = fabricPx(X, Y, ((X + 400) % 4) < 2 ? 0xfffaf0 : 0x8fd0d3, 36);   // randig morgonrock
    if (j < 5 && Math.abs(dx) < 2 - j * 0.3) c = 0xe6d6b8;
    if (dx < -half + 1.5) c = mix(c, WHITE, 0.2); else if (dx > half - 1.5) c = mul(c, 0.75);
    if (j === 14 || j === 15) c = j === 14 ? 0x4fa6b3 : 0x2f7a8c;                       // skärpet
    if (j > 30) c = mul(c, 0.86);
    return c;
  });
  P.line(wx + 24, wy + 23, wx + 23, wy + 30, 0x2f7a8c); P.line(wx + 26, wy + 23, wx + 26, wy + 29, 0x2f7a8c);
  P.darken(wx + 28, wy + 12, 3, 30, 0.85);
  // resväskan och hattasken på toppen
  P.area(wx + 3, wy - 15, 24, 10, (X, Y, i, j) => {
    if (i === 0 || j === 0 || i === 23 || j === 9) return 0x3a2414;
    let c = jit(0xa0603a, X, Y, 37, 0.06); if (j === 1) c = 0xc48d6a; if (j === 8 || i === 22) c = 0x6a3a22;
    if (i === 6 || i === 17) c = j === 1 ? 0xd9ab79 : 0x5e3d25;
    if (j === 4 && (i === 6 || i === 17)) c = 0xf2c14e;
    return c;
  });
  P.rect(wx + 11, wy - 17, 8, 2, 0x3a2414); P.hl(wx + 12, wy - 17, 6, 0x6a3a22);
  P.rect(wx + 9, wy - 12, 4, 3, 0xfffaf0); P.px(wx + 10, wy - 11, 0xe0645a);   // lappen
  P.area(wx + 27, wy - 13, 12, 8, (X, Y, i, j) => (i === 0 || i === 11 || j === 7 ? 0x7a2e30 : j < 2 ? (j ? 0xf2a7b8 : 0xfde0e6) : ((i >> 1) & 1 ? 0xfffaf0 : 0xf2a7b8)));
  P.hl(wx + 27, wy - 11, 12, 0xc96f87);

  // ---- fönstret mot hamnen ----
  const fx = 54, fy = 24, fw = 36, fh = 44, fr = 0xfffaf0;
  harbour(P, fx, fy, fw, fh);
  P.line(fx + 3, fy + fh - 4, fx + 11, fy + 3, WHITE, 0.3); P.line(fx + 6, fy + fh - 4, fx + 14, fy + 3, WHITE, 0.18);
  bar(P, fx - 3, fy - 3, fw + 6, 3, fr); bar(P, fx - 3, fy + fh, fw + 6, 3, fr); bar(P, fx - 3, fy, 3, fh, fr); bar(P, fx + fw, fy, 3, fh, fr);
  bar(P, fx + (fw >> 1) - 1, fy, 2, fh, fr); bar(P, fx, fy + 18, fw, 2, fr);
  P.area(fx - 6, fy + fh + 3, fw + 12, 3, (X, Y, i, j) => (j === 0 ? WHITE : j === 2 ? mul(fr, 0.6) : mul(fr, 0.92)));
  P.darken(fx - 5, fy + fh + 6, fw + 11, 2, 0.8);
  // fönsterbrädan: en kaktus och en snäcka
  P.rect(fx - 3, fy + fh - 1, 6, 4, 0xd06a4a); P.hl(fx - 3, fy + fh - 1, 6, 0xe8987a); P.vl(fx + 2, fy + fh, 3, 0x8a4430);
  K.leaves(P, fx, fy + fh - 4, 2.6, 3.4, 12, 0x265c47, 0x3f8f6e, 0x7cc05a, 0.9); P.px(fx, fy + fh - 7, 0xf2a7b8);
  P.oval(fx + fw + 1, fy + fh + 1, 3, 2, (X, Y, t) => (t > 0.8 ? 0xc96f87 : (X & 1) ? 0xffd8ca : 0xf79a86));

  // ---- gardinerna (trasigt: stången har lossnat i ena änden och gardinen hänger snett) ----
  const rx0 = fx - 10, rx1 = fx + fw + 10, cc = deco ? 0xf2a7b8 : 0xc8aaa2;
  const rail = (X) => (broken.has('curtain') ? 18 + (X - rx0) * (13 / (rx1 - rx0)) : 18);
  curtain(P, rx0, 13, (X) => rail(X) + 2, broken.has('curtain') ? 92 : 90, broken.has('curtain') ? 0 : 58, false, cc, 1);
  if (broken.has('curtain')) {
    // högra gardinen har glidit av stången och ligger i en hög på byrån
    curtain(P, rx1 - 14, 14, (X) => rail(X) + 2 + (X - rx1 + 14) * 1.4, 88, 0, true, cc, 2);
    P.oval(rx1 - 7, 90, 10, 4, (X, Y, t) => { let c = Math.sin(X * 0.9 + Y) > 0.3 ? mix(cc, WHITE, 0.2) : cc; if (t > 0.85) c = mul(cc, 0.6); return jit(c, X, Y, 3, 0.05); });
  } else curtain(P, rx1 - 13, 13, (X) => rail(X) + 2, 90, 58, true, cc, 2);
  // gardinkappan och stången
  P.line(rx0 - 2, rail(rx0 - 2), rx1 + 2, rail(rx1 + 2), 0xb08a34, 1, 1); P.line(rx0 - 2, rail(rx0 - 2) + 1, rx1 + 2, rail(rx1 + 2) + 1, 0x7a5c1e);
  P.line(rx0 - 2, rail(rx0 - 2) - 1, rx1 + 2, rail(rx1 + 2) - 1, 0xfff0a8);
  for (const [ex, ey] of [[rx0 - 3, rail(rx0 - 3)], [rx1 + 3, rail(rx1 + 3)]]) P.oval(ex, ey, 2, 2, (X, Y, t) => (t > 0.7 ? 0x7a5c1e : X < ex && Y < ey ? 0xfff0a8 : 0xd4b050));
  P.rect(rx0, 16, 2, 3, 0x7a5c1e); if (!broken.has('curtain')) P.rect(rx1 - 2, 16, 2, 3, 0x7a5c1e); else P.line(rx1 - 1, 16, rx1 + 1, 21, 0x7a5c1e);

  // ---- byrån under fönstret: spegel, smyckeskrin och parfym ----
  const dx0 = 48, dy0 = 95, dw = 48, paintC = deco ? 0xf3e6cd : 0xd9ccb2;
  K.cabinet(P, dx0, dy0, dw, 19, paintC, { paint: true, top: 0xb5835a });
  K.panelIn(P, dx0 + 3, dy0 + 3, 20, 6, paintC); K.panelIn(P, dx0 + 25, dy0 + 3, 20, 6, paintC); K.panelIn(P, dx0 + 3, dy0 + 10, 42, 6, paintC);
  for (const [kx, ky] of [[dx0 + 12, dy0 + 5], [dx0 + 34, dy0 + 5], [dx0 + 12, dy0 + 12], [dx0 + 34, dy0 + 12]]) K.knob(P, kx, ky, 0xd4b050);
  for (const lx of [dx0 + 2, dx0 + dw - 5]) { P.rect(lx, dy0 + 19, 3, 4, mul(0xb5835a, 0.6)); P.px(lx, dy0 + 19, 0xd9ab79); }
  K.shadow(P, dx0 + dw / 2, 118, 26, 2);
  // spegeln på fot
  P.rect(70, 89, 6, 3, 0xb08a34); P.vl(72, 86, 4, 0xb08a34); P.vl(73, 86, 4, 0x7a5c1e);
  P.oval(73, 80, 6, 7, (X, Y, t) => (t > 0.78 ? (X < 73 ? 0xf0d27a : 0x9a7428) : (X - Y) % 7 === 0 && X < 74 ? WHITE : qmix(0xd6f2f0, 0x8fb8c0, (Y - 74) / 12, X, Y, 3)));
  // smyckeskrinet
  P.area(51, 87, 9, 5, (X, Y, i, j) => (j === 0 ? 0xc96f87 : i === 8 || j === 4 ? 0x7a2e30 : jit(0xa83f44, X, Y, 38, 0.05))); P.px(55, 89, 0xf2c14e);
  P.px(53, 86, 0xfffaf0); P.px(54, 86, 0xc8ecea); P.px(57, 86, 0xfffaf0);   // pärlor
  // parfymflaskorna
  P.rect(79, 86, 4, 6, 0xc4b6e6); P.vl(79, 86, 6, 0xece6f8); P.rect(80, 84, 2, 2, 0xd4b050);
  P.rect(84, 88, 3, 4, 0xf2a7b8); P.vl(84, 88, 4, WHITE); P.px(85, 87, 0xd4b050);
  P.oval(89, 90, 2, 2, (X, Y, t) => (t > 0.7 ? 0x6dbf98 : 0xa8dcc0)); P.px(89, 87, 0xe0645a); P.px(88, 88, 0xe0645a);

  // ---- nattduksbordet med lampa, klocka och böcker ----
  const nx = 108, ny = 97, nw = 20, nwood = 0x8a5d3b;
  P.darken(nx + nw, ny, 2, 21, 0.85);
  K.cabinet(P, nx, ny, nw, 15, nwood, { top: true });
  K.panelIn(P, nx + 3, ny + 2, 14, 5, nwood); K.knob(P, nx + 9, ny + 4);
  P.rect(nx + 3, ny + 9, 14, 5, 0x3a2414); K.books(P, nx + 3, nx + 17, ny + 14, 11, 5);
  P.rect(nx + 1, ny + 15, 3, 6, mul(nwood, 0.6)); P.rect(nx + nw - 4, ny + 15, 3, 6, mul(nwood, 0.5));
  K.shadow(P, nx + nw / 2, 118, 12, 2);
  // lampan
  const lit = k.on;
  if (lit) P.ell(114, 82, 20, 16, 0xfff0b8, 0.2);
  P.area(106, 76, 16, 10, (X, Y, i, j) => (Math.abs(i - 7.5) > 4 + j * 0.4 ? null : j === 9 ? 0xc96f87 : j === 0 ? 0xc96f87 : jit(lit ? mix(0xffe8d8, 0xffe08a, j / 14) : 0xf2c8c4, X, Y, 39, 0.03)));
  P.rect(113, 86, 2, 6, 0xb08a34); P.oval(114, 93, 4, 2, (X, Y, t) => (t > 0.7 ? 0x7a5c1e : X < 114 ? 0xf0d27a : 0xd4b050));
  // väckarklockan och en bok
  P.oval(123, 90, 3, 3, (X, Y, t) => (t > 0.7 ? 0xa83f44 : t < 0.45 ? 0xfffaf0 : 0xe0645a)); P.px(123, 89, OUT); P.px(124, 90, OUT); P.px(121, 87, 0xd4b050); P.px(125, 87, 0xd4b050);
  P.rect(118, 93, 9, 2, 0x2f7a8c); P.hl(118, 93, 9, 0x4fa6b3);
  // små tavlor ovanför
  photo(P, 104, 48, 10, 12, 0xc49a3a, 'face', 41); photo(P, 117, 54, 9, 11, 0x8a5d3b, 'sampler', 42);

  // ---- tavlan ovanför sängen (trasig: hänger snett) ----
  K.painting(P, 170, 36, 30, 20, 'boat', broken.has('frame') ? 7 : 0);
  // livboj på väggen
  P.line(202, 24, 202, 28, 0x8a7a60); P.px(202, 23, 0xd4b050);
  P.ell(204, 39, 8, 8, 0x2a1c1e, 0.3, 4);
  P.oval(202, 37, 7.5, 7.5, (X, Y, t) => {
    if (t < 0.45) return null; const a = Math.atan2(Y + 0.5 - 37, X + 0.5 - 202), q = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 8) & 1;
    let c = q ? 0xe0645a : 0xfffaf0; if (t > 0.9 || t < 0.52) c = mul(c, 0.7); else if (X < 201 && Y < 36) c = mix(c, WHITE, 0.3);
    return jit(c, X, Y, 52, 0.04);
  });
  for (const a of [0.8, 2.4, 3.9, 5.5]) P.px(202 + Math.cos(a) * 7, 37 + Math.sin(a) * 7, 0xc9b38f);

  // ---- sängen: gavel, kuddar, lapptäcke ----
  const bwd = 0xb5835a, bcx = 170;
  // gaveln med båge
  P.area(136, 50, 68, 54, (X, Y, i, j) => {
    const dx = (X + 0.5 - bcx) / 34, top = 50 + dx * dx * 12; if (Y < top) return null;
    const e = Y - top;
    if (e < 1) return mix(bwd, WHITE, 0.4);
    if (e < 4) return woodPx(X, Y, e < 2 ? mix(bwd, WHITE, 0.12) : bwd, 43, { h: true });
    if (e < 5) return mul(bwd, 0.6);
    // insatt fält med spjälor
    const sp = (i - 4) % 7;
    let c = woodPx(X, Y, mul(bwd, 0.9), 44);
    if (sp === 0) c = mix(c, WHITE, 0.2); else if (sp === 5) c = mul(c, 0.7); else if (sp === 6) c = mul(c, 0.55);
    return c;
  });
  P.darken(204, 64, 3, 40, 0.8);
  // stolparna med knoppar
  for (const px of [132, 204]) {
    P.area(px, 52, 5, 50, (X, Y, i) => (i === 0 ? mix(bwd, WHITE, 0.3) : i === 4 ? mul(bwd, 0.5) : woodPx(X, Y, bwd, 45)));
    P.oval(px + 2.5, 50, 3.5, 3.5, (X, Y, t) => (t > 0.8 ? mul(bwd, 0.45) : X < px + 2 && Y < 50 ? 0xf0d0a8 : bwd));
  }
  // kuddarna
  for (const [cx, cy] of [[152, 96], [188, 96]]) P.oval(cx, cy, 16, 6.5, (X, Y, t) => {
    if (t > 0.9) return 0xb4aea4; let c = 0xfffaf0; const l = (X - cx) / 16 + (Y - cy) / 6.5;
    if (l > 0.6) c = 0xd8d2c8; else if (l > 0.1) c = 0xece6dc; else if (l < -0.9) c = WHITE;
    if (Math.abs(X - cx) < 1 && Y > cy) c = 0xd8d2c8; return jit(c, X, Y, 46, 0.03);
  });
  // liten hjärtkudde framför
  P.map(164, 93, ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], { '#': deco ? 0xe0645a : 0xb07a70, '.': null });
  P.px(165, 94, 0xf79a86); P.px(166, 94, 0xf79a86);
  // täcket ovanifrån: lakan vikt över, lapptäcke i perspektiv, en virkad filt vid fotändan
  const qy0 = 101, qy1 = 125, lx = (Y) => 136 - (Y - qy0) * 0.25, rxe = (Y) => 204 + (Y - qy0) * 0.25;
  const patch = deco ? [0xf79a86, 0xfffaf0, 0x8fd0d3, 0xffe08a, 0x6dbf98, 0xf2a7b8, 0x4fa6b3] : [0xc9a89a, 0xe6dccb, 0xa8bcb6, 0xd6c49a, 0xa6b89a, 0xcfaaa8, 0x8aa6a8];
  for (let Y = qy0; Y < qy1; Y++) {
    const a = lx(Y), b = rxe(Y);
    for (let X = Math.floor(a); X <= b; X++) {
      const u = (X - a) / (b - a), v = (Y - qy0) / (qy1 - qy0);
      let c;
      if (Y < qy0 + 4) { c = Y === qy0 ? WHITE : Y === qy0 + 3 ? 0xc8c2b8 : 0xf4efe6; if ((X + 400) % 4 === 0 && Y === qy0 + 2) c = 0x8fd0d3; }
      else {
        const vv = (Y - qy0 - 4) / (qy1 - qy0 - 4), row = Math.floor(Math.pow(vv, 0.85) * 4), col = Math.floor(u * 7);
        const seam = Math.floor(Math.pow((Y + 1 - qy0 - 4) / (qy1 - qy0 - 4), 0.85) * 4) !== row || Math.floor(((X + 1 - a) / (b - a)) * 7) !== col;
        c = patch[(col * 3 + row * 5 + (hash(col, row, 47) * 3 | 0)) % patch.length];
        if (hash(col, row, 48) > 0.55 && (X + Y) % 3 === 0) c = mix(c, WHITE, 0.4);      // mönster i lapparna
        if (seam) c = mul(c, 0.78);
        c = fabricPx(X, Y, c, 49);
        if (Y >= 114 && Y <= 119 && u > 0.08 && u < 0.92) { c = jit((X + Y) % 3 ? 0xf2c14e : 0xd9a040, X, Y, 50, 0.05); if (Y === 114) c = 0xffe08a; if (Y === 119) c = 0xa07020; }   // virkad filt
      }
      c = mix(c, 0x2a1c1e, clamp((X - b + 6) / 6, 0, 1) * 0.15 + v * 0.04);
      if (X <= a + 0.6) c = mix(c, WHITE, 0.15);
      P.px(X, Y, c);
    }
  }
  // täcket faller ner framtill med vågig kant
  P.area(129, qy1, 84, 11, (X, Y, i, j) => {
    const bot = 9 + Math.round(Math.sin(i * 0.5) * 1.2); if (j > bot) return null;
    let c = patch[(Math.floor(i / 12) * 3 + 4) % patch.length];
    const f = Math.sin(i * 0.5); if (f > 0.5) c = mix(c, WHITE, 0.15); else if (f < -0.5) c = mul(c, 0.78);
    if (j === 0) c = mix(c, WHITE, 0.3); if (j === bot) c = mul(c, 0.6);
    if (j >= bot - 2 && j < bot) c = mix(c, WHITE, 0.55);   // spetskanten
    return fabricPx(X, Y, mul(c, 0.94), 51);
  });
  P.ell(170, 140, 46, 4, 0x2a1c1e, 0.35, 4);
  for (const px of [130, 208]) { P.rect(px, 134, 4, 5, mul(bwd, 0.55)); P.vl(px, 134, 5, bwd); }

  // ---- höger utanför: en hög växt ----
  if (P.x1 > 222) K.plant(P, 228, 122, 1.3, 17, { pot: 0x4fa6b3 });
}

// det som rör sig: glitter på vattnet, en segelbåt långt ute och fyrens blink (ingen fyr – en boj som blinkar)
export function anim(c, t) {
  const fx = 54, fy = 24, sea = fy + 22;
  c.fillStyle = '#ffffff';
  for (let i = 0; i < 5; i++) {
    const p = (t * 0.4 + i * 0.37) % 1; if (p > 0.5) continue;
    const x = fx + 2 + ((i * 13 + Math.floor(t * 0.4 + i * 0.37) * 7) % 32), y = sea + 4 + ((i * 5) % 16);
    if (x > fx + 16 && x < fx + 20) continue;
    c.globalAlpha = p < 0.25 ? 0.9 : 0.5; c.fillRect(x, y, p < 0.15 ? 2 : 1, 1);
  }
  c.globalAlpha = 1;
  // segelbåt som glider förbi på avstånd
  const bx = fx + ((t * 1.2) % 44) - 4;
  if (bx > fx && bx < fx + 32) {
    c.fillStyle = '#fffaf0'; c.fillRect(Math.round(bx) + 1, sea + 1, 1, 2); c.fillRect(Math.round(bx), sea + 2, 1, 1);
    c.fillStyle = '#183a4a'; c.fillRect(Math.round(bx) - 1, sea + 3, 4, 1);
  }
}
