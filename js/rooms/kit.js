// Gemensamma målarverktyg för rummen (vägg, golv, lister, fönster mot havet, tavlor, lampor, mattor, hyllor,
// skåp, växter, skuggor). Alla ritar i en Pix i rummets koordinater: väggen y 0–117, golvet y 118–195.
// P.x0/P.x1 är de synliga kanterna (bredare skärmar visar mer vägg och golv på sidorna).
// Ljuset kommer uppifrån vänster: ljusa kanter uppe/vänster, mörka nere/höger, skugga under allt som står.
import { C, WHITE, BLACK, mul, mix, hash, bayer, jit, qmix, clamp, woodPx, fabricPx, leaves, chrome, BRASS, INK } from '../pix.js';
export { C, WHITE, BLACK, mul, mix, hash, bayer, jit, qmix, clamp, woodPx, fabricPx, leaves, chrome, BRASS, INK };

export const WALL = 118, RW = 216, RH = 196;

// ---------- väggen ----------
// style: null (oinrett: blek, fläckig och flagnande), 'cream', 'stripe', 'rose', 'damask'
export function wall(P, style, seed = 1, y1 = WALL) {
  const x0 = P.x0, w = P.x1 - P.x0;
  // upprepat motiv i halvförskjutna rader: rader med tecken, pal: { tecken: färg }
  const motif = (X, Y, rows, pal, pw, ph, oy = 0) => {
    const r = Math.floor((Y - oy + ph * 40) / ph), i = (X + 440 + (r & 1 ? pw >> 1 : 0)) % pw, j = (Y - oy + ph * 40) % ph;
    return j < rows.length && i < rows[0].length ? pal[rows[j][i]] : undefined;
  };
  P.area(x0, 0, w, y1, (X, Y) => {
    let c;
    if (!style) {   // urblekta ränder med små blad som nästan har försvunnit
      const k = (X + 400) % 14; c = k < 5 ? 0xb2a288 : 0xbdae95; if (k === 5 || k === 13) c = 0xa8977c;
      const st = hash(Math.floor(X / 26), Math.floor(Y / 22), seed + 3);
      c = motif(X, Y, ['.a.', 'a.a', '.a.'], { a: st > 0.45 ? 0xa5947a : c }, 14, 12, 4) ?? c;
      if (st > 0.82) c = mix(c, 0xcfc0a6, 0.35);
    } else if (style === 'cream') {   // snäckor i sand och guld
      c = motif(X, Y, ['..aba..', '.ababa.', 'abababa', 'abababa', '.ccccc.', '..ddd..'], { a: 0xe7cfa2, b: 0xf0ddb8, c: 0xdcbf8c, d: 0xcfae78 }, 22, 17, 3) ?? motif(X, Y, ['a'], { a: 0xe9d6b0 }, 22, 17, 13) ?? 0xf7ecd6;
    } else if (style === 'stripe') {   // hamnränder: bred havsgrön, tunn guldtråd och små ankare
      const k = (X + 400) % 20; c = k < 9 ? 0x9fd6d4 : 0xdaf1ec; if (k === 0 || k === 8) c = 0x7dc0c2; if (k === 1) c = 0xb4e2de; if (k === 11 || k === 17) c = 0xf2dfae;
      if (k >= 12 && k <= 16) { const j = (Y + (Math.floor((X + 400) / 20) & 1 ? 9 : 0)) % 18, r = ['..a..', '.aaa.', '..a..', 'a.a.a', '.aaa.'][j - 5]; if (r && r[k - 12] === 'a') c = 0x6fb2b8; }
    } else if (style === 'rose') {   // rosor med blad på rosa botten
      c = motif(X, Y, ['..abb...', '.abcbb..', 'abcdcbe.', 'bbdddbe.', '.bcdbe..', 'g.eee.gg', 'ggh..hg.', '.g....h.'], { a: 0xfbc4ce, b: 0xea94a6, c: 0xf5b2bf, d: 0xcf6a82, e: 0xb9536c, g: 0x86c094, h: 0x5f9f78 }, 24, 19, 4)
        ?? motif(X, Y, ['.a.', 'aba', '.a.'], { a: 0xfbe9d2, b: 0xf3c56a }, 24, 19, 15) ?? 0xfad9de;
    } else if (style === 'damask') {   // gulddamast på djupt havsblått
      const g = 0xd2a647, G = 0xf0cf7c, D = 0x9a7430;
      c = motif(X, Y, ['......G......', '.....GgG.....', '....GgDgG....', '.gg.GgDgG.gg.', 'gG.g.GgG.g.Gg', 'g..gg.g.gg..g', '.gg..gGg..gg.', '..gggGDGggg..', '.gg..gGg..gg.', 'g..gg.g.gg..g', 'gG.g.GgG.g.Gg', '.gg.GgDgG.gg.', '....GgDgG....', '.....GgG.....', '......D......'], { g, G, D }, 26, 20, 2)
        ?? ((X + 400) % 26 === 19 && (Y % 10) === 5 ? 0x3a7488 : ((X + 400) % 2 ? 0x22526a : 0x255a72));
    } else if (style === 'checks') {   // havsrutig gingham med vävd kant
      const kx = (X + 400) % 12, ky = Y % 12, a = kx < 5, b = ky < 5; c = a && b ? 0x78c0c2 : a || b ? 0xb9e2df : 0xfdf6e8;
      if (a && b && (kx === 0 || ky === 0)) c = 0x93cfd0; if ((a !== b) && (X + Y) % 4 === 0) c = 0xa8d8d6;
    } else if (style === 'stars') {   // natthimmel: stjärnor, måne och stoft
      c = motif(X, Y, ['..a..', '..b..', 'abcba', '..b..', '..a..'], { a: 0xc9a24a, b: 0xf6d27a, c: 0xfff4d0 }, 26, 24, 3) ?? motif(X, Y, ['.aa', 'ab.', 'ab.', '.aa'], { a: 0xf6e0a0, b: 0xd9b35c }, 52, 48, 17)
        ?? (hash(X, Y, 77) > 0.988 ? 0xb9c4ea : (Y * 5 + X) % 97 < 34 ? 0x2c4270 : 0x293c66);
    } else if (style === 'holly') {   // jul: polkaränder med järnek
      const k = (X + Y + 400) % 16; c = k < 6 ? 0xcf434a : k === 6 || k === 15 ? 0xf2c1b8 : 0xfdf3e4; if (k === 0) c = 0xe06a68;
      c = motif(X, Y, ['gg...gg', 'ghg.ghg', '.ggrgg.', '..rRr..', '...r...'], { g: 0x4f9a64, h: 0x86c094, r: 0xb02a34, R: 0xf06a62 }, 40, 32, 10) ?? c;
    }
    // taket skuggar väggen överst, i tre band
    const d = Y < 8 ? 0.2 : Y < 13 ? 0.12 : Y < 20 ? 0.05 : 0;
    return d ? mix(c, 0x3a2430, d) : c;
  });
  if (!style) {
    // vattenfläckar, och tapet som släppt så att putsen och tegel syns
    for (let i = 0; i < 7; i++) {
      const x = Math.round(x0 + 10 + hash(i, 1, seed) * (w - 24)), y = Math.round(14 + hash(i, 2, seed) * (y1 - 44));
      if (i < 3) { P.ell(x, y, 10 + hash(i, 3, seed) * 8, 7 + hash(i, 4, seed) * 5, 0x7a6040, 0.26, 3); continue; }
      const pw = 7 + (hash(i, 5, seed) * 7 | 0), ph = 6 + (hash(i, 6, seed) * 6 | 0);
      P.area(x, y, pw, ph, (X, Y, a, b) => { const e = Math.min(a, pw - 1 - a, b, ph - 1 - b); if (e === 0 && hash(X, Y, seed + 9) > 0.55) return null; if (e < 1) return 0xe6dcc8; return b > ph * 0.45 && (b + 2) % 4 ? ((a + (b >> 2) * 3) % 6 ? 0xb98a6c : 0xd0c0a8) : b > ph * 0.45 ? 0xd0c0a8 : 0xd8ccb6; });
      P.hl(x + 1, y + ph, pw - 1, 0x86725a); P.vl(x + pw, y + 1, ph, 0x958368);
      P.area(x + pw - 2, y - 3, 5, 4, (X, Y, a, b) => (a >= b ? (a === b ? 0xd8cbb2 : a > b + 2 ? null : 0xa39178) : null));   // fliken som hänger
    }
  }
  // taklist med tandsnitt
  P.rows(x0, 0, w, [0xfff8ec, 0xf0e2c6, 0xd8c4a0, 0xb49a74]);
  P.area(x0, 4, w, 2, (X, Y, i, j) => ((X + 400) % 4 < 2 ? (j ? 0xc9b48e : 0xf0e2c6) : null));
  P.darken(x0, 6, w, 1, 0.8);
  if (style === 'holly') garland(P, x0, w);
}
// julgirlangen under taklisten: granris i bågar med röda bär och guldkulor
function garland(P, x0, w) {
  for (let X = x0; X < x0 + w; X++) {
    const k = ((X + 400) % 36) / 36, y = 7 + Math.round(Math.sin(k * Math.PI) * 6);
    for (let d = -2; d <= 2; d++) { const h = hash(X, d, 41); P.px(X, y + d, d < 0 ? (h > 0.5 ? 0x4f9a64 : 0x3f8a5a) : d > 0 ? 0x2a6a44 : (h > 0.7 ? 0x6dbf98 : 0x3f8a5a)); }
    if (hash(X, 2, 43) > 0.9) P.px(X, y - 3, 0x2a6a44);
    if (((X + 400) % 36) === 0) { P.oval(X + 0.5, y + 4, 2, 2, (XX, YY, t) => (t > 0.8 ? 0x9a7a34 : XX < X && YY < y + 4 ? 0xfff4c9 : 0xd4b050)); }
    if (((X + 400) % 36) === 12 || ((X + 400) % 36) === 24) { P.px(X, y + 1, 0xe0303a); P.px(X + 1, y + 2, 0xa8202a); P.px(X - 1, y + 2, 0xe0303a); }
  }
}
// fotlist längs golvet (och skuggan under väggen)
export function skirting(P, col = 0xfffaf0, h = 7) {
  const x0 = P.x0, w = P.x1 - P.x0, y = WALL - h;
  P.rows(x0, y, w, [mul(col, 0.78), WHITE, col, mul(col, 0.93), mul(col, 0.93), mul(col, 0.84), mul(col, 0.55)]);
}
// bröstpanel (målad eller trä): från y till fotlisten, med fält
export function wainscot(P, y, col, o = {}) {
  const x0 = P.x0, w = P.x1 - P.x0, h = WALL - y, pw = o.pw || 30, lo = mul(col, 0.74), hi = mix(col, WHITE, o.wood ? 0.24 : 0.6), mid = mul(col, 0.92);
  P.area(x0, y, w, h, (X, Y, i, j) => {
    const k = (X + 400) % pw, base = (c) => (o.wood ? woodPx(X, Y, c, 21) : c);
    if (j < 4) return [hi, col, mid, lo][j];
    if (j === 4) return mul(col, 0.8);
    const a = k - 4, b = pw - 4 - k, t = j - 8, u = h - 6 - j;   // fältet: nedsänkt ram och en upphöjd spegel
    if (pw < 16) return k === 0 ? lo : k === 1 ? hi : base(col);   // pärlspont
    if (a >= 0 && b >= 0 && t >= 0 && u >= 0) {
      if (a === 0 || t === 0) return lo; if (b === 0 || u === 0) return hi;
      if (a === 1 || t === 1) return mul(col, 0.86); if (a === 3 && t >= 3 && u >= 3 || t === 3 && a >= 3 && b >= 3) return hi; if (b === 3 && t >= 3 && u >= 3 || u === 3 && a >= 3 && b >= 3) return mul(col, 0.8);
      return base(a > 3 && b > 3 && t > 3 && u > 3 ? col : mid);
    }
    return base(col);
  });
}

