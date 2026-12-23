// Husvyns målning: Sudsbury House i genomskärning vid havet, målat per pixel som rummen (Cafe Tycoons stil:
// 3–4 toner per färg, ljus uppifrån vänster, lätt brus, kontaktskuggor) och sparat som EN bild. Den målas om
// bara när storleken eller rummens lås ändras; det som rör sig (rök, måsar, glitter, båten) ritar house.js.
// Allt i innehållets koordinater: x = skärmens x, y = 0 vid hyrespanelens överkant.
import { Pix, WHITE, mul, mix, hash, bayer, jit, qmix, clamp, woodPx, brickPx, leaves } from './pix.js';

const INK = 0x2a1c1e;
export const SKY_TOP = '#5aaed8', SEA_DEEP = '#2a6e86';
const SKY0 = 0x5aaed8, SKY1 = 0xd4f0ee;
// fasadens panel (havsgrön) och vita knutar
const CL = { hi: 0xd6efe9, base: 0xb0dbd3, mid: 0x9ccbc4, lo: 0x6fa3a5 };

let cache = { key: '', art: null };

// L: { W, hx, hw, cw, ch, floorH, RY, FY0, GY, signW, rooms: [{ x, y, st: 'L'|'N'|'O', v }] }
export function houseArt(L) {
  const key = JSON.stringify(L);
  if (cache.key === key) return cache.art;
  const g = geo(L), H = L.SB + L.ch + 52;
  const P = new Pix(L.W, H);
  sky(P, L, g);
  chimney(P, L, g);
  roof(P, L, g);
  dormer(P, L, g);
  sign(P, L, g);
  facade(P, L, g);
  for (const r of L.rooms) if (!r.out) opening(P, L, r);
  ground(P, L, g, H);
  seaside(P, L, g);
  for (const r of L.rooms) if (r.pw) plaque(P, Math.round(r.x + L.cw / 2 - r.pw / 2), r.y + L.ch + 3, r.pw, 12, r.st === 'L');
  cache = { key, art: { cv: P.flush(), H, chim: g.chim, S0: g.S0, boat: g.boat, lamp: g.lamp, glints: g.glints, cx: g.cx } };
  return cache.art;
}

function geo(L) {
  const cx = L.hx + L.hw / 2, halfW = L.hw / 2 + 6, yb = L.FY0 - 4;
  const slopeY = (x) => L.RY + (Math.abs(x + 0.5 - cx) / halfW) * (yb - L.RY);
  const S0 = L.GY + 38;
  const glints = [];
  for (let i = 0; i < 20; i++) glints.push([Math.round(4 + hash(i, 1, 501) * (L.W - 8)), i < 13 ? Math.round(S0 + 6 + hash(i, 2, 501) * 60) : Math.round(L.SB + L.ch + 30 + hash(i, 2, 501) * 18)]);
  return {
    cx, halfW, yb, slopeY, S0, G1: L.GY + 31, HZ: L.GY - Math.round(L.floorH * 0.55),
    sun: [Math.max(18, L.hx + 22), L.RY + 11], chim: [0, 0], boat: [Math.round(cx) + 12, S0 + 9], glints,
  };
}

// ---------- himlen ----------
function sky(P, L, g) {
  const top = L.FY0 + 20, [sx, sy] = g.sun;
  P.area(0, 0, L.W, g.HZ, (X, Y) => {
    const f = Y < top ? (Y / top) * 0.7 : 0.7 + 0.3 * clamp((Y - top) / Math.max(1, g.HZ - top), 0, 1);
    let c = qmix(SKY0, SKY1, f, X, Y, 7);
    const d = Math.hypot(X + 0.5 - sx, Y + 0.5 - sy);
    if (d < 4) c = d < 2.6 ? 0xfffbe8 : 0xfff2b8;
    else if (d < 5.5) c = 0xffe08a;
    else if (d < 9) c = mix(c, 0xfff4c9, 0.5); else if (d < 13) c = mix(c, 0xfff4c9, 0.24); else if (d < 18) c = mix(c, 0xfff4c9, 0.1);
    return c;
  });
  // moln (de lägre syns bara på breda skärmar, bredvid huset)
  for (const [cx, cy, s] of [[L.hx + L.hw - 10, L.RY + 36, 0.7], [L.hx + 62, L.RY + 4, 0.6], [L.hx + L.hw - 54, L.RY - 2, 0.5], [sx + 22, L.RY + 30, 0.75], [L.hx - 26, L.FY0 + 70, 1.1], [L.W - 12, L.FY0 + 150, 1], [10, L.FY0 + 250, 0.9]]) cloud(P, cx, cy, s);
  // havet bakom huset (horisonten i höjd med bottenvåningen), en udde med fyr långt bort
  P.area(0, g.HZ, L.W, L.GY + 3 - g.HZ, (X, Y) => {
    if (Y === g.HZ) return 0x4f8fa0;
    let c = qmix(0x2f7f98, 0x5aaebb, (Y - g.HZ) / (L.GY - g.HZ), X, Y, 3);
    if (hash(X >> 2, Y, 7) > 0.88) c = mix(c, 0xc8ecea, 0.45);
    return c;
  });
  const hh = (X) => 9 - X * 0.12 + Math.sin(X * 0.4) * 0.8;
  P.area(0, g.HZ - 10, 70, 10, (X, Y) => { const t = g.HZ - hh(X); if (Y < t) return null; return Y < t + 1 ? 0x7cbf6a : jit(Y < t + 3 ? 0x4f8a5a : 0x3f6f52, X, Y, 12, 0.08); });
  const lx = L.hx - 20;
  if (lx > 3) { P.rect(lx, g.HZ - 17, 3, 9, 0xfffaf0); P.vl(lx + 2, g.HZ - 17, 9, 0xd8d0c0); P.hl(lx, g.HZ - 14, 3, 0xe0645a); P.hl(lx, g.HZ - 11, 3, 0xe0645a); P.rect(lx, g.HZ - 19, 3, 2, 0xffe08a); P.hl(lx - 1, g.HZ - 20, 5, 0xa83f44); }
}
function cloud(P, cx, cy, s) {
  const B = [[-10, 1, 8, 4], [-3, -2, 8, 6], [6, -1, 7, 5], [13, 1, 6, 3.5], [0, 2, 15, 3.5]].map(([x, y, rx, ry]) => [cx + x * s, cy + y * s, rx * s, ry * s]);
  const bot = cy + 3.5 * s, top = cy - 8 * s;
  P.area(Math.floor(cx - 26 * s), Math.floor(top), Math.ceil(46 * s), Math.ceil(12 * s), (X, Y) => {
    if (Y > bot) return null;
    if (!B.some(([bx, by, rx, ry]) => Math.hypot((X + 0.5 - bx) / rx, (Y + 0.5 - by) / ry) < 1)) return null;
    const q = (Y - top) / (bot - top) + ((X - cx) / (30 * s)) * 0.35;
    return q < 0.42 ? WHITE : q < 0.74 ? 0xeaf6f8 : 0xc4dfea;
  });
}

