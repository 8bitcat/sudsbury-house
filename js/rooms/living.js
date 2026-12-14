// Vardagsrummet: golvuret som tickar för alla, soffan med kuddar och pläd, tavlan ovanför, den öppna spisen med
// spegel, ljusstakar och flaskskepp på spiselkransen, vedkorgen, fåtöljen, hyllan med radion, golvlampan och
// sidobordet med krukväxten. Brasan och urets pendel och visare rör sig (anim).
import * as K from './kit.js';
import { line, disc, glow, PAL } from '../gfx.js';
import { brickPx } from '../pix.js';
const { WHITE, mul, mix, jit, woodPx, hash, qmix, clamp } = K;
const WALL = K.WALL;

// saker att plocka: [sak, ställe]
export const items = [
  ['can', 'trash'], ['wrap', 'trash'], ['banana', 'trash'], ['crisps', 'trash'], ['pizza', 'trash'], ['takeaway', 'trash'],
  ['cushion', 'laundry'], ['scarf', 'laundry'], ['blanket', 'laundry'], ['sock', 'laundry'], ['mittens', 'laundry'], ['sweater', 'laundry'],
  ['yarn', 'box'], ['boat', 'box'], ['book', 'box'], ['remote', 'box'], ['cards', 'box'], ['blocks', 'box'], ['car', 'box'], ['comic', 'box'],
];
// trasigt: [typ, x, y] (samma ordning som förr: klockan, växten, tavlan)
export const fixes = [['clock', 15, 32], ['plant', 203, 84], ['frame', 60, 44]];
export const lampX = 119;
// ytor där saker kan ligga: soffans sits, spiselkransen, fåtöljen, vedkorgen, sidobordet
export const spots = [[46, 97], [72, 97], [107, 57], [133, 57], [174, 100], [153, 101], [97, 120]];

const FIRE = { x: 119, y: 108 };

// golvuret: krön med knoppar, urtavla, midja med glasruta (pendeln ritas i anim) och fot
function grandfatherClock(P, x, deco) {
  const wd = 0x6a3a22, hi = 0xa0603a, cx = x + 11;
  P.darken(x + 22, 14, 3, WALL - 14, 0.8);
  const body = (bx, by, bw, bh, s) => P.area(bx, by, bw, bh, (X, Y, i, j) => (i === 0 || j === 0 ? mix(hi, WHITE, 0.15) : i === bw - 1 || j === bh - 1 ? 0x2a1a10 : i === bw - 2 ? mul(wd, 0.7) : woodPx(X, Y, wd, s)));
  // krönet med båge och tre knoppar
  P.area(x + 1, 8, 20, 8, (X, Y, i, j) => { const d = Math.abs(i - 9.5) / 10, top = 8 + d * d * 6; if (Y < top) return null; return Y < top + 1 ? hi : j === 7 ? 0x2a1a10 : woodPx(X, Y, wd, 60); });
  for (const fx of [x + 2, cx, x + 20]) P.oval(fx, fx === cx ? 6 : 10, 1.8, 1.8, (X, Y, t) => (t > 0.7 ? 0x7a5c1e : X < fx ? 0xfff0a8 : 0xd4b050));
  body(x, 15, 22, 34, 61);
  // urtavlan
  P.oval(cx, 32, 8.5, 8.5, (X, Y, t) => {
    if (t > 0.86) return X + Y < cx + 32 ? 0xf0d27a : 0x9a7428;
    if (t > 0.78) return 0x7a5c1e;
    let c = jit(deco ? 0xf6ecd8 : 0xd8cdb8, X, Y, 62, 0.03); if (t < 0.55 && Y < 30 && deco) c = mix(c, 0x8fd0e6, 0.15);
    return c;
  });
  for (let h = 0; h < 12; h++) { const a = (h / 12) * Math.PI * 2; P.px(cx + Math.round(Math.sin(a) * 5.5), 32 - Math.round(Math.cos(a) * 5.5), h % 3 ? 0x8a7a60 : 0x2a2018); }
  P.px(cx, 32, 0x2a2018);
  // midjan med dörr och glas
  body(x + 3, 49, 16, 54, 63);
  P.area(x + 6, 53, 10, 44, (X, Y, i, j) => {
    if (i === 0 || j === 0) return 0x2a1a10; if (i === 9 || j === 43) return mix(hi, WHITE, 0.2);
    let c = qmix(0x3a2414, 0x22140c, j / 44, X, Y, 3); if ((X - Y) % 13 === 0) c = mix(c, WHITE, 0.12);
    return c;
  });
  P.vl(x + 8, 56, 12, 0x7a5c1e); P.rect(x + 7, 68, 3, 7, 0xb08a34); P.vl(x + 7, 68, 7, 0xf0d27a);   // vikterna
  P.vl(x + 14, 56, 8, 0x7a5c1e); P.rect(x + 13, 64, 3, 7, 0xb08a34); P.vl(x + 13, 64, 7, 0xf0d27a);
  // foten
  body(x, 103, 22, 14, 64);
  K.panelIn(P, x + 4, 106, 14, 8, wd);
  P.rect(x + 1, 117, 3, 2, 0x2a1a10); P.rect(x + 18, 117, 3, 2, 0x2a1a10);
  K.shadow(P, cx, 119, 13, 2);
}
// liten pläd/kudde med mönster
function cushion(P, cx, cy, w, h, a, b, seed) {
  P.area(cx - (w >> 1), cy - (h >> 1), w, h, (X, Y, i, j) => {
    const corner = (i === 0 || i === w - 1) && (j === 0 || j === h - 1); if (corner) return null;
    if (i === 0 || j === 0 || i === w - 1 || j === h - 1) return mix(mul(a, 0.5), 0x1d1b2a, 0.3);
    let c = ((i + j) % 4 < 2) !== ((i - j + 40) % 4 < 2) ? a : b;
    if (j === 1 || i === 1) c = mix(c, WHITE, 0.25); else if (j === h - 2 || i === w - 2) c = mul(c, 0.72);
    return jit(c, X, Y, seed, 0.05);
  });
}

