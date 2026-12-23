// Biblioteket: bokhyllor till taket med rullstege, jordglob på stativ, skrivbordet med grön bankirlampa, bläckhorn,
// papper och bokhög, sjökortet i guldram med porträtt bredvid, läsfåtöljen i läder med fotpall och filt, sidobordet
// med tekopp, papperskorgen. Hyllorna fortsätter ut till kanterna på breda skärmar.
import * as K from './kit.js';
const { WHITE, mul, mix, jit, hash, woodPx, fabricPx, qmix, clamp, BRASS } = K;
const WL = K.WALL;

// saker att plocka: [sak, ställe]
export const items = [
  ['book', 'shelf'], ['book', 'shelf'], ['book', 'shelf'], ['book', 'shelf'], ['comic', 'shelf'], ['comic', 'shelf'], ['map', 'shelf'], ['map', 'shelf'],
  ['candle', 'box'], ['letter', 'box'], ['letter', 'box'], ['glasses', 'box'], ['cards', 'box'],
  ['wrap', 'trash'], ['paper', 'trash'], ['core', 'trash'], ['takeaway', 'trash'], ['crisps', 'trash'], ['tissue', 'trash'],
];
// trasigt: [typ, x, y] — samma ordning som förr (sparade spel lagrar index)
export const fixes = [['frame', 108, 50], ['bulb', 108, 6], ['drawer', 108, 100]];
// ytor där saker kan ligga: hyllucka vänster, hyllucka höger, stegpinnen, skrivbordet, bokhögen, fåtöljen, fotpallen
export const spots = [[18, 64], [200, 43], [51, 98], [112, 82], [130, 73], [186, 107], [188, 134]];

const DK = 0x3a2414, D = 0x5e3d25, M = 0x7a4e30, L = 0xb5835a, HI = 0xd9ab79;
const BOOKS = [0x7a2e32, 0x2e5a44, 0x22556a, 0x8a5d3b, 0xa83f44, 0x3f6f5a, 0x62508f, 0xc48d2b, 0x5e3d25, 0x2f7a8c, 0xd9c29a, 0x8e4a2a];
const BOOKS_OLD = BOOKS.map((c) => mix(c, 0x8a7a60, 0.4));
const SH = [29, 50, 71, 92];          // hyllplanens överkant (böckerna står på dem)
const TOP = [10, 32, 53, 74];         // där facken börjar