// ---------- taket ----------
function chimney(P, L, g) {
  const chx = Math.round(g.cx + g.halfW * 0.6), chw = 12, top = Math.round(g.slopeY(chx)) - 17, bot = Math.round(g.slopeY(chx + chw)) + 3;
  P.area(chx, top, chw, bot - top, (X, Y, i) => {
    if (i === 0 || i === chw - 1) return mix(0x4a2418, INK, 0.35);
    let c = brickPx(X, Y, 0xb4583e, 61, { bw: 6, bh: 3, mortar: 0xd8c8b0 });
    if (i === 1) c = mix(c, WHITE, 0.16); else if (i >= chw - 3) c = mul(c, 0.74);
    return c;
  });
  P.area(chx - 1, top - 3, chw + 2, 3, (X, Y, i, j) => (i === 0 || i === chw + 1 ? mix(0x7d6e55, INK, 0.3) : [0xf3ead8, 0xcfc4ad, 0x7d6e55][j]));
  for (const px of [chx + 2, chx + 7]) {
    P.area(px, top - 8, 4, 5, (X, Y, i, j) => (j === 0 ? (i === 3 ? 0x8a4a30 : 0xe8906a) : i === 0 ? 0xe08a62 : i === 3 ? 0x8a4a30 : jit(0xc8704a, X, Y, 9, 0.06)));
    P.hl(px, top - 9, 4, 0x3a2414);
  }
  g.chim = [chx + 4, top - 10];
  g.chimR = [chx, chw];
}
function tile(X, Y, base, row, seed) {
  const j = (Y - row.y0) & 3, off = (row.n & 1) * 3, xx = X + off + 600, i = xx % 6, id = Math.floor(xx / 6);
  let c = base;
  const h = hash(id, row.n, seed);
  if (h > 0.86) c = mix(c, 0xf09a6a, 0.28); else if (h < 0.14) c = mul(c, 0.86);
  if (j === 0) c = mul(c, 0.6);
  else if (j === 1) c = mul(c, 0.84);
  else if (j === 3) c = i === 0 || i === 5 ? mul(c, 0.55) : mix(c, WHITE, 0.2);
  if (j > 0 && j < 3) { if (i === 5) c = mul(c, 0.82); else if (i === 0) c = mix(c, WHITE, 0.08); }
  if (hash(id, row.n, seed + 4) > 0.95 && j >= 2) c = j === 3 ? 0x9aa85a : 0x6f8040; // lite mossa
  return jit(c, X, Y, seed, 0.06);
}
function roof(P, L, g) {
  const { cx, halfW, yb, slopeY } = g;
  P.area(Math.floor(cx - halfW), L.RY, Math.ceil(halfW * 2) + 1, yb - L.RY, (X, Y) => {
    const v = Y - slopeY(X); if (v < 0) return null;
    const left = X + 0.5 < cx;
    if (v < 3) { const k = Math.floor(v); return (left ? [0xfffaf0, 0xece2cc, 0xa89a80] : [0xf0e6d2, 0xcfc3a8, 0x8a7c62])[k]; }
    let c = tile(X, Y, left ? 0xd8674f : 0xbb5442, { y0: L.RY, n: Math.floor((Y - L.RY) / 4) }, 71);
    if (v < 4) c = mul(c, 0.62); else if (v < 5) c = mul(c, 0.82);
    // lite ljusare mot nocken, mörkare ner mot takfoten
    return mix(c, 0x2a1a20, clamp((Y - L.RY) / (yb - L.RY), 0, 1) * 0.12);
  });
  // spira på nocken
  P.rect(Math.round(cx) - 1, L.RY - 3, 2, 3, 0xb08a34); P.px(Math.round(cx) - 1, L.RY - 4, 0xfff0a8); P.px(Math.round(cx), L.RY - 4, 0xd4b050);
  // skorstenens skugga på teglet (ljuset från vänster)
  const [chx, chw] = g.chimR;
  for (let k = 0; k < 4; k++) for (let Y = Math.round(slopeY(chx + chw + k)); Y < slopeY(chx + chw) + 9 - k * 2; Y++) P.darken(chx + chw + k, Y, 1, 1, 0.72 + k * 0.06);
  // takfoten (vit vindskiva med hängränna) och skuggan den kastar på fasaden
  P.area(L.hx - 7, yb, L.hw + 14, 4, (X, Y, i, j) => (i === 0 || i === L.hw + 13 ? 0x8a7a60 : jit([0xfffaf0, 0xf1e6d0, 0xd8ccb2, 0x8a7a60][j], X, Y, 3, 0.03)));
}
function dormer(P, L, g) {
  const cx = Math.round(g.cx), top = L.FY0 - 47, base = top + 10, wb = L.FY0 - 27;
  // väggen med fönstret
  P.area(cx - 12, base, 24, wb - base, (X, Y, i, j) => {
    if (i === 0 || i === 23) return mix(CL.lo, INK, 0.35);
    return clap(X, Y - base, i === 1 ? 0.06 : i > 20 ? -0.1 : 0);
  });
  const wx = cx - 6, wy = base + 2, ww = 12, wh = 9;
  P.area(wx, wy, ww, wh, (X, Y, i, j) => {
    if (i === 0 || j === 0 || i === ww - 1 || j === wh - 1 || i === 5 || i === 6 || j === 4) return i === 0 || j === 0 ? 0xfffaf0 : j === wh - 1 || i === ww - 1 ? 0xc9bda4 : 0xf0e6d2;
    return qmix(0xfff4c9, 0xffc870, j / wh, X, Y, 3);
  });
  P.area(wx - 1, wy + wh, ww + 2, 2, (X, Y, i, j) => (j === 0 ? 0xfffaf0 : 0x9a8c72));
  // det lilla taket
  P.area(cx - 16, top, 33, 11, (X, Y) => {
    const v = Y - (top + Math.abs(X + 0.5 - (cx + 0.5)) * (10 / 16)); if (v < 0) return null;
    if (v < 2) return X < cx ? (v < 1 ? 0xfffaf0 : 0xe6dcc6) : (v < 1 ? 0xece2cc : 0xbfb398);
    return tile(X, Y, X < cx ? 0xc95c48 : 0xa84a3c, { y0: top, n: Math.floor((Y - top) / 4) + 1 }, 73);
  });
  P.hl(cx - 12, wb, 24, 0x7d6e55);
  // skugga till höger om kupan
  for (let Y = base - 2; Y < wb + 2; Y++) for (let k = 0; k < 4; k++) P.darken(cx + 12 + k, Y, 1, 1, 0.72 + k * 0.07);
}
function sign(P, L, g) {
  const sw = L.signW, sh = 16, sx = Math.round(g.cx - sw / 2), sy = L.FY0 - 25;
  P.darken(sx + 2, sy + sh, sw - 1, 2, 0.7); P.darken(sx + sw, sy + 2, 2, sh, 0.72);
  P.area(sx, sy, sw, sh, (X, Y, i, j) => {
    if (i === 0 || j === 0 || i === sw - 1 || j === sh - 1) return INK;
    if (i < 3 || j < 3 || i >= sw - 3 || j >= sh - 3) {
      if (i === 1 || j === 1) return 0xd9ab79;
      if (i === sw - 2 || j === sh - 2) return 0x5e3d25;
      return woodPx(X, Y, 0x8a5d3b, 81, { h: true });
    }
    if (i === 3 || j === 3) return 0xe6d6b8;
    return jit(0xfffaf0, X, Y, 82, 0.03);
  });
  for (const [x, y] of [[sx + 1, sy + 1], [sx + sw - 2, sy + 1], [sx + 1, sy + sh - 2], [sx + sw - 2, sy + sh - 2]]) { P.px(x, y, 0xffe08a); }
}

