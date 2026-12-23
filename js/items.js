// Sakerna att plocka upp och ställena de ska till, ritade i koden. item(c, k, x, y) ritar saken med mitten i (x, y),
// ungefär 14 × 14 px. bin(c, id, x, y, w, h, o) ritar en korg/hylla/diskho som går att släppa saker i.
import { PAL as P, rect, px, disc, ellipse, line, ball } from './gfx.js';
import { Pix } from './pix.js';
import { SPR_A } from './sprites-a.js';
import { SPR_B } from './sprites-b.js';

const O = P.ink0;
const ITEM = {
  paper: (c, x, y) => { rect(c, x - 7, y - 4, 14, 9, O); rect(c, x - 6, y - 3, 12, 7, P.grey0); rect(c, x - 5, y - 2, 5, 3, P.grey2); for (let i = 0; i < 3; i++) rect(c, x + 1, y - 2 + i * 2, 4, 1, P.grey1); rect(c, x - 5, y + 2, 10, 1, P.grey1); },
  banana: (c, x, y) => { for (let i = -5; i <= 5; i++) { const yy = y + Math.round((i * i) / 9) - 2; rect(c, x + i, yy - 1, 1, 4, O); rect(c, x + i, yy, 1, 2, P.butter2); } rect(c, x - 6, y + 1, 2, 3, P.butter3); rect(c, x + 5, y + 1, 2, 3, P.wood3); rect(c, x - 2, y + 2, 4, 1, P.butter3); },
  can: (c, x, y) => { rect(c, x - 4, y - 6, 9, 13, O); rect(c, x - 3, y - 5, 7, 11, P.coral2); rect(c, x - 3, y - 1, 7, 3, P.paper); rect(c, x - 3, y - 5, 7, 1, P.grey0); rect(c, x - 2, y - 4, 1, 9, P.coral1); },
  core: (c, x, y) => { rect(c, x - 3, y - 6, 7, 3, O); rect(c, x - 2, y - 5, 5, 2, P.coral2); rect(c, x - 1, y - 3, 3, 6, O); rect(c, x, y - 3, 1, 6, P.butter0); rect(c, x - 3, y + 3, 7, 3, O); rect(c, x - 2, y + 3, 5, 2, P.coral2); rect(c, x, y - 8, 1, 2, P.wood3); },
  wrap: (c, x, y) => { ball(c, x, y, 5, P.paper); rect(c, x - 3, y - 1, 3, 1, P.grey1); rect(c, x + 1, y + 1, 3, 1, P.grey1); rect(c, x - 1, y - 4, 1, 3, P.grey1); px(c, x + 2, y - 2, P.grey2); },
  bottle: (c, x, y) => { rect(c, x - 3, y - 2, 7, 9, O); rect(c, x - 2, y - 1, 5, 7, P.mint2); rect(c, x - 1, y - 7, 3, 6, O); rect(c, x, y - 6, 1, 5, P.mint2); rect(c, x - 2, y + 1, 5, 3, P.paper); rect(c, x - 1, y - 8, 3, 2, P.coral2); },
  sock: (c, x, y) => { rect(c, x - 3, y - 7, 6, 10, O); rect(c, x - 2, y - 6, 4, 9, P.lav1); rect(c, x - 2, y - 6, 4, 2, P.coral1); rect(c, x - 3, y + 1, 9, 5, O); rect(c, x - 2, y + 2, 7, 3, P.lav1); rect(c, x + 3, y + 2, 2, 3, P.coral1); },
  shirt: (c, x, y) => { rect(c, x - 7, y - 5, 15, 5, O); rect(c, x - 4, y - 5, 9, 12, O); rect(c, x - 6, y - 4, 13, 3, P.sea3); rect(c, x - 3, y - 4, 7, 10, P.sea3); rect(c, x - 1, y - 5, 3, 2, P.paper); for (let i = 0; i < 3; i++) px(c, x, y - 2 + i * 3, P.paper); },
  towel: (c, x, y) => { rect(c, x - 7, y - 5, 15, 11, O); rect(c, x - 6, y - 4, 13, 9, P.coral1); rect(c, x - 6, y - 2, 13, 1, P.paper); rect(c, x - 6, y + 2, 13, 1, P.paper); rect(c, x - 6, y + 4, 13, 1, P.coral2); },
  scarf: (c, x, y) => { line(c, x - 6, y - 4, x + 5, y + 3, O, 5); line(c, x - 6, y - 4, x + 5, y + 3, P.mint2, 3); for (let i = 0; i < 3; i++) rect(c, x - 4 + i * 4, y - 3 + i * 2, 2, 2, P.paper); rect(c, x + 4, y + 4, 1, 3, P.mint3); rect(c, x + 6, y + 3, 1, 3, P.mint3); },
  book: (c, x, y) => { rect(c, x - 6, y - 5, 13, 11, O); rect(c, x - 5, y - 4, 11, 9, P.sea2); rect(c, x - 5, y - 4, 2, 9, P.sea1); rect(c, x - 1, y - 2, 5, 1, P.butter1); rect(c, x - 1, y, 4, 1, P.butter1); rect(c, x - 5, y + 4, 11, 1, P.paper); },
  cup: (c, x, y) => { rect(c, x - 5, y - 4, 9, 9, O); rect(c, x - 4, y - 3, 7, 7, P.paper); rect(c, x - 4, y - 3, 7, 2, P.wood2); rect(c, x + 4, y - 2, 3, 5, O); rect(c, x + 4, y - 1, 2, 3, P.paper); rect(c, x - 3, y + 1, 5, 1, P.sea3); rect(c, x - 6, y + 5, 12, 2, O); },
  plate: (c, x, y) => { ellipse(c, x, y, 7, 4, O); ellipse(c, x, y, 6, 3, P.paper); ellipse(c, x, y, 3, 1.5, P.sea4); rect(c, x - 2, y - 1, 2, 1, P.wood1); px(c, x + 2, y, P.coral1); },
  pan: (c, x, y) => { ball(c, x - 2, y, 5, P.grey3); disc(c, x - 2, y, 3, P.grey2); rect(c, x + 3, y - 1, 6, 3, O); rect(c, x + 4, y, 4, 1, P.wood2); rect(c, x - 4, y - 1, 2, 2, P.wood3); },
  duck: (c, x, y) => { ellipse(c, x, y + 2, 7, 4, O); ellipse(c, x, y + 2, 6, 3, P.butter1); ball(c, x - 3, y - 3, 3, P.butter1); rect(c, x - 9, y - 3, 3, 2, P.coral2); px(c, x - 3, y - 4, O); rect(c, x + 3, y + 1, 3, 1, P.butter2); },
  shoe: (c, x, y) => { rect(c, x - 4, y - 7, 6, 10, O); rect(c, x - 3, y - 6, 4, 9, P.wood2); rect(c, x - 4, y + 1, 11, 6, O); rect(c, x - 3, y + 2, 9, 3, P.wood2); rect(c, x - 4, y + 5, 11, 2, P.ink2); rect(c, x - 2, y - 4, 2, 1, P.butter2); rect(c, x - 2, y - 2, 2, 1, P.butter2); },
  umbrella: (c, x, y) => { for (let i = 0; i < 5; i++) rect(c, x - 2 - i, y - 7 + i, 5 + i * 2, 1, O); for (let i = 1; i < 5; i++) rect(c, x - 1 - i, y - 7 + i, 3 + i * 2, 1, i % 2 ? P.coral2 : P.coral1); rect(c, x - 7, y - 2, 15, 1, O); rect(c, x, y - 2, 1, 9, O); rect(c, x - 2, y + 6, 3, 1, O); rect(c, x - 2, y + 5, 1, 1, O); },
  letter: (c, x, y) => { rect(c, x - 7, y - 4, 14, 10, O); rect(c, x - 6, y - 3, 12, 8, P.cream); line(c, x - 6, y - 3, x, y + 1, P.cream3); line(c, x + 5, y - 3, x, y + 1, P.cream3); rect(c, x + 2, y - 2, 3, 3, P.coral2); },
  teddy: (c, x, y) => { ball(c, x - 4, y - 6, 2, P.wood1); ball(c, x + 4, y - 6, 2, P.wood1); ball(c, x, y - 3, 4, P.wood1); ball(c, x, y + 4, 4, P.wood1); rect(c, x - 2, y - 4, 1, 1, O); rect(c, x + 2, y - 4, 1, 1, O); rect(c, x - 1, y - 2, 3, 2, P.wood0); rect(c, x - 2, y + 3, 5, 3, P.wood0); },
  cushion: (c, x, y) => { rect(c, x - 7, y - 5, 15, 11, O); rect(c, x - 6, y - 4, 13, 9, P.rose1); rect(c, x - 6, y - 4, 13, 2, P.rose0); rect(c, x - 1, y - 1, 3, 3, P.rose2); px(c, x - 7, y - 5, P.rose2); px(c, x + 7, y + 5, P.rose2); },
  yarn: (c, x, y) => { ball(c, x, y, 5, P.coral1); line(c, x - 4, y - 2, x + 3, y + 4, P.coral2); line(c, x - 3, y + 3, x + 4, y - 3, P.coral2); line(c, x + 5, y + 3, x + 8, y + 6, P.coral2); },
  boat: (c, x, y) => { rect(c, x - 7, y + 1, 15, 5, O); rect(c, x - 6, y + 2, 13, 3, P.coral2); rect(c, x - 5, y + 5, 11, 1, O); rect(c, x, y - 8, 1, 10, O); for (let i = 0; i < 7; i++) rect(c, x + 1, y - 7 + i, 1 + Math.floor(i * 0.8), 1, P.paper); },
  map: (c, x, y) => { rect(c, x - 7, y - 5, 15, 11, O); rect(c, x - 6, y - 4, 13, 9, P.cream); rect(c, x - 6, y - 4, 4, 9, P.sea4); rect(c, x + 2, y - 2, 3, 3, P.mint2); line(c, x - 3, y + 3, x + 4, y - 2, P.coral2); px(c, x + 4, y - 2, P.coral3); },
  candle: (c, x, y) => { rect(c, x - 2, y - 3, 5, 10, O); rect(c, x - 1, y - 2, 3, 8, P.paper); rect(c, x, y - 6, 1, 3, O); rect(c, x - 1, y - 9, 3, 3, P.butter1); rect(c, x - 5, y + 6, 11, 2, O); rect(c, x - 4, y + 6, 9, 1, P.butter2); },
  hat: (c, x, y) => { ellipse(c, x, y + 3, 8, 3, O); ellipse(c, x, y + 3, 7, 2, P.butter1); rect(c, x - 4, y - 4, 9, 7, O); rect(c, x - 3, y - 3, 7, 6, P.butter1); rect(c, x - 3, y + 1, 7, 2, P.coral2); },
  leaf: (c, x, y) => { for (const [dx, dy, col] of [[-3, -2, P.butter3], [2, 1, P.wood1], [-1, 3, P.coral2]]) { ellipse(c, x + dx, y + dy, 4, 2.5, O); ellipse(c, x + dx, y + dy, 3, 1.5, col); } },
  pot: (c, x, y) => { rect(c, x - 5, y - 1, 11, 8, O); rect(c, x - 4, y, 9, 6, P.coral2); rect(c, x - 6, y - 2, 13, 3, O); rect(c, x - 5, y - 1, 11, 1, P.coral1); line(c, x, y - 2, x - 3, y - 7, P.mint3, 2); line(c, x + 1, y - 2, x + 4, y - 6, P.mint2, 2); },
  shell: (c, x, y) => { for (let i = 0; i < 5; i++) { const a = Math.PI + i * Math.PI / 4; line(c, x, y + 4, x + Math.cos(a) * 7, y + 4 + Math.sin(a) * 7, O, 3); line(c, x, y + 4, x + Math.cos(a) * 6, y + 4 + Math.sin(a) * 6, i % 2 ? P.coral0 : P.rose1, 1); } rect(c, x - 2, y + 4, 5, 2, P.rose2); },
  brush: (c, x, y) => { ellipse(c, x - 2, y - 2, 5, 4, O); ellipse(c, x - 2, y - 2, 4, 3, P.lav2); for (let i = 0; i < 4; i++) px(c, x - 4 + i * 2, y - 3 + (i % 2), P.lav0); line(c, x + 1, y + 1, x + 6, y + 6, O, 3); line(c, x + 1, y + 1, x + 6, y + 6, P.lav1, 1); },
  jar: (c, x, y) => { rect(c, x - 4, y - 4, 9, 11, O); rect(c, x - 3, y - 3, 7, 9, P.coral2); rect(c, x - 3, y - 3, 7, 2, P.rose0); rect(c, x - 4, y - 7, 9, 4, O); rect(c, x - 3, y - 6, 7, 2, P.paper); rect(c, x - 1, y, 3, 2, P.paper); },
};
// Nya stilen: sakerna målas per pixel i en 24 × 24-ruta (mitten 12, 12) i js/sprites-a.js och js/sprites-b.js,
// får en sel-out-kontur och sparas. Spegelvänd (f) för variation. Saker utan ny målning ritas som förut.
const SPR = { ...SPR_A, ...SPR_B }, CACHE = new Map();
export function sprite(k, f) {
  const key = k + (f ? '~' : ''); let cv = CACHE.get(key);
  if (!cv) {
    const P = new Pix(24, 24); SPR[k](P); P.outline(); cv = P.flush();
    if (f) { const m = document.createElement('canvas'); m.width = 24; m.height = 24; const g = m.getContext('2d'); g.translate(24, 0); g.scale(-1, 1); g.drawImage(cv, 0, 0); cv = m; }
    CACHE.set(key, cv);
  }
  return cv;
}
export function item(c, k, x, y, f) {
  if (SPR[k]) { c.drawImage(sprite(k, f), Math.round(x) - 12, Math.round(y) - 12); return; }
  (ITEM[k] || ITEM.wrap)(c, Math.round(x), Math.round(y));
}