// ---------- golvet ----------
// 'planks' (ek), 'dark' (vindsgolv), 'tiles' (kakel), 'check' (schackrutigt), 'stone' (kalksten)
export function floor(P, kind, o = {}) {
  const x0 = P.x0, w = P.x1 - P.x0, H = RH - WALL;
  const rowOf = (j, h0, step, max) => { let y = 0, r = 0, h = h0; while (y + h <= j) { y += h; r++; h = h0 + Math.min(max, Math.floor(r * step)); } return [r, j - y, h]; };
  const base = o.col ?? (kind === 'dark' ? 0x8a5a3c : 0xb87e4c);
  P.area(x0, WALL, w, H, (X, Y, i, j) => {
    let c;
    if (kind === 'planks' || kind === 'dark') {
      const [row, yy, h] = rowOf(j, 5, 0.5, 5), len = 56 + (row % 3) * 11, off = (row * 41) % len, u = (X + 400 + off) % len, pl = hash(Math.floor((X + 400 + off) / len), row, 71);
      const b = pl > 0.74 ? mix(base, 0xffd9a0, 0.14) : pl > 0.5 ? mul(base, 0.93) : pl > 0.24 ? base : mul(base, 0.86);
      c = woodPx(X, Y, b, 70 + row, { h: true });
      if (yy === h - 1) c = mul(b, 0.6); else if (yy === 0) c = mix(b, 0xffe6bc, 0.24);
      if (u === 0) c = mul(b, 0.62); else if (u === 1 && yy < h - 1) c = mix(b, 0xffe6bc, 0.2);
      if ((u === 3 || u === len - 3) && yy === h >> 1) c = mul(b, 0.55);   // spikarna
    } else if (kind === 'tiles' || kind === 'check') {
      const ts = o.ts || 12, [ty, yy, rh] = rowOf(j, 6, 1, 6), tx = Math.floor((X + 400) / ts), k = (X + 400) % ts;
      const a = o.a ?? (kind === 'check' ? 0x4a3e4c : 0xc8ecea), b = o.b ?? (kind === 'check' ? 0xf0e4cc : 0x8fd0d3), dark = (tx + ty) & 1, hh = hash(tx, ty, 81);
      let b0 = dark ? a : b; if (hh > 0.84) b0 = mix(b0, WHITE, 0.09); else if (hh < 0.16) b0 = mul(b0, 0.94);
      c = b0;
      if (yy === rh - 1 || k === ts - 1) c = o.grout ?? mul(mix(a, b, 0.45), 0.72);
      else if (yy === 0 || k === 0) c = mix(b0, WHITE, dark ? 0.24 : 0.5);
      else if (yy === rh - 2 || k === ts - 2) c = mul(b0, 0.87);
      else if (hh > 0.5 && k - 2 === rh - 4 - yy && k < 6) c = mix(b0, WHITE, dark ? 0.2 : 0.45);   // glansstrecket
    } else {   // kalkstensplattor med ojämna fogar
      const [sy, yy, rh] = rowOf(j, 7, 1, 6), off = (sy * 13) % 24, sw = 24, k = (X + 400 + off) % sw, sx = Math.floor((X + 400 + off) / sw), cut = 10 + (hash(sx, sy, 90) * 6 | 0), left = k < cut, kk = left ? k : k - cut, ww = left ? cut : sw - cut, hh = hash(sx * 2 + (left ? 0 : 1), sy, 91);
      const b = hh > 0.66 ? 0xdccfb6 : hh > 0.33 ? 0xcfc0a4 : 0xc0b092;
      c = yy === rh - 1 || kk === ww - 1 ? 0x8c7a62 : yy === 0 || kk === 0 ? mix(b, WHITE, 0.4) : yy === rh - 2 ? mul(b, 0.88) : b;
      if (hash(X, Y, 92) > 0.985) c = mul(b, 0.84);
    }
    // skuggan intill väggen, i band
    return j < 2 ? mul(c, 0.62) : j < 4 ? mul(c, 0.78) : j < 7 ? mul(c, 0.9) : c;
  });
}

