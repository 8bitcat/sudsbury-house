// Sakerna att plocka (del A: skräp, tvätt och saker att spara), målade per pixel i Cafe Tycoons stil.
// Varje funktion målar i en Pix på 24 × 24 med sakens mitt i (12, 12) och botten runt y 18. items.js lägger på en
// mörk sel-out-kontur efteråt, så rita INGEN svart kontur själv: använd mörkare toner av sakens egen färg i kanten.
// Ljuset kommer uppifrån vänster. Mål: 10–16 px stora, tydliga på en telefon, 3–4 toner per färg, lite brus (jit).
import { mix, mul, jit, hash, bayer, clamp, fabricPx, WHITE } from './pix.js';

// ---------- toner: ljuset är varmt, skuggan drar mot lila ----------
const WARM = 0xfff4d8, COOL = 0x2c1d44;
const lt = (c, t = 0.3) => mix(c, WARM, t);
const dk = (c, t = 0.25) => mix(mul(c, 1 - t), COOL, t * 0.45);
// cylinder (burk, flaska, ljus): ljus kolumn till vänster om mitten, mörkt till höger
const cyl = (c, f) => (f < 0.12 ? c : f < 0.36 ? lt(c, 0.4) : f < 0.6 ? lt(c, 0.1) : f < 0.84 ? dk(c, 0.18) : dk(c, 0.36));
const tex = (c, X, Y, o) => (o.fab ? fabricPx(X, Y, c, o.seed ?? 3) : jit(c, X, Y, o.seed ?? 1, o.amt ?? 0.06));

