// Sakerna att plocka (del B: disk, hyllan, badrumsskåpet, kistan och komposten), målade per pixel i Cafe Tycoons
// stil. Samma regler som sprites-a.js: 24 × 24, mitten (12, 12), ingen egen svart kontur (items.js lägger på den).
// Ljuset kommer uppifrån vänster: varje färg får fem toner (högdager, ljus, bas, skugga, mörk) och lite brus.
import { mix, mul, jit, hash, WHITE } from './pix.js';

// ---------- små hjälpare ----------
const TN = (c) => [mix(c, WHITE, 0.55), mix(c, WHITE, 0.25), c, mul(c, 0.78), mul(c, 0.58)];
// cylinder: ton efter läget i bredden (kant, glans, ljus, bas, skugga, mörk kant)
const cylI = (i, w) => { const f = (i + 0.5) / w; return f < 0.1 ? 2 : f < 0.3 ? 0 : f < 0.48 ? 1 : f < 0.72 ? 2 : f < 0.88 ? 3 : 4; };
const cyl = (c, i, w) => TN(c)[cylI(i, w)];
// klot/ellips: ton efter normalen (ljus uppifrån vänster)
const ballI = (X, Y, cx, cy, rx, ry) => {
  const nx = (X + 0.5 - cx) / rx, ny = (Y + 0.5 - cy) / ry, t = Math.hypot(nx, ny), l = -(nx * 0.55 + ny * 0.8) * 0.7 + (1 - t) * 0.35;
  return l > 0.5 ? 0 : l > 0.2 ? 1 : l > -0.18 ? 2 : l > -0.45 ? 3 : 4;
};
const ball = (c, X, Y, cx, cy, rx, ry) => TN(c)[ballI(X, Y, cx, cy, rx, ry)];
// avskuret hörn i en w × h-ruta (radie r)
const corner = (i, j, w, h, r = 1) => Math.min(i, w - 1 - i) + Math.min(j, h - 1 - j) < r;
// pixelkarta med brus
function mapj(P, x, y, rows, pal, seed = 1, amt = 0.04) {
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c != null) P.px(x + i, y + j, jit(c, x + i, y + j, seed, amt)); } });
}
// ett löv: mitt (cx, cy), vinkel a, längd L, halvbredd W
function leafAt(P, cx, cy, a, L, W, col, seed) {
  const ca = Math.cos(a), sa = Math.sin(a), T = TN(col);
  for (let Y = Math.floor(cy - L); Y <= cy + L; Y++) for (let X = Math.floor(cx - L); X <= cx + L; X++) {
    const dx = X + 0.5 - cx, dy = Y + 0.5 - cy, u = dx * ca + dy * sa, v = -dx * sa + dy * ca, f = (2 * u) / L;
    if (Math.abs(f) > 1) continue;
    const hw = W * Math.pow(1 - f * f, 0.75) + 0.25; if (Math.abs(v) > hw) continue;
    let k = v < 0 ? 1 : 2; if (Math.abs(v) > hw - 0.9 || Math.abs(f) > 0.86) k = v < 0 ? 3 : 4;
    if (Math.abs(v) < 0.5) k = 3;                                             // mittnerven
    else if (((u + Math.abs(v) * 1.1) % 3 + 3) % 3 < 0.7) k = Math.min(4, k + 1); // sidonerver
    if (hash(X, Y, seed) > 0.9) k = Math.min(4, k + 1);                        // torra fläckar
    P.px(X, Y, jit(T[k], X, Y, seed, 0.05));
  }
  P.line(cx - ca * L * 0.5, cy - sa * L * 0.5, cx - ca * (L * 0.5 + 2), cy - sa * (L * 0.5 + 2), T[4]);
}
// bubbla (genomskinlig med glans)
function bubble(P, cx, cy, r) {
  for (let Y = Math.floor(cy - r); Y <= cy + r; Y++) for (let X = Math.floor(cx - r); X <= cx + r; X++) {
    const t = Math.hypot((X + 0.5 - cx) / r, (Y + 0.5 - cy) / r); if (t > 1) continue;
    if (t > 0.6) P.px(X, Y, X + Y < cx + cy ? 0xeef8fc : 0xa8d4e6, 0.95); else P.px(X, Y, 0xe6f4fa, 0.35);
  }
  P.px(cx - r * 0.45, cy - r * 0.45, WHITE);
}
const WOOD = 0x9a6438, STEEL = 0xa8b2bc;