// ---------- små saker i hyllorna ----------
function books(P, x0, x1, by, seed, fin) {
  if (x1 - x0 < 4) return;
  if (fin) return K.books(P, x0, x1, by, seed, 15, { cols: BOOKS });
  // oinrett: glesare, och en bok som lutat omkull
  const e = x1 - 8; K.books(P, x0, e, by, seed, 15, { cols: BOOKS_OLD });
  const c = BOOKS_OLD[(hash(seed, 9, 3) * BOOKS_OLD.length) | 0];
  for (let j = 0; j < 12; j++) { const x = e + 1 + Math.round(j * 0.45); P.rect(x, by - 1 - j, 3, 1, j === 11 ? mix(c, WHITE, 0.3) : c); P.px(x, by - 1 - j, mix(c, WHITE, 0.25)); }
}
function ship(P, cx, by) {   // skeppsmodell på ställning
  P.rect(cx - 5, by - 3, 2, 3, D); P.rect(cx + 4, by - 3, 2, 3, D); P.hl(cx - 7, by - 1, 15, DK);
  P.area(cx - 9, by - 7, 19, 4, (X, Y, i, j) => (i < j || i > 18 - j * 0.5 ? null : j === 0 ? 0xd9ab79 : j === 1 ? 0xa83f44 : jit(0x5e3d25, X, Y, 3, 0.06)));
  for (const [mx, h] of [[-4, 10], [1, 12], [5, 8]]) {
    P.vl(cx + mx, by - 7 - h, h, DK);
    for (let j = 0; j < h - 3; j++) { const w = 3 + Math.round(Math.sin((j / (h - 3)) * Math.PI) * 1.5); P.rect(cx + mx - (w >> 1), by - 5 - h + j, w, 1, j % 4 === 3 ? 0xd9c29a : 0xfffaf0); }
  }
  P.px(cx + 1, by - 20, 0xe0645a); P.px(cx + 2, by - 20, 0xe0645a);
  P.line(cx - 9, by - 7, cx - 4, by - 16, 0x8a7a60); P.line(cx + 9, by - 7, cx + 5, by - 14, 0x8a7a60);
}
function hourglass(P, cx, by) {
  P.rect(cx - 3, by - 2, 7, 2, D); P.hl(cx - 3, by - 2, 7, L); P.rect(cx - 3, by - 14, 7, 2, D); P.hl(cx - 3, by - 14, 7, L);
  P.vl(cx - 3, by - 12, 10, M); P.vl(cx + 3, by - 12, 10, DK);
  for (let j = 0; j < 10; j++) { const w = Math.abs(j - 4.5) * 0.5 + 0.5; for (let i = -2; i <= 2; i++) if (Math.abs(i) <= w) P.px(cx + i, by - 12 + j, (j > 6 && Math.abs(i) <= w - 0.3) || (j < 4 && j > 1 && Math.abs(i) < 1) ? 0xf2c890 : mix(0xc8ecea, WHITE, i < 0 ? 0.4 : 0)); }
}
function bust(P, cx, by) {
  const st = 0xe8e4dc;
  P.rect(cx - 4, by - 3, 9, 3, 0x76746f); P.hl(cx - 4, by - 3, 9, 0xa9a6a1);
  P.area(cx - 5, by - 7, 11, 4, (X, Y, i, j) => (j === 0 && (i < 2 || i > 8) ? null : i < 3 ? WHITE : i > 7 ? mul(st, 0.72) : jit(st, X, Y, 4, 0.05)));
  P.rect(cx - 1, by - 9, 3, 2, mul(st, 0.8));
  P.oval(cx + 0.5, by - 13, 3.2, 4, (X, Y, t) => (t > 0.8 ? mul(st, 0.68) : X < cx && Y < by - 13 ? WHITE : jit(st, X, Y, 5, 0.05)));
  P.px(cx + 2, by - 13, 0xa9a6a1); P.hl(cx - 2, by - 17, 5, mul(st, 0.85));
}
function telescope(P, cx, by) {
  P.line(cx, by - 5, cx - 3, by - 1, D); P.line(cx, by - 5, cx + 3, by - 1, DK); P.hl(cx - 4, by - 1, 9, DK);
  P.line(cx - 8, by - 5, cx + 8, by - 13, BRASS[3], 1, 3); P.line(cx - 8, by - 6, cx + 8, by - 14, BRASS[1]);
  P.line(cx - 9, by - 4, cx - 5, by - 6, BRASS[4], 1, 2); P.rect(cx + 7, by - 15, 3, 3, BRASS[2]); P.px(cx + 7, by - 15, BRASS[0]);
}
function clock(P, cx, by) {
  P.area(cx - 6, by - 14, 13, 14, (X, Y, i, j) => { const r = Math.hypot(i - 6, j - 6); if (j < 6 && r > 6.5) return null; if (i === 0 || (j < 6 && r > 5.6)) return L; if (i === 12 || j === 13) return DK; return woodPx(X, Y, M, 5); });
  P.oval(cx + 0.5, by - 7.5, 4, 4, (X, Y, t) => (t > 0.8 ? BRASS[2] : 0xfffaf0)); P.vl(cx, by - 10, 3, DK); P.hl(cx, by - 8, 3, DK);
}