// ---------- fasaden ----------
// liggande panel: varje bräda 5 px, ljus underkant (läppen) och skuggstreck under
function clap(X, j, lit = 0) {
  const k = ((j % 5) + 5) % 5, row = Math.floor(j / 5);
  let c = k === 0 ? CL.lo : k === 1 ? CL.mid : k === 4 ? CL.hi : CL.base;
  if (k > 0 && (X + row * 17 + 800) % 41 === 0) c = mul(c, 0.82);
  if (lit > 0) c = mix(c, WHITE, lit); else if (lit < 0) c = mul(c, 1 + lit);
  return jit(c, X, j * 3 + 7, 91, 0.045);
}
function facade(P, L, g) {
  const { hx, hw, FY0, GY } = L;
  P.area(hx, FY0, hw, GY - FY0, (X, Y, i, j) => {
    if (i < 3) return [0xfffaf0, 0xf3ead8, 0xc9bda4][i];
    if (i >= hw - 3) return [0xf0e6d2, 0xd8ccb2, 0x9a8c72][i - (hw - 3)];
    return clap(X, j, -((i / hw) * 0.07));
  });
  // takfotens skugga
  [0.55, 0.68, 0.8, 0.9].forEach((f, k) => P.darken(hx, FY0 + k, hw, 1, f));
  // bjälklagen: under varje våning en list tvärs över fasaden
  for (let fl = 0; fl < 4; fl++) {
    const y = FY0 + (3 - fl) * L.floorH + 4 + L.ch + 1;
    P.area(hx - 1, y, hw + 2, 3, (X, Y, i, j) => (i === 0 || i === hw + 1 ? 0x8a7a60 : jit([0xfffaf0, 0xe2d4b6, 0x8e7a5c][j], X, Y, 5, 0.03)));
    P.darken(hx, y + 3, hw, 1, 0.82);
  }
}
function opening(P, L, r) {
  const { x, y } = r, w = L.cw, h = L.ch;
  // överstycke
  P.area(x - 3, y - 4, w + 6, 3, (X, Y, i, j) => (i === 0 || i === w + 5 ? 0x9a8c72 : jit([0xfffaf0, 0xf0e6d2, 0xb8ab90][j], X, Y, 6, 0.03)));
  P.box(x - 1, y - 1, w + 2, h + 2, INK);
  if (r.st === 'L') { dimRoom(P, x, y, w, h, 200 + r.v * 13, false); if (((r.v & 1) + (r.v >> 1)) & 1) curtains(P, x, y, w, h, [0x3f6a72, 0x7a4a58, 0x5a4a6a, 0x7a6a3c][(r.v >> 1) & 3], 300 + r.v); else boards(P, x, y, w, h, 400 + r.v); }
  else if (r.st === 'N') invitingRoom(P, x, y, w, h, 500 + r.v);
  else P.rect(x, y, w, h, 0x412d36);
}

// namnskylt under rummet (texten ritas ovanpå av house.js)
function plaque(P, x, y, w, h, dim) {
  P.darken(x + 1, y + h, w, 1, 0.7); P.darken(x + w, y + 1, 1, h, 0.75);
  const face = dim ? 0xd9d2c0 : 0xfffaf0;
  P.area(x, y, w, h, (X, Y, i, j) => {
    if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) return null;
    if (i === 0 || j === 0 || i === w - 1 || j === h - 1) return dim ? 0x6a6680 : 0x5e3d25;
    if (j === 1 || i === 1) return mix(face, WHITE, 0.6);
    if (j === h - 2 || i === w - 2) return mul(face, 0.86);
    return jit(face, X, Y, 95, 0.025);
  });
}