export function paint(P, k) {
  const deco = !!k.decor.wall, broken = k.broken;
  K.wall(P, k.decor.wall, 5);
  K.wainscot(P, 84, deco ? 0x8a5d3b : 0x7d6a52, { wood: true, pw: 28 });
  K.skirting(P, deco ? 0x5e3d25 : 0x6a5a48);
  K.floor(P, 'planks', { col: 0x9a6640 });
  K.rug(P, k.decor.rug, 110, 160, 56, 17);

  // ---- vänster utanför: bokhylla ----
  if (P.x0 < -8) {
    const bx = P.x0 + 1, bw = -3 - P.x0;
    P.darken(bx + bw, 30, 2, 88, 0.82);
    K.cabinet(P, bx, 28, bw, 90, 0x6a3a22);
    for (let s = 0; s < 4; s++) { const sy = 50 + s * 22; P.rect(bx + 2, sy - 20, bw - 4, 20, 0x2a1a10); K.books(P, bx + 3, bx + bw - 3, sy, 70 + s, 16); P.hl(bx + 2, sy, bw - 4, 0xb5835a); P.hl(bx + 2, sy + 1, bw - 4, 0x3a2414); }
    K.shadow(P, bx + bw / 2, 118, bw / 2 + 2, 2);
  }

  // ---- golvuret ----
  grandfatherClock(P, 4, deco);

  // ---- tavlan ovanför soffan + en liten tavla ----
  K.painting(P, 60, 44, 32, 22, 'sea', broken.has('frame') ? -7 : 0);
  K.painting(P, 88, 46, 10, 13, 'portrait', 0, 0x8a5d3b);

  // ---- soffan med kuddar och pläd ----
  const sofa = deco ? 0x2f7a8c : 0x56787c;
  K.shadow(P, 60, 126, 32, 3, 0.4);
  K.upholstered(P, 30, 82, 60, 42, sofa, { arm: 8, cushions: 2 });
  for (let i = 0; i < 5; i++) P.px(40 + i * 10, 88, mul(sofa, 0.6));   // knappar i ryggen
  cushion(P, 43, 96, 11, 10, 0xf2c14e, 0xfffaf0, 71);
  cushion(P, 76, 96, 11, 10, 0xe0645a, 0xffd8ca, 72);
  // plädet över armstödet
  P.area(28, 86, 12, 30, (X, Y, i, j) => {
    const sl = j < 6 ? j * 0.3 : 1.8; if (i < sl || i > 11 - (j < 4 ? 2 - j * 0.5 : 0)) return null;
    let c = ((X + 400) % 6 < 2) ? 0xa83f44 : ((Y % 6) < 2 ? 0x22556a : 0xe0645a);
    if (((X + 400) % 6 < 2) && (Y % 6) < 2) c = 0x3a2a40;
    if (j === 29 && (X & 1)) return null; if (j >= 27) c = mul(c, 0.8);
    if (i > 9) c = mul(c, 0.75);
    return jit(c, X, Y, 73, 0.05);
  });

  // ---- öppna spisen: spegel, spiselkrans med pynt, stenomfattning, eldstad, härd ----
  const fx = 119;
  // spegeln med rundad topp
  P.darken(fx - 13 + 2, 30, 28, 30, 0.85);
  P.area(fx - 14, 26, 28, 32, (X, Y, i, j) => {
    const dx = X + 0.5 - fx, top = 26 + 14 - Math.sqrt(Math.max(0, 196 - dx * dx)); if (Y < top) return null;
    const e = Math.min(Y - top, i, 27 - i, 31 - j);
    if (e < 1) return 0x7a5c1e; if (e < 3) return K.BRASS[clamp(Math.round(1 + (dx + (Y - 40)) / 14), 0, 4)];
    let c = qmix(0xd6f2f0, 0x8fb8c0, (Y - 28) / 30, X, Y, 3);
    if (((X - Y + 400) % 17) < 2 && dx < 4) c = mix(c, WHITE, 0.6);
    if (Y > 48) c = mix(c, 0x8a5d3b, 0.25);   // rummet speglas
    return c;
  });
  // stenomfattningen
  const sx0 = fx - 23, sw = 46, st = deco ? 0xe6dccb : 0xbfb5a2;
  P.area(sx0, 66, sw, WALL - 66, (X, Y, i, j) => {
    const row = Math.floor(j / 6), off = row & 1 ? 5 : 0, col = Math.floor((i + off) / 10);
    let c = hash(col, row, 74) > 0.6 ? mul(st, 0.94) : st;
    if (j % 6 === 5 || (i + off) % 10 === 9) c = mul(st, 0.72); else if (j % 6 === 0) c = mix(c, WHITE, 0.3);
    if (i === 0) c = mix(st, WHITE, 0.4); if (i >= sw - 2) c = mul(st, 0.62);
    return jit(c, X, Y, 75, 0.05);
  });
  // eldstaden (rundbåge)
  const ox = fx - 13, ow = 26, otop = 80;
  P.area(ox, otop, ow, WALL - otop, (X, Y, i, j) => {
    const dx = X + 0.5 - fx, top = otop + 13 - Math.sqrt(Math.max(0, 169 - dx * dx)); if (Y < top) return null;
    if (Y < top + 1 || i === 0 || i === ow - 1) return 0x2a1a10;
    let c = brickPx(X, Y,0x6a3024, 76, { bw: 6, bh: 3, mortar: 0x3a1a14 });
    c = mix(c, 0x120c0a, clamp((104 - Y) / 22, 0, 1) * 0.75);   // sot uppåt
    return c;
  });
  // nyckelsten
  P.area(fx - 3, otop - 3, 7, 6, (X, Y, i, j) => (i - j * 0.3 < 0 || i + j * 0.3 > 6.5 ? null : j === 0 ? WHITE : i > 4 ? mul(st, 0.7) : jit(mix(st, WHITE, 0.15), X, Y, 77, 0.04)));
  // aska, ved och rost
  P.ell(fx, 114, 11, 3, deco ? 0xffb060 : 0x9a968e, deco ? 0.5 : 0.6, 4);
  for (const [lx, ly, lw] of [[fx - 9, 109, 11], [fx - 1, 108, 11], [fx - 5, 105, 10]]) {
    P.area(lx, ly, lw, 3, (X, Y, i, j) => (i === 0 || i === lw - 1 ? 0xd9ab79 : j === 0 ? 0x8a5d3b : j === 2 ? 0x3a2414 : 0x5e3d25));
    if (deco) { P.px(lx + 2, ly + 2, 0xffb060); P.px(lx + lw - 3, ly + 1, 0xf2c14e); }
  }
  for (let i = 0; i < 6; i++) P.vl(fx - 10 + i * 4, 111, 5, 0x2b2a3f); P.hl(fx - 11, 112, 23, 0x3f3d5a); P.hl(fx - 11, 115, 23, 0x2b2a3f);
  // spiselkransen
  const my = 62;
  P.area(fx - 27, my, 54, 5, (X, Y, i, j) => (j === 0 ? 0xd9ab79 : j === 4 ? 0x2a1a10 : i === 0 || i === 53 ? 0x5e3d25 : woodPx(X, Y, j === 3 ? 0x6a3a22 : 0x8a5d3b, 78, { h: true })));
  for (const kx of [sx0 + 1, sx0 + sw - 6]) { P.area(kx, my + 5, 5, 7, (X, Y, i, j) => (i > 4 - (j >> 1) && j > 2 ? null : i === 0 ? 0xb5835a : woodPx(X, Y, 0x6a3a22, 79))); }
  P.darken(fx - 26, my + 5, 52, 1, 0.75);
  // pyntet: ljusstakar, ett fotografi, flaskskeppet
  K.candlestick(P, fx - 23, my, deco); K.candlestick(P, fx + 23, my, deco);
  P.area(fx - 19, my - 9, 7, 9, (X, Y, i, j) => (i === 0 || j === 0 ? 0xf0d27a : i === 6 || j === 8 ? 0x7a5c1e : i === 1 || j === 1 || i === 5 || j === 7 ? 0xd4b050 : jit(j < 5 ? 0xc8b8a0 : 0x6a5a4a, X, Y, 80, 0.08)));
  P.rect(fx - 4, my - 6, 14, 6, 0xc8ecea, 0.55); P.hl(fx - 4, my - 6, 14, WHITE, 0.7); P.rect(fx + 10, my - 5, 2, 3, 0x8a5d3b);
  P.rect(fx - 2, my - 2, 10, 1, 0x2f7a8c); P.hl(fx - 1, my - 3, 8, 0x5e3d25); P.vl(fx + 3, my - 6, 3, 0x5e3d25); P.rect(fx + 1, my - 5, 2, 2, WHITE); P.rect(fx + 4, my - 5, 2, 2, WHITE);
  P.rect(fx - 5, my - 2, 16, 2, 0x3a2414);
  // härden
  P.area(fx - 29, WALL, 58, 8, (X, Y, i, j) => (j === 0 ? mix(st, WHITE, 0.4) : j === 7 ? mul(st, 0.5) : i === 0 ? mix(st, WHITE, 0.2) : i === 57 ? mul(st, 0.6) : jit(mul(st, j < 3 ? 0.95 : 0.86), X, Y, 81, 0.06)));
  P.darken(fx - 28, WALL + 8, 58, 1, 0.7);
  if (deco) K.lightPool(P, fx, 136, 46, 12, 0.16, 0xffc070);   // brasans sken på golvet

  // ---- ratten från en gammal skuta på väggen ----
  const rwx = 167, rwy = 32;
  P.ell(rwx + 2, rwy + 2, 13, 13, 0x1d1b2a, 0.22, 4);
  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2 + 0.2, ex = rwx + Math.cos(a) * 13, ey = rwy + Math.sin(a) * 13;
    P.line(rwx, rwy, ex, ey, 0x6a3a22, 1, 2);
    P.line(rwx + Math.cos(a) * 9, rwy + Math.sin(a) * 9 - 1, rwx + Math.cos(a) * 10, rwy + Math.sin(a) * 10 - 1, 0xb5835a);
    P.oval(ex, ey, 1.6, 1.6, (X, Y, t) => (t > 0.7 ? 0x3a2414 : X < ex && Y < ey ? 0xd9ab79 : 0x8a5d3b));
  }
  P.oval(rwx, rwy, 9, 9, (X, Y, t) => (t < 0.72 ? null : t > 0.92 ? 0x3a2414 : X + Y < rwx + rwy ? 0xd9ab79 : woodPx(X, Y, 0x8a5d3b, 88)));
  P.oval(rwx, rwy, 3, 3, (X, Y, t) => (t > 0.7 ? 0x7a5c1e : X < rwx && Y < rwy ? 0xfff0a8 : 0xd4b050));

  // ---- vedkorgen med eldgaffel ----
  const bkx = 145;
  P.line(bkx + 10, 92, bkx + 4, 116, 0x2b2a3f); P.oval(bkx + 10, 91, 1.5, 1.5, 0xd4b050);
  for (let i = 0; i < 4; i++) P.oval(bkx + 3 + i * 3, 105 - (i & 1), 2, 2, (X, Y, t) => (t > 0.7 ? 0x5e3d25 : t < 0.35 ? 0xd9ab79 : 0xb5835a));
  P.area(bkx, 106, 15, 13, (X, Y, i, j) => {
    if (j === 0) return 0xd9a040; if (i === 0 && j > 0) return 0xc48d2b;
    let c = ((X + (Y >> 1)) & 1) ? 0xb07a30 : 0x8a5d24; if (j % 3 === 0) c = mix(c, 0xffe08a, 0.25); if (i === 14 || j === 12) c = mul(c, 0.6);
    return jit(c, X, Y, 82, 0.05);
  });
  K.shadow(P, bkx + 7, 119, 9, 2);

  // ---- hyllan med radion och böcker ----
  K.wallShelf(P, 151, 66, 30, 0x6a3a22);
  P.area(154, 53, 15, 13, (X, Y, i, j) => {
    const r = j < 4 ? 4 - Math.sqrt(16 - (j - 4) * (j - 4)) : 0; if (i < r || i > 14 - r) return null;
    if (i === Math.ceil(r) || j === 0) return 0xd9ab79; if (i === Math.floor(14 - r) || j === 12) return 0x3a2414;
    if (i > 2 && i < 12 && j > 2 && j < 8) return (X + Y) % 2 ? 0xd9c29a : 0xb5a07a;   // högtalarduken
    if (j === 9 && i > 2 && i < 12) return 0xfff0c0;
    return woodPx(X, Y, 0x8a5d3b, 83);
  });
  P.px(157, 61, 0x2b2a3f); P.px(165, 61, 0x2b2a3f); P.px(161, 62, 0xe0645a);
  K.books(P, 171, 180, 66, 84, 11);

  // ---- golvlampan bakom fåtöljen ----
  const gl = 191;
  P.vl(gl, 54, 66, 0x7a5c1e); P.vl(gl + 1, 54, 66, 0xb08a34);
  P.area(gl - 8, 42, 18, 12, (X, Y, i, j) => (Math.abs(i - 8.5) > 4.5 + j * 0.35 ? null : j === 11 ? 0xc48d2b : j === 0 ? 0xc48d2b : (i & 3) === 0 ? mix(deco ? 0xfff0c0 : 0xe6d6b8, 0xc48d2b, 0.2) : jit(deco ? mix(0xfff4d8, 0xffe08a, j / 14) : 0xe6d6b8, X, Y, 85, 0.03)));
  if (deco) P.ell(gl, 56, 18, 16, 0xfff0b8, 0.18);
  P.oval(gl + 0.5, 120, 5, 1.6, (X, Y, t) => (t > 0.7 ? 0x5a4214 : 0xb08a34));

  // ---- fåtöljen ----
  const ac = deco ? 0xe0645a : 0xb0746a;
  K.shadow(P, 174, 128, 17, 3, 0.4);
  K.upholstered(P, 159, 88, 30, 37, ac, { arm: 6, cushions: 1 });
  cushion(P, 174, 100, 10, 8, 0x8fd0d3, 0xfffaf0, 86);

  // ---- sidobordet med krukväxten (trasig: torr och hängig) ----
  const tx = 194, tw = 18;
  K.tableTop(P, tx, 99, tw, 3, 0x6a3a22, { cloth: deco ? 0xfffaf0 : 0xd8cdb8 });
  P.area(tx + 1, 104, tw - 2, 4, (X, Y, i, j) => (j === 3 || i % 3 === 1 ? null : jit(deco ? 0xfffaf0 : 0xd8cdb8, X, Y, 87, 0.04)));   // dukens spets
  K.leg(P, tx + 2, 104, 15, 0x6a3a22, 2); K.leg(P, tx + tw - 4, 104, 15, 0x6a3a22, 2); P.hl(tx + 3, 113, tw - 6, 0x5e3d25);
  K.shadow(P, tx + tw / 2, 119, 11, 2);
  K.plant(P, 203, 99, 1, 31, { dry: broken.has('plant'), pot: 0x4fa6b3, flowers: deco ? 0xf2a7b8 : 0 });

  // ---- höger utanför: grammofon på ett skåp ----
  if (P.x1 > 224) {
    const gx = 218;
    K.cabinet(P, gx, 100, 20, 18, 0x8a5d3b, { top: true }); K.panelIn(P, gx + 3, 103, 14, 12, 0x8a5d3b); K.knob(P, gx + 14, 108);
    K.shadow(P, gx + 10, 118, 12, 2);
    P.rect(gx + 4, 92, 12, 5, 0x5e3d25); P.hl(gx + 4, 92, 12, 0xb5835a); P.oval(gx + 10, 91, 5, 1.2, 0x2b2a3f);
    P.line(gx + 13, 91, gx + 14, 82, 0xb08a34);
    P.oval(gx + 15, 76, 6, 7, (X, Y, t) => (t > 0.85 ? 0x7a5c1e : t < 0.4 ? 0x5a4214 : X < gx + 14 ? 0xf0d27a : 0xd4b050));
  }
}