// ---------- sjökortet i guldram (tilt = sned när den är trasig, som K.painting) ----------
function chart(P, cx, cy, w, h, tilt) {
  const x = Math.round(cx - w / 2), y = Math.round(cy - h / 2), fc = 0xc49a3a, iw = w - 6, ih = h - 6;
  P.line(cx, y - 6, x + 4, y + Math.round(tilt * -0.4), 0x3a2414); P.line(cx, y - 6, x + w - 5, y + Math.round(tilt * 0.4), 0x3a2414); P.px(cx, y - 7, 0xd4b050);
  for (let j = 0; j < h; j++) {
    const sh = Math.round((j - h / 2) * tilt / h);
    for (let i = 0; i < w; i++) {
      const X = x + i - sh, Y = y + j; let c;
      if (i < 3 || j < 3 || i >= w - 3 || j >= h - 3) {
        const o = Math.min(i, j, w - 1 - i, h - 1 - j);
        c = o === 0 ? (i === 0 || j === 0 ? mix(fc, WHITE, 0.4) : mul(fc, 0.45)) : o === 1 ? (i + j) % 3 === 0 ? mix(fc, WHITE, 0.3) : fc : (i === 2 || j === 2 ? mul(fc, 0.55) : mix(fc, WHITE, 0.2));
      } else {
        const ii = i - 3, jj = j - 3, u = ii / iw, v = jj / ih;
        const f = v - (0.5 - 0.42 * u + 0.08 * Math.sin(u * 11) + 0.05 * Math.sin(u * 23 + 2));
        const isl = Math.hypot((u - 0.66) * 1.6, v - 0.72);
        const land = f < 0 || isl < 0.13, shallow = !land && (f < 0.09 || isl < 0.22);
        c = land ? (hash(ii >> 2, jj >> 2, 3) > 0.6 ? 0x9fb47a : 0xd6c08a) : shallow ? 0xa9d4cc : 0xe8dab4;
        if (land && (f > -0.04 && f < 0) || (isl >= 0.11 && isl < 0.13)) c = 0x8a5d3b;
        if (!land && (ii % 8 === 0 || jj % 7 === 0)) c = mix(c, 0xb89a6a, 0.35);                  // gradnät
        const dx = ii - Math.round(iw * 0.82), dy = jj - Math.round(ih * 0.3);                    // kompassrosen
        if ((dx === 0 && Math.abs(dy) <= 4) || (dy === 0 && Math.abs(dx) <= 4) || (Math.abs(dx) === Math.abs(dy) && Math.abs(dx) <= 2)) c = dx === 0 && dy < 0 ? 0xa83f44 : 0x5e3d25;
        const rt = Math.abs(jj - (ih * 0.85 - ii * 0.35)); if (rt < 0.6 && ii > iw * 0.25 && ii < iw * 0.62 && (ii >> 1) % 2 === 0) c = 0xa83f44;   // kursen
        c = mix(c, 0x8a6a3a, clamp(Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2 - 0.7, 0, 1) * 0.4);
        c = jit(c, X, Y, 5, 0.05);
      }
      P.px(X, Y, c);
    }
  }
  P.darken(x + 2 - Math.round(tilt / 2), y + h, w, 2, 0.8); P.darken(x + w - Math.round(tilt / 2), y + 2, 2, h, 0.84);
}

// ---------- bokhyllan ----------
// posts: stolparnas x (4 px breda); fill(sektion, rad, x0, x1, by) målar facket
function bookcase(P, xa, xb, posts, fill) {
  const w = xb - xa;
  P.area(xa, 6, w, 89, (X, Y) => {
    const top = Y < 32 ? TOP[0] : Y < 53 ? TOP[1] : Y < 74 ? TOP[2] : TOP[3];
    let c = qmix(0x1f1209, 0x4a2e1a, (Y - top) / 16, X, Y, 3);
    if ((X + 400) % 9 === 0) c = mul(c, 0.78);
    return jit(c, X, Y, 41, 0.06);
  });
  for (let s = 0; s + 1 < posts.length; s++) for (let r = 0; r < 4; r++) fill(s, r, posts[s] + 5, posts[s + 1] - 1, SH[r]);
  for (const y of SH) {
    P.area(xa, y, w, 3, (X, Y, i, j) => (j === 0 ? mix(M, WHITE, 0.32) : j === 2 ? mul(M, 0.5) : woodPx(X, Y, M, 43, { h: true })));
    P.darken(xa, y + 3, w, 1, 0.6); P.darken(xa, y + 4, w, 1, 0.8);
  }
  // nedre skåpet med luckor
  P.area(xa, 95, w, 17, (X, Y, i, j) => (j === 0 ? mix(M, WHITE, 0.2) : j === 16 ? mul(M, 0.5) : woodPx(X, Y, M, 45)));
  for (let s = 0; s + 1 < posts.length; s++) {
    const x0 = posts[s] + 4, sw = posts[s + 1] - x0, hw = (sw >> 1) - 2;
    K.panelIn(P, x0 + 2, 98, hw, 12, M); K.panelIn(P, x0 + sw - hw - 2, 98, hw, 12, M);
    K.knob(P, x0 + (sw >> 1) - 3, 103); K.knob(P, x0 + (sw >> 1) + 2, 103);
  }
  for (const p of posts) P.area(p, 8, 4, 104, (X, Y, i) => (i === 0 ? mix(M, WHITE, 0.3) : i === 3 ? mul(DK, 0.8) : woodPx(X, Y, M, 44)));
  // krönlist och sockel
  P.rows(xa - 1, 4, w + 2, [HI, L, M, mix(M, WHITE, 0.15), D, DK]);
  P.darken(xa, 10, w, 2, 0.6);
  P.area(xa, 112, w, 6, (X, Y, i, j) => (j === 0 ? DK : j === 1 ? mix(D, WHITE, 0.2) : j === 5 ? mul(D, 0.6) : woodPx(X, Y, D, 46, { h: true })));
  P.darken(xa, WL, w, 1, 0.65); P.darken(xa, WL + 1, w, 1, 0.82);
}