export const SPR_B = {
  // inbunden bok med guldtitel och bokmärke
  book(P) {
    const R = 0xc0443c, T = TN(R);
    P.area(5, 18, 15, 1, (X) => jit(T[4], X, 18, 3, 0.04));                                       // bakre pärmen
    P.area(6, 16, 14, 2, (X, Y, i, j) => (i === 13 ? jit(T[4], X, Y, 3, 0.04) : jit(j === 0 ? 0xfaf3e2 : (X & 1 ? 0xd8cbb0 : 0xe6dcc6), X, Y, 2, 0.03)));
    P.vl(5, 16, 2, T[3]);
    P.area(5, 6, 15, 10, (X, Y, i, j) => {
      if (corner(i, j, 15, 10, 1)) return null;
      let k = j === 0 ? 1 : j === 9 ? 3 : 2; if (i === 0) k = 1; if (i === 14) k = 3; if (i === 2) k = 4; if (i === 1 && j > 0 && j < 9) k = 0;
      return jit(T[k], X, Y, 3, 0.06);
    });
    // titelfält i guld
    P.area(10, 8, 7, 5, (X, Y, i, j) => { if (corner(i, j, 7, 5, 1)) return null; const e = i === 0 || j === 0 || i === 6 || j === 4; return e ? (i === 0 || j === 0 ? 0xf2c14e : 0xb88a2e) : mul(R, 0.82); });
    P.hl(11, 9, 5, 0xffe08a); P.hl(12, 11, 3, 0xf2c14e);
    P.px(5, 9, 0xf2c14e); P.px(5, 12, 0xf2c14e);
    // bokmärke
    P.vl(16, 16, 3, 0x4fa6b3); P.px(16, 19, 0x2f7a8c);
  },
  // kaffekopp med fat (Cafe Tycoons kopp)
  cup(P) {
    mapj(P, 5, 7, [
      '..WWWWWWWW...',
      '.W33333333W..',
      'W3222222223W.',
      'W2241111122W.',
      '.W22222222W..',
      '.LRRRRRRRvwgg',
      '.LBBBBBBBbw.g',
      '.LWWWWWWWvwgg',
      '..LWWWWWvw...',
      '...wwwwww....',
      'QPPPPPPPPPPPp',
      '.ppppppppppp.',
    ], { W: 0xf4f1ea, L: WHITE, w: 0xc6bdac, v: 0xdcd4c6, R: WHITE, B: 0x4fa6b3, b: 0x2f7a8c, g: 0xb6ad9c, Q: WHITE, P: 0xeae4da, p: 0xaea493, 1: 0xd99c5c, 2: 0xae682c, 3: 0x5a2a12, 4: 0xf2c486 }, 5, 0.03);
  },
  // tallrik med blå kant och matrester
  plate(P) {
    const cx = 12, cy = 13.5;
    P.oval(cx + 0.5, cy + 1, 9, 4.4, (X, Y) => jit(0xa89e8c, X, Y, 4, 0.04));
    P.oval(cx, cy, 9, 4.4, (X, Y, t) => {
      const tl = X + 0.5 < cx - 2 || Y + 0.5 < cy - 1.5, br = X + 0.5 > cx + 3 && Y + 0.5 > cy;
      let c;
      if (t > 0.9) c = tl ? WHITE : br ? 0xcfc6b6 : 0xf4f1ea;
      else if (t > 0.76) c = tl ? 0x6a9ad8 : br ? 0x2f5a9a : 0x4a7cc0;
      else if (t > 0.62) c = tl ? 0xf8f6f0 : 0xe8e2d6;
      else c = Y + 0.5 < cy - 1 ? 0xddd5c6 : 0xeee8dc;
      return jit(c, X, Y, 4, 0.03);
    });
    // matrester: tomatsås och smulor
    P.rect(13, 13, 3, 2, 0xe0645a); P.px(13, 13, 0xf79a86); P.px(15, 14, 0xa83f44); P.px(16, 13, 0xc84a44); P.px(12, 15, 0xe0645a);
    P.px(9, 14, 0xb5835a); P.px(10, 15, 0x8a5d3b); P.px(8, 13, 0xd9ab79);
  },
  // stekpanna av gjutjärn med träskaft
  pan(P) {
    const cx = 9.5, cy = 13, rx = 7.5, ry = 5.5, I = 0x4e4e5a;
    P.oval(cx, cy, rx, ry, (X, Y, t) => {
      const a = X + 0.5 - cx + (Y + 0.5 - cy) * 1.3;   // < 0 → uppe till vänster
      let c;
      if (t > 0.82) c = a < -3 ? 0x8a8a9a : a > 3 ? 0x2c2c36 : I;              // kanten
      else if (t > 0.64) c = a < -2 ? 0x2a2a34 : a > 2 ? 0x6a6a78 : 0x3e3e48;   // innerväggen (skuggad uppe)
      else c = 0x34343e;
      return jit(c, X, Y, 6, 0.06);
    });
    P.px(7, 11, 0x5a5a68); P.px(8, 11, 0x5a5a68); P.px(7, 12, 0x4a4a56);      // fettglans
    P.px(11, 14, 0x8a5d3b); P.px(10, 15, 0x5e3d25); P.px(12, 12, 0xc48d2b);  // brända rester
    P.area(17, 12, 2, 3, (X, Y, i, j) => (j === 0 ? 0x7a7a88 : j === 2 ? 0x2c2c36 : I));
    P.area(19, 11, 4, 4, (X, Y, i, j) => { if (corner(i, j, 4, 4, 1)) return null; const k = j === 0 ? 1 : j === 3 ? 4 : j === 2 ? 3 : 2; return jit(TN(WOOD)[k], X, Y, 7, 0.06); });
    P.px(21, 12, 0x3a2414);
  },
  // gul badanka
  duck(P) {
    const Yc = 0xffd23a;
    P.area(18, 9, 4, 4, (X, Y, i, j) => (i < 3 - j ? null : jit(TN(Yc)[j < 2 ? 1 : 2], X, Y, 8, 0.04)));   // stjärten
    P.oval(13, 14.5, 7, 4.5, (X, Y) => jit(ball(Yc, X, Y, 12, 13.5, 8, 5.5), X, Y, 8, 0.04));
    P.oval(14.5, 14, 3.5, 1.8, (X, Y, t) => (t > 0.7 && Y < 14 ? jit(mix(Yc, WHITE, 0.4), X, Y, 8, 0.03) : t > 0.55 ? jit(mul(Yc, 0.8), X, Y, 8, 0.03) : null));
    P.oval(9, 8, 4.2, 4.2, (X, Y) => jit(ball(Yc, X, Y, 8.5, 7.5, 4.6, 4.6), X, Y, 8, 0.04));
    P.map(2, 8, ['.OOO', 'OOoo', '.ddd'], { O: 0xf8962e, o: 0xe0741c, d: 0xb85a14 });
    P.rect(8, 6, 2, 2, 0x2a1a10); P.px(8, 6, WHITE);
    P.px(11, 9, 0xf79a86);
  },
  // hög med torra löv: två avlånga bakom och ett lönnlöv framför
  leaf(P) {
    leafAt(P, 7.5, 12, -0.9, 11, 3.2, 0xf0c04a, 11);
    leafAt(P, 17, 13, 0.6, 10, 3, 0x9a6a3a, 12);
    const M = [
      '......o......',
      '.....ooo.....',
      '..o..ooo..o..',
      '..oo.ooo.oo..',
      'o.ooooooooo.o',
      'ooooooooooooo',
      '.ooooooooooo.',
      '..ooooooooo..',
      '.ooooooooooo.',
      '....ooooo....',
      '......s......',
      '......s......',
    ], C = 0xe0703a, T = TN(C);
    M.forEach((r, j) => { for (let i = 0; i < r.length; i++) {
      if (r[i] === '.') continue; const X = 6 + i, Y = 7 + j;
      if (r[i] === 's') { P.px(X, Y, T[4]); continue; }
      const dx = i - 6, dy = j - 6, edge = r[i - 1] !== 'o' || r[i + 1] !== 'o' || (M[j - 1] || '')[i] !== 'o' || (M[j + 1] || '')[i] !== 'o';
      let k = dx + dy < -3 ? 1 : dx + dy > 3 ? 3 : 2;
      if (dx === 0 || (dy < 0 && Math.abs(dx) === -dy && dy > -5) || (dy > 0 && dy < 3 && Math.abs(dx) === dy * 2)) k = 4;   // nerverna
      if (edge && k < 3) k = dx + dy < 0 ? 2 : 3;
      if (hash(X, Y, 16) > 0.9) k = Math.min(4, k + 1);
      P.px(X, Y, jit(T[k], X, Y, 16, 0.05));
    } });
  },
  // blomkruka av terrakotta med ett skott
  pot(P) {
    const C = 0xc8643c, T = TN(C), G = 0x6dbf98;
    P.line(12, 11, 12, 6, 0x3f8f6e); P.px(13, 7, 0x3f8f6e);
    P.oval(9, 6, 2.8, 1.5, (X, Y) => jit(ball(G, X, Y, 8.5, 5.5, 3, 2), X, Y, 9, 0.05));
    P.oval(15.5, 4.8, 2.8, 1.5, (X, Y) => jit(ball(G, X, Y, 15, 4.3, 3, 2), X, Y, 9, 0.05));
    P.line(10, 6, 12, 7, 0x3f8f6e); P.line(15, 5, 13, 7, 0x3f8f6e);
    P.hl(6, 10, 12, T[1]);                                                                   // bakre kanten
    P.area(7, 11, 10, 1, (X) => jit(hash(X, 11, 9) > 0.5 ? 0x4a3020 : 0x5e3d25, X, 11, 9, 0.06)); // jorden
    P.px(6, 11, T[2]); P.px(17, 11, T[3]);
    P.area(5, 12, 14, 3, (X, Y, i, j) => { if (corner(i, j, 14, 3, 1)) return null; const k = j === 0 ? 0 : j === 2 ? (i > 9 ? 4 : 3) : cylI(i, 14) < 2 ? 1 : cylI(i, 14) > 2 ? 3 : 2; return jit(T[k], X, Y, 9, 0.05); });
    for (let Y = 15; Y <= 19; Y++) { const d = Math.floor((Y - 15) * 0.45), x0 = 6 + d, w = 12 - 2 * d; for (let i = 0; i < w; i++) P.px(x0 + i, Y, jit(Y === 15 ? T[4] : Y === 19 ? T[3] : cyl(C, i, w), x0 + i, Y, 9, 0.06)); }
  },
  // musselskal (kammussla)
  shell(P) {
    const hx = 12, hy = 18.5, a0 = -Math.PI + 0.42, a1 = -0.42, n = 7, base = 0xf6b08a;
    for (let Y = 7; Y <= 19; Y++) for (let X = 2; X <= 22; X++) {
      const dx = X + 0.5 - hx, dy = Y + 0.5 - hy, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      if (a < a0 || a > a1 || r < 1) continue;
      const fa = (a - a0) / (a1 - a0), rib = Math.floor(fa * n), f = fa * n - rib;
      if (r > 8.6 + 1.1 * Math.sin(Math.PI * f)) continue;
      let k = f < 0.25 ? 1 : f < 0.6 ? 2 : f < 0.85 ? 3 : 4;
      if (fa < 0.35 && k > 1) k--; if (fa > 0.7 && k < 4) k++;
      if (Math.abs(r - 4) < 0.5 || Math.abs(r - 6.8) < 0.5) k = Math.min(4, k + 1);
      if (r > 8.4 + 1.1 * Math.sin(Math.PI * f) - 0.9 && k > 0) k--;
      P.px(X, Y, jit(TN(base)[k], X, Y, 10, 0.05));
    }
    P.area(8, 17, 8, 2, (X, Y, i, j) => (corner(i, j, 8, 2, 1) ? null : jit(TN(0xe8946e)[j === 0 ? 1 : 3], X, Y, 10, 0.04)));
    P.px(12, 17, 0xc8704e);
  },
  // hårborste med träskaft och borst
  brush(P) {
    const W = 0x9a5a34, T = TN(W);
    // borsten: bakre raden (ljusare, högre) och främre raden
    for (const x of [12, 14, 16, 18, 20]) { P.vl(x, 7, 4, 0x8a7a84); P.px(x, 6, 0xf2d6de); }
    for (const x of [11, 13, 15, 17, 19]) { P.vl(x, 9, 4, 0x3a2a34); P.px(x, 8, WHITE); P.px(x, 9, 0xf2a7b8); }
    P.area(10, 12, 12, 2, (X, Y, i, j) => (corner(i, j, 12, 2, 1) && j === 0 ? null : jit(j === 0 ? 0xf2a7b8 : 0xc96f87, X, Y, 11, 0.04)));
    P.area(9, 14, 14, 5, (X, Y, i, j) => (corner(i, j, 14, 5, 2) ? null : jit(T[j === 0 ? 0 : j === 1 ? 1 : j === 4 ? 4 : j === 3 ? 3 : 2], X, Y, 11, 0.06)));
    P.area(2, 15, 8, 3, (X, Y, i, j) => (i === 0 && j !== 1 ? null : jit(T[j === 0 ? 1 : j === 2 ? 3 : 2], X, Y, 11, 0.06)));
    P.px(4, 16, 0x3a2414); P.px(9, 15, T[0]);
  },
  // syltburk med rutigt tyglock
  jar(P) {
    const J = 0xa82838;
    P.area(6, 10, 12, 9, (X, Y, i, j) => {
      if (corner(i, j, 12, 9, 2) && j > 4) return null;
      let c = cyl(J, i, 12); if (j === 0) c = 0xe6f0f2; if (j === 8) c = mul(J, 0.5);
      if (i === 1 && j > 0 && j < 7) c = 0xf2d0d4;                // glasets glans
      return jit(c, X, Y, 12, 0.05);
    });
    P.area(8, 13, 8, 4, (X, Y, i, j) => (corner(i, j, 8, 4, 1) ? null : jit(j === 0 ? 0xfffaf0 : j === 3 ? 0xd8ccb0 : 0xf4ecd8, X, Y, 12, 0.03)));
    P.rect(11, 14, 2, 2, 0xe0645a); P.px(11, 14, 0xf79a86); P.px(12, 13, 0x6dbf98);
    // rutigt tyg över locket, med snöre
    const gi = (X, Y) => ((X >> 1) & 1) + ((Y >> 1) & 1);
    for (const [y, x0, x1] of [[5, 8, 15], [6, 7, 16], [7, 6, 17], [8, 5, 18]]) for (let X = x0; X <= x1; X++) {
      const g = gi(X, y), c = g === 2 ? 0xd8443c : g === 1 ? 0xf2a098 : 0xfff4ee;
      P.px(X, y, jit(X < 9 && y < 8 ? mix(c, WHITE, 0.2) : X > 15 ? mul(c, 0.85) : c, X, y, 12, 0.04));
    }
    for (let X = 5; X <= 18; X += 2) P.px(X, 9, X > 14 ? 0xb8443c : 0xe86058);
    P.hl(6, 9, 1, 0xd9ab79); P.hl(7, 9, 1, 0xd9ab79);
    P.area(6, 9, 12, 1, (X, Y, i) => (i % 3 === 1 ? 0xb5835a : null));
    P.px(17, 10, 0xd9ab79); P.px(18, 11, 0xb5835a);
  },
  // emaljmugg (Cafe Tycoons mugg) i havsblått
  mug(P) {
    mapj(P, 5, 7, [
      '..EEEEEEEE....',
      '.E33333333E...',
      'E3222222223E..',
      'E2241111122E..',
      '.E22222222E...',
      '.MRRRRRRRRmkk.',
      '.LMMMMMMMMmm.k',
      '.LMdMMMMMdmm.k',
      '.LMMMMdMMMmmkk',
      '.MMMMMMMMMmm..',
      '..mmmmmmmmm...',
    ], { E: 0xf4f1ea, R: 0xf4f1ea, M: 0x3f86c4, L: 0x86c0ea, m: 0x1f4f80, d: 0xfff4ea, k: 0x2a62a0, 1: 0xe8a848, 2: 0xc8822a, 3: 0x7a4a14, 4: 0xf6d080 }, 13, 0.04);
  },
  // glaserad skål med en sked i
  bowl(P) {
    const G = 0x6dbf98, cx = 12, top = 10;
    P.line(14, 10, 19, 4, 0x98a2ae, 1, 2); P.line(14, 9, 19, 3, 0xeef3f6); P.rect(19, 2, 2, 2, 0xc4ccd4);   // skeden
    for (let Y = top; Y <= 17; Y++) {
      const hw = 7.6 * Math.sqrt(Math.max(0, 1 - ((Y + 0.5 - top) / 8.4) ** 2)), x0 = Math.round(cx - hw), w = Math.round(cx + hw) - x0;
      for (let i = 0; i < w; i++) { let c = cyl(G, i, w); if (Y === 12 || Y === 13) c = mix(c, 0xfff4e0, 0.55); P.px(x0 + i, Y, jit(c, x0 + i, Y, 14, 0.05)); }
    }
    P.area(9, 18, 6, 1, (X, Y, i) => (i === 5 ? mul(G, 0.5) : mul(G, 0.66)));
    P.oval(cx, top, 7.6, 2.6, (X, Y, t) => {
      if (t > 0.72) return jit(X < cx ? 0xfffaf0 : 0xe6dcc6, X, Y, 14, 0.03);
      return jit(Y + 0.5 < top ? 0xc8bca4 : 0xeadfca, X, Y, 14, 0.04);
    });
    P.px(11, 10, 0xe8d8a8); P.px(13, 11, 0xd9c48a);   // gröt
    P.line(14, 10, 15, 9, 0x98a2ae, 1, 2);
  },
  // dricksglas med vatten
  glass(P) {
    for (let Y = 5; Y <= 18; Y++) {
      const x0 = 7 + Math.floor((Y - 5) / 7), x1 = 16 - Math.floor((Y - 5) / 7);
      for (let X = x0; X <= x1; X++) {
        const i = X - x0, w = x1 - x0;
        if (Y === 5) { P.px(X, Y, 0xf2fbfd, 0.95); continue; }
        if (Y >= 17) { P.px(X, Y, Y === 17 ? 0xc8e6ee : 0x9cc8d6, 0.95); continue; }
        if (i === 0) { P.px(X, Y, 0xd8eef4, 0.9); continue; }
        if (i === w) { P.px(X, Y, 0x8cb8c8, 0.9); continue; }
        if (Y === 10) { P.px(X, Y, 0xd8f2f6, 0.95); continue; }
        if (Y > 10) P.px(X, Y, i > w - 3 ? 0x4f96b0 : 0x78bcd2, 0.7); else P.px(X, Y, 0xe8f6fa, 0.28);
      }
    }
    P.vl(9, 6, 10, WHITE, 0.85); P.px(9, 10, WHITE); P.vl(14, 12, 3, WHITE, 0.6);
  },
  // kastrull av koppar
  saucepan(P) {
    const C = 0xc87a46, T = TN(C);
    P.area(16, 10, 6, 2, (X, Y, i, j) => (i === 5 && j === 1 ? null : jit(j === 0 ? 0x5a5a66 : 0x2e2e38, X, Y, 15, 0.05)));
    P.px(21, 10, 0x6a6a78); P.px(20, 10, 0x1d1d26);
    P.area(4, 11, 12, 8, (X, Y, i, j) => {
      if (j === 7 && (i === 0 || i === 11)) return null;
      let c = cyl(C, i, 12); if (j === 6) c = mul(c, 0.86); if (j === 7) c = T[4];
      if (j === 1) c = mul(c, 0.92);
      return jit(c, X, Y, 15, 0.06);
    });
    P.oval(10, 10.5, 6.2, 2.2, (X, Y, t) => {
      if (t > 0.6) return jit(X < 10 ? T[0] : T[2], X, Y, 15, 0.05);
      return jit(Y + 0.5 < 10.5 ? 0x4a2a1a : 0x7a4a2a, X, Y, 15, 0.05);
    });
    P.px(15, 12, 0xffe08a); P.px(15, 14, 0xc48d2b);   // nitar
  },
  // bestick: gaffel och kniv med träskaft
  cutlery(P) {
    const S = STEEL, W = WOOD;
    // gaffeln
    for (const tx of [6, 8, 10]) P.area(tx, 2, 1, 5, (X, Y, i, j) => jit(TN(S)[tx === 6 ? 0 : tx === 8 ? 1 : 3], X, Y, 16, 0.04));
    P.area(6, 7, 5, 2, (X, Y, i) => TN(S)[cylI(i, 5)]);
    P.area(7, 9, 3, 2, (X, Y, i) => TN(S)[i === 0 ? 1 : i === 1 ? 2 : 3]);
    P.area(7, 11, 3, 9, (X, Y, i, j) => (j === 8 && i !== 1 ? null : jit(TN(W)[j === 8 ? 3 : i === 0 ? 1 : i === 1 ? 2 : 3], X, Y, 16, 0.07)));
    P.px(8, 13, 0xf2c14e); P.px(8, 17, 0xf2c14e);
    // kniven
    for (let Y = 2; Y <= 12; Y++) { const x0 = Y === 2 ? 15 : Y === 3 ? 14 : 13; for (let X = x0; X <= 16; X++) P.px(X, Y, jit(TN(S)[X === 13 ? 0 : X === 14 ? 1 : X === 15 ? 2 : 3], X, Y, 17, 0.04)); }
    P.area(13, 13, 4, 1, (X, Y, i) => TN(0x8a949e)[i === 0 ? 1 : i === 3 ? 4 : 2]);
    P.area(13, 14, 4, 6, (X, Y, i, j) => (j === 5 && (i === 0 || i === 3) ? null : jit(TN(W)[j === 5 ? 3 : cylI(i, 4) < 2 ? 1 : cylI(i, 4) > 2 ? 3 : 2], X, Y, 17, 0.07)));
    P.px(14, 15, 0xf2c14e); P.px(14, 18, 0xf2c14e);
  },
  // tekanna med prickar
  teapot(P) {
    const C = 0xd9706a, T = TN(C);
    // pipen
    P.line(6, 15, 3, 10, T[3], 1, 2); P.line(5, 14, 2, 9, T[1]); P.px(2, 9, T[0]); P.px(3, 9, T[2]);
    // handtaget
    P.oval(18.5, 13.5, 3.2, 3.4, (X, Y, t) => (t > 0.5 && X >= 18 ? jit(X === 18 || Y < 12 ? T[2] : T[3], X, Y, 18, 0.05) : null));
    P.oval(12, 14, 6.6, 4.9, (X, Y) => {
      let c = ball(C, X, Y, 11, 12.5, 7.5, 6);
      if ((X + Y * 3) % 6 === 0 && (Y & 1) === 0 && Y > 10 && Y < 18) c = mix(c, WHITE, 0.75);
      return jit(c, X, Y, 18, 0.04);
    });
    P.hl(7, 10, 10, 0xfff4ea);   // vit kant runt locket
    P.oval(12, 9.3, 4.2, 1.4, (X, Y) => jit(X < 12 ? T[1] : T[2], X, Y, 18, 0.04));
    P.oval(12, 7.2, 1.4, 1.3, (X, Y) => jit(ball(C, X, Y, 11.5, 6.8, 1.6, 1.6), X, Y, 18, 0.03));
  },
  // kryddburk (paprika) med strölock
  spice(P) {
    const C = 0xc8502a;
    P.area(9, 5, 7, 3, (X, Y, i, j) => { if (j === 0 && (i === 0 || i === 6)) return null; let c = TN(STEEL)[j === 0 ? 0 : cylI(i, 7)]; if (j === 0 && i % 2 === 0 && i > 0 && i < 6) c = 0x4a525c; return c; });
    P.area(9, 8, 7, 11, (X, Y, i, j) => {
      if (j === 10 && (i === 0 || i === 6)) return null;
      if (j < 2) return i === 1 ? WHITE : jit(0xdcecf0, X, Y, 19, 0.03);
      let c = cyl(C, i, 7); if (hash(X, Y, 19) > 0.75) c = mul(c, 0.85); if (j === 10) c = mul(C, 0.55);
      if (i === 1 && j < 9) c = mix(c, WHITE, 0.45);
      return jit(c, X, Y, 19, 0.04);
    });
    P.area(9, 12, 7, 4, (X, Y, i, j) => jit(i === 6 ? 0xd8ccb0 : j === 0 ? 0xfffaf0 : 0xf4ecd8, X, Y, 19, 0.03));
    P.px(11, 13, 0x3f8f6e); P.px(12, 13, 0x6dbf98); P.px(12, 14, 0x3f8f6e); P.hl(11, 15, 3, 0xc9b38f);
  },
  // rund kakburk i blått och guld
  tin(P) {
    const B = 0x2f5fa8, Gd = 0xe8b84a;
    P.area(4, 11, 16, 8, (X, Y, i, j) => {
      if (j === 7 && (i === 0 || i === 15)) return null;
      let c = cyl(B, i, 16); if (j === 6 || j === 7) c = cyl(Gd, i, 16); if (j === 7) c = mul(c, 0.8);
      return jit(c, X, Y, 20, 0.05);
    });
    for (const x of [7, 12, 17]) { P.rect(x - 1, 13, 2, 2, 0xf6e2b0); P.px(x - 1, 13, 0xfff4d8); P.px(x, 14, 0xc89a5a); }
    P.oval(12, 10, 8.2, 3, (X, Y, t) => {
      if (t > 0.82) return jit(X < 12 ? TN(Gd)[1] : TN(Gd)[3], X, Y, 20, 0.04);
      if (t < 0.45) return jit(t < 0.3 ? 0xfff4ea : 0xf6e2b0, X, Y, 20, 0.03);
      return jit(X + Y * 2 < 30 ? TN(B)[1] : B, X, Y, 20, 0.05);
    });
    P.px(12, 10, 0xe0645a); P.px(11, 10, 0xe0645a);
    P.hl(4, 11, 16, 0xc48d2b);
  },
  // vas med vågrand
  vase(P) {
    const C = 0x2f7a8c, hw = (Y) => [3, 2, 1.8, 2, 3.4, 4.6, 5.4, 5.8, 6, 6, 5.8, 5.4, 4.8, 4, 3.6, 3.4][Y - 4];
    for (let Y = 4; Y <= 19; Y++) {
      const h = hw(Y), x0 = Math.round(12 - h), w = Math.round(12 + h) - x0;
      for (let i = 0; i < w; i++) {
        const X = x0 + i; let c = cyl(C, i, w);
        if (Y === 4) c = i < 2 ? 0x8fd0d3 : 0x4fa6b3;
        if (Math.abs(Y + 0.5 - 13.5 - Math.sin(X * 1.2) * 0.8) < 0.65) c = mix(c, 0xfff4ea, 0.8);
        if (Y === 19) c = mul(C, 0.55);
        P.px(X, Y, jit(c, X, Y, 21, 0.05));
      }
    }
    P.px(11, 4, 0x183a4a); P.px(12, 4, 0x183a4a);
  },
  // schampoflaska med pump
  shampoo(P) {
    const C = 0x9580c4;
    P.area(8, 9, 9, 10, (X, Y, i, j) => {
      if (corner(i, j, 9, 10, j < 5 ? 2 : 1)) return null;
      let c = cyl(C, i, 9); if (j === 0) c = mix(c, WHITE, 0.25); if (j === 9) c = mul(C, 0.6);
      return jit(c, X, Y, 22, 0.05);
    });
    P.area(9, 12, 7, 5, (X, Y, i, j) => jit(i === 6 ? 0xd8ccd8 : j === 0 ? WHITE : 0xf4f1f6, X, Y, 22, 0.03));
    P.px(12, 13, 0xf2a7b8); P.rect(11, 14, 3, 1, 0xf2a7b8); P.px(12, 15, 0xc96f87);
    P.area(10, 7, 5, 2, (X, Y, i) => TN(0xeae4da)[cylI(i, 5)]);
    P.area(11, 5, 3, 2, (X, Y, i) => TN(0xeae4da)[i === 0 ? 0 : i === 1 ? 2 : 3]);
    P.area(7, 3, 7, 2, (X, Y, i, j) => (j === 1 && i < 5 ? (i === 0 ? TN(0xeae4da)[3] : null) : TN(0xeae4da)[j === 0 ? 0 : 3]));
    P.px(7, 5, 0xaea493);
  },
  // tandborste med tandkräm
  toothbrush(P) {
    const C = 0x3aa8c0, yc = (x) => Math.round(14 - (x - 3) * 0.22);
    for (let X = 3; X <= 21; X++) {
      const y = yc(X), head = X <= 8, th = head ? 2 : X <= 10 ? 2 : 3, top = head ? y : y - 1;
      for (let k = 0; k < th; k++) {
        let c = TN(C)[k === 0 ? 1 : k === th - 1 ? 3 : 2];
        if (X >= 13 && X <= 16 && k === 1) c = 0xf4f1ea;
        if (X === 21) c = mul(c, 0.85);
        P.px(X, top + k, jit(c, X, top + k, 23, 0.04));
      }
      if (head) {
        for (let k = 1; k <= 3; k++) P.px(X, y - k, X % 2 ? (k === 3 ? WHITE : 0xdcecf4) : (k === 3 ? 0xa8dcf0 : 0x78bcd8));
        P.px(X, y - 4, X === 3 || X === 8 ? null : (X % 3 === 0 ? 0xe0645a : WHITE));
        if (X > 3 && X < 8) P.px(X, y - 5, X === 5 ? 0x4fa6b3 : WHITE);
      }
    }
  },
  // tvål med såpbubblor
  soap(P) {
    const C = 0xf2a7b8, T = TN(C);
    P.area(5, 14, 14, 4, (X, Y, i, j) => (corner(i, j, 14, 4, 1) ? null : jit(j === 3 ? T[4] : i < 2 ? T[2] : T[3], X, Y, 24, 0.04)));
    P.area(5, 10, 14, 4, (X, Y, i, j) => (corner(i, j, 14, 4, 2) && j === 0 ? null : jit(j === 0 || i < 2 ? T[0] : T[1], X, Y, 24, 0.04)));
    P.oval(12, 12, 4, 1.4, (X, Y, t) => (t > 0.6 ? (Y < 12 ? T[2] : T[0]) : null));
    bubble(P, 17.5, 6.5, 3); bubble(P, 6.5, 7.5, 2); bubble(P, 21, 10, 1.6); bubble(P, 11, 7, 1.4);
  },
  // toarulle med en lös flik
  toiletroll(P) {
    const C = 0xf4f1ea;
    P.area(5, 9, 13, 9, (X, Y, i, j) => {
      let c = cyl(C, i, 13); if (cylI(i, 13) >= 3) c = mix(c, 0x9aa4c0, 0.18);
      if ((X + Y * 2) % 4 === 0) c = mul(c, 0.95);
      return jit(c, X, Y, 25, 0.03);
    });
    P.oval(11, 18, 6.5, 1.6, (X, Y) => (Y >= 18 ? jit(mix(0xc6bdac, 0x9aa4c0, 0.2), X, Y, 25, 0.03) : null));
    P.oval(11, 9, 6.5, 2.6, (X, Y, t) => {
      if (t < 0.22) return 0x4a3020;
      if (t < 0.38) return Y < 9 ? 0x8a5d3b : 0xc8a070;
      return jit(X < 11 && Y < 10 ? WHITE : 0xeae6dc, X, Y, 25, 0.03);
    });
    // fliken som hänger ner
    P.area(15, 12, 4, 8, (X, Y, i, j) => {
      if ((j === 7 && i === 3) || (j < 2 && i === 3)) return null;
      let c = i === 0 ? 0xc6c0b4 : 0xf8f6f0; if (j === 4) c = (X & 1) ? 0xbab4a8 : c; if (j === 7) c = 0xd8d2c6;
      return jit(c, X, Y, 25, 0.03);
    });
  },
  // vissna blommor i papper
  flower(P) {
    const K = 0xc9a074, T = TN(K);
    // stjälkarna
    P.line(10, 10, 7, 6, 0x5e6e30); P.line(7, 6, 5, 8, 0x5e6e30);
    P.line(12, 10, 12, 4, 0x4e5e28);
    P.line(14, 10, 17, 5, 0x5e6e30); P.line(17, 5, 19, 7, 0x5e6e30);
    P.px(9, 7, 0x8a9a5a); P.px(15, 7, 0x4e5e28);
    // hängande blomhuvuden (bleka, bruna kanter)
    const head = (cx, cy, c) => {
      P.oval(cx, cy, 2.8, 2.2, (X, Y) => jit(ball(c, X, Y, cx - 0.5, cy - 0.8, 2.8, 2.4), X, Y, 26, 0.05));
      P.px(cx - 1, cy + 2, mul(c, 0.7)); P.px(cx + 1, cy + 2, mul(c, 0.7));   // hängande kronblad
      P.px(cx, cy - 1, 0x8a5a2a); P.px(cx, cy, 0x6a4a2a);
    };
    head(5, 10, 0xe08a9a); head(12, 3.5, 0xd8a0c0); head(19, 9, 0xe8b860);
    P.px(3, 13, 0xb87080); P.px(20, 12, 0xb89040);
    // pappersstruten
    for (let Y = 10; Y <= 20; Y++) {
      const hw = 6.5 - (Y - 10) * 0.55, x0 = Math.round(12 - hw), w = Math.max(1, Math.round(12 + hw) - x0);
      for (let i = 0; i < w; i++) { const X = x0 + i; let c = cyl(K, i, w); if (Y === 10) c = T[1]; if (X - 12 === Math.round((Y - 10) * 0.6) - 2) c = T[4]; P.px(X, Y, jit(c, X, Y, 26, 0.05)); }
    }
    P.hl(8, 13, 9, 0xe0645a); P.px(11, 14, 0xa83f44); P.px(13, 14, 0xa83f44);
    P.px(20, 18, 0xc98a8a); P.px(21, 18, 0xa86a5a);
  },
  // planteringsspade
  trowel(P) {
    const H = 0x3f8f6e, S = STEEL;
    P.area(10, 2, 4, 7, (X, Y, i, j) => (corner(i, j, 4, 7, 1) ? null : jit(TN(H)[j === 6 ? 3 : cylI(i, 4) < 2 ? 1 : cylI(i, 4) > 2 ? 3 : 2], X, Y, 27, 0.06)));
    P.px(11, 3, 0x1d3a2a); P.px(12, 3, 0x265c47);
    P.area(11, 9, 2, 2, (X, Y, i) => TN(S)[i === 0 ? 1 : 3]);
    const hw = [3.5, 4.5, 4.5, 4.5, 4.5, 4.2, 3.6, 2.8, 2, 1.2];
    hw.forEach((h, j) => {
      const Y = 11 + j, x0 = Math.round(12 - h), w = Math.round(12 + h) - x0;
      for (let i = 0; i < w; i++) {
        const X = x0 + i; let k = X < 11 ? 1 : X < 13 ? 0 : X < 14 ? 2 : 3; if (i === w - 1) k = 4; if (j === 0) k = Math.max(0, k - 1);
        let c = TN(S)[k]; if (j > 5 && hash(X, Y, 27) > 0.45) c = mix(c, 0x6a4a2a, 0.7);
        P.px(X, Y, jit(c, X, Y, 27, 0.05));
      }
    });
  },
  // fröpåse med solros och utspillda frön
  seeds(P) {
    const G = 0x3f8f6e;
    P.area(6, 4, 12, 15, (X, Y, i, j) => {
      if (j === 0 && i % 2 === 1) return null;
      let c = 0xf6ecd8;
      if (j <= 1) c = 0xd9c9a4; else if (j <= 4) c = G; else if (j >= 13) c = G;
      if (i === 0) c = mix(c, WHITE, 0.3); if (i === 11) c = mul(c, 0.8);
      return jit(c, X, Y, 28, 0.04);
    });
    P.hl(8, 7, 6, 0xe3f6ea); P.hl(8, 8, 4, 0xa8dcc0);
    P.line(12, 13, 12, 16, 0x3f8f6e); P.px(13, 15, 0x6dbf98);
    P.oval(12, 11.5, 3.2, 2.6, (X, Y, t) => (t > 0.55 ? jit(ball(0xf2c14e, X, Y, 11.5, 11, 3.5, 3), X, Y, 28, 0.05) : jit(t < 0.3 ? 0x5e3d25 : 0x8a5d3b, X, Y, 28, 0.05)));
    for (const [x, y] of [[19, 17], [20, 19], [4, 18], [18, 20]]) { P.px(x, y, 0x3f3d5a); P.px(x, y - 1, 0xdedbd5); }
  },
};