// ---------- ställena (under rummet). Målade per pixel som sakerna (48 × 38, botten på rad 36), sparade som canvas.
// o.hot = en sak hänger över (ljus ruta bakom, korgen lyfts), o.shake = fel (skakar), o.ok = rätt (bubblor stiger) ----------
import { mix as bMix, mul as bMul, jit as bJit, hash as bHash, woodPx, fabricPx } from './pix.js';
const BW = 48, BH = 38, GY = 36, BWHITE = 0xffffff;
const TB = (c) => [bMix(c, BWHITE, 0.5), bMix(c, BWHITE, 0.22), c, bMul(c, 0.78), bMul(c, 0.58)];
// ton efter normalen i en ellips (ljus uppifrån vänster): 0 högdager … 4 mörk
const bLight = (X, Y, cx, cy, rx, ry) => {
  const nx = (X + 0.5 - cx) / rx, ny = (Y + 0.5 - cy) / ry, l = -(nx * 0.55 + ny * 0.8) * 0.7 + (1 - Math.hypot(nx, ny)) * 0.35;
  return l > 0.5 ? 0 : l > 0.2 ? 1 : l > -0.18 ? 2 : l > -0.45 ? 3 : 4;
};
const bCyl = (i, w) => { const f = (i + 0.5) / w; return f < 0.06 ? 2 : f < 0.22 ? 0 : f < 0.45 ? 1 : f < 0.75 ? 2 : f < 0.92 ? 3 : 4; };
// fyllt polygon (pixelns mitt inuti)
function poly(P, pts, fn) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  for (let Y = Math.floor(Math.min(...ys)); Y <= Math.max(...ys); Y++) for (let X = Math.floor(Math.min(...xs)); X <= Math.max(...xs); X++) {
    const px0 = X + 0.5, py0 = Y + 0.5; let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > py0) !== (yj > py0) && px0 < ((xj - xi) * (py0 - yi)) / (yj - yi) + xi) ins = !ins; }
    if (ins) { const c = fn(X, Y); if (c != null) P.px(X, Y, c); }
  }
}
// tygklump (kläder) med skuggning
const cloth = (P, cx, cy, rx, ry, col, stripe) => P.oval(cx, cy, rx, ry, (X, Y) => { let c = TB(col)[bLight(X, Y, cx - 1, cy - 1, rx + 1, ry + 1)]; if (stripe && (Y % 3 === 0)) c = bMix(c, stripe, 0.75); return fabricPx(X, Y, c, 7); });
const suds = (P, cx, cy, r) => P.oval(cx, cy, r, r * 0.85, (X, Y) => { const k = bLight(X, Y, cx - 0.5, cy - 0.5, r + 0.5, r * 0.85 + 0.5); return [0xffffff, 0xf4fafc, 0xdcecf4, 0xb8d4e4, 0x98b8d0][k]; });