// ---------- jordgloben på stativ ----------
function globe(P, cx, by) {
  const r = 10, cy = by - 31;
  K.shadow(P, cx, by, 12, 2.5);
  P.line(cx, by - 16, cx - 8, by - 1, M, 1, 2); P.line(cx, by - 16, cx + 8, by - 1, D, 1, 2); P.line(cx, by - 16, cx + 1, by - 3, mul(M, 0.85), 1, 2);
  P.rect(cx - 10, by - 2, 4, 2, DK); P.rect(cx + 7, by - 2, 4, 2, DK); P.rect(cx, by - 4, 3, 2, DK);
  P.oval(cx + 0.5, by - 16, 5, 2, (X, Y, t) => (t > 0.75 ? DK : Y < by - 16 ? L : M));
  P.rect(cx - 1, by - 20, 3, 4, M); P.vl(cx - 1, by - 20, 4, L);
  P.oval(cx + 0.5, by - 20, 7, 2, (X, Y, t) => (t > 0.7 ? DK : Y < by - 20 ? HI : M));   // horisontringen
  P.oval(cx + 0.5, cy + 0.5, r, r, (X, Y, t) => {
    const nx = (X + 0.5 - cx) / r, ny = (Y + 0.5 - cy) / r;
    const lon = Math.asin(clamp(nx / Math.sqrt(Math.max(0.08, 1 - ny * ny)), -1, 1)) + 0.6, lat = ny;
    const land = Math.sin(lon * 3 + 1.2) + Math.sin(lat * 5 + lon * 2) + (hash(X >> 1, Y >> 1, 7) - 0.5) * 0.6 > 0.75;
    let c = land ? (Math.abs(lat) > 0.75 ? 0xf3e6cd : hash(Math.round(lon * 3), Math.round(lat * 3), 2) > 0.5 ? 0xd9b46a : 0xb89a5a) : 0x5f9e98;
    if (!land && Math.abs(Math.sin(lon * 6)) < 0.08) c = mix(c, 0xe8d4a6, 0.4);   // meridianer
    const lit = 0.55 - nx * 0.5 - ny * 0.55;
    c = qmix(mul(c, 0.55), c, lit + 0.3, X, Y, 3);
    if (t > 0.9) c = mul(c, 0.75);
    return c;
  });
  P.ell(cx - 4, cy - 4, 3, 2.5, WHITE, 0.55, 3);
  // meridianringen i mässing
  for (let a = -2.2; a <= 2.2; a += 0.04) { const x = cx + 0.5 + Math.sin(a) * (r + 2), y = cy + 0.5 - Math.cos(a) * (r + 2); P.px(x, y, a < 0 ? BRASS[1] : BRASS[3]); P.px(x + 1, y, BRASS[4]); }
  P.rect(cx, cy - r - 4, 2, 2, BRASS[1]); P.rect(cx, cy + r + 2, 2, 2, BRASS[3]);
}