// En del av en sak: fn(X, Y, i, j) ger grundfärgen eller null. Kanterna tonas efter delens egen form
// (överkant ljus, vänster halvljus, nederkant mörk, höger halvmörk), så att delar som ligger på varandra skiljs åt.
function shape(P, x, y, w, h, fn, o = {}) {
  const m = new Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = fn(x + i, y + j, i, j) ?? null;
  const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? null : m[j * w + i]);
  const e = o.edge ?? 1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let c = m[j * w + i]; if (c == null) continue;
    if (e) {
      if (at(i, j + 1) == null) c = dk(c, 0.34 * e);
      else if (at(i + 1, j) == null) c = dk(c, 0.24 * e);
      else if (at(i, j - 1) == null) c = lt(c, 0.36 * e);
      else if (at(i - 1, j) == null) c = lt(c, 0.18 * e);
      else if (o.soft !== false && (at(i, j + 2) == null || at(i + 2, j) == null)) c = dk(c, 0.1 * e);
    }
    P.px(x + i, y + j, tex(c, x + i, y + j, o));
  }
}
// rund, ljus uppe till vänster (boll, huvud, nystan). base kan vara en funktion (X, Y, nx, ny, t) → färg
const round = (b, nx, ny, t, X, Y, dith = 0.14) => {
  const v = 0.5 - (nx * 0.55 + ny * 0.75) * 0.5 - t * t * 0.32 + (bayer(X, Y) - 0.5) * dith;
  return v > 0.6 ? lt(b, 0.42) : v > 0.4 ? lt(b, 0.15) : v > 0.18 ? b : v > -0.02 ? dk(b, 0.2) : dk(b, 0.38);
};
function orb(P, cx, cy, rx, ry, base, o = {}) {
  P.oval(cx, cy, rx, ry, (X, Y, t) => {
    const nx = (X + 0.5 - cx) / rx, ny = (Y + 0.5 - cy) / ry;
    const b = typeof base === 'function' ? base(X, Y, nx, ny, t) : base; if (b == null) return null;
    return tex(round(b, nx, ny, t, X, Y, o.dith ?? 0.14), X, Y, o);
  });
}
const inPoly = (pts, x, y) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const poly = (pts) => (X, Y) => inPoly(pts, X + 0.5, Y + 0.5);
// avstånd till en bruten linje: { d, s } där s är sträckan längs linjen. Inom r vinner den senare biten (ligger överst).
function along(pts, x, y, r = 0) {
  let best = null, s0 = 0;
  for (let k = 0; k < pts.length - 1; k++) {
    const [ax, ay] = pts[k], [bx, by] = pts[k + 1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, L = Math.sqrt(l2);
    const t = clamp(l2 ? ((x - ax) * dx + (y - ay) * dy) / l2 : 0, 0, 1), d = Math.hypot(x - ax - dx * t, y - ay - dy * t), s = s0 + t * L;
    if (!best || (d <= r && (best.d > r || s > best.s)) || (best.d > r && d < best.d)) best = { d, s };
    s0 += L;
  }
  return best;
}
// liten bokstav 3 × 5 (klossarna)
const GLYPH = { A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['.##', '#..', '#..', '#..', '.##'] };

export const SPR_A = {
  // gammal tidning: två sidor, rubrik, bild och spalter, ett hundöra
  paper(P) {
    shape(P, 4, 6, 18, 14, (X, Y) => (inPoly([[6.5, 8.5], [20.5, 8], [20, 19.5], [6, 19.5]], X + 0.5, Y + 0.5) ? (Y % 2 && X > 8 && X < 19 && hash(X, Y, 4) > 0.35 ? 0xb9b2a4 : 0xdcd4c2) : null), { amt: 0.04 });
    const top = [[4.5, 7], [19, 5.5], [18.5, 17.5], [4, 18]];
    shape(P, 3, 5, 17, 14, (X, Y) => {
      if (!inPoly(top, X + 0.5, Y + 0.5)) return null;
      if (X >= 16 && Y <= 8 && X - 16 + (8 - Y) >= 3) return null;               // hundörat viks bort
      const sY = Y + (X > 11 ? 1 : 0) - (X > 15 ? 1 : 0);
      if (sY >= 7 && sY <= 8 && X >= 6 && X <= 14) return hash(X, sY, 9) > 0.28 || sY === 7 ? 0x3a3854 : 0xf3eee2; // rubriken
      if (sY === 9 && X >= 5 && X <= 17) return 0x8f8a80;                                                       // linjen
      if (X >= 6 && X <= 9 && sY >= 11 && sY <= 14) return sY === 11 || X === 6 ? 0x6a8aa8 : (X + sY) % 3 ? 0x8eaac0 : 0x5d6f86; // bilden
      if (X >= 11 && X <= 17 && sY >= 11 && sY % 2 === 1 && hash(X, sY, 2) > 0.18) return 0x9a958b;           // spalter
      if (X >= 6 && X <= 9 && sY === 16 && hash(X, sY, 3) > 0.2) return 0x9a958b;
      return X === 11 || X === 10 ? 0xe9e3d4 : 0xf6f1e4;
    }, { amt: 0.04 });
    for (const [x, y, c] of [[16, 6, 0xfbf8f0], [17, 7, 0xe2dac8], [16, 7, 0xeee8da], [17, 8, 0xcfc6b2], [18, 8, 0xd8cfbc]]) P.px(x, y, c); // vikta hörnet
  },

  // bananskal med fyra flikar, insida i ljusgult och bruna fläckar
  banana(P) {
    const pal = { Y: 0xfff0a0, y: 0xf5c842, o: 0xd9a02e, O: 0xa86d1c, c: 0xfff8dc, C: 0xead7a2, b: 0x6e4420, s: 0x8a5d3b, g: 0x9aa84a };
    P.map(4, 3, [
      '.......gs.......',
      '.......sb.......',
      '......YyyO......',
      '......YyyO......',
      '.....YYyyoO.....',
      '.....YyyyoO.....',
      '....YYcccyoO....',
      '...YYcccccCyO...',
      '..YcccYYyyOCCcO.',
      '.YccCYyyyyoOCccO',
      'YccCCYyyyyoO.CcO',
      'YcCC.YyyyooO..CO',
      'bCC..YyyyooO...b',
      'bb....YyyoO.....',
      '......bbbO......',
    ], pal);
    for (let y = 9; y < 19; y++) for (let x = 3; x < 21; x++) { const c = P.get(x, y); if ((c === pal.y || c === pal.o) && hash(x, y, 7) > 0.82) P.px(x, y, 0x9a6a28); }
  },

  // tom läskburk: silverlock med flik, röd plåt med vit våg, en buckla
  can(P) {
    const x0 = 8, w = 8, red = 0xd8443c;
    shape(P, x0, 4, w, 15, (X, Y, i, j) => {
      if ((j === 0 || j === 14) && (i === 0 || i === w - 1)) return null;
      const f = i / (w - 1);
      if (j === 0) return lt(0xc4ccd4, 0.2);
      if (j === 1) return i >= 2 && i <= 4 ? 0x8e98a4 : 0xb4bec8;                       // locket med fliken
      if (j === 2 || j >= 13) return cyl(0xaab4be, f);                                     // kanterna
      const wv = 7 + ((i >> 1) % 2);
      let c = red;
      if (j === wv || j === wv + 1) c = 0xfff4e6;
      if (j >= 10 && j <= 11 && i >= 2 && i <= 5) c = 0xffd84a;
      return cyl(c, f);
    }, { edge: 0.55 });
    P.px(13, 14, dk(red, 0.45)); P.px(12, 15, dk(red, 0.3)); P.px(12, 13, lt(red, 0.3));   // bucklan
    P.px(10, 5, 0x5a646e);
  },

  // äppelskrutt: röda ändar, uppätet ljust fruktkött med kärnor, skaft och blad
  core(P) {
    const R = { 6: [9, 15], 7: [8, 16], 8: [8, 16], 9: [9, 15], 10: [10, 14], 11: [11, 13], 12: [11, 13], 13: [10, 14], 14: [9, 15], 15: [8, 16], 16: [8, 16], 17: [8, 16], 18: [9, 15] };
    shape(P, 8, 6, 9, 13, (X, Y) => {
      const r = R[Y]; if (!r || X < r[0] || X > r[1]) return null;
      const edge = X === r[0] || X === r[1];
      if (Y <= 7 || Y >= 16) return 0xd8403a;
      if (Y === 8 || Y === 15) return edge ? 0xc8383a : 0xf4e2a8;
      if ((X === 12 && (Y === 11 || Y === 12))) return 0x5e3d25;
      return edge ? 0xe6c47e : 0xf8ebbc;
    });
    P.px(10, 7, 0xff9a86); P.px(11, 7, 0xf2826e); P.px(10, 17, 0xf27a6a);
    P.vl(12, 3, 3, 0x6e4a2c); P.px(13, 3, 0x6e4a2c);
    P.map(13, 2, ['.gG', 'gGh', 'Gh.'], { g: 0x8fd06a, G: 0x5aa048, h: 0x3f7a3a });
  },

  // ihopknycklat linjerat papper: veckade ytor, blå linjer och röd marginal
  wrap(P) {
    const S = [[9, 10], [14, 9], [16, 14], [11, 15], [7, 14], [12, 12], [14, 17]], T = [0.12, -0.1, -0.22, 0.04, -0.05, 0.2, -0.3];
    shape(P, 4, 5, 16, 15, (X, Y) => {
      const d = Math.hypot((X + 0.5 - 12) / 6.6, (Y + 0.5 - 12.8) / 6) + (hash(X, Y, 5) - 0.5) * 0.22; if (d > 1) return null;
      let a = 99, b = 99, k = 0;
      S.forEach(([sx, sy], n) => { const q = Math.hypot(X + 0.5 - sx, Y + 0.5 - sy); if (q < a) { b = a; a = q; k = n; } else if (q < b) b = q; });
      let c = (Y + (k % 3)) % 3 === 0 ? 0x9fbfe2 : 0xf7f4ec;
      if (X + (k & 1) === 8) c = 0xe88a8a;
      const l = T[k] - ((X - 12) + (Y - 12)) * 0.025;
      c = l >= 0 ? lt(c, l) : dk(c, -l);
      if (b - a < 0.7) c = dk(c, 0.22);
      return c;
    }, { amt: 0.03 });
  },

  // grön glasflaska med röd kapsyl och etikett
  bottle(P) {
    const g = 0x3fae78, W = { 3: [9, 14], 4: [9, 14], 5: [10, 13], 6: [10, 13], 7: [10, 13], 8: [10, 13], 9: [9, 14], 10: [8, 15] };
    shape(P, 8, 3, 8, 17, (X, Y) => {
      const r = W[Y] || [8, 15]; if (X < r[0] || X > r[1]) return null;
      if (Y === 19 && (X === 8 || X === 15)) return null;
      const f = (X - r[0]) / (r[1] - r[0]);
      if (Y <= 4) return cyl(0xd8443c, f);
      if (Y >= 13 && Y <= 16) return cyl(Y === 13 || Y === 16 ? 0xd8443c : 0xf6ecd4, f);
      let c = cyl(g, f);
      if (X === r[0] + 1 && Y >= 6 && Y !== 12) c = mix(c, WHITE, 0.55);                  // glansen
      if (Y >= 17) c = dk(c, 0.12);
      return c;
    }, { edge: 0.6, amt: 0.04 });
    P.px(11, 14, 0x3fae78); P.px(12, 14, 0x3fae78); P.px(13, 15, 0x9a6a3a);
  },

  // randig strumpa med ribbad kant, häl och tå
  sock(P) {
    const st = 0x9a7fd0, pale = 0xd6caf0, co = 0xf0786a;
    shape(P, 7, 3, 14, 17, (X, Y) => {
      const leg = X >= 8 && X <= 13 && Y >= 3 && Y <= 16, foot = Y >= 13 && Y <= 18 && X >= 8 && X <= 19;
      if (!leg && !foot) return null;
      if ((X === 8 && Y === 18) || (X === 19 && (Y === 13 || Y === 18)) || (X === 13 && Y === 3) || (X === 8 && Y === 3)) return null;
      if (Y <= 5) return X % 2 ? co : dk(co, 0.12);                                          // ribbad kant
      if (X >= 17) return co;                                                                 // tån
      if (X <= 10 && Y >= 15) return co;                                                      // hälen
      return ((Y + (Y >= 13 ? X : 0)) >> 1) % 2 ? pale : st;
    }, { fab: true, seed: 5 });
  },

  // ljusblå skjorta: krage, knappar, ficka, uppvikta ärmar
  shirt(P) {
    const b = 0x5fa6dc;
    const pts = [[9, 4.5], [15, 4.5], [17.5, 5.5], [21.5, 11], [19.3, 13], [16.5, 10], [16.5, 19.5], [7.5, 19.5], [7.5, 10], [4.7, 13], [2.5, 11], [6.5, 5.5]];
    const inS = poly(pts);
    shape(P, 2, 4, 21, 16, (X, Y) => {
      if (!inS(X, Y)) return null;
      let c = X % 3 === 0 ? lt(b, 0.12) : b;
      if ((X <= 5 && Y >= 10) || (X >= 19 && Y >= 10)) c = lt(b, 0.25);                     // manschetter
      if (X === 12 && Y >= 7) c = dk(b, 0.14);                                               // knappslån
      if (X >= 8 && X <= 10 && Y === 9) c = dk(b, 0.2);                                     // fickan
      if (Y === 19) c = dk(b, 0.12);
      return c;
    }, { fab: true, seed: 4 });
    for (const y of [9, 12, 15, 18]) P.px(12, y, 0xfaf6ee);
    P.map(9, 4, ['WW...WW', 'WwWkWwW', '.WW.WW.'], { W: 0xfaf8f2, w: 0xd8dde6, k: 0x2f5a80 });  // kragen
  },

  // ihopvikt handduk i två lager, frotté med vita ränder
  towel(P) {
    const t = 0x37a3b2, str = (X) => (X === 15 || X === 16 ? 0xf6f0e2 : X === 14 ? 0xf2c14e : null);
    shape(P, 5, 7, 15, 5, (X, Y, i, j) => (j === 0 && (i === 0 || i === 14) ? null : str(X) ?? t), { amt: 0.13, seed: 6 });
    shape(P, 5, 12, 15, 3, (X, Y, i, j) => (i === 0 && j === 2 ? null : str(X) ?? t), { amt: 0.13, seed: 7 });
    shape(P, 5, 15, 15, 4, (X, Y, i, j) => ((i === 0 || i === 14) && j === 3 ? null : str(X) ?? dk(t, 0.06)), { amt: 0.13, seed: 8 });
  },

  // stickad halsduk i S-form med ränder och frans
  scarf(P) {
    const path = [[4.5, 8], [9, 5.5], [15, 6.5], [17.5, 10], [13.5, 12.5], [8, 13], [8, 16.5], [13, 18], [18.5, 16]], R = 1.9;
    const tealC = 0x2f8f9c, cream = 0xf4ead2;
    shape(P, 1, 2, 22, 19, (X, Y) => {
      const a = along(path, X + 0.5, Y + 0.5, R); if (a.d > R) return null;
      let c = Math.floor(a.s / 2.6) % 3 === 2 ? cream : tealC;
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const n = along(path, X + 0.5 + dx, Y + 0.5 + dy, R); if (n.d <= R && n.s > a.s + 4) { c = dk(c, 0.3); break; } }
      return c;
    }, { fab: true, seed: 9 });
    const fr = 0xe8dcc0;
    for (const y of [7, 9]) { P.px(1, y, dk(fr, 0.15)); P.px(2, y, fr); }
    for (const y of [15, 17]) { P.px(21, y, fr); P.px(22, y, dk(fr, 0.15)); }
  },

  // brun snörkänga med ljus sula
  shoe(P) {
    const pal = { H: 0xc4844e, L: 0x9a5f34, M: 0x86502a, D: 0x6e3e22, T: 0xd09868, t: 0xa86c40, w: 0xfaf0d0, e: 0x4a2a1a, S: 0xf0dcb0, s: 0x5a3c28, k: 0x3e2416 };
    const rows = [
      '..kkkkkTt..........',
      '.HHHHHHwTt.........',
      '.HLLLLLLwT.........',
      '.HLLLLLweLH........',
      '.HLLLLLLLwLH.......',
      '.HLMLLLLLewLH......',
      '.HLMLLLLLLLwLH.....',
      '.HLMLLLLLLLLeLHHH..',
      '.HLMLLLLLLLLLLLLLH.',
      '.LLMLLLLLLLLLLLLLLH',
      '.LLMLLLLLLLLLLLLLLM',
      '.MMMMMMMMMMMMMMMMMD',
      'SSSSSSSSSSSSSSSSSSS',
      '.sssssssssssssssss.',
    ];
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c != null) P.px(3 + i, 4 + j, 'we'.includes(r[i]) ? c : jit(c, 3 + i, 4 + j, 3, 0.07)); } });
    for (let x = 5; x < 21; x += 2) P.px(x, 16, 0xc8b088);
  },

  // uppfällt paraply: röda och vita fält, uddig kant, böjt trähandtag
  umbrella(P) {
    const red = 0xe0504a, wh = 0xfaf0dc, ribs = [3, 7.5, 12, 16.5, 21];
    orb(P, 12, 11.5, 9.2, 8, (X, Y, nx, ny) => {
      if (Y > 11) return null;
      const near = Math.min(...ribs.map((r) => Math.abs(X + 0.5 - r)));
      if (Y === 11 && near > 1) return null;
      if (Y === 10 && near > 2) return null;
      const a = Math.atan2(Y + 0.5 - 3, X + 0.5 - 12), k = Math.floor(((a + Math.PI) / Math.PI) * 4 + 0.001);
      return k % 2 ? red : wh;
    }, { amt: 0.04, dith: 0.08 });
    P.px(12, 3, 0x5e3d25); P.px(12, 2, 0x8a5d3b);
    shape(P, 12, 12, 1, 6, () => 0x8a8a96, { edge: 0 });
    shape(P, 8, 17, 6, 4, (X, Y) => {
      const d = Math.hypot(X + 0.5 - 10.5, Y + 0.5 - 18); if (Y < 18 && X < 12) return null;
      if (X >= 12) return Y <= 19 ? 0x9a6a3e : null;
      return d >= 1 && d <= 2.4 && Y >= 18 ? 0x9a6a3e : null;
    }, { edge: 0.6 });
  },

  // brev: kuvertets baksida med flik och rött lacksigill
  letter(P) {
    const cr = 0xf6ecd8;
    shape(P, 4, 7, 16, 11, (X, Y, i, j) => {
      if ((i === 0 || i === 15) && (j === 0 || j === 10)) return null;
      const fx = Math.abs(X + 0.5 - 12), flapY = 7.5 + (8 - fx) * 0.68;
      if (Math.abs(Y + 0.5 - flapY) < 0.6 && Y < 14) return dk(cr, 0.2);                      // flikens kant
      if (Y + 0.5 < flapY) return lt(cr, 0.12);                                                  // fliken
      if (Y >= 14 && Math.abs(Y + 0.5 - (19 - fx * 0.9)) < 0.6) return dk(cr, 0.12);          // sidflikarna
      return cr;
    }, { amt: 0.04 });
    orb(P, 12, 12.6, 2.2, 2, 0xd8383a, { dith: 0 });
    P.px(12, 12, 0xa82830); P.px(13, 13, 0xa82830);
  },

  // nallebjörn: runda öron, nos, rosett
  teddy(P) {
    const f = 0xb57a46, pale = 0xe9c99a;
    for (const ex of [7.8, 16.2]) { orb(P, ex, 5, 2.3, 2.3, f, { amt: 0.1 }); P.px(Math.round(ex) + (ex < 12 ? 0 : -1), 5, 0xe0a08a); }
    orb(P, 12, 15.2, 5, 4.3, (X, Y, nx, ny, t) => (t < 0.55 && ny > -0.2 ? pale : f), { amt: 0.1, seed: 3 });
    for (const ax of [6.8, 17.2]) orb(P, ax, 14.5, 2, 2.3, f, { amt: 0.1 });
    for (const fx of [9, 15]) orb(P, fx, 18.2, 2.2, 1.6, (X, Y, nx) => (Math.abs(nx) < 0.5 ? pale : f), { amt: 0.08 });
    orb(P, 12, 8.2, 4.8, 4.2, f, { amt: 0.1, seed: 5 });
    orb(P, 12, 10, 2.2, 1.5, pale, { amt: 0.05 });
    P.rect(11, 9, 2, 1, 0x3a2414); P.px(12, 10, 0x6a4a34);
    for (const x of [10, 14]) { P.px(x, 7, 0x2a1a14); P.px(x, 6, 0x4a3024); }
    P.px(10, 7, 0x2a1a14); P.px(9, 7, 0x6a4a34);
    P.map(9, 12, ['RR.RR', 'rRkRr'], { R: 0xe0504a, r: 0xb03a3e, k: 0x8a2a30 });
  },

  // rosa prydnadskudde med kantband och broderat hjärta
  cushion(P) {
    const r = 0xe8809a, cx = 12, cy = 12.5, rx = 8.2, ry = 6.6;
    shape(P, 2, 4, 21, 17, (X, Y) => {
      const nx = (X + 0.5 - cx) / rx, ny = (Y + 0.5 - cy) / ry, ax = Math.abs(nx), ay = Math.abs(ny);
      const s = Math.pow(ax, 2.6) + Math.pow(ay, 2.6);
      const corner = ax > 0.55 && ay > 0.55 && Math.abs(ax - ay) < 0.14 && Math.max(ax, ay) < 1.05;   // spetsiga hörn
      if (s > 1 && !corner) return null;
      if (s > 0.7) return 0xfbe2e8;                                                               // kantbandet
      return round((X + Y) % 4 === 0 ? dk(r, 0.05) : r, nx, ny, Math.min(1, Math.sqrt(s)), X, Y, 0.1);
    }, { fab: true, seed: 2, edge: 0.6 });
    P.map(10, 10, ['hh.hh', 'hHhhh', '.hhh.', '..h..'], { h: 0xfff4f2, H: WHITE });                 // broderat hjärta
  },

  // garnnystan med lindade trådar, två stickor och en lös tråd
  yarn(P) {
    const y = 0xe0686e;
    P.line(6, 4, 11, 10, 0xc89a60); P.line(18, 4, 14, 9, 0xc89a60);
    P.px(6, 4, 0xf2c14e); P.px(5, 3, 0xffe08a); P.px(18, 4, 0xf2c14e); P.px(19, 3, 0xffe08a);
    orb(P, 12, 13, 6, 5.6, (X, Y, nx, ny) => {
      const s = nx + ny * 0.3 < 0 ? X - Y : X + Y * 2;
      return ((s % 3) + 3) % 3 === 0 ? dk(y, 0.18) : y;
    }, { fab: true, seed: 3 });
    P.line(15, 18, 18, 19, y); P.line(18, 19, 20, 18, y); P.px(21, 17, y);
  },

  // segelbåt: röd och blå skrov, vita segel, liten vimpel
  boat(P) {
    shape(P, 4, 14, 17, 5, (X, Y) => {
      if (!inPoly([[3.5, 14], [21, 14], [18, 19], [7, 19]], X + 0.5, Y + 0.5)) return null;
      return Y === 14 ? 0xfaf2e0 : Y <= 16 ? 0xd8443c : 0x2f5a90;
    });
    shape(P, 12, 3, 1, 11, () => 0x9a6a3e, { edge: 0.4 });
    shape(P, 13, 4, 8, 10, (X, Y) => (inPoly([[13, 4], [13, 13.5], [20.5, 13.5]], X + 0.5, Y + 0.5) ? (Y === 9 ? 0xf2c14e : 0xfbf6ea) : null));
    shape(P, 5, 6, 7, 8, (X, Y) => (inPoly([[11.9, 6], [11.9, 13.5], [5.5, 13.5]], X + 0.5, Y + 0.5) ? 0xf4ecdc : null));
    P.map(13, 2, ['RR.', 'Rr'], { R: 0xe0504a, r: 0xa83f44 });
    P.px(15, 15, 0xf2c14e); P.px(9, 15, 0xf2c14e);
  },

  // gammal sjökarta: veckad i fyra fält, hav, ö, prickad röd väg och ett kryss
  map(P) {
    const pa = 0xf0d9a8;
    shape(P, 3, 6, 18, 13, (X, Y) => {
      if (X < 4 || X > 19) return null;
      const k = (X - 4) >> 2, top = k % 2 ? 7 : 6.5, bot = k % 2 ? 18 : 17.5;
      if (Y + 0.5 < top || Y + 0.5 > bot + 0.5) return null;
      let c = pa;
      if (X <= 8 && Y >= 13 || (X <= 6 && Y >= 9)) c = 0x8ec6d8;                           // havet
      const ix = (X + 0.5 - 14) / 3.6, iy = (Y + 0.5 - 11) / 2.6, id = ix * ix + iy * iy;
      if (id < 1) c = id > 0.55 ? 0xc8b070 : 0x86b85e;                                      // ön
      if (c === 0x8ec6d8 && (X + Y * 2) % 5 === 0) c = 0x5e9ec0;
      if (k % 2) c = dk(c, 0.1);
      return c;
    }, { amt: 0.05 });
    for (const [x, y] of [[6, 16], [8, 15], [10, 14], [11, 12]]) P.px(x, y, 0xc83a36);
    P.map(13, 10, ['r.r', '.r.', 'r.r'], { r: 0xc02a30 });
  },

  // stearinljus med låga i ett mässingsfat med ögla
  candle(P) {
    orb(P, 12, 17.3, 6.5, 2, 0xd8a840, { dith: 0.05 });
    shape(P, 17, 14, 4, 4, (X, Y) => { const d = Math.hypot(X + 0.5 - 18.5, Y + 0.5 - 16); return d > 0.9 && d < 2.1 && X >= 18 ? 0xc89a3a : null; }, { edge: 0.5 });
    shape(P, 10, 7, 5, 10, (X, Y, i, j) => {
      if (j === 0 && (i === 0 || i === 4)) return null;
      let c = cyl(0xfaf2e0, i / 4);
      if (j === 0) c = 0xfffaf0;
      if ((i === 0 && j <= 3) || (i === 3 && j <= 2)) c = lt(0xfaf2e0, 0.3);                   // rinnande stearin
      return c;
    }, { edge: 0.5, amt: 0.03 });
    P.px(12, 6, 0x3a2a20);
    P.map(11, 1, ['.y.', '.Y.', 'yWy', 'yWo', '.o.'], { W: 0xfffbe8, Y: 0xffe070, y: 0xffb838, o: 0xf07a28 });
  },

  // stråhatt med korallrött band och rosett
  hat(P) {
    const s = 0xe8c06a, weave = (X, Y) => (((X >> 1) + Y) % 2 ? s : dk(s, 0.08));
    orb(P, 12, 14.5, 10, 4, (X, Y) => weave(X, Y), { amt: 0.07, seed: 4 });
    orb(P, 12, 11, 5.4, 4.8, (X, Y) => (Y > 13 ? null : Y >= 11 ? 0xe0504a : weave(X, Y)), { amt: 0.06, seed: 6 });
    P.map(16, 11, ['Rr.', 'RRr', '.Rr', '..r'], { R: 0xe0504a, r: 0xa83f44 });
  },

  // pappmugg att gå: lock med drickhål, brun hylsa med en kaffeböna
  takeaway(P) {
    shape(P, 7, 4, 10, 3, (X, Y) => {
      const r = Y === 4 ? [9, 14] : Y === 5 ? [8, 15] : [7, 16]; if (X < r[0] || X > r[1]) return null;
      if (Y === 4 && X === 10) return 0x4a4048;
      return cyl(0xf4f1ec, (X - r[0]) / (r[1] - r[0]));
    }, { edge: 0.6, amt: 0.03 });
    shape(P, 8, 7, 8, 12, (X, Y) => {
      const k = Y >= 13 ? 1 : 0, x0 = 8 + k, x1 = 15 - k; if (X < x0 || X > x1) return null;
      const f = (X - x0) / (x1 - x0);
      if (Y >= 10 && Y <= 14) return cyl(0xc4884e, f);
      return cyl(0xfaf6ee, f);
    }, { edge: 0.6, amt: 0.03 });
    P.map(11, 11, ['bB', 'Bb'], { b: 0x6a3e22, B: 0x8a5432 });
  },

  // chipspåse: blå, krusade kanter, gula chips och ett rött band
  crisps(P) {
    const bl = 0x3a6ed8;
    orb(P, 12, 11.5, 7.5, 8.2, (X, Y, nx, ny) => {
      if (X < 6 || X > 17 || Y < 4 || Y > 18) return null;
      if (Y <= 5 || Y >= 17) return X % 2 ? 0xd4dbe6 : 0xa8b4c4;                              // krusade kanter
      if (Y >= 7 && Y <= 8 && X >= 7 && X <= 16) return X % 3 === 1 && Y === 7 ? 0xfff4e0 : 0xe0404a;
      const cx = (X + 0.5 - 12) / 3.6, cy = (Y + 0.5 - 12.5) / 2.6, cd = cx * cx + cy * cy;
      if (cd < 1) return (X + Y) % 3 === 0 ? 0xe0a030 : 0xffd458;                              // chipsen
      return bl;
    }, { amt: 0.05, dith: 0.1 });
    P.px(9, 10, 0xf8f4ff); P.px(8, 11, 0xd0dcff);
  },

  // använd näsduk: mjuka vita veck, svala skuggor
  tissue(P) {
    const S = [[8, 14], [12, 11], [16, 14], [11, 16], [14, 9]], T = [0.15, 0.05, -0.18, -0.1, 0.25];
    shape(P, 3, 5, 18, 15, (X, Y) => {
      const x = X + 0.5, y = Y + 0.5;
      const d = Math.min(Math.hypot((x - 9) / 5.5, (y - 14.5) / 3.8), Math.hypot((x - 15) / 4.5, (y - 14) / 4), Math.hypot((x - 12.5) / 3, (y - 10) / 4.2)) + (hash(X, Y, 3) - 0.5) * 0.3;
      if (d > 1) return null;
      let a = 99, b = 99, k = 0;
      S.forEach(([sx, sy], n) => { const q = Math.hypot(x - sx, y - sy); if (q < a) { b = a; a = q; k = n; } else if (q < b) b = q; });
      let c = 0xf8f9fc; const l = T[k];
      c = l >= 0 ? lt(c, l) : mix(c, 0xa8b4d0, -l * 1.6);
      if (b - a < 0.8) c = mix(c, 0x98a4c4, 0.55);
      return c;
    }, { amt: 0.02 });
  },

  // öppen pizzakartong: locket står upp bakom, halväten pizza med salami i lådan
  pizza(P) {
    const k = 0xcf9a5e;
    shape(P, 4, 3, 16, 7, (X, Y, i, j) => {                                                   // locket (insidan)
      if (j === 0 && (i === 0 || i === 15)) return null;
      if ((X === 7 || X === 8) && (Y === 6 || Y === 7) || (X === 16 && Y === 5)) return dk(k, 0.14); // fettfläckar
      return lt(k, 0.16);
    }, { amt: 0.05 });
    shape(P, 3, 10, 18, 6, (X, Y) => (inPoly([[4.5, 10], [19.5, 10], [21, 15.6], [3, 15.6]], X + 0.5, Y + 0.5) ? lt(k, 0.05) : null), { edge: 0.5 });
    const SAL = [[7, 12], [10, 11], [13, 13], [9, 14], [16, 13]];
    orb(P, 12, 12.6, 7.6, 3, (X, Y, nx, ny, t) => {                                            // pizzan
      if (nx > 0.3 && ny < 0.15 && nx - 0.3 > -ny * 0.9) return null;                          // en bit är uppäten
      if (t > 0.72) return 0xe8b46a;                                                             // kanten
      if (SAL.some(([sx, sy]) => (X === sx || X === sx + 1) && Y === sy)) return 0xd0382e;       // salami
      return (X * 3 + Y) % 7 === 0 ? 0xf4a83a : 0xffd45e;
    }, { amt: 0.04, dith: 0.05 });
    shape(P, 3, 15, 18, 4, (X, Y, i, j) => (j === 3 && (i === 0 || i === 17) ? null : X % 6 === 2 && j === 1 ? dk(k, 0.22) : dk(k, 0.1)));
    P.map(9, 16, ['rrrrrr'], { r: 0xc8403a });
  },

  // mjölkpaket med gaveltak, blått band och en mjölkdroppe
  carton(P) {
    const wh = 0xf6f6f0, bl = 0x4a80d0;
    shape(P, 7, 8, 7, 11, (X, Y) => (Y >= 9 && Y <= 10 ? bl : wh), { amt: 0.03 });                       // framsidan
    shape(P, 14, 7, 3, 12, (X, Y) => (Y < 8 + (X - 14) * 0 ? null : Y >= 9 && Y <= 10 ? dk(bl, 0.25) : 0xc8d0dc), { amt: 0.03 }); // sidan
    shape(P, 7, 4, 8, 4, (X, Y) => { const x0 = 7 + (7 - Y) * 0.34; return X + 0.5 < x0 || X > 13 + (Y < 6 ? 1 : 0) ? null : bl; });  // taket
    shape(P, 14, 4, 3, 4, (X, Y) => (Math.abs(X - 15) <= (Y - 4) * 0.8 + 0.2 ? dk(wh, 0.12) : null), { edge: 0.5 });
    shape(P, 8, 2, 7, 2, () => lt(bl, 0.2), { edge: 0.6 });
    P.map(9, 12, ['.d.', 'dDd', 'dDd', '.d.'], { d: 0x7aaee8, D: 0x4a80d0 });
  },

  // jeans: midjeband med knapp, orangea sömmar, uppvikta ben
  jeans(P) {
    const d = 0x3b6aa8;
    const pts = [[7, 5], [17, 5], [18, 10], [19.5, 19.5], [14, 19.5], [12.6, 11.5], [11.4, 11.5], [10, 19.5], [4.5, 19.5], [6, 10]];
    shape(P, 4, 5, 16, 15, (X, Y) => {
      if (!inPoly(pts, X + 0.5, Y + 0.5)) return null;
      if (Y >= 18) return 0x7aa2d0;                                                            // uppvikt kant
      let c = (X + Y) % 3 === 0 ? dk(d, 0.08) : d;
      if ((X === 12 && Y >= 6 && Y <= 9) || (Y === 6 && (X === 8 || X === 16)) || (X === 9 && Y === 7) || (X === 15 && Y === 7)) c = 0xe8a050; // sömmar
      return c;
    }, { seed: 2 });
    shape(P, 7, 3, 11, 2, (X) => (X === 9 || X === 15 ? dk(d, 0.25) : d), { edge: 0.6 });
    P.px(12, 3, 0xffe08a); P.px(12, 4, 0xc49030);
  },

  // grön stickad tröja med mönsterband och resårer
  sweater(P) {
    const g = 0x3f8f6e, cr = 0xf4ead2;
    const pts = [[9.5, 4], [14.5, 4], [17.5, 5], [21, 15.5], [18, 16.5], [16.5, 10.5], [16.5, 18.5], [7.5, 18.5], [7.5, 10.5], [6, 16.5], [3, 15.5], [6.5, 5]];
    shape(P, 3, 4, 19, 15, (X, Y) => {
      if (!inPoly(pts, X + 0.5, Y + 0.5)) return null;
      if (Y >= 17 && X >= 7 && X <= 16) return X % 2 ? dk(g, 0.16) : g;                       // resår nertill
      if (Y >= 14 && (X <= 6 || X >= 17)) return X % 2 ? dk(g, 0.16) : g;                    // muddar
      if (Y >= 8 && Y <= 10 && X >= 7 && X <= 16) {                                            // mönsterbandet
        if (Y === 9) return (X % 3 === 0) ? 0xe0504a : cr;
        return (X + Y) % 2 ? cr : g;
      }
      return g;
    }, { fab: true, seed: 6 });
    P.map(10, 4, ['dDDDd', '.ddd.'], { d: dk(g, 0.3), D: dk(g, 0.45) });                         // halsringningen
  },

  // ihopvikt rutig pläd med frans
  blanket(P) {
    const plaid = (X, Y) => {
      let c = 0xb8483e;
      if (X % 5 === 2) c = mix(c, 0xf4e4c4, 0.55);
      if (Y % 5 === 1) c = mix(c, 0xf4e4c4, 0.45);
      if (X % 5 === 4 || Y % 5 === 3) c = mix(c, 0x2f5a40, 0.45);
      return c;
    };
    shape(P, 5, 6, 15, 5, (X, Y, i, j) => (j === 0 && (i === 0 || i === 14) ? null : lt(plaid(X, Y), 0.06)), { fab: true, seed: 2 });
    shape(P, 4, 11, 15, 4, (X, Y, i, j) => (i === 0 && j !== 1 && j !== 2 ? null : plaid(X, Y)), { fab: true, seed: 3 });
    shape(P, 4, 15, 15, 4, (X, Y, i, j) => (i === 0 && (j === 0 || j === 3) ? null : dk(plaid(X, Y), 0.06)), { fab: true, seed: 4 });
    for (let y = 12; y <= 18; y += 2) { P.px(19, y, 0xf0e0c0); P.px(20, y, 0xc8b490); }               // fransen
  },

  // ett par vantar med vita muddar och ett snöre emellan
  mittens(P) {
    const m = 0x4fb08a, cr = 0xf6eedc;
    const mitt = (cx, top, dir) => {
      const hy = top + 4.6, tx0 = cx + dir * 4.4, ty0 = top + 5.4;
      shape(P, Math.round(cx) - 7, top, 14, 10, (X, Y) => {                                      // hand + tumme i ett stycke
        const x = X + 0.5, y = Y + 0.5, nx = (x - cx) / 3.4, ny = (y - hy) / 5, t = Math.hypot(nx, ny);
        const tx = x - tx0, ty = y - ty0, thumb = Math.hypot(tx + dir * ty * 0.5, ty / 1.7) < 1.5;
        if (Y > top + 8 || (t > 1 && !thumb)) return null;
        if (t > 1) return Math.abs(x - (cx + dir * 3.2)) < 0.9 && Y >= ty0 ? dk(m, 0.3) : m;     // skåran mot tummen
        return round(m, nx, ny, t, X, Y, 0.1);
      }, { fab: true, seed: 5, edge: 0.6 });
      shape(P, Math.round(cx - 3.5), top + 9, 7, 3, (X) => (X % 2 ? cr : dk(cr, 0.12)), { edge: 0.6 });
      P.map(Math.round(cx - 1), top + 3, ['.w.', 'wWw', '.w.'], { w: cr, W: 0xe0504a });          // snöflinga
    };
    mitt(7.5, 4, -1);
    mitt(16.5, 7, 1);
  },

  // korallröd sommarklänning med vita prickar och skärp
  dress(P) {
    const c = 0xe0645a, pts = [[8.5, 5], [10.5, 5], [12, 6.5], [13.5, 5], [15.5, 5], [15.5, 10.5], [20.5, 19.5], [3.5, 19.5], [8.5, 10.5]];
    shape(P, 3, 3, 18, 17, (X, Y) => {
      if (!inPoly(pts, X + 0.5, Y + 0.5)) {
        if ((X === 9 || X === 15) && Y >= 3 && Y <= 4) return lt(c, 0.1);                        // axelband
        return null;
      }
      if (Y === 11) return 0xf6eedc;                                                              // skärpet
      if (Y > 11) {
        if ((X % 4 === 1 && Y % 4 === 1) || (X % 4 === 3 && Y % 4 === 3)) return 0xfff8ee;       // prickar
        const fx = (X + 0.5 - 12) / (Y - 9);
        if (Math.abs(fx) > 0.35 && Math.abs(fx) < 0.48) return dk(c, 0.14);                      // veck
      }
      return c;
    });
    P.map(14, 10, ['wW', 'W.', '.w'], { w: 0xf6eedc, W: 0xd8ccb0 });
  },

  // rosa luddig toffel sedd snett uppifrån: sula, ljus innersula vid hälen, luddig ovandel och pompong
  slipper(P) {
    const p = 0xf08aa6;
    orb(P, 12, 13.6, 9, 4.6, 0xe0c8a8, { dith: 0.06 });                                       // sulan
    orb(P, 11.2, 13, 7.8, 3.4, (X, Y, nx) => (nx < 0.2 ? 0xe8b8a8 : null), { dith: 0.04 });     // innersulan
    orb(P, 15.4, 12.6, 5.8, 4.8, (X, Y, nx, ny, t) => (t > 0.8 && hash(X, Y, 8) > 0.6 ? null : nx < -0.75 ? dk(p, 0.2) : p), { amt: 0.12, seed: 4 });
    orb(P, 13.4, 10.2, 2.4, 2.2, (X, Y, nx, ny, t) => (t > 0.85 && hash(X, Y, 2) > 0.5 ? null : 0xfff2f6), { amt: 0.1 });
  },

  // badboll i sex färger
  ball(P) {
    const cols = [0xf2c14e, 0xf8f4ea, 0x5ac06a, 0xe04848, 0xf8f4ea, 0x3f7ed8];
    // polen lutar mot betraktaren uppe till vänster; fälten är meridianer runt den
    const n = Math.hypot(-0.3, -0.65, 0.7), p = [-0.3 / n, -0.65 / n, 0.7 / n];
    const u = [p[2], 0, -p[0]], un = Math.hypot(...u); u[0] /= un; u[2] /= un;
    const v = [p[1] * u[2] - p[2] * u[1], p[2] * u[0] - p[0] * u[2], p[0] * u[1] - p[1] * u[0]];
    orb(P, 12, 12.5, 6.6, 6.6, (X, Y, nx, ny) => {
      const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), q = [nx, ny, z];
      const dp = q[0] * p[0] + q[1] * p[1] + q[2] * p[2]; if (dp > 0.93) return 0xf8f4ea;
      const a = Math.atan2(q[0] * v[0] + q[1] * v[1] + q[2] * v[2], q[0] * u[0] + q[1] * u[1] + q[2] * u[2]);
      return cols[Math.floor(((a + Math.PI) / (2 * Math.PI)) * 6) % 6];
    }, { amt: 0.04, dith: 0.1 });
    P.px(9, 9, WHITE); P.px(10, 8, WHITE);
  },

  // tre leksaksklossar med bokstäver
  blocks(P) {
    const cube = (x, y, col, ch, lc) => {
      shape(P, x, y, 9, 2, (X, Y, i, j) => (i >= 2 - j && i <= 8 - j ? lt(col, 0.3) : null), { edge: 0.4 });
      shape(P, x + 7, y + 1, 2, 8, (X, Y, i, j) => (i === 0 ? (j <= 7 ? dk(col, 0.28) : null) : j <= 6 ? dk(col, 0.4) : null), { edge: 0.3 });
      shape(P, x, y + 2, 7, 7, (X, Y, i, j) => (i === 0 || j === 0 || i === 6 || j === 6 ? 0xf2d49a : col), { edge: 0.7 });
      GLYPH[ch].forEach((r, j) => { for (let i = 0; i < 3; i++) if (r[i] === '#') P.px(x + 2 + i, y + 3 + j - 0, lc); });
    };
    cube(3, 10, 0xe0504a, 'A', 0xfff6e0);
    cube(12, 10, 0x3f7ed8, 'B', 0xfff6e0);
    cube(7, 2, 0xf2c14e, 'C', 0x7a3a1e);
  },

  // röd leksaksbil med blå rutor och svarta hjul
  car(P) {
    const r = 0xd8443c;
    shape(P, 6, 5, 11, 6, (X, Y) => {
      if (!inPoly([[8, 5.5], [14.5, 5.5], [17, 10.5], [6, 10.5]], X + 0.5, Y + 0.5)) return null;
      if (Y >= 7 && Y <= 9 && X >= 8 && X <= 15 && X !== 11 && inPoly([[8.8, 6.5], [14, 6.5], [15.8, 10], [7.5, 10]], X + 0.5, Y + 0.5)) return Y === 7 && X < 11 ? 0xd8f0fa : 0x8fcfe8;
      return r;
    });
    shape(P, 2, 10, 20, 6, (X, Y) => {
      if (!inPoly([[4, 10.5], [19, 10.5], [21.5, 12.5], [21.5, 15.8], [2.5, 15.8], [2.5, 12]], X + 0.5, Y + 0.5)) return null;
      if (Y === 13 && X > 4 && X < 20) return lt(r, 0.25);
      if (X === 21 && Y === 12) return 0xffe08a;
      if (X === 3 && Y === 12) return 0x8a2028;
      return r;
    });
    for (const wx of [7, 17]) orb(P, wx, 16.3, 2.6, 2.6, (X, Y, nx, ny, t) => (t < 0.4 ? 0xb8bcc8 : 0x3a3846), { dith: 0.05 });
    P.px(12, 12, dk(r, 0.3));
  },

  // serietidning: rött titelband, blå bakgrund med raster, gul smäll-stjärna, sidkanter
  comic(P) {
    shape(P, 6, 6, 13, 13, (X, Y, i, j) => (i === 0 || j === 0 ? null : 0xf2ead8), { edge: 0.4 });      // sidorna
    shape(P, 5, 4, 13, 14, (X, Y, i, j) => {
      if (i === 0) return 0x2a5a9a;                                                                       // ryggen
      if (j <= 2) return j === 1 && i >= 2 && i <= 10 && hash(X, Y, 3) > 0.25 ? 0xffe070 : 0xd8403a; // titeln
      const sx = X + 0.5 - 11.5, sy = Y + 0.5 - 11.5, a = Math.atan2(sy, sx), r = Math.hypot(sx, sy);
      const spike = 2.6 + 1.6 * (Math.cos(a * 8) > 0 ? 1 : 0);
      if (r < spike) return r < 1.6 ? 0xe0404a : 0xffd84a;
      return (X % 2 === 0 && Y % 2 === 0) ? 0x7ad0ee : 0x4fb3d8;
    }, { amt: 0.04 });
    P.px(16, 15, 0xfaf6ee); P.px(15, 16, 0xfaf6ee); P.px(16, 16, 0xfaf6ee);
  },

  // glasögon med sköldpaddsbåge, ljusblå glas med glans
  glasses(P) {
    const fr = 0x7a4a2a;
    for (const cx of [7.6, 16.4]) {
      P.oval(cx, 12.5, 4, 3.6, (X, Y, t) => {
        if (t > 0.6) { const c = hash(X, Y, 6) > 0.6 ? 0xc08850 : fr; return jit(Y < 12 ? lt(c, 0.14) : Y > 13 ? dk(c, 0.15) : c, X, Y, 2, 0.05); }
        const nx = X + 0.5 - cx, ny = Y + 0.5 - 12.5;
        if (Math.abs(nx + ny + 1) < 0.7) return 0xffffff;
        if (Y === 11) return 0x98bccc;                                                           // skalmen syns genom glaset
        return ny > 1 ? 0xa8d4e4 : 0xcceaf4;
      });
    }
    P.hl(11, 11, 2, lt(fr, 0.1)); P.hl(11, 12, 2, dk(fr, 0.2));                                  // näsbryggan
    P.hl(2, 11, 2, fr); P.hl(21, 11, 1, fr); P.px(22, 11, dk(fr, 0.2));                         // gångjärnen
  },

  // utfläkta spelkort, främst ett hjärter ess
  cards(P) {
    // tre kort lagda i solfjäder (rakt, förskjutna), främst hjärter ess
    const SP = ['.#.', '###', '###', '.#.'], DI = ['.#.', '###', '###', '.#.'], HE = ['##.##', '#####', '.###.', '..#..'];
    const card = (x, y, sym, col, sx0, sy0) => {
      shape(P, x, y, 9, 12, (X, Y, i, j) => {
        if ((i === 0 || i === 8) && (j === 0 || j === 11)) return null;
        if (i === 0) return 0x8c8698;                                                                  // kanten mot kortet bakom
        if (i === 1 && j >= 1 && j <= 2) return col;                                                   // hörnets valör
        const sx = i - sx0, sy = j - sy0;
        if (sym[sy] && sym[sy][sx] === '#') return col;
        return 0xfbf7ee;
      }, { amt: 0.03, edge: 0.8 });
    };
    card(4, 7, SP, 0x2f2d44, 1, 4);
    card(8, 4, DI, 0xd8383a, 1, 4);
    card(12, 7, HE, 0xd8383a, 2, 4);
  },

  // tv-fjärrkontroll: röd knapp, styrkors, färgknappar och sifferknappar
  remote(P) {
    const b = 0x4a4858;
    shape(P, 9, 3, 7, 17, (X, Y, i, j) => ((i === 0 || i === 6) && (j === 0 || j === 16) ? null : b), { amt: 0.05 });
    P.px(14, 4, 0xe04848); P.px(10, 4, 0x8a8898);
    P.map(10, 6, ['.ggg.', 'gglgg', '.ggg.'], { g: 0xb8b8c8, l: 0xf0f0f8 });
    P.px(10, 10, 0xe04848); P.px(11, 10, 0x5ac06a); P.px(13, 10, 0xf2c14e); P.px(14, 10, 0x4a8ae0);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) P.px(10 + c * 2, 12 + r * 2, 0xd0d0dc);
    P.hl(11, 18, 3, 0x6a6878);
  },

  // nyckelknippa: mässingsring, en mässingsnyckel, en stålnyckel och en röd bricka
  keys(P) {
    const br = 0xe0b450, st = 0xb4bec8;
    const key = (pts, col, bx, by, br2) => {
      shape(P, 1, 1, 22, 22, (X, Y) => (along(pts, X + 0.5, Y + 0.5).d <= 1 ? col : null), { edge: 0.7 });
      orb(P, bx, by, br2, br2, (X, Y) => (Math.hypot(X + 0.5 - bx, Y + 0.5 - by) < 0.9 ? null : col), { dith: 0.05 });
    };
    shape(P, 3, 10, 4, 6, (X, Y, i, j) => ((i === 0 || i === 3) && j === 5 ? null : j === 0 ? null : 0xe0504a), { edge: 0.6 }); // brickan
    P.px(5, 10, 0xb0a080);
    key([[12.5, 12.5], [19.5, 18.5]], br, 12.5, 12, 2.6);
    P.px(17, 18, br); P.px(18, 19, dk(br, 0.3)); P.px(16, 17, dk(br, 0.2));
    key([[9.5, 14], [9.5, 20]], st, 9.5, 13, 2.3);
    P.px(10, 18, st); P.px(11, 19, dk(st, 0.3));
    P.oval(8.5, 8.5, 4, 4, (X, Y, t) => (t > 0.62 ? (X + Y < 17 ? lt(0xc8a048, 0.3) : dk(0xc8a048, 0.15)) : null));
  },

  // gammal oljelykta: mässingslock och fot, glaskupa som lyser, bygel
  lantern(P) {
    const br = 0xc8963a;
    P.oval(12, 5, 4, 4, (X, Y, t) => (t > 0.7 && Y <= 4 ? (X < 12 ? 0x9aa4b0 : 0x6a7480) : null));
    shape(P, 8, 5, 8, 3, (X, Y) => { const r = Y === 5 ? [10, 13] : Y === 6 ? [9, 14] : [8, 15]; return X < r[0] || X > r[1] ? null : cyl(br, (X - r[0]) / (r[1] - r[0])); }, { edge: 0.6 });
    shape(P, 8, 8, 8, 7, (X, Y, i, j) => {
      if ((j === 0 || j === 6) && (i === 0 || i === 7)) return null;
      if (i === 0 || i === 7) return cyl(br, i / 7);                                                  // stolparna
      const d = Math.hypot(X + 0.5 - 12, (Y + 0.5 - 11.5) * 0.9);
      let c = d < 1.6 ? 0xfff8d8 : d < 2.8 ? 0xffe08a : d < 3.8 ? 0xf8bc58 : 0xe09040;
      if (i === 1 && j >= 1 && j <= 4) c = mix(c, WHITE, 0.6);
      return c;
    }, { edge: 0.4, amt: 0.03 });
    P.px(12, 10, 0xffffff); P.px(12, 11, 0xfff4b0); P.px(11, 11, 0xffd870);
    shape(P, 7, 15, 10, 4, (X, Y, i, j) => ((j === 3 && (i === 0 || i === 9)) ? null : cyl(j === 1 ? dk(br, 0.15) : br, i / 9)), { edge: 0.6 });
    P.px(17, 15, 0x8a6a2a); P.px(18, 15, 0xc8963a);
  },
};