const BIN_ART = {
  // soppåse med knut och plastglans
  trash(P) {
    const B = 0x3d4560, T = TB(B);
    for (let Y = 12; Y <= GY; Y++) for (let X = 4; X <= 43; X++) {
      const nx = (X + 0.5 - 24) / 17, ny = (Y + 0.5 - 25) / 12;
      if (Math.pow(Math.abs(nx), 2.3) + Math.pow(Math.abs(ny), ny > 0 ? 3.2 : 1.8) > 1) continue;
      const k = bLight(X, Y, 22, 22, 17, 13);
      P.px(X, Y, bJit(k === 0 ? 0x9aa0c0 : T[k], X, Y, 31, 0.05));
    }
    // veck från knuten
    for (const [ex, ey] of [[14, 27], [23, 31], [33, 27]]) { P.line(24, 13, ex, ey, T[4]); P.line(23, 14, ex - 1, ey - 1, T[1], 0.5); }
    for (const [x, y] of [[9, 33], [17, 35], [30, 35], [38, 32]]) { P.px(x, y, T[4]); P.px(x, y - 1, T[4]); }
    // glans
    for (const [x, y, w] of [[12, 18, 3], [11, 19, 2], [15, 16, 2], [29, 17, 2]]) P.hl(x, y, w, 0xd8dcec);
    P.px(10, 21, 0xb8bed6);
    // halsen och öronen
    P.area(20, 7, 8, 6, (X, Y, i, j) => (j < 2 && (i === 0 || i === 7) ? null : bJit(T[(i + (j >> 1)) % 3 === 0 ? 3 : i < 3 ? 1 : 2], X, Y, 31, 0.05)));
    poly(P, [[22, 9], [18, 1], [13, 1], [19, 10]], (X, Y) => bJit(T[X + Y < 18 ? 0 : 1], X, Y, 31, 0.05));
    poly(P, [[26, 9], [30, 1], [35, 1], [29, 10]], (X, Y) => bJit(T[Y < 5 ? 2 : 3], X, Y, 31, 0.05));
    P.oval(24, 8, 3.4, 2.4, (X, Y) => bJit(T[bLight(X, Y, 23, 7, 3.6, 2.8)], X, Y, 31, 0.05));
    P.area(19, 10, 10, 2, (X, Y, i, j) => (j === 0 ? (i < 4 ? 0xffe08a : 0xf2c14e) : 0xc48d2b));
  },
  // flätad tvättkorg med kläder
  laundry(P) {
    const Wk = 0xd4a060, T = TB(Wk);
    cloth(P, 16, 12, 9, 5, 0x4fa6b3); cloth(P, 31, 11, 8, 5, 0xf2836e, 0xfff4ea); cloth(P, 24, 9, 5, 3.5, 0xf2c14e);
    for (let Y = 16; Y <= GY; Y++) {
      const ins = Math.floor((Y - 16) * 0.18), x0 = 6 + ins, x1 = 41 - ins, w = x1 - x0 + 1;
      for (let X = x0; X <= x1; X++) {
        const i = X - x0, bx = Math.floor(i / 4), by = Math.floor((Y - 16) / 3), over = (bx + by) & 1, ii = i % 4, jj = (Y - 16) % 3;
        let k = over ? (jj === 0 ? 1 : jj === 2 ? 3 : 2) : (ii === 0 ? 2 : ii === 3 ? 4 : 3);
        const cy = bCyl(i, w); if (cy === 4) k = Math.min(4, k + 1); if (cy === 0 && k > 1) k--;
        if (Y >= GY - 1) k = Math.min(4, k + 1);
        P.px(X, Y, bJit(T[k], X, Y, 32, 0.03));
      }
    }
    P.area(4, 13, 40, 4, (X, Y, i, j) => { if ((i === 0 || i === 39) && j === 0) return null; let k = (X + Y) % 4 < 2 ? 1 : 2; if (j === 0) k = 0; if (j === 3) k = 3; if (i > 33 && k < 3) k++; return bJit(T[k], X, Y, 32, 0.05); });
    P.rect(9, 19, 4, 2, 0x5a3a1c); P.rect(35, 19, 4, 2, 0x5a3a1c); P.hl(9, 21, 4, T[0]); P.hl(35, 21, 4, T[0]);
    // ärm som hänger över kanten och en randig strumpa
    P.area(6, 15, 4, 9, (X, Y, i, j) => fabricPx(X, Y, j > 6 ? 0x2f7a8c : TB(0x4fa6b3)[i === 0 ? 1 : i === 3 ? 3 : 2], 7));
    P.area(37, 15, 4, 8, (X, Y, i, j) => fabricPx(X, Y, (j >> 1) % 2 ? 0xfff4ea : TB(0x9580c4)[i === 3 ? 3 : 2], 8));
    P.area(39, 22, 4, 3, (X, Y, i, j) => (i === 3 && j !== 1 ? null : fabricPx(X, Y, TB(0x9580c4)[j === 2 ? 3 : 2], 8)));
  },
  // pappkartong med flikar och etikett
  box(P) {
    const K = 0xc8955a, T = TB(K), cor = (X) => (X % 3 === 0 ? 0.95 : 1);
    poly(P, [[14, 14], [42, 14], [40, 4], [16, 4]], (X, Y) => bJit(bMul(T[Y < 6 ? 1 : 2], cor(X)), X, Y, 33, 0.04));            // bakre fliken
    poly(P, [[7, 18], [14, 13], [42, 13], [36, 18]], (X, Y) => bJit(Y < 15 ? 0x5a3a20 : 0x7a5230, X, Y, 33, 0.05));             // öppningen
    poly(P, [[7, 18], [14, 13], [9, 4], [1, 10]], (X, Y) => bJit(bMul(T[X + Y < 16 ? 0 : 1], cor(X)), X, Y, 33, 0.04));        // vänster flik
    poly(P, [[36, 18], [42, 13], [47, 17], [42, 24]], (X, Y) => bJit(T[3], X, Y, 33, 0.04));                                    // höger flik
    poly(P, [[36, 18], [42, 13], [42, 33], [36, GY + 1]], (X, Y) => bJit(bMul(T[Y > 32 ? 4 : 3], cor(X)), X, Y, 33, 0.04));     // sidan
    P.area(7, 18, 29, GY - 17, (X, Y, i, j) => { let k = j === 0 ? 0 : i === 0 ? 1 : j > GY - 20 ? 3 : 2; if (i > 25 && k === 2) k = 3; return bJit(bMul(T[k], cor(X)), X, Y, 33, 0.04); });
    P.area(18, 18, 5, 6, (X, Y, i, j) => bJit(i === 0 ? 0xf6e2b8 : j === 5 ? 0xc8a878 : 0xe8cc98, X, Y, 33, 0.03));            // tejpen
    P.area(10, 25, 13, 7, (X, Y, i, j) => (corner2(i, j, 13, 7) ? null : bJit(j === 0 ? 0xfffaf0 : i === 12 || j === 6 ? 0xd8ccb0 : 0xf6ecd8, X, Y, 33, 0.03)));
    P.hl(12, 27, 8, 0x79636c); P.hl(12, 29, 6, 0x8a87a8); P.px(20, 29, 0xe0645a);
    for (const x of [27, 31]) { P.vl(x, 26, 4, 0x6a4a2a); P.px(x - 1, 27, 0x6a4a2a); P.px(x + 1, 27, 0x6a4a2a); }
  },
  // diskbänk med kran, lödder och skåp
  sink(P) {
    const Wd = 0xc8945a, Tw = TB(Wd), M = 0x6dbf98, Tm = TB(M), S = [0xffffff, 0xdfe6ec, 0xb4bec8, 0x8a949e, 0x5a646e];
    P.area(3, 23, 42, 12, (X, Y, i, j) => { let k = i < 2 ? 1 : i > 38 ? 3 : 2; if (j === 0) k = 4; return bJit(Tm[k], X, Y, 34, 0.04); });
    for (const x0 of [5, 25]) P.area(x0, 25, 18, 9, (X, Y, i, j) => { const e = i === 0 || j === 0 ? 0 : i === 17 || j === 8 ? 3 : 1; return bJit(Tm[e === 0 ? 1 : e === 3 ? 3 : (i > 2 && i < 15 && j > 1 && j < 7 ? 2 : 1)], X, Y, 34, 0.04); });
    P.area(3, 35, 42, 2, (X, Y, i, j) => (j === 0 ? Tm[4] : bMul(M, 0.45)));
    P.rect(20, 28, 2, 2, 0xf2c14e); P.px(20, 28, 0xfff0a8); P.rect(26, 28, 2, 2, 0xf2c14e); P.px(26, 28, 0xfff0a8);
    P.area(9, 28, 6, 7, (X, Y, i, j) => (j === 6 && (i === 0 || i === 5) ? null : fabricPx(X, Y, ((X >> 1) + (Y >> 1)) & 1 ? 0xe0645a : 0xfff4ea, 9)));    // kökshandduk
    P.area(1, 16, 46, 7, (X, Y, i, j) => { if (j >= 5) return bJit(j === 5 ? Tw[1] : Tw[3], X, Y, 35, 0.04); return woodPx(X, Y, j === 0 ? Tw[1] : Wd, 5, { h: true }); });
    // kranen (krom)
    P.area(22, 13, 5, 3, (X, Y, i) => S[i === 0 ? 1 : i === 4 ? 3 : i === 1 ? 0 : 2]);
    P.area(22, 5, 3, 8, (X, Y, i) => S[i === 0 ? 1 : i === 1 ? 0 : 3]);
    for (let a = 0; a <= 12; a++) { const t = (a / 12) * Math.PI, X = 27.5 - Math.cos(t) * 4.5, Y = 5.5 - Math.sin(t) * 3.5; P.rect(Math.round(X - 1), Math.round(Y - 1), 3, 3, S[3]); }
    for (let a = 0; a <= 12; a++) { const t = (a / 12) * Math.PI, X = 27.5 - Math.cos(t) * 4.5, Y = 5.5 - Math.sin(t) * 3.5; P.px(Math.round(X - 0.6), Math.round(Y - 0.8), a < 8 ? S[0] : S[1]); }
    P.area(31, 6, 3, 3, (X, Y, i, j) => S[j === 2 ? 4 : i === 0 ? 1 : i === 1 ? 2 : 3]);
    P.area(18, 13, 3, 2, (X, Y, i, j) => (j === 0 ? 0xf79a86 : 0xc84a44)); P.area(28, 13, 3, 2, (X, Y, i, j) => (j === 0 ? 0x8fd0d3 : 0x2f7a8c));
    P.area(7, 17, 34, 4, (X, Y, i, j) => (j === 0 ? S[3] : bJit(j === 3 ? 0x3f7a98 : 0x5a9ab8, X, Y, 36, 0.06)));
    for (const [x, y, r] of [[11, 16, 3.2], [16, 14.5, 3.6], [21, 16, 2.6], [33, 15.5, 3.4], [38, 17, 2.4], [27, 17, 2.2], [14, 18.5, 2.2], [36, 13.5, 2.2]]) suds(P, x, y, r);
    P.px(32, 10, 0xa8d4e6); P.px(32, 12, 0xdcecf4);
  },
  // liten bokhylla
  shelf(P) {
    const Wd = 0x9a6438, T = TB(Wd);
    P.area(6, 5, 36, 30, (X, Y) => bJit(bHash(X >> 2, 0, 37) > 0.5 ? 0x4a2c18 : 0x553420, X, Y, 37, 0.04));
    const books = (y1, list, seed) => { let x = 8; for (const [w, h, col, lean] of list) { if (col) { const Tc = TB(col); P.area(x, y1 - h + 1, w, h, (X, Y, i, j) => { let k = w === 1 ? 2 : i === 0 ? 1 : i === w - 1 ? 3 : 2; if (j === 0) k = Math.max(0, k - 1); let c = Tc[k]; if (h > 7 && (j === 2 || j === h - 3)) c = i === w - 1 ? 0xb08a34 : 0xf2c14e; return bJit(c, X, Y, seed, 0.04); }); if (lean) P.px(x + w, y1 - h + 2, Tc[3]); } x += w; } };
    books(18, [[3, 11, 0xc0443c], [3, 12, 0x2f7a8c], [2, 9, 0xf2c14e], [3, 11, 0x3f8f6e], [1, 0], [3, 10, 0x9580c4], [3, 12, 0xe0645a], [2, 8, 0x4fa6b3], [4, 0], [3, 10, 0xb5835a], [3, 11, 0x79636c]], 38);
    books(32, [[2, 0], [3, 10, 0x6dbf98], [3, 11, 0xd9706a], [3, 9, 0x3f6fb0], [2, 10, 0xf2c14e], [9, 0], [3, 11, 0x8a5d3b], [3, 10, 0xc0443c], [3, 9, 0x2f7a8c]], 39);
    P.oval(27, 29.5, 3, 2.6, (X, Y) => TB(0x4fa6b3)[bLight(X, Y, 26.5, 29, 3.4, 3)]); P.hl(25, 27, 5, 0xfff4ea);                                     // en liten burk
    const board = (y, h) => P.area(4, y, 40, h, (X, Y, i, j) => (j === 0 ? T[1] : j === h - 1 ? T[4] : woodPx(X, Y, Wd, 6, { h: true })));
    board(2, 3); board(19, 2); board(33, 2);
    for (const x of [4, 41]) P.area(x, 5, 3, 30, (X, Y, i) => (i === 0 ? T[1] : i === 2 ? T[3] : woodPx(X, Y, Wd, 6)));
    P.area(5, 35, 38, 2, (X, Y, i, j) => (j === 0 ? T[3] : T[4]));
  },
  // badrumsskåp med spegeldörr och hylla
  cabinet(P) {
    const F = 0x9fd8c4, T = TB(F);
    P.area(7, 2, 34, 2, (X, Y, i, j) => (j === 0 ? T[0] : T[3]));
    P.area(8, 4, 32, 30, (X, Y, i, j) => bJit(T[i < 2 ? 1 : i > 29 ? 3 : 2], X, Y, 40, 0.04));
    // spegeln
    P.area(11, 6, 26, 13, (X, Y, i, j) => {
      if (i === 0 || j === 0) return 0xb08a34; if (i === 25 || j === 12) return 0x7a5c1e;
      const d = (i + j) % 14; let c = bMix(0xc8ecf2, 0x7cb8c8, j / 12);
      if (d === 3 || d === 4 || d === 8) c = bMix(c, BWHITE, 0.7);
      return bJit(c, X, Y, 40, 0.03);
    });
    P.px(34, 12, 0xf2c14e); P.px(34, 13, 0xc48d2b);
    // hyllan med flaskor och handduk
    P.area(10, 21, 28, 11, (X, Y, i, j) => bJit(j < 2 ? T[4] : T[3], X, Y, 41, 0.04));
    P.area(8, 19, 32, 2, (X, Y, i, j) => (j === 0 ? T[0] : T[3]));
    const bottle = (x, w, h, col, cap) => { P.area(x, 31 - h + 1, w, h, (X, Y, i, j) => (j === 0 && (i === 0 || i === w - 1) ? null : bJit(TB(col)[bCyl(i, w)], X, Y, 42, 0.04))); P.area(x + 1, 31 - h - 1, w - 2, 2, (X, Y, i) => TB(cap)[i === 0 ? 1 : 3]); };
    bottle(12, 4, 7, 0xf2a7b8, 0xfff4ea); bottle(17, 3, 9, 0x4fa6b3, 0xdedbd5); bottle(21, 4, 5, 0xfff4ea, 0x6dbf98);
    for (let r = 0; r < 2; r++) P.oval(30 - r, 29.5 - r * 3.6, 5, 1.9, (X, Y) => fabricPx(X, Y, TB(r ? 0xf79a86 : 0xfff4ea)[bLight(X, Y, 29 - r, 29 - r * 3.6, 5.5, 2.2)], 10));
    P.area(8, 32, 32, 2, (X, Y, i, j) => (j === 0 ? T[0] : T[3]));
    for (const x of [9, 36]) P.area(x, 34, 3, 3, (X, Y, i) => T[i === 0 ? 2 : 4]);
  },
  // gammal sjömanskista
  chest(P) {
    const Wd = 0x8a5a34, T = TB(Wd), Ir = [0x9a98a8, 0x76748a, 0x55536a, 0x3e3c4e, 0x2a2838];
    for (let Y = 7; Y <= 17; Y++) { const ins = Y === 7 ? 4 : Y === 8 ? 2 : Y === 9 ? 1 : 0; for (let X = 4 + ins; X <= 43 - ins; X++) { let c = woodPx(X, Y, Y < 10 ? T[1] : Y > 15 ? T[3] : Wd, 8, { h: true }); if (Y === 12) c = T[4]; if (Y === 13 && X < 40) c = T[1]; if (X > 40) c = bMul(c, 0.85); P.px(X, Y, c); } }
    P.area(3, 17, 42, 2, (X, Y, i, j) => (j === 0 ? T[0] : T[4]));
    P.area(4, 19, 40, GY - 18, (X, Y, i, j) => { let c = woodPx(X, Y, Wd, 9, { h: true }); if (j === 5 || j === 11) c = T[4]; else if (j === 6 || j === 12) c = T[1]; if (i === 0) c = bMix(c, BWHITE, 0.15); if (i > 36) c = bMul(c, 0.85); if (j === GY - 19) c = T[4]; return c; });
    for (const x of [9, 36]) { P.area(x, 7, 3, GY - 6, (X, Y, i) => Ir[i === 0 ? 1 : i === 1 ? 2 : 3]); for (let y = 9; y < GY; y += 5) P.px(x + 1, y, Ir[0]); }
    for (const [x, sx] of [[4, 1], [41, -1]]) { P.rect(x, GY - 2, 3, 2, 0xd4b050); P.px(sx > 0 ? x : x + 2, GY - 3, 0xfff0a8); }
    P.area(20, 14, 8, 8, (X, Y, i, j) => (corner2(i, j, 8, 8) ? null : i === 0 || j === 0 ? 0xfff0a8 : i === 7 || j === 7 ? 0x7a5c1e : bJit(0xd4b050, X, Y, 43, 0.05)));
    P.rect(23, 17, 2, 2, 0x2a1a10); P.px(23, 19, 0x2a1a10); P.px(24, 19, 0x2a1a10); P.px(23, 20, 0x2a1a10);
    for (const x of [1, 44]) P.area(x, 22, 3, 7, (X, Y, i, j) => (i === 1 && j > 0 && j < 6 ? null : Y % 2 ? 0xd9ab79 : 0xb5835a));
  },
  // kompostlåda av trä med en hög av skal och jord
  compost(P) {
    const Wd = 0xa07a50, T = TB(Wd);
    for (let X = 8; X <= 39; X++) { const top = Math.round(14 - 8.5 * Math.sqrt(Math.max(0, 1 - ((X + 0.5 - 23.5) / 16) ** 2))); for (let Y = top; Y <= 16; Y++) P.px(X, Y, bJit([0x8a6a48, 0x6e4e30, 0x5a3c22, 0x46301c, 0x34220f][bLight(X, Y, 21, 10, 17, 8)], X, Y, 44, 0.08)); }
    const bit = (x, y, w, h, c1, c2) => P.area(x, y, w, h, (X, Y, i, j) => (j === 0 ? c1 : c2));
    bit(14, 9, 4, 2, 0x8fd06a, 0x4f9a3a); bit(28, 8, 3, 2, 0xffe08a, 0xd4a830); bit(21, 7, 3, 2, 0xfffaf0, 0xdedbd5); bit(33, 11, 3, 2, 0xf79a46, 0xc8642a); bit(11, 12, 3, 1, 0xfffaf0, 0); bit(25, 11, 2, 2, 0xe0645a, 0xa83f44); bit(18, 12, 2, 1, 0x6dbf98, 0); P.px(26, 10, 0x5e3d25);
    P.area(5, 14, 38, GY - 13, (X, Y, i, j) => {
      const r = (Y - 15) % 7; if (Y > 15 && r >= 5) return bJit(0x2e1e10, X, Y, 45, 0.08);
      let c = woodPx(X, Y, Wd, 10, { h: true }); if (r === 0 || Y === 14) c = T[1]; if (r === 4) c = T[3]; if (i > 32) c = bMul(c, 0.86); return c;
    });
    for (const x of [5, 40]) P.area(x, 12, 3, GY - 11, (X, Y, i, j) => (j === 0 ? T[0] : bJit(T[i === 0 ? 1 : i === 2 ? 4 : 3], X, Y, 46, 0.05)));
    for (let y = 16; y < GY; y += 7) { P.px(6, y, 0xdedbd5); P.px(41, y, 0xa9a6a1); }
  },
};
function corner2(i, j, w, h) { return Math.min(i, w - 1 - i) + Math.min(j, h - 1 - j) < 1; }
const BIN_CACHE = new Map();
function binArt(id) {
  let cv = BIN_CACHE.get(id);
  if (!cv) { const P = new Pix(BW, BH); (BIN_ART[id] || BIN_ART.box)(P); P.outline(); cv = P.flush(); BIN_CACHE.set(id, cv); }
  return cv;
}
let BUB = null;
function bubbleArt() {
  if (!BUB) { const P = new Pix(6, 6); P.oval(3, 3, 2.6, 2.6, (X, Y, t) => (t > 0.55 ? (X + Y < 5 ? 0xffffff : 0xa8d4e6) : 0xe6f4fa)); P.px(2, 2, 0xffffff); P.outline(0.7); BUB = P.flush(); }
  return BUB;
}
export function bin(c, id, x, y, w, h, o = {}) {
  const dx = o.shake ? Math.round(Math.sin(o.shake * 40) * 2) : 0, cx = Math.round(x + w / 2) + dx, by = Math.round(y + h);
  if (o.hot) {
    const gx = Math.round(x), gy = Math.round(y) - 4, gw = Math.round(w), gh = Math.round(h) + 5;
    c.fillStyle = 'rgba(255,224,138,0.8)'; c.fillRect(gx + 1, gy, gw - 2, gh); c.fillRect(gx, gy + 1, gw, gh - 2);
    c.fillStyle = P.butter2; c.fillRect(gx + 2, gy, gw - 4, 1); c.fillRect(gx + 2, gy + gh - 1, gw - 4, 1); c.fillRect(gx, gy + 2, 1, gh - 4); c.fillRect(gx + gw - 1, gy + 2, 1, gh - 4);
  }
  c.fillStyle = 'rgba(42,28,30,0.18)'; c.fillRect(cx - 20, by - 2, 40, 2); c.fillRect(cx - 17, by - 3, 34, 1);
  c.drawImage(binArt(id), cx - BW / 2, by - BH - (o.hot ? 1 : 0));
  if (o.ok) {
    const a = Math.max(0, 1 - o.ok / 1.2); c.globalAlpha = a;
    for (let i = 0; i < 5; i++) { const t = o.ok * 16 + i * 4, bx = cx - 15 + i * 7 + Math.round(Math.sin(t * 0.5 + i) * 1.5), byy = by - BH + 2 - Math.round(t % 18); c.drawImage(bubbleArt(), bx - 3, byy - 3); }
    c.globalAlpha = 1;
  }
}