// ---------- skrivbordet ----------
function desk(P, k) {
  const wc = 0x6e4430, broken = k.broken.has('drawer');
  // knäutrymmet (mörkt) och benen
  P.rect(98, 96, 20, 20, 0x24170e); P.darken(98, 96, 20, 4, 0.7);
  K.cabinet(P, 78, 96, 20, 20, wc); K.cabinet(P, 118, 96, 20, 20, wc);
  for (const x of [78, 118]) for (let i = 0; i < 3; i++) { K.panelIn(P, x + 2, 98 + i * 6, 16, 5, wc); P.rect(x + 8, 100 + i * 6, 4, 1, BRASS[2]); P.px(x + 8, 100 + i * 6, BRASS[0]); }
  P.rect(78, 116, 3, 2, DK); P.rect(95, 116, 3, 2, DK); P.rect(118, 116, 3, 2, DK); P.rect(135, 116, 3, 2, DK);
  K.shadow(P, 108, 118, 34, 2.5, 0.38);
  // skivan (djup nog för saker)
  P.area(75, 88, 66, 8, (X, Y, i, j) => {
    if (j === 7) return mul(wc, 0.42); if (j === 6) return mul(wc, 0.7); if (j === 0) return mix(wc, WHITE, 0.25);
    if (i === 0) return mul(wc, 0.6); if (i === 65) return mul(wc, 0.5);
    let c = woodPx(X, Y, mix(wc, WHITE, 0.1), 40, { h: true });
    if (i > 14 && i < 52 && j > 1 && j < 6) c = jit(mix(0x2e5a44, 0x3f6f5a, (j - 2) / 4), X, Y, 47, 0.05);   // skrivunderlägg i grönt läder
    return c;
  });
  // mittlådan (den som fastnar)
  if (!broken) {
    P.area(98, 96, 20, 6, (X, Y, i, j) => (j === 5 ? mul(wc, 0.45) : woodPx(X, Y, wc, 48, { h: true })));
    K.panelIn(P, 100, 97, 16, 4, wc); P.rect(106, 98, 4, 1, BRASS[2]); P.px(106, 98, BRASS[0]);
  } else {
    // dragen halvvägs ut och snett: insidan med papper som sticker upp, fronten lägre
    P.area(97, 96, 22, 8, (X, Y, i, j) => (j === 0 ? 0x2a1c1e : jit(qmix(0x1d120a, 0x3a2414, j / 7, X, Y, 3), X, Y, 49, 0.05)));
    for (const [x, y, h, c] of [[99, 95, 6, 0xfffaf0], [103, 94, 8, 0xf3e6cd], [108, 96, 5, 0xfffaf0], [112, 95, 7, 0xe8dcc4]]) {
      P.area(x, y, 5, h, (X, Y, i, j) => (i === 4 ? mul(c, 0.8) : j === 0 ? WHITE : j % 3 === 2 && i > 0 && i < 4 ? 0xa9a6a1 : c));
    }
    P.line(117, 97, 122, 110, 0xfffaf0, 1, 2); P.line(118, 98, 123, 111, 0xc9bda4);   // ett papper som hänger ut
    // lådans sidor och fronten, utdragen mot oss
    P.area(96, 100, 2, 6, (X, Y) => woodPx(X, Y, mix(wc, WHITE, 0.18), 50)); P.area(118, 100, 2, 6, (X, Y) => mul(woodPx(X, Y, wc, 50), 0.7));
    P.area(95, 104, 26, 8, (X, Y, i, j) => (j === 7 ? mul(wc, 0.4) : j === 0 ? mix(wc, WHITE, 0.3) : i === 0 ? mix(wc, WHITE, 0.15) : i === 25 ? mul(wc, 0.55) : woodPx(X, Y, wc, 48, { h: true })));
    K.panelIn(P, 97, 106, 22, 4, wc); P.rect(106, 107, 4, 1, BRASS[2]); P.px(106, 107, BRASS[0]);
    P.darken(96, 112, 25, 2, 0.6);
  }
  // bankirlampan: mässingsfot, grön glasskärm
  const on = k.on;
  if (on) { P.ell(88, 90, 20, 5, 0xffe08a, 0.4); P.ell(88, 78, 26, 18, 0xfff0b8, 0.16); }
  P.oval(88.5, 89, 6, 1.6, (X, Y, t) => (t > 0.7 ? BRASS[4] : Y < 89 ? BRASS[1] : BRASS[3]));
  P.vl(88, 80, 9, BRASS[2]); P.vl(89, 80, 9, BRASS[4]); P.px(88, 84, BRASS[0]);
  const G = [0x8ad6a8, 0x5cb486, 0x3f8f6e, 0x2e7a5c, 0x265c47, 0x1d4a38];
  P.area(80, 73, 18, 7, (X, Y, i, j) => {
    const half = j === 0 ? 5 : j === 1 ? 7 : 9; if (Math.abs(i - 8.5) > half) return null;
    let c = G[Math.min(5, j)]; if (i < 6) c = mix(c, WHITE, 0.1); if (i > 13) c = mul(c, 0.82);
    return jit(c, X, Y, 51, 0.04);
  });
  P.hl(80, 80, 18, BRASS[2]); P.hl(81, 81, 16, on ? 0xfff4c9 : 0x5d5a52);
  P.vl(95, 82, 3, BRASS[3]); P.px(95, 85, BRASS[1]);   // dragkedjan
  // bläckhorn och gåspenna
  P.rect(100, 85, 5, 4, 0x412d36); P.px(100, 85, 0x8a87a8); P.rect(101, 84, 3, 1, BRASS[2]); P.hl(99, 89, 7, mul(0x412d36, 0.7));
  P.line(103, 84, 109, 73, 0xfffaf0); P.line(104, 83, 110, 74, 0xe6d6b8); P.line(105, 80, 108, 76, 0xc9bda4);
  // papper och ett brev på underlägget
  P.area(108, 89, 12, 4, (X, Y, i, j) => (i < j ? null : j === 3 ? 0xc9bda4 : (i + j) % 4 === 0 ? 0xd9d0bf : 0xfaf6ec));
  P.area(114, 90, 9, 3, (X, Y, i, j) => (j === 2 ? 0xc9b38f : i === 4 && j === 0 ? 0xe0645a : 0xf3e6cd));
  // bokhög och ljusstake
  for (const [x, y, w, c] of [[124, 85, 14, 0x7a2e32], [125, 82, 12, 0x2e5a44], [123, 79, 13, 0xc48d2b]]) {
    P.rect(x, y, w, 3, c); P.hl(x, y, w, mix(c, WHITE, 0.3)); P.hl(x + 1, y + 1, w - 2, 0xfaf6ec); P.vl(x + w - 1, y, 3, mul(c, 0.6)); P.px(x, y + 1, mix(c, 0xf2c14e, 0.5));
  }
  K.candlestick(P, 139, 91, !!k.decor.wall);
}