// ---------- ljus och skugga ----------
export const shadow = (P, cx, y, rx, ry = 3, a = 0.32) => P.ell(cx, y, rx, ry, 0x2a1c1e, a, 4);
export const lightPool = (P, cx, cy, rx, ry, a = 0.14, col = 0xffe6a8) => P.ell(cx, cy, rx, ry, col, a, 6);
// skugga mot väggen bakom en möbel (till höger/under, ljuset kommer från vänster)
export function wallShadow(P, x, y, w, h, a = 0.8) { P.darken(x + 2, y + 2, w, h, a); }

// ---------- möbler ----------
// låda/skåp sett framifrån: topp (ljus kant), front med ådring, mörk kant nere/höger
export function cabinet(P, x, y, w, h, col, o = {}) {
  const lo = mul(col, 0.62), hi = mix(col, 0xffe6bc, 0.32), out = mix(mul(col, 0.4), INK, 0.4);
  P.area(x, y, w, h, (X, Y, i, j) => {
    if (i === 0 || j === 0 || i === w - 1 || j === h - 1) return out;
    if (j === 1 || i === 1) return hi; if (j === h - 2 || i === w - 2) return lo; if (i === w - 3) return mul(col, 0.85);
    return o.paint ? col : woodPx(X, Y, col, 31);
  });
  if (o.top) {
    const tc = o.top === true ? mix(col, 0xffe6bc, 0.12) : o.top;
    P.area(x - 2, y - 3, w + 4, 4, (X, Y, i, j) => (j === 0 ? mix(tc, 0xffe6bc, 0.42) : j === 3 ? mul(tc, 0.46) : i === 0 || i === w + 3 ? mul(tc, 0.66) : j === 2 ? mul(tc, 0.86) : woodPx(X, Y, tc, 33, { h: true })));
    P.darken(x + 1, y + 1, w - 2, 1, 0.8);
  }
}
// fält (dörr/låda) inuti en front
export function panelIn(P, x, y, w, h, col) {
  const lo = mul(col, 0.62), hi = mix(col, WHITE, 0.25);
  P.hl(x, y, w, lo); P.vl(x, y, h, lo); P.hl(x + 1, y + h - 1, w - 1, hi); P.vl(x + w - 1, y + 1, h - 1, hi);
}
export function knob(P, x, y, col = 0xd4b050) { P.px(x, y, mix(col, WHITE, 0.5)); P.px(x + 1, y, col); P.px(x, y + 1, col); P.px(x + 1, y + 1, mul(col, 0.6)); }
// bordsskiva sedd snett ovanifrån: d px djup topp + kant
export function tableTop(P, x, y, w, d, col, o = {}) {
  P.area(x, y, w, d + 2, (X, Y, i, j) => {
    if (j === d + 1) return mul(col, 0.45);
    if (j === d) return mul(col, 0.7);
    if (j === 0) return mix(col, WHITE, 0.25);
    return o.cloth ? fabricPx(X, Y, o.cloth, 41) : woodPx(X, Y, mix(col, WHITE, 0.08), 40, { h: true });
  });
}
export function leg(P, x, y, h, col, w = 2) { P.rect(x, y, w, h, mul(col, 0.75)); P.vl(x, y, h, mix(col, WHITE, 0.1)); if (w > 2) P.vl(x + w - 1, y, h, mul(col, 0.5)); }
// stoppad möbel (soffa/fåtölj): rygg, sits, armstöd
export function upholstered(P, x, y, w, h, col, o = {}) {
  const arm = o.arm ?? 7, back = Math.round(h * 0.5), R = [mix(col, 0xffe6d0, 0.42), mix(col, 0xffe6d0, 0.18), col, mul(col, 0.82), mul(col, 0.64), mix(mul(col, 0.42), INK, 0.35)];
  const blob = (bx, by, bw, bh, k = 0, r = 2) => P.area(bx, by, bw, bh, (X, Y, i, j) => {
    const cx = i < r ? r - i : i >= bw - r ? i - (bw - 1 - r) : 0, cy = j < r ? r - j : j >= bh - r ? j - (bh - 1 - r) : 0; if (cx + cy > r + (r > 1 ? 1 : 0)) return null;
    const e = i === 0 || j === 0 || i === bw - 1 || j === bh - 1 || cx + cy === r + (r > 1 ? 1 : 0); if (e) return R[5];
    const t = j === 1 ? 0 : j === 2 || i === 1 ? 1 : j >= bh - 3 || i >= bw - 2 ? 4 : j >= bh - 5 || i >= bw - 3 ? 3 : 2; return R[Math.min(4, t + k)];
  });
  blob(x + arm - 2, y, w - 2 * arm + 4, back + 5, 0, 3);
  // knappade veck i ryggen
  for (let bx = x + arm + 6; bx < x + w - arm - 3; bx += 10) { P.px(bx, y + Math.round(back * 0.45), R[4]); P.px(bx, y + Math.round(back * 0.45) - 1, R[1]); P.px(bx - 1, y + Math.round(back * 0.45) + 1, R[3]); P.px(bx + 1, y + Math.round(back * 0.45) + 1, R[3]); }
  const n = o.cushions ?? 2, cw = Math.floor((w - 2 * arm) / n);
  for (let i = 0; i < n; i++) blob(x + arm + i * cw, y + back, cw + (i === n - 1 ? (w - 2 * arm) - n * cw : 0), h - back - 4, 0, 1);
  P.rect(x + arm, y + h - 5, w - 2 * arm, 4, R[3]); P.hl(x + arm, y + h - 5, w - 2 * arm, R[5]); P.hl(x + arm, y + h - 1, w - 2 * arm, R[5]);
  blob(x, y + back - 6, arm + 1, h - back + 6, 0, 2); blob(x + w - arm - 1, y + back - 6, arm + 1, h - back + 6, 0, 2);
  if (o.legs !== false) { const lc = o.legCol ?? 0x6a4028; for (const lx of [x + 2, x + w - 5]) { P.rect(lx, y + h, 3, 3, lc); P.vl(lx, y + h, 3, mix(lc, 0xffe6bc, 0.3)); P.vl(lx + 2, y + h, 3, mul(lc, 0.6)); } }
}
// bokrad på en hyllplan: från x0 till x1 med botten på by
export function books(P, x0, x1, by, seed, maxH = 14, o = {}) {
  const cols = o.cols || [0x2f7a8c, 0xe0645a, 0x3f8f6e, 0xc48d2b, 0x62508f, 0xa83f44, 0x22556a, 0xd9ab79, 0x5e3d25];
  let x = x0, k = 0;
  while (x < x1 - 2) {
    const h = hash(k, 1, seed), bw = 2 + (h * 3 | 0), bh = Math.round(maxH * (0.62 + hash(k, 2, seed) * 0.38)), col = cols[(hash(k, 3, seed) * cols.length) | 0];
    if (x + bw > x1) break;
    if (hash(k, 4, seed) > 0.9 && x + bh < x1) { // en liggande bok
      P.rect(x, by - bw, bh, bw, col); P.hl(x, by - bw, bh, mix(col, WHITE, 0.3)); P.hl(x, by - 1, bh, mul(col, 0.6)); x += bh + 1; k++; continue;
    }
    if (hash(k, 5, seed) > 0.93) { x += 3; k++; continue; } // en lucka
    P.rect(x, by - bh, bw, bh, col); P.vl(x, by - bh, bh, mix(col, WHITE, 0.25)); P.vl(x + bw - 1, by - bh, bh, mul(col, 0.65));
    P.hl(x, by - bh + 2, bw, mix(col, 0xf2c14e, 0.6)); if (bh > 9) P.hl(x, by - 4, bw, mix(col, 0xf2c14e, 0.5));
    x += bw + (hash(k, 6, seed) > 0.8 ? 1 : 0); k++;
  }
}
// hylla (vägghylla med konsoler) – returnerar ytans y
export function wallShelf(P, x, y, w, col = 0x8a5d3b) {
  P.area(x, y, w, 3, (X, Y, i, j) => (j === 0 ? mix(col, WHITE, 0.25) : j === 2 ? mul(col, 0.55) : woodPx(X, Y, col, 61, { h: true })));
  for (const bx of [x + 3, x + w - 5]) { P.rect(bx, y + 3, 2, 5, mul(col, 0.7)); P.line(bx, y + 7, bx + 1, y + 7, mul(col, 0.5)); }
  P.darken(x + 1, y + 3, w, 2, 0.8);
  return y;
}