// det som rör sig: brasan (när rummet är inrett), urets pendel och visare (stilla när klockan är trasig)
export function anim(c, t, k) {
  if (k.decor.wall) {
    const { x, y } = FIRE;
    glow(c, x, y - 4, 28, PAL.coral1, 1.1 + Math.sin(t * 7) * 0.15);
    // lågor: smala uppåt, vajar lite; yttre röd, mitten korall, kärnan gul
    const flame = (fx, by, h, w, col, sw) => {
      c.fillStyle = col;
      for (let s = 0; s < 3; s++) {
        const ww = Math.max(1, Math.round(w * (1 - s * 0.36))), hh = Math.max(1, Math.round(h * (s === 2 ? 0.3 : 0.35))), yy = by - Math.round(h * (s * 0.35)) - hh;
        c.fillRect(Math.round(fx - ww / 2 + sw * s * 0.6), yy, ww, hh);
      }
    };
    for (let i = 0; i < 4; i++) {
      const fx = x - 7 + i * 5, h = 13 + Math.sin(t * 9 + i * 2.1) * 3 + Math.sin(t * 14 + i) * 1.4 - Math.abs(i - 1.5) * 2.5, sw = Math.sin(t * 6 + i * 1.7);
      flame(fx, y + 1, h, 6, PAL.coral3, sw);
      flame(fx, y + 1, h * 0.75, 4, PAL.coral1, sw);
      flame(fx, y + 1, h * 0.42, 2, PAL.butter1, sw * 0.5);
    }
    c.fillStyle = PAL.butter0; for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1; c.fillRect(Math.round(x - 6 + i * 6 + Math.sin(t * 3 + i) * 2), Math.round(y - 10 - q * 14), 1, 1); }
  }
  // golvuret: pendeln i glasrutan och visarna
  const stop = k.broken.has('clock'), cx = 15, a = stop ? 0.15 : Math.sin(t * 3.2) * 0.12;
  const bx = cx + 0.5 + Math.sin(a) * 30, by = 54 + Math.cos(a) * 30;
  line(c, cx, 54, bx, by, PAL.butter3, 1);
  disc(c, bx, by, 3, PAL.butter3); disc(c, bx - 0.5, by - 0.5, 2, PAL.butter2); c.fillStyle = PAL.butter0; c.fillRect(Math.round(bx - 1), Math.round(by - 2), 1, 1);
  const m = stop ? 1.1 : t * 0.35, hr = stop ? 5.2 : t * 0.03;
  line(c, cx, 32, cx + Math.sin(m) * 6, 32 - Math.cos(m) * 6, PAL.ink0, 1);
  line(c, cx, 32, cx + Math.sin(hr) * 4, 32 - Math.cos(hr) * 4, PAL.ink0, 1);
}