// ---------- låsta rum: mörkt och dammigt bakom brädor eller fördragna gardiner ----------
function dimRoom(P, x, y, w, h, seed, warm) {
  const wh = Math.round(h * 0.64);
  P.area(x, y, w, h, (X, Y, i, j) => {
    let c;
    if (j < wh) {
      c = warm ? qmix(0x8a6a5a, 0xc89a72, j / wh, X, Y, 4) : qmix(0x242132, 0x3a3550, j / wh, X, Y, 4);
      if ((i % 9) < 4) c = mix(c, warm ? 0xe8c49a : 0x4d4868, 0.22);
      if (j >= wh - 3) c = j === wh - 3 ? (warm ? 0xf0d8b0 : 0x4a4560) : warm ? 0x6a4a3e : 0x231f2e;
    } else {
      const jj = j - wh, row = Math.floor(jj / 3);
      c = warm ? 0x8a5d3b : 0x2e2834;
      if (jj % 3 === 0) c = mul(c, 0.72);
      if ((X + row * 11 + 400) % 23 === 0) c = mul(c, 0.7);
      c = woodPx(X, Y, c, seed + 3, { h: true, amt: 0.06 });
    }
    return jit(c, X, Y, seed, 0.05);
  });
  // ljusare fläck där en tavla har hängt, fuktfläckar
  P.area(x + Math.round(w * 0.5), y + 9, 13, 10, (X, Y, i, j) => (i === 0 || j === 0 ? null : mix(P.get(X, Y), warm ? 0xffe8c0 : 0x6a6688, 0.35)));
  if (!warm) P.ell(x + w * 0.18, y + 14, 9, 6, 0x0e0c16, 0.35);
  // möbler under lakan
  sheet(P, x + w * 0.3, y + wh + 13, w * 0.19, 17, seed, warm);
  if (!warm) sheet(P, x + w * 0.78, y + wh + 7, 7, 34, seed + 1, warm);
  if (!warm) {
    cobweb(P, x, y, 13, 1); cobweb(P, x + w - 1, y, 10, -1);
    // dammstrimma av ljus genom en springa
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = i - j * 0.55 - w * 0.1; if (d > 0 && d < 10) P.px(x + i, y + j, 0xffe6a8, 0.06); }
    for (let k = 0; k < 18; k++) P.px(x + hash(k, 1, seed) * w, y + hash(k, 2, seed) * h * 0.8, 0xd8d4e8, 0.35);
  }
}
function sheet(P, cx, by, rw, rh, seed, warm) {
  const base = warm ? 0xeee4d2 : 0x67647e, lit = warm ? 0xfffaf0 : 0x86839e, dk = warm ? 0xc4b8a2 : 0x46435a, edge = warm ? 0x9a8c72 : 0x2e2b40;
  P.ell(cx + 2, by, rw + 3, 3, 0x0e0c16, warm ? 0.3 : 0.55);
  P.area(Math.floor(cx - rw), Math.floor(by - rh), Math.ceil(rw * 2) + 1, Math.ceil(rh), (X, Y) => {
    const u = (X + 0.5 - cx) / rw, v = (Y + 0.5 - (by - rh)) / rh;
    if (Math.abs(u) > 1) return null;
    const dome = (1 - Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), rh > 24 ? 2 : 3.5)), rh > 24 ? 0.5 : 0.3)) * (rh > 24 ? 0.55 : 0.7);
    if (v < dome) return null;
    if (v > 0.93 && Math.sin(X * 0.9 + seed) > 0.6) return null;
    if (v - dome < 0.07 || Math.abs(u) > 0.94) return edge;
    let c = base;
    const l = -u * 0.6 - (1 - v) * 0.5;
    if (l > 0.25) c = lit; else if (l < -0.45) c = dk;
    if (v > 0.5 && Math.sin(u * 10 + seed) > 0.75) c = dk;
    return jit(c, X, Y, seed, 0.05);
  });
}
function cobweb(P, x, y, r, dir) {
  const col = 0xc8c6dc, pts = (rr) => [0, 1, 2, 3, 4].map((k) => { const a = (k / 4) * Math.PI / 2; return [x + dir * Math.cos(a) * rr, y + Math.sin(a) * rr]; });
  for (const [ex, ey] of pts(r)) P.line(x, y, ex, ey, col, 0.4);
  for (const f of [0.4, 0.7, 1]) {
    const p = pts(r * f);
    for (let k = 0; k < 4; k++) { const mx = (p[k][0] + p[k + 1][0]) / 2 - dir * f * 1.2, my = (p[k][1] + p[k + 1][1]) / 2 - f * 1.2; P.line(p[k][0], p[k][1], mx, my, col, 0.4); P.line(mx, my, p[k + 1][0], p[k + 1][1], col, 0.4); }
  }
}
function plank(P, x0, y0, x1, y1, th, col, seed) {
  const len = x1 - x0, yAt = (X) => Math.round(y0 + (y1 - y0) * ((X - x0) / len));
  for (let X = x0; X <= x1; X++) { const yc = yAt(X); P.darken(X + 1, yc + th, 1, 1, 0.5); P.darken(X + 1, yc + th + 1, 1, 1, 0.72); }
  for (let X = x0; X <= x1; X++) {
    const yc = yAt(X);
    for (let j = 0; j < th; j++) {
      let c = woodPx(X, j * 3 + seed * 5, col, seed, { h: true, amt: 0.1 });
      if (j === 0) c = mix(c, WHITE, 0.3); else if (j === 1) c = mix(c, WHITE, 0.1); else if (j === th - 1) c = mul(c, 0.5); else if (j === th - 2) c = mul(c, 0.8);
      if (X === x0 || X === x1) c = mul(c, 0.62);
      if (hash(X >> 3, j, seed) > 0.93 && j > 1 && j < th - 2) c = mul(c, 0.75);
      P.px(X, yc + j, c);
    }
  }
  for (const nx of [x0 + 2, x1 - 3]) { const ny = yAt(nx) + (th >> 1) - 1; P.px(nx, ny, 0xd8d4e0); P.px(nx + 1, ny, 0x6a6470); P.px(nx, ny + 1, 0x4a4450); P.px(nx + 1, ny + 1, 0x2e2a36); }
}
function boards(P, x, y, w, h, seed) {
  plank(P, x - 3, y + Math.round(h * 0.16), x + w + 2, y + Math.round(h * 0.16) + 4, 7, 0x9c805e, seed);
  plank(P, x - 3, y + Math.round(h * 0.5) - 1, x + w + 2, y + Math.round(h * 0.5) - 5, 8, 0x8a6e50, seed + 1);
  plank(P, x - 3, y + Math.round(h * 0.78), x + w + 2, y + Math.round(h * 0.78) + 2, 7, 0xa68a66, seed + 2);
}
function curtains(P, x, y, w, h, col, seed) {
  const mid = x + w / 2;
  P.area(x, y + 3, w, h - 3, (X, Y, i, j) => {
    const dm = Math.abs(X + 0.5 - mid), gap = 1 + j * 0.045;
    if (dm < gap) return null; // springan: det mörka rummet syns
    const left = X + 0.5 < mid, loc = left ? i : w - 1 - i;
    const s = Math.sin(loc * 0.62 + Math.sin(loc * 0.17 + seed) * 1.4 + j * 0.03 * (left ? 1 : -1) + (left ? 0 : 1.3) + seed * 0.7);
    let c = s > 0.6 ? mix(col, WHITE, 0.2) : s > -0.05 ? col : s > -0.7 ? mul(col, 0.78) : mul(col, 0.58);
    if (dm < gap + 1.5) c = mul(c, 0.7);
    if (j < 3) c = j === 0 ? mul(col, 0.55) : j === 1 ? mix(col, WHITE, 0.22) : mul(c, 0.9);
    if (j >= h - 6) c = j === h - 6 ? mix(c, WHITE, 0.1) : mul(c, 0.78);
    // blekt och dammigt uppåt vänster, mörkare nere till höger
    c = mix(c, 0xb8ae9c, 0.18 * hash(X >> 2, Y >> 2, seed) + clamp(0.18 - (i + j) / (w + h), 0, 0.18));
    c = mix(c, INK, clamp((i + j) / (w + h) - 0.6, 0, 0.3));
    return jit(c, X, Y, seed, 0.06);
  });
  // stången med ringar
  P.area(x - 2, y + 1, w + 4, 2, (X, Y, i, j) => (j === 0 ? 0xf0d27a : 0x7a5c1e));
  for (let i = 3; i < w; i += 8) { P.px(x + i, y + 3, 0xd4b050); P.px(x + i + 1, y + 3, 0x7a5c1e); }
  // malhål
  for (let k = 0; k < 3; k++) { const hx = x + 6 + hash(k, 1, seed) * (w - 12), hy = y + 12 + hash(k, 2, seed) * (h - 26); P.px(hx, hy, 0x1a1724); P.px(hx + 1, hy, 0x2a2536); }
  cobweb(P, x + w - 1, y + 3, 9, -1);
}
// nästa rum: varmt ljus, gardinerna uppknutna och en bräda som redan lossnat
function invitingRoom(P, x, y, w, h, seed) {
  dimRoom(P, x, y, w, h, seed, true);
  P.ell(x + w / 2, y + h * 0.4, w * 0.55, h * 0.55, 0xfff0b8, 0.4, 6);
  const tie = Math.round(h * 0.5), col = 0xe0645a;
  for (const side of [0, 1]) {
    for (let j = 0; j < h - 1; j++) {
      const wd = j < tie ? Math.round(w * 0.2 - (j / tie) * (w * 0.2 - 4)) : Math.round(4 + (j - tie) * 0.32);
      for (let i = 0; i < wd; i++) {
        const X = side ? x + w - 1 - i : x + i, s = Math.sin(i * 0.9 + j * 0.06 + side);
        let c = s > 0.5 ? 0xf79a86 : s > -0.3 ? col : 0xa83f44;
        if (i === wd - 1) c = 0x7a2a34;
        P.px(X, y + 3 + j, jit(c, X, y + j, seed, 0.06));
      }
    }
    const tx = side ? x + w - 6 : x + 2; P.rect(tx, y + 3 + tie - 1, 4, 2, 0xf2c14e); P.px(tx, y + 3 + tie - 1, 0xfff0a8);
  }
  P.area(x - 2, y + 1, w + 4, 2, (X, Y, i, j) => (j === 0 ? 0xf0d27a : 0x7a5c1e));
  // en lös bräda hänger kvar i en spik
  plank(P, x + Math.round(w * 0.6), y + 3, x + w + 1, y + 17, 6, 0xa68a66, seed);
  for (let k = 0; k < 10; k++) P.px(x + 10 + hash(k, 3, seed) * (w - 20), y + 6 + hash(k, 4, seed) * h * 0.5, 0xfff4c9, 0.7);
}