// ---------- fönster mot havet ----------
// o: { crack, noBars, sill, round }
export function seaWindow(P, x, y, w, h, o = {}) {
  const fr = o.frame ?? 0xfffaf0, sky = Math.round(h * 0.58), sx = x + w - 9, sy = y + 7;
  P.area(x, y, w, h, (X, Y, i, j) => {
    if (j < sky) { const d = Math.hypot(X - sx, Y - sy); if (d < 3.2) return 0xfff6d0; if (d < 4.4) return 0xffe39a; const c = qmix(0x74c0e0, 0xdff3ea, j / sky, X, Y, 4); return d < 9 ? mix(c, 0xfff4c9, 0.35) : c; }
    if (j === sky) return 0xa9dbe0;
    let c = qmix(0x4aa6b8, 0x1f5a74, (j - sky) / (h - sky), X, Y, 3);
    const gl = Math.abs(X - sx) < 2 + (j - sky) * 0.25;   // solgatan
    if (hash(X >> 2, Y, 7) > (gl ? 0.45 : 0.9)) c = gl ? 0xffeeb8 : mix(c, 0xc8ecea, 0.5);
    return c;
  });
  // moln med ljus topp och blå undersida
  P.clip(x, y, x + w, y + sky);
  for (const [px, py, s] of [[0.24, 0.42, 1], [0.66, 0.62, 0.75]]) { const cx = x + w * px, cy = y + sky * py; for (const [dx, dy, r] of [[-5, 1, 3], [0, -1, 4.2], [5, 0.6, 3.2]]) P.oval(cx + dx * s, cy + dy * s, r * s + 1, r * s * 0.8, (X, Y) => (Y > cy + s ? 0xbfe0ea : 0xfffaf0)); }
  P.clip();
  // ön med fyren och en liten båt
  P.area(x + 2, y + sky - 3, 15, 4, (X, Y, i, j) => (j < Math.abs(i - 6) * 0.45 - 0.4 ? null : j === 0 || i < 5 ? 0x7fae74 : 0x4f7f62));
  P.rect(x + 8, y + sky - 10, 2, 7, 0xfffaf0); P.vl(x + 9, y + sky - 10, 7, 0xdccfc0); P.hl(x + 8, y + sky - 8, 2, 0xd9564e); P.hl(x + 8, y + sky - 5, 2, 0xd9564e); P.hl(x + 8, y + sky - 11, 2, 0xffd97a); P.px(x + 8, y + sky - 12, 0xa83f44); P.px(x + 9, y + sky - 12, 0xa83f44);
  if (w > 30) { const bx = x + Math.round(w * 0.58), by = y + sky + 3; P.vl(bx, by - 6, 6, 0x6a4028); P.area(bx + 1, by - 6, 4, 5, (X, Y, i, j) => (i <= j ? 0xfffaf0 : null)); P.hl(bx - 2, by, 7, 0xd9564e); P.hl(bx - 1, by + 1, 5, 0x9a3a3c); }
  if (o.crack) { const cx = x + (w >> 1), cy = y + (h >> 1); for (const [ex, ey] of [[-9, -h * 0.4], [7, -h * 0.34], [12, 4], [5, h * 0.42], [-6, h * 0.36], [-13, -3]]) { const mx = cx + ex * 0.5 + 2, my = cy + ey * 0.5 - 1; P.line(cx, cy, mx, my, WHITE); P.line(mx, my, cx + ex, cy + ey, 0xdff0ec); } P.box(cx - 3, cy - 3, 7, 7, 0xe8f6f2, 0.7); }
  P.line(x + 3, y + h - 4, x + 13, y + 3, WHITE, 0.4); P.line(x + 4, y + h - 4, x + 14, y + 3, WHITE, 0.4); P.line(x + 8, y + h - 4, x + 18, y + 3, WHITE, 0.22);
  // karmen: ljus list uppe och till vänster, skugga på glaset under överkanten
  const hi = mix(fr, WHITE, 0.7), lo = mul(fr, 0.74), md = mul(fr, 0.9);
  if (!o.noFrame) {
    P.darken(x, y, w, 1, 0.75); P.darken(x, y + 1, 1, h - 1, 0.85);
    for (let k = 1; k <= 3; k++) { P.hl(x - k, y - k, w + 2 * k, k === 3 ? hi : k === 1 ? md : fr); P.vl(x - k, y - k + 1, h + 2 * k - 1, k === 3 ? hi : k === 1 ? md : fr); P.vl(x + w - 1 + k, y - k + 1, h + 2 * k - 1, k === 3 ? lo : k === 1 ? hi : fr); P.hl(x - k + 1, y + h - 1 + k, w + 2 * k - 1, k === 3 ? lo : k === 1 ? hi : fr); }
    P.darken(x + w + 3, y - 1, 2, h + 4, 0.82);
  }
  if (!o.noBars) { const bx = x + (w >> 1) - 1, by = y + (h >> 1) - 1; P.vl(bx, y, h, hi); P.vl(bx + 1, y, h, md); P.vl(bx + 2, y, h, 0x3a6a7a, 0.35); P.hl(x, by, w, hi); P.hl(x, by + 1, w, md); P.hl(x, by + 2, w, 0x3a6a7a, 0.35); }
  if (o.sill !== false && !o.noFrame) { P.rows(x - 6, y + h + 3, w + 12, [WHITE, fr, md, mul(fr, 0.6)]); P.darken(x - 4, y + h + 7, w + 11, 2, 0.8); }
}