// ---------- läsfåtöljen, fotpallen, sidobordet ----------
function armchair(P, k) {
  const col = k.decor.wall ? 0x8e3a34 : 0x86554a;
  K.shadow(P, 186, 137, 25, 3, 0.36);
  K.upholstered(P, 164, 92, 44, 42, col, { arm: 8, cushions: 1, legCol: DK });
  // knappar i ryggen (chesterfield)
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - (r & 1); i++) { const x = 175 + i * 7 + (r & 1 ? 3 : 0), y = 96 + r * 5; P.px(x, y, mul(col, 0.5)); P.px(x - 1, y - 1, mix(col, WHITE, 0.2)); }
  if (k.decor.wall) {
    // rutig filt över armstödet och en liten kudde
    P.area(197, 103, 12, 22, (X, Y, i, j) => {
      if (j > 18 && (i + j) % 3 === 0) return null;
      let c = ((X >> 2) + (Y >> 2)) & 1 ? 0x2e5a44 : 0x3f6f5a; if (X % 4 === 1 || Y % 4 === 1) c = 0xc48d2b; if ((X % 8 === 5) || (Y % 8 === 5)) c = 0xa83f44;
      if (i === 0) c = mix(c, WHITE, 0.2); if (i === 11) c = mul(c, 0.7);
      return jit(c, X, Y, 53, 0.05);
    });
    P.area(171, 106, 12, 9, (X, Y, i, j) => ((i === 0 || i === 11) && (j === 0 || j === 8) ? null : j === 0 ? 0xfff0a8 : j === 8 || i === 11 ? 0xa87a1e : fabricPx(X, Y, 0xe0b04e, 54)));
  } else {
    // nött: ljus fläck och en spricka i lädret
    P.ell(180, 122, 5, 3, 0xd9c29a, 0.35); P.line(190, 98, 194, 104, mul(col, 0.55)); P.line(194, 104, 192, 108, mul(col, 0.55));
  }
  // fotpallen
  K.shadow(P, 188, 152, 14, 2);
  P.area(176, 140, 25, 9, (X, Y, i, j) => {
    if ((i === 0 || i === 24) && j < 2) return null;
    if (j === 0) return mix(col, WHITE, 0.3); if (j >= 7) return mul(col, 0.55); if (i === 24) return mul(col, 0.65);
    return fabricPx(X, Y, mix(col, WHITE, 0.06), 55);
  });
  P.hl(176, 146, 25, BRASS[3]); for (let i = 0; i < 6; i++) P.px(178 + i * 4, 146, BRASS[1]);
  K.leg(P, 178, 149, 3, DK, 2); K.leg(P, 197, 149, 3, DK, 2);
}
function sideTable(P) {
  K.shadow(P, 153, 127, 9, 2);
  P.area(149, 109, 7, 2, (X, Y) => woodPx(X, Y, D, 56));
  P.rect(151, 110, 3, 15, M); P.vl(151, 110, 15, L); P.vl(153, 110, 15, DK);
  P.oval(152.5, 126, 7, 1.6, (X, Y, t) => (t > 0.7 ? DK : M));
  P.oval(152.5, 106, 10, 3, (X, Y, t) => (t > 0.82 ? (Y > 106 ? DK : L) : woodPx(X, Y, mix(M, WHITE, 0.1), 57, { h: true })));
  P.area(143, 108, 20, 2, (X, Y, i, j) => (Math.abs(i - 9.5) > 8 ? null : j === 0 ? M : DK));
  // tekopp på fat
  P.oval(155.5, 105, 5, 1.4, (X, Y, t) => (t > 0.8 ? 0xa9a6a1 : 0xfffaf0));
  P.area(153, 100, 6, 5, (X, Y, i, j) => (j === 4 && (i === 0 || i === 5) ? null : j === 0 ? 0x8a5d3b : j === 2 ? 0x4fa6b3 : i === 0 ? WHITE : i === 5 ? 0xd6d2cc : 0xf6f2ea));
  P.px(159, 101, 0xe6e2da); P.px(160, 102, 0xe6e2da); P.px(159, 103, 0xe6e2da);
  P.oval(147.5, 105, 3, 1.2, 0xe6d6b8); P.px(146, 104, 0xc48d2b); P.px(148, 104, 0xd9ab79);   // kaka på fat
}