// ---------- marken: gräs, blommor, gång, staket, strand, hav, brygga ----------
function ground(P, L, g, H) {
  const { hx, hw, GY, W } = L, { G1, S0 } = g, cx = Math.round(g.cx);
  // sockeln i sten
  P.area(hx - 1, GY - 6, hw + 2, 9, (X, Y, i, j) => {
    if (j === 0) return 0xf3ead8; if (j === 1) return 0xc9bca4;
    let c = brickPx(X, Y, 0x9a928a, 111, { bw: 9, bh: 4, mortar: 0x6e665e });
    if (i === 0) c = mix(c, WHITE, 0.15); if (i === hw + 1) c = mul(c, 0.7);
    return c;
  });
  // gräset
  P.area(0, GY + 2, W, G1 - GY - 2, (X, Y, i, j) => {
    // lugn botten i två toner som mörknar mot staketet; tuvorna läggs ovanpå
    return j < 2 ? 0x4c8a44 : hash(X >> 4, Y >> 2, 41) > 0.6 ? 0x64a653 : 0x5a9a4a;
  });
  for (let k = 0; k < Math.round(W * 0.7); k++) { const x = Math.floor(hash(k, 5, 41) * W), y = GY + 5 + Math.floor(hash(k, 6, 41) * (G1 - GY - 7)), hi = k % 3 === 0 ? 0x9ad07a : 0x7cbf62; P.px(x, y, hi); P.px(x + 1, y - 1, hi); P.px(x + 2, y, hi); P.hl(x, y + 1, 3, 0x3f7a3a); }
  // grästuvor mot havet på sidorna
  for (let X = 0; X < W; X++) if ((X < hx - 1 || X > hx + hw) && hash(X, 1, 43) > 0.45) { P.px(X, GY + 1, 0x6fb058); if (hash(X, 2, 43) > 0.6) P.px(X, GY, 0x8ac86a); }
  // kontaktskugga under huset och åt höger (ljuset från vänster)
  [0.5, 0.64, 0.78, 0.9].forEach((f, k) => P.darken(hx - 1, GY + 2 + k, hw + 2 + k * 2, 1, f));
  P.ell(hx + hw + 2, GY + 4, 12, 3, INK, 0.22);
  // gången av kullersten ner till grinden
  const pw = (Y) => 7 + (Y - GY) * 0.26;
  P.area(cx - 18, GY + 2, 37, G1 - GY - 2, (X, Y) => {
    const d = Math.abs(X + 0.5 - g.cx), half = pw(Y); if (d > half) return null;
    if (d > half - 1.2 && hash(X, Y, 44) > 0.5) return null;
    const rh = 4, row = Math.floor((Y - GY) / rh), yy = (Y - GY) % rh, sw = 6, xx = X + 600 + (row & 1) * 3, i = xx % sw, sid = Math.floor(xx / sw);
    if (yy === rh - 1 || i === sw - 1) return 0x7d7262;
    const hh = hash(sid, row, 45); let c = hh > 0.6 ? 0xe2d8c4 : hh > 0.3 ? 0xd2c6ae : 0xc2b498;
    if (yy === 0 || i === 0) c = mix(c, WHITE, 0.25); else if (i === sw - 2) c = mul(c, 0.86);
    return jit(c, X, Y, 46, 0.05);
  });
  // hortensior mot sockeln och små blommor i gräset
  const bush = (bx, seed, fl) => {
    P.ell(bx + 2, GY + 3, 11, 3, INK, 0.3);
    leaves(P, bx, GY - 2, 10, 6, seed, 0x2f6a3a, 0x4f8f4a, 0x7cbf6a, 0.6);
    for (let k = 0; k < 6; k++) {
      const fx = bx - 7 + hash(k, 1, seed) * 14, fy = GY - 6 + hash(k, 2, seed) * 6;
      P.oval(fx, fy, 2.4, 2.1, (X, Y, t) => (t > 0.75 ? mul(fl, 0.68) : X + 0.5 < fx && Y + 0.5 < fy ? mix(fl, WHITE, 0.45) : (X + Y) % 3 === 0 ? mix(fl, WHITE, 0.2) : fl));
    }
  };
  bush(hx + 12, 120, 0x7aa6e8); bush(hx + 34, 121, 0xf2a7b8); bush(hx + hw - 34, 122, 0xc4b6e6); bush(hx + hw - 12, 123, 0x7aa6e8);
  const FL = [0xfffaf0, 0xffe08a, 0xf79a86, 0xf2a7b8, 0x9ac0f0, 0xe0645a];
  for (let k = 0; k < 46; k++) {
    const fx = Math.round(hash(k, 1, 130) * W), fy = Math.round(GY + 7 + hash(k, 2, 130) * 17);
    if (Math.abs(fx - g.cx) < pw(fy) + 3) continue;
    const c = FL[(hash(k, 3, 130) * FL.length) | 0];
    P.px(fx, fy + 1, 0x2f6a3a); P.px(fx, fy + 2, 0x2f6a3a);
    P.px(fx - 1, fy, c); P.px(fx + 1, fy, mul(c, 0.8)); P.px(fx, fy - 1, mix(c, WHITE, 0.3)); P.px(fx, fy, k & 1 ? 0xffe08a : mul(c, 0.9));
  }
  // staketet med grind
  const FB = G1 - 1, gateHalf = Math.round(pw(FB)) + 2;
  const inGate = (X) => Math.abs(X + 0.5 - g.cx) < gateHalf;
  for (const ry of [FB - 7, FB - 3]) P.area(0, ry, W, 2, (X, Y, i, j) => (inGate(X) ? null : j === 0 ? 0xe6dccb : 0x9a9080));
  for (let X0 = ((Math.round(g.cx) + 400) % 6) - 6; X0 < W; X0 += 6) {
    if (inGate(X0) || inGate(X0 + 2)) continue;
    P.area(X0, FB - 10, 3, 11, (X, Y, i, j) => (j === 0 && i !== 1 ? null : i === 0 ? 0xfffaf0 : i === 1 ? jit(0xf0e8d8, X, Y, 47, 0.03) : 0xb8ae9c));
    P.darken(X0 + 1, FB + 1, 3, 1, 0.7);
  }
  for (const gx of [cx - gateHalf - 3, cx + gateHalf]) {
    P.area(gx, FB - 12, 4, 13, (X, Y, i, j) => (i === 0 ? 0xfffaf0 : i === 3 ? 0xa89e8c : 0xeae2d2));
    P.rect(gx, FB - 14, 4, 2, 0xfffaf0); P.hl(gx + 1, FB - 15, 2, 0xf0e8d8); P.px(gx + 3, FB - 14, 0xb8ae9c);
    P.darken(gx + 1, FB + 1, 4, 1, 0.65);
  }
  // stranden
  P.area(0, G1, W, S0 - G1, (X, Y, i, j) => {
    let c = j === 0 ? 0xc8b483 : j < 3 ? 0xf0deb0 : j < 5 ? 0xe6d2a0 : 0xcdb47e;
    if (hash(X, Y, 48) > 0.95) c = hash(X, Y, 49) > 0.5 ? 0xfffaf0 : 0x9a8f86;
    return jit(c, X, Y, 50, 0.06);
  });
  // havet
  P.area(0, S0, W, H - S0, (X, Y, i, j) => {
    const shore = 1.2 + Math.sin(X * 0.35) * 1.1;
    if (j < shore) return 0xfffaf0;
    if (j < shore + 1.5) return 0xc8ecea;
    let c = qmix(0x5ab2bd, 0x2a6e86, j / 46, X, Y, 4);
    const band = j % 8, wv = Math.sin(X * 0.24 + Math.floor(j / 8) * 1.9);
    if (band === 0 && wv > 0.35) c = mix(c, 0xc8ecea, 0.55); else if (band === 1 && wv > 0.35) c = mix(c, 0x2a6e86, 0.25);
    if (hash(X, Y, 51) > 0.985) c = mix(c, WHITE, 0.6);
    return c;
  });
  // stenar med tång nere till vänster
  const rock = (rx, ry, a, b, s) => { P.ell(rx, ry + b - 1, a + 3, 2, 0xfffaf0, 0.6); P.oval(rx, ry, a, b, (X, Y, t) => { const l = (rx - X) / a + (ry - Y) / b; let c = l > 0.6 ? 0xc8c2b8 : l > -0.3 ? 0x8e8a86 : 0x5e5a58; if (Y > ry + b * 0.5) c = mul(c, 0.7); if (t > 0.86) c = mix(c, INK, 0.3); return jit(c, X, Y, s, 0.08); }); };
  rock(hx + 16, S0 + 25, 8, 5, 1); rock(hx + 26, S0 + 28, 5, 3, 2); rock(hx + 9, S0 + 30, 4, 2.6, 3);
  for (let k = 0; k < 5; k++) P.px(hx + 10 + k * 4, S0 + 29 + (k & 1), 0x3f7a3a);
  // bryggan
  const jx = cx - 7, jw = 14, jb = S0 + 26;
  for (let Y = S0; Y < jb + 4; Y++) for (let k = 0; k < 3; k++) P.darken(jx + jw + k, Y + 2, 1, 1, 0.72 + k * 0.08);
  for (const px of [jx, jx + jw - 2]) for (const py of [S0 + 6, S0 + 16, jb - 2]) { P.rect(px, py, 2, 6, 0x5e3d25); P.px(px, py, 0x8a5d3b); P.hl(px - 1, py + 6, 4, 0xc8ecea); }
  P.area(jx, G1 - 1, jw, jb - G1 + 1, (X, Y, i, j) => {
    if (j % 4 === 3) return 0x4a3020;
    let c = woodPx(X, Y, 0xa8805a, 140 + (j >> 2), { h: true, amt: 0.08 });
    if (j % 4 === 0) c = mix(c, WHITE, 0.18);
    if (i === 0) c = mix(c, WHITE, 0.12); else if (i === jw - 1) c = mul(c, 0.68);
    return c;
  });
  // båtens skugga i vattnet och förtöjningen
  const [bx, by] = g.boat;
  P.ell(bx + 15, by + 18, 14, 2.4, 0x183a4a, 0.4);
  P.line(jx + jw, S0 + 18, bx + 4, by + 13, 0xd9c8a6);
}