// ---------- tavlor ----------
// art: 'sea' | 'boat' | 'flowers' | 'portrait' | 'map'; tilt: snedhet i px (trasig)
export function painting(P, cx, cy, w, h, art = 'sea', tilt = 0, fcol = 0xc49a3a) {
  const x = Math.round(cx - w / 2), y = Math.round(cy - h / 2), sh = (j) => Math.round((j - h / 2) * tilt / h);
  P.line(cx, y - 6, x + 3 - sh(0), y, 0x5a3a28); P.line(cx, y - 6, x + w - 4 - sh(0), y, 0x5a3a28); P.px(cx, y - 7, 0xf0d27a); P.px(cx, y - 6, 0xa07a30);
  for (let j = 2; j < h + 3; j++) P.darken(x + 2 - sh(j), y + j, w + 1, 1, 0.78);
  const fhi = mix(fcol, 0xfff0b8, 0.55), flo = mul(fcol, 0.62);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const X = x + i - sh(j), Y = y + j, u = (i - 3) / (w - 6), v = (j - 3) / (h - 6), e = Math.min(i, j, w - 1 - i, h - 1 - j), tl = i === e || j === e; let c;
    if (e === 0) c = tl ? fhi : mul(fcol, 0.45); else if (e === 1) c = (i + j) % 4 === 0 ? fhi : fcol; else if (e === 2) c = tl ? flo : fhi;
    else if (art === 'sea') { const hz = 0.52; c = v < hz ? qmix(0x7cc4de, 0xfbe3c0, v / hz, X, Y, 4) : qmix(0x3f98a8, 0x1c4a62, (v - hz) / (1 - hz), X, Y, 3); if (Math.hypot((u - 0.72) * w, (v - 0.3) * h) < 2.4) c = 0xfff2c0; if (v > hz && Math.abs(u - 0.72) < 0.05 + (v - hz) * 0.2 && j % 2) c = 0xffe6a8; if (v > 0.74 && Math.sin(u * 14 + v * 9) > 0.7) c = 0xe6f4ee; }
    else if (art === 'boat') { c = v < 0.62 ? qmix(0xf6b88a, 0xfce4b0, v / 0.62, X, Y, 3) : qmix(0x3a8a9c, 0x1f5a74, (v - 0.62) / 0.38, X, Y, 2); const s = u - 0.5; if (v > 0.1 && v < 0.54 && s > 0.02 && s < 0.02 + (v - 0.08) * 0.62) c = s < (v - 0.08) * 0.3 ? 0xfffaf0 : 0xeadcc4; if (v > 0.2 && v < 0.54 && s < -0.03 && s > -0.03 - (v - 0.18) * 0.5) c = 0xf3e6d0; if (Math.abs(s) < 0.03 && v > 0.06 && v < 0.6) c = 0x5a3a28; if (v >= 0.56 && v < 0.7 && Math.abs(s) < 0.34 - (v - 0.56) * 0.9) c = v < 0.62 ? 0xe8786a : 0xb8464a; if (v > 0.72 && j % 2 && Math.abs(s) < 0.28) c = 0x9fd6d4; }
    else if (art === 'flowers') { c = v > 0.76 ? 0x8a5a3c : 0x3e5560; for (const [fx, fy, r, a, b] of [[0.32, 0.36, 0.17, 0xe8786a, 0xb8464a], [0.62, 0.28, 0.17, 0xf6b2be, 0xcf6a82], [0.5, 0.5, 0.16, 0xffdc8a, 0xd49a34]]) { const d = Math.hypot(u - fx, (v - fy) * h / w); if (d < r) c = d < r * 0.35 ? 0x7a3a2c : u + v < fx + fy ? a : b; } if (v > 0.62 && v < 0.88 && Math.abs(u - 0.5) < 0.14) c = u < 0.47 ? 0xc8ecea : 0x6fb2b8; }
    else if (art === 'portrait') { c = u + v < 0.7 ? 0x5a5a44 : 0x44442f; const d = Math.hypot((u - 0.5) * 1.1, v - 0.4); if (v > 0.64 && Math.abs(u - 0.5) < 0.2 + (v - 0.64) * 0.9) c = Math.abs(u - 0.5) < 0.06 ? 0xfffaf0 : u < 0.5 ? 0x33708a : 0x22526a; if (d < 0.22) c = u > 0.56 ? 0xd9a27c : 0xf2c8a0; if (d < 0.27 && v < 0.3) c = 0x6a4028; if (Math.abs(v - 0.4) < 0.05 && Math.abs(Math.abs(u - 0.5) - 0.09) < 0.04) c = 0x3a2420; }
    else { const land = Math.sin(u * 7 + 1) * 0.16 + 0.45; c = v < land ? 0xf0deb8 : 0x93cfd0; if (Math.abs(v - land) < 0.05) c = 0xc09a64; if (v < land - 0.12 && hash(i, j, 3) > 0.86) c = 0x7fae74; if (i % 7 === 0 || j % 7 === 0) c = mul(c, 0.94); if (Math.abs(v - (0.86 - u * 0.62)) < 0.04 && i % 3) c = 0xd9564e; }
    P.px(X, Y, c);
  }
}

// ---------- växt i kruka ----------
export function plant(P, cx, by, size = 1, seed = 1, o = {}) {
  const pw = Math.round(11 * size), ph = Math.round(9 * size), pc = o.pot ?? 0xcf6e4a, x = Math.round(cx - pw / 2);
  if (o.dry) {
    for (let i = 0; i < 7; i++) { const dx = (i - 3) * 2.6 * size, dy = (9 - Math.abs(i - 3) * 1.6) * size, mx = cx + dx * 0.5, my = by - ph - dy; P.line(cx, by - ph, mx, my, 0x8a6a3a); P.line(mx, my, cx + dx * 1.5, my + 4 * size, 0xa8843e); P.px(cx + dx * 1.5, my + 4 * size + 1, 0xc9a052); P.px(cx + dx * 1.5 + 1, my + 4 * size, 0x7a5a2c); }
  } else {
    const D = 0x2c6248, M = 0x44936a, Lt = 0x7cc27c;
    leaves(P, cx, by - ph - 7 * size, 9 * size, 8 * size, seed, D, M, Lt, 0.7);
    leaves(P, cx - 5 * size, by - ph - 2.5 * size, 6 * size, 4.5 * size, seed + 1, D, M, Lt, 0.7);
    leaves(P, cx + 5.5 * size, by - ph - 3 * size, 5.5 * size, 4.5 * size, seed + 2, D, D, M, 0.7);
    if (o.flowers) for (let i = 0; i < 6; i++) { const fx = Math.round(cx - 7 * size + hash(i, 1, seed) * 14 * size), fy = Math.round(by - ph - 3 - hash(i, 2, seed) * 12 * size); P.px(fx, fy - 1, mix(o.flowers, WHITE, 0.5)); P.px(fx - 1, fy, o.flowers); P.px(fx, fy, 0xffe08a); P.px(fx + 1, fy, mul(o.flowers, 0.82)); P.px(fx, fy + 1, mul(o.flowers, 0.7)); }
  }
  shadow(P, cx + 1, by, pw * 0.7, 2, 0.34);
  P.area(x, by - ph, pw, ph, (X, Y, i, j) => { const rim = j < 3, inset = rim ? 0 : 1 + Math.floor((j - 3) / 4), k = (i - inset) / (pw - 1 - 2 * inset); if (k < 0 || k > 1) return null; if (j === 3) return mul(pc, 0.6); const c = k < 0.14 ? mix(pc, 0xffd9b0, 0.25) : k < 0.34 ? mix(pc, 0xffd9b0, 0.42) : k < 0.66 ? pc : k < 0.88 ? mul(pc, 0.82) : mul(pc, 0.62); return j === 0 ? mix(c, WHITE, 0.25) : j === ph - 1 ? mul(c, 0.7) : c; });
}