// ---------- rullstegen ----------
function ladder(P) {
  P.rect(P.x0, 12, 66 - P.x0, 2, BRASS[2]); P.hl(P.x0, 12, 66 - P.x0, BRASS[0]); P.hl(P.x0, 14, 66 - P.x0, 0x2a1c1e, 0.5);
  for (const bx of [-18, 14, 46]) { P.rect(bx, 11, 3, 4, BRASS[3]); P.px(bx, 11, BRASS[0]); }
  const sx = (y, o) => 36 + o + ((y - 12) / 114) * 12;
  for (let y = 115; y > 20; y -= 11) { const a = Math.round(sx(y, 0)) + 1, b = Math.round(sx(y, 10)); P.hl(a, y, b - a, L); P.hl(a, y + 1, b - a, D); P.darken(a, y + 2, b - a, 1, 0.75); }
  for (const o of [0, 10]) for (let y = 14; y < 125; y++) { const x = Math.round(sx(y, o)); P.px(x - 1, y, mix(L, WHITE, 0.15)); P.px(x, y, woodPx(x, y, M, 59)); P.px(x + 1, y, DK); }
  P.rect(35, 11, 3, 4, BRASS[2]); P.rect(45, 11, 3, 4, BRASS[2]);
  K.shadow(P, 53, 127, 9, 2);
  for (const x of [48, 58]) P.oval(x + 0.5, 125.5, 2, 2, (X, Y, t) => (t > 0.6 ? 0x412d36 : 0x76746f));
}

// papperskorg i flätad vide
function basket(P) {
  K.shadow(P, 69, 118, 7, 2);
  P.area(63, 106, 13, 12, (X, Y, i, j) => {
    const ins = j >> 3; if (i < ins || i > 12 - ins) return null;
    if (j === 0) return 0xd9ab79; if (j === 1) return 0x5e3d25;
    let c = ((X + (Y >> 1)) % 3 === 0) ? 0x9a7a4a : (Y % 2 ? 0xc49a5a : 0xb5895a); if (i <= ins + 1) c = mix(c, WHITE, 0.1); if (i >= 11 - ins) c = mul(c, 0.75);
    return jit(c, X, Y, 58, 0.05);
  });
  P.oval(67, 105, 3, 2.5, (X, Y, t) => (t > 0.75 ? 0xc9bda4 : 0xfaf6ec)); P.oval(72, 104.5, 2.5, 2, (X, Y, t) => (t > 0.7 ? 0xc9bda4 : 0xf3e6cd));
}