// ---------- vid havet: badhytten och fyren på bryggan ----------
function seaside(P, L, g) {
  const { hx, hw, SB, cw, ch } = L, out = L.rooms.filter((r) => r.out), deck = SB + ch + 2, WOOD = 0xb08a62;
  // sandreveln och stenarna under bryggan
  P.oval(hx + hw / 2, deck + 30, hw / 2 + 2, 11, (X, Y, t) => (t > 0.93 ? 0xfffaf0 : t > 0.84 ? 0x9fdcd8 : Y > deck + 35 ? 0xcdb47e : 0xe6d2a0));
  // pålarna med skum
  for (let X = hx + 6; X < hx + hw - 5; X += 24) { P.area(X, deck + 15, 5, 16, (x, y, i, j) => (i === 0 ? 0xb5835a : i === 4 ? 0x4a3020 : j < 3 ? 0x5e3d25 : 0x8a5d3b)); P.hl(X - 1, deck + 31, 7, 0xfffaf0); P.hl(X, deck + 32, 7, 0x3f8ea0); }
  for (const [rx, a, b] of [[hx + hw - 14, 10, 6], [hx + hw - 27, 6, 4], [hx + 16, 7, 4]]) P.oval(rx, deck + 32, a, b, (X, Y, t) => { const l = (rx - X) / a + (deck + 32 - Y) / b; return t > 0.86 ? 0x4b484c : l > 0.55 ? 0xc8c2b8 : l > -0.35 ? 0x97918b : 0x6a6568; });
  // däcket och framkanten där namnen sitter
  P.area(hx - 3, deck, hw + 6, 18, (X, Y, i, j) => {
    if (i === 0 || i === hw + 5) return 0x4a3020;
    if (j < 3) return X % 13 === 0 ? 0x8a6644 : j === 0 ? 0xe8c494 : 0xd0a878;
    if (j === 3) return 0x5e3d25; if (j === 17) return 0x4a3020;
    const c = X % 13 === 0 ? 0x6e4a30 : X % 13 === 1 ? 0xb98f66 : WOOD; return j === 4 ? mul(c, 0.8) : j > 14 ? mul(c, 0.86) : c;
  });
  for (const r of out) (r.kind === 'hut' ? hut : tower)(P, L, g, r);
  for (const r of out) opening(P, L, r);
}
function hut(P, L, g, r) {
  const { x, y } = r, w = L.cw, h = L.ch, cx = x + w / 2, top = y - 33, hW = w / 2 + 6;
  // väggen runt rummet: randiga brädor
  P.area(x - 3, y - 6, w + 6, h + 7, (X, Y, i) => (i === 0 || i === w + 5 ? 0x7a2f34 : i < 3 ? 0xf79a86 : 0xd9685c));
  // gaveln: lodräta brädor i korall och grädde, vita vindskivor, en livboj
  P.area(Math.floor(cx - hW), top, Math.ceil(hW * 2), 29, (X, Y) => {
    const v = Y - top - (Math.abs(X + 0.5 - cx) / hW) * 26; if (v < 0) return null;
    if (v < 1) return 0x8a7a60; if (v < 4) return X < cx ? (v < 3 ? 0xfffaf0 : 0xd8ccb2) : (v < 3 ? 0xf0e6d2 : 0xbfb398);
    const k = Math.floor((X - Math.floor(cx) + 400) / 8) & 1, e = (X - Math.floor(cx) + 400) % 8, c = k ? 0xf2806f : 0xfff1dc;
    return v < 6 ? mul(c, 0.78) : e === 7 ? mul(c, 0.86) : e === 0 ? mix(c, WHITE, 0.25) : c;
  });
  P.area(Math.floor(cx - hW) - 1, y - 6, Math.ceil(hW * 2) + 2, 3, (X, Y, i, j) => [0xfffaf0, 0xe2d4b6, 0x8e7a5c][j]);
  P.oval(cx, y - 15, 6, 6, (X, Y, t) => { const d = Math.hypot(X + 0.5 - cx, Y + 0.5 - y + 15); if (d < 2.4) return null; const a = Math.abs(X + 0.5 - cx) < 1.6 || Math.abs(Y + 0.5 - y + 15) < 1.6; return t > 0.92 ? 0x8a3a3c : a ? 0xe0645a : X + Y < cx + y - 15 ? 0xfffaf0 : 0xe6dcc6; });
  // vimpeln
  P.vl(Math.round(cx), top - 9, 10, 0x8a7a60); for (let k = 0; k < 8; k++) P.vl(Math.round(cx) + 1 + k, top - 9 + (k >> 1), 6 - ((k >> 1) * 2), k & 1 ? 0x3f97a8 : 0x62b6c2);
}
function tower(P, L, g, r) {
  const { x, y } = r, w = L.cw, h = L.ch, cx = Math.round(x + w / 2), top = y - 46;
  // bottenvåningen: vitkalkad sten
  const sten = (X, Y) => { const row = Math.floor((Y + 400) / 6), i = (X + (row & 1) * 5 + 400) % 10, j = (Y + 400) % 6; return j === 5 || i === 9 ? 0xd8ccb2 : j === 0 ? 0xfffaf0 : 0xf3ead8; };
  P.area(x - 3, y - 7, w + 6, h + 8, (X, Y, i, j) => (i === 0 || i === w + 5 || j === 0 ? 0x8a7a60 : i >= w + 3 ? mul(sten(X, Y), 0.84) : sten(X, Y)));
  P.area(x - 5, y - 8, w + 10, 3, (X, Y, i, j) => (i === 0 || i === w + 9 ? 0x8a4a40 : [0xf79a86, 0xe0645a, 0xa83f44][j]));
  // tornet: smalnar uppåt, röda och vita band, rundat ljus från vänster
  P.area(cx - 16, top + 17, 32, 22, (X, Y, i, j) => {
    const hw = 11 + j * 0.2, u = (X + 0.5 - cx) / hw; if (Math.abs(u) > 1) return null;
    if (Math.abs(u) > 0.92) return 0x7d6e55;
    const red = j >= 7 && j < 15, c = u < -0.55 ? (red ? 0xf2806f : 0xfffaf0) : u < 0.35 ? (red ? 0xe0645a : 0xf6ecd8) : u < 0.7 ? (red ? 0xc04c4c : 0xdccfb6) : (red ? 0x9a3840 : 0xbfb09a);
    return c;
  });
  P.area(cx - 2, top + 26, 5, 7, (X, Y, i, j) => (i === 0 || i === 4 || j === 0 || j === 6 ? 0x6e4a30 : j < 3 ? 0xffe9a8 : 0xf2c14e));
  // balkongen med räcke
  P.area(cx - 15, top + 14, 30, 3, (X, Y, i, j) => (i === 0 || i === 29 ? 0x3f3036 : [0x8a7a80, 0x5c4652, 0x412d36][j]));
  P.hl(cx - 14, top + 9, 28, 0x5c4652); for (let k = -14; k <= 13; k += 3) P.vl(cx + k, top + 9, 5, 0x5c4652);
  // lyktan och kupolen
  P.area(cx - 7, top + 5, 14, 9, (X, Y, i, j) => (i === 0 || i === 13 || i === 4 || i === 9 ? 0x5e4a40 : i > 4 && i < 9 ? 0xfffbe0 : i < 4 ? 0xffe9a8 : 0xf2c14e));
  P.area(cx - 9, top - 2, 18, 7, (X, Y, i, j) => { const hw = [2, 4, 6, 7, 8, 9, 9][j], d = X + 0.5 - cx; if (Math.abs(d) > hw) return null; return j === 6 ? 0x7a2a34 : Math.abs(d) > hw - 1 ? 0x8a3a3c : d < -hw * 0.3 ? 0xf2806f : d < hw * 0.4 ? 0xe0645a : 0xb8464a; });
  P.vl(cx, top - 6, 4, 0x8a6a24); P.vl(cx - 1, top - 6, 4, 0xf2c14e);
  g.lamp = [cx, top + 9];
}