// ---------- mattor ----------
export function rug(P, style, cx, cy, rx = 48, ry = 15) {
  if (!style) return;
  const RING = {   // utifrån och in: [färg, bredd]
    rag: [0xd9564e, 0x4fa6b3, 0xf0bf54, 0x6dbf98, 0xf8d8c4, 0xe07a68, 0x4fa6b3], shell: [0x22526a, 0xe8c47a, 0x2c6884, 0x2c6884, 0xf0937c, 0x2c6884, 0x22526a],
    braid: [0x8a5a3c, 0xdcb488, 0xf8eedc, 0xc96f87, 0xf8eedc, 0xdcb488, 0xb5835a], sea: [0x22526a, 0x3f98a8, 0x8fd0d3, 0xf8f4e6, 0x8fd0d3, 0x3f98a8, 0x22526a], xmasrug: [0xa83f44, 0xf8eedc, 0x3f8a5a, 0xf8eedc, 0xcf434a, 0xcf434a, 0xcf434a],
  };
  if (RING[style]) {
    const R = RING[style], n = R.length;
    P.ell(cx + 2, cy + 3, rx + 2, ry + 1, INK, 0.34, 2);
    P.oval(cx, cy, rx, ry, (X, Y, t) => {
      const q = (1 - t) * n, k = Math.min(n - 1, Math.floor(q)), f = q - k, c = R[k], a = Math.atan2((Y - cy) / ry, (X - cx) / rx), st = Math.floor((a * rx * (1 - k / n)) / 2.6 + k) & 1;   // flätans maskor
      if (t > 0.955) return mul(R[0], 0.6);
      return f < 0.22 ? mul(c, 0.8) : st ? c : mix(c, WHITE, 0.16);
    });
    if (style === 'xmasrug') for (let i = -2; i <= 2; i++) { const sx = Math.round(cx + i * rx * 0.24), sy = Math.round(cy); for (let d = -2; d <= 2; d++) { P.px(sx + d, sy, 0xfffaf0); P.px(sx, sy + d, 0xfffaf0); } for (const [a, b] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) P.px(sx + a, sy + b, 0xf0d2c4); }
    if (style === 'shell') for (let i = -2; i <= 2; i++) { const sx = Math.round(cx + i * rx * 0.22), sy = Math.round(cy); P.map(sx - 3, sy - 3, ['..aba..', '.ababa.', 'abababa', 'cbabcbc', '.ccccc.', '..ddd..'], { a: 0xffe8d4, b: 0xf6b49c, c: 0xe08a74, d: 0xb8605a }); }
    return;
  }
  const x = Math.round(cx - rx), y = Math.round(cy - ry), w = rx * 2, h = ry * 2, mx = (w - 1) / 2, my = (h - 1) / 2;
  P.ell(cx + 2, cy + ry, rx + 2, 4, INK, 0.34, 2); P.darken(x + w, y + 3, 2, h - 2, 0.8);
  const quilt = [0xf0937c, 0x6dbf98, 0xf6d27a, 0xc0b0e0, 0x8fd0d3, 0xf2a7b8];
  P.area(x, y, w, h, (X, Y, i, j) => {
    const e = Math.min(i, j, w - 1 - i, h - 1 - j);
    if (style === 'patch') {   // lapptäcke: lappar med mönster och stygn
      if (e === 0) return 0x8a4a4c; if (e === 1) return 0xe0786c;
      const a = Math.floor((i - 2) / 9), b = Math.floor((j - 2) / 8), u = (i - 2) % 9, v = (j - 2) % 8, c = quilt[(a + b * 2) % 6];
      if (u === 0 || v === 0) return mul(c, 0.82); if (u === 1 || v === 1) return mix(c, WHITE, (u + v) % 2 ? 0.55 : 0.25);
      const m = (a * 5 + b * 3) % 4; return (m === 0 && (u + v) % 4 === 0) || (m === 1 && u % 3 === 2 && v % 3 === 1) || (m === 2 && Math.abs(u - 5) + Math.abs(v - 4) === 2) ? mix(c, WHITE, 0.45) : c;
    }
    if (e === 0) return 0x5a2430; if (e === 1) return 0x8a3440;
    if (e < 6) return e === 2 || e === 5 ? 0xa07a30 : ((i + (e === 3 ? 0 : 2)) % 4 < 2) ? 0xf0cf7c : 0xc9a24a;
    const dx = Math.abs(i - mx), dy = Math.abs(j - my), d = dx / (w * 0.2) + dy / (h * 0.34);
    if (d < 1) return d > 0.84 ? 0xf0cf7c : d > 0.56 ? 0x8a3440 : d > 0.48 ? 0xc9a24a : d > 0.22 ? 0x22526a : 0xfbe6b4;
    for (const s of [0.36]) { const q = Math.abs(dx - w * s) + dy; if (q < 6) return q > 4 ? 0xf0cf7c : q > 2 ? 0x8a3440 : 0xfbe6b4; }
    return (i + j) % 6 === 0 && (i - j + 300) % 6 === 0 ? 0x6fb8c2 : 0x2a6880;
  });
  for (let j = 1; j < h - 1; j++) for (const [fx, s] of [[x - 1, -1], [x + w, 1]]) { if (j % 3 === 2) continue; P.px(fx, y + j, 0xf6e8cc); if (j % 3 === 0) P.px(fx + s, y + j, 0xdcc8a4); }
}