export function paint(P, k) {
  const fin = !!k.decor.wall;
  K.wall(P, k.decor.wall, 7);
  K.wainscot(P, 80, fin ? 0x7a4e30 : 0xb3a68d, { wood: fin, pw: 26 });
  K.skirting(P, fin ? 0x5e3d25 : 0xc9bda4);
  K.floor(P, 'planks', { col: fin ? 0x9a6438 : 0x9a7452 });
  if (fin) K.lightPool(P, 108, 158, 90, 24, 0.08);
  K.rug(P, k.decor.rug, 104, 160, 54, 17);

  // ---- tavlorna ovanför skrivbordet ----
  chart(P, 108, 50, 42, 28, k.broken.has('frame') ? 7 : 0);
  K.painting(P, 81, 50, 13, 17, 'portrait', 0, 0x8a5d3b);
  K.painting(P, 136, 50, 13, 17, 'boat', 0, 0x8a5d3b);
  if (fin) {   // tavellampa i mässing
    P.ell(108, 42, 20, 9, 0xfff0b8, 0.22);
    P.rect(97, 31, 23, 2, BRASS[2]); P.hl(97, 31, 23, BRASS[0]); P.vl(108, 29, 2, BRASS[3]);
  }

  // ---- bokhyllorna till taket ----
  const L1 = (s, r, x0, x1, by) => {
    const sd = 100 + s * 10 + r;
    if (s === 2 && r === 0) { books(P, x0, x0 + 7, by, sd, fin); ship(P, x0 + 17, by); return; }
    if (s === 2 && r === 1) { hourglass(P, x0 + 4, by); books(P, x0 + 9, x1, by, sd, fin); return; }
    if (s === 1 && r === 2) { books(P, x0, x0 + 8, by, sd, fin); return; }            // lucka: plats för en sak
    if (s === 1 && r === 3) { for (let i = 0; i < 4; i++) { const c = BOOKS[(i * 5 + 2) % BOOKS.length]; P.rect(x0 + 2 + (i & 1), by - 3 - i * 3, 20 - i * 2, 3, c); P.hl(x0 + 2 + (i & 1), by - 3 - i * 3, 20 - i * 2, mix(c, WHITE, 0.3)); P.vl(x0 + 21 - i, by - 3 - i * 3, 3, 0xfaf6ec); } books(P, x0 + 23, x1, by, sd, fin); return; }
    books(P, x0, x1, by, sd, fin);
  };
  bookcase(P, -40, 66, [-34, -2, 30, 62], L1);
  const R1 = (s, r, x0, x1, by) => {
    const sd = 200 + s * 10 + r;
    if (s === 0 && r === 0) { bust(P, x0 + 5, by); books(P, x0 + 11, x1, by, sd, fin); return; }
    if (s === 1 && r === 0 && fin) { books(P, x0, x0 + 14, by, sd, fin); K.plant(P, x0 + 21, by, 0.6, 5); return; }
    if (s === 1 && r === 1) { books(P, x0, x0 + 6, by, sd, fin); return; }             // lucka: plats för en sak
    if (s === 2 && r === 1) { clock(P, x0 + 7, by); books(P, x0 + 15, x1, by, sd, fin); return; }
    if (s === 0 && r === 2) { K.candlestick(P, x0 + 4, by, false); books(P, x0 + 9, x1, by, sd, fin); return; }
    if (s === 1 && r === 2) { telescope(P, x0 + 13, by); return; }
    books(P, x0, x1, by, sd, fin);
  };
  bookcase(P, 150, 256, [150, 182, 214, 246], R1);
  ladder(P);

  // ---- skrivbordet, papperskorgen, sidobordet ----
  desk(P, k);
  basket(P);
  sideTable(P);
  globe(P, 20, 131);
  armchair(P, k);
  if (!fin) {   // en bokhög som rasat på golvet
    for (const [x, y, c] of [[2, 141, 0xa83f44], [4, 138, 0x22556a], [1, 135, 0xc48d2b]]) { P.rect(x, y, 14, 3, mix(c, 0x8a7a60, 0.3)); P.hl(x, y, 14, mix(c, WHITE, 0.25)); P.hl(x + 1, y + 1, 12, 0xe6dcc8); }
    K.shadow(P, 9, 144, 9, 1.5);
  }
}

// ljuslågan på skrivbordet fladdrar, damm i bankirlampans sken
export function anim(c, t, k) {
  if (k.decor.wall) {
    const f = Math.sin(t * 13) + Math.sin(t * 7.3) > 0.4;
    c.fillStyle = '#ffe08a'; c.fillRect(139, 75 + (f ? 0 : 1), 1, f ? 2 : 1);
    c.fillStyle = '#fff4c9'; c.fillRect(139, 77, 1, 1);
    c.fillStyle = 'rgba(255,224,138,0.18)'; c.fillRect(137, 74, 5, 5);
  }
  if (k.on) {
    c.fillStyle = 'rgba(255,244,201,0.7)';
    for (let i = 0; i < 4; i++) { const q = (t * 0.08 + i * 0.27) % 1; c.fillRect(Math.round(82 + i * 4 + Math.sin(t + i * 2) * 2), Math.round(88 - q * 8), 1, 1); }
  }
}