// ---------- båten (egen liten bild, guppar) ----------
let boatCv = null;
export function boatSprite() {
  if (boatCv) return boatCv;
  const P = new Pix(30, 20);
  // seglet och masten
  P.area(15, 1, 10, 11, (X, Y, i, j) => (i > j * 0.85 ? null : i === 0 ? 0xd8d0c0 : (j + i) % 4 === 0 ? 0xf0e8d8 : i > j * 0.85 - 1.2 ? 0xd8d0c0 : 0xfffaf0));
  P.area(8, 4, 6, 8, (X, Y, i, j) => (5 - i > j * 0.7 ? null : 0xf3ead8));
  P.vl(14, 0, 13, 0x5e3d25); P.px(14, 0, 0x8a5d3b);
  P.rect(15, 0, 3, 2, 0xe0645a); P.px(17, 1, 0xa83f44);
  // skrovet
  const rows = [[2, 28, 'rim'], [3, 27, 0xfffaf0], [4, 26, 0xe0645a], [5, 25, 0xfffaf0], [7, 23, 0xe6dccb]];
  rows.forEach(([a, b, c], j) => {
    for (let X = a; X < b; X++) {
      let col = c === 'rim' ? (X < 15 ? 0xd9ab79 : 0xb5835a) : c;
      if (c !== 'rim' && X >= b - 4) col = mul(col, 0.78);
      if (c !== 'rim' && X <= a + 1) col = mix(col, WHITE, 0.15);
      P.px(X, 13 + j, col);
    }
  });
  P.outline(0.4);
  boatCv = P.flush();
  return boatCv;
}