// ---------- taklampan ----------
// style: null (naken glödlampa), 'shade', 'lantern', 'tulip', 'chandelier'. on = lyser.
export function ceilingLamp(P, style, x, on) {
  const lit = on ? 0xfff2c4 : 0xb0a69c, cord = 0x5a4450, G = BRASS;
  P.vl(x, 6, style === 'chandelier' ? 6 : 8, cord); P.area(x - 3, 4, 7, 3, (X, Y, i, j) => (j === 2 && (i < 2 || i > 4) ? null : i < 2 ? G[1] : i > 4 ? G[4] : j ? G[3] : G[0]));
  if (on) { P.ell(x + 0.5, 22, 34, 26, 0xffe9a8, 0.2, 4); P.ell(x + 0.5, 22, 19, 15, 0xfff0b8, 0.24, 3); }
  if (!style) { P.area(x - 1, 13, 3, 3, (X, Y, i) => [0xa89e98, 0x827a76, 0x5a5250][i]); P.oval(x + 0.5, 19, 3.2, 3.8, (X, Y, t) => (t > 0.86 ? mul(lit, 0.74) : X < x + 1 && Y < 19 ? WHITE : lit)); if (on) P.px(x, 19, 0xffc860); else P.line(x - 1, 20, x + 1, 17, 0x6a5e58); }
  else if (style === 'shade') {
    P.area(x - 14, 13, 29, 11, (X, Y, i, j) => { const half = 5 + j * 0.9, d = X - x; if (Math.abs(d) > half) return null; if (j === 0) return G[2]; if (j === 10) return 0xc8a878; const f = d / half, p = Math.floor((f + 1) * 5) & 1; let c = on ? (j > 6 ? 0xffe6a4 : j > 3 ? 0xfff0c8 : 0xfff8e4) : 0xe8dac0; if (f > 0.5) c = mul(c, 0.86); if (p) c = mul(c, 0.94); return Math.abs(d) > half - 1 ? mul(c, 0.72) : c; });
    P.hl(x - 13, 22, 27, on ? 0xffd070 : 0xb89a70); P.oval(x + 0.5, 24.5, 3, 1.8, lit);
  } else if (style === 'lantern') {
    P.rect(x - 3, 12, 7, 2, 0x6a4028); P.hl(x - 3, 12, 7, 0xa87850);
    P.oval(x + 0.5, 22, 10, 8.6, (X, Y, t) => { const f = (X - x) / 10, band = (Y & 1) === 0; let c = on ? (t < 0.42 ? 0xfff0b8 : t < 0.7 ? 0xffc898 : 0xf79a7c) : 0xe89078; if (f > 0.45) c = mul(c, 0.86); if (band && t > 0.42) c = mul(c, 0.9); return t > 0.9 ? 0xb8504c : c; });
    P.rect(x - 3, 30, 7, 1, 0x6a4028); P.vl(x, 31, 4, 0xd9564e); P.px(x - 1, 34, 0xd9564e); P.px(x + 1, 34, 0xa83f44);
  } else if (style === 'tulip') {
    P.hl(x - 10, 14, 21, G[2]); P.hl(x - 10, 13, 21, G[0]); P.vl(x, 11, 3, G[2]);
    for (const dx of [-10, 0, 10]) { P.vl(x + dx, 14, 3, G[3]); const b = dx ? 0xf2a0b2 : 0xffd27a; P.map(x + dx - 4, 16, ['...ab....', '..aabbc..', '.aabbbcc.', '.aabbbcc.', 'aabbbbbcc', 'aabbbbbcc', 'ab.bbb.cc'], { a: mix(b, WHITE, 0.55), b, c: mul(b, 0.76) }); P.rect(x + dx - 1, 23, 3, 2, lit); }
  } else if (style === 'chandelier') {
    P.line(x, 11, x - 14, 17, G[2]); P.line(x, 11, x + 14, 17, G[3]); P.rows(x - 15, 17, 31, [G[0], G[2], G[4]]);
    for (const dx of [-14, -7, 0, 7, 14]) { P.rect(x + dx - 1, 11, 2, 6, 0xfffaf0); P.vl(x + dx + 1, 11, 6, 0xdccfb8); P.px(x + dx, 10, on ? 0xffb84a : 0x5a4450); if (on) { P.px(x + dx, 9, 0xffe08a); P.px(x + dx, 8, 0xfff4c9); } }
    for (let dx = -12; dx <= 12; dx += 3) { const l = 7 - Math.abs(dx) * 0.35; P.vl(x + dx, 20, Math.round(l), 0xd8f0f0); P.px(x + dx, 20 + Math.round(l), 0x8fc4d0); P.px(x + dx, 20, WHITE); }
  } else if (style === 'globe') {
    P.rows(x - 3, 13, 7, [G[0], G[2], G[4]]);
    P.oval(x + 0.5, 23, 7.5, 7.5, (X, Y) => { const f = (X + 0.5 - x) * 0.6 + (Y - 23) * 0.8; const c = f < -4 ? WHITE : f < 1 ? (on ? 0xfff4d4 : 0xf0e6d6) : f < 4 ? (on ? 0xffe6a8 : 0xdccdb8) : on ? 0xf0c878 : 0xc0b09c; return c; }); P.rect(x - 3, 19, 2, 2, WHITE);
  } else if (style === 'pearl') {
    P.rows(x - 2, 12, 5, [G[0], G[2]]);
    P.area(x - 12, 14, 25, 12, (X, Y, i, j) => { const d = X - x, half = 2 + j * 0.92, edge = j === 11 && (d + 40) % 5 === 0; if (Math.abs(d) > half || edge) return null; const rib = Math.floor((d / half + 1) * 4.5), c = rib % 2 ? (on ? 0xffc8b0 : 0xe6b4a4) : (on ? 0xfff0de : 0xf4dcd0); return j > 9 ? mul(c, 0.84) : d > half * 0.6 ? mul(c, 0.9) : c; }); P.hl(x - 4, 26, 9, lit);
  } else if (style === 'starlamp') {
    P.area(x - 11, 12, 23, 23, (X, Y) => { const dx = X - x, dy = Y - 23, a = Math.atan2(dx, -dy), r = Math.hypot(dx, dy), q = ((a / (Math.PI * 2)) * 5 + 5.5) % 1 - 0.5, lim = 11 - Math.abs(q) * 13; if (r > lim) return null; const c = r < 3.4 ? (on ? 0xfff4c9 : 0xe8c878) : q < 0 ? (on ? 0xffd070 : 0xd4a84c) : (on ? 0xe89a3c : 0xb0803a); return r > lim - 1 ? 0xb8504c : c; });
  }
  if (on) lightPool(P, x, 164, 74, 21, 0.12);
}

// ---------- små saker på hyllor och bord (pynt, inte plockbart) ----------
export function vase(P, cx, by, col = 0x4fa6b3, flower = 0xe0645a) {
  P.area(cx - 3, by - 8, 7, 8, (X, Y, i, j) => (j < 3 && (i < 2 || i > 4) && j > 0 ? null : j === 7 && (i === 0 || i === 6) ? null : i < 2 ? mix(col, WHITE, i ? 0.55 : 0.2) : i > 4 ? mul(col, 0.68) : j === 5 ? mix(col, WHITE, 0.3) : col));
  for (const [dx, dy, f] of [[-3, -15, flower], [3, -14, mix(flower, 0xffe08a, 0.5)], [0, -17, mix(flower, WHITE, 0.4)]]) { P.line(cx, by - 8, cx + dx, by + dy + 1, 0x4f8f5c); P.px(cx + dx, by + dy - 1, mix(f, WHITE, 0.4)); P.px(cx + dx - 1, by + dy, f); P.px(cx + dx, by + dy, 0xffe08a); P.px(cx + dx + 1, by + dy, mul(f, 0.8)); P.px(cx + dx, by + dy + 1, mul(f, 0.72)); }
  P.px(cx - 2, by - 11, 0x7cc27c); P.px(cx + 2, by - 10, 0x7cc27c);
}
export function candlestick(P, cx, by, on = false) { P.rect(cx - 2, by - 2, 5, 2, 0xd4b050); P.vl(cx, by - 6, 4, 0xb08a34); P.rect(cx - 1, by - 13, 3, 7, 0xfffaf0); P.vl(cx + 1, by - 13, 7, 0xe6d6b8); if (on) { P.px(cx, by - 15, 0xffe08a); P.px(cx, by - 14, 0xfff4c9); } }
export function jarRow(P, x0, by, n, seed) { const cols = [0xe0645a, 0xf2c14e, 0x6dbf98, 0xc4b6e6, 0xd9ab79]; for (let i = 0; i < n; i++) { const x = x0 + i * 7, c = cols[(hash(i, 1, seed) * 5) | 0], h = 6 + (hash(i, 2, seed) * 4 | 0); P.rect(x, by - h, 5, h, mix(c, 0xfffaf0, 0.25)); P.rect(x + 1, by - h + 2, 3, h - 3, c); P.rect(x, by - h - 2, 5, 2, 0xfffaf0); P.vl(x, by - h, h, mix(c, WHITE, 0.5)); } }

// ---------- krukväxten (den fjärde platsen): står i det främre högra hörnet. (cx, by) = mitten under krukan ----------
export function potPlant(P, style, cx, by) {
  if (!style) return;
  shadow(P, cx, by, 9, 2, 0.3);
  const pot = style === 'xmastree' ? [0xd2464e, 0xa83f44, 0x7a2f3a] : [0xd98a5a, 0xc96f4a, 0x8a4a34];
  P.area(cx - 6, by - 10, 13, 10, (X, Y, i, j) => { const inset = Math.floor(j / 4); if (i < inset || i > 12 - inset) return null; return j < 2 ? (i < 6 ? mix(pot[0], WHITE, 0.2) : pot[0]) : i < 4 ? pot[0] : i > 9 ? pot[2] : pot[1]; });
  P.hl(cx - 6, by - 11, 13, 0x5d3a2a);
  const G0 = 0x6dbf98, G1 = 0x3f8a5a, G2 = 0x2a6a44;
  if (style === 'fern') {
    for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * 0.33, len = 14 - Math.abs(k - 4) * 1.5; for (let s = 0; s < len; s++) { const x = cx + Math.cos(a) * s + Math.sin(s * 0.3) * (k - 4) * 0.3, y = by - 11 + Math.sin(a) * s + s * s * 0.03; P.px(x, y, s < 3 ? G2 : (s + k) % 3 ? G1 : G0); if (s > 3 && s % 2) { P.px(x - 1, y, G0); P.px(x + 1, y + 1, G1); } } }
  } else if (style === 'cactus') {
    P.area(cx - 3, by - 27, 7, 16, (X, Y, i) => (i === 0 ? G2 : i === 6 ? G2 : i === 2 ? G0 : i === 4 ? G1 : 0x4f9a64));
    P.area(cx - 7, by - 21, 3, 7, (X, Y, i) => (i === 0 ? G2 : G1)); P.hl(cx - 7, by - 15, 4, G1);
    P.area(cx + 5, by - 24, 3, 6, (X, Y, i) => (i === 2 ? G2 : 0x4f9a64)); P.hl(cx + 4, by - 19, 3, G1);
    for (let y = by - 26; y < by - 12; y += 3) P.px(cx - 1, y, 0xfffaf0);
    P.px(cx, by - 29, 0xf2a7b8); P.px(cx - 1, by - 28, 0xe07a96); P.px(cx + 1, by - 28, 0xe07a96); P.px(cx, by - 28, 0xffe08a);
  } else if (style === 'lemon') {
    P.vl(cx, by - 22, 11, 0x8a5d3b); P.vl(cx + 1, by - 22, 11, 0x5d3a2a);
    P.oval(cx + 0.5, by - 27, 10, 8, (X, Y, t) => { const h = hash(X, Y, 51); return t > 0.9 ? G2 : X < cx - 2 && Y < by - 29 ? (h > 0.5 ? G0 : 0x8fd0a0) : h > 0.7 ? G2 : G1; });
    for (const [dx, dy] of [[-5, -25], [3, -30], [5, -23], [-2, -31], [0, -24]]) { P.px(cx + dx, by + dy, 0xf2c14e); P.px(cx + dx + 1, by + dy, 0xffe08a); P.px(cx + dx, by + dy + 1, 0xd4a020); }
  } else if (style === 'palm') {
    for (let s = 0; s < 18; s++) P.px(cx + Math.round(Math.sin(s * 0.15) * 2), by - 11 - s, s % 3 ? 0x8a5d3b : 0x6a4530);
    const tx = cx + 2, ty = by - 29;
    for (const [a, len] of [[-2.8, 13], [-2.2, 11], [-1.6, 9], [-1.0, 11], [-0.35, 13], [0.1, 10], [3.0, 10]]) for (let s = 0; s < len; s++) { const x = tx + Math.cos(a) * s, y = ty + Math.sin(a) * s * 0.7 + s * s * 0.06; P.px(x, y, s < 2 ? G2 : G1); if (s > 2) { P.px(x, y + 1, G0); if (s % 2) P.px(x, y + 2, G2); } }
  } else if (style === 'xmastree') {   // jul: liten gran med kulor och en stjärna
    P.rect(cx - 1, by - 14, 3, 4, 0x6a4530);
    for (let t = 0; t < 3; t++) { const top = by - 36 + t * 7, w = 5 + t * 3; for (let j = 0; j < 9; j++) { const half = Math.round(j * w / 9); P.hl(cx - half, top + j, half * 2 + 1, j === 8 ? G2 : G1); P.px(cx - half, top + j, G0); P.px(cx + half, top + j, G2); } }
    for (const [dx, dy, col] of [[-4, -24, 0xe0303a], [3, -21, 0xd4b050], [-2, -17, 0x4fa6b3], [5, -16, 0xe0303a], [-6, -15, 0xd4b050], [1, -29, 0xe0303a]]) { P.px(cx + dx, by + dy, col); P.px(cx + dx, by + dy - 1, mix(col, WHITE, 0.5)); }
    for (const [dx, dy] of [[0, -40], [-1, -39], [1, -39], [0, -38], [0, -39]]) P.px(cx + dx, by + dy, 0xffe08a);
  }
}

// ---------- rummets ljus: läggs på när rummet är målat ----------
// sun: [x, y, w, h] = fönstret som solen faller in genom. nice = rummet är inrett (varmt och klart), annars murrigt.
export function roomLight(P, sun, nice) {
  const w = P.w, d = P.d, lift = (i, r, g, b, a) => { d[i] += (r - d[i]) * a; d[i + 1] += (g - d[i + 1]) * a; d[i + 2] += (b - d[i + 2]) * a; };
  for (let y = 0; y < P.h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, f = x / w * 0.6 + y / P.h * 0.5;
    if (!nice) lift(i, 0x86, 0x74, 0x62, 0.13);
    if (f < 0.24) lift(i, 0xff, 0xec, 0xb8, nice ? 0.08 : 0.03); else if (f < 0.42) lift(i, 0xff, 0xec, 0xb8, nice ? 0.04 : 0.01);
    if (f > 0.94) lift(i, 0x3a, 0x20, 0x34, 0.13); else if (f > 0.8) lift(i, 0x3a, 0x20, 0x34, 0.07);
  }
  if (!sun) return;
  // solfläcken på golvet: fönstrets form, snedställd åt höger, med spröjsens skugga
  const [sx, , sw] = sun, y0 = 140, y1 = 186, a = nice ? 0.2 : 0.07;
  for (let y = y0; y < y1; y++) for (let x = 0; x < sw * 1.15; x++) {
    const k = (y - y0) / (y1 - y0), u = x / (sw * 1.15); if (Math.abs(u - 0.5) < 0.035 || Math.abs(k - 0.48) < 0.05) continue;
    P.px(sx + 14 + x + k * 30, y, 0xffe9a4, a);
  }
}
