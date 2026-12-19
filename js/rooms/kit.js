// Gemensamma målarverktyg för rummen (vägg, golv, lister, fönster mot havet, tavlor, lampor, mattor, hyllor,
// skåp, växter, skuggor). Alla ritar i en Pix i rummets koordinater: väggen y 0–117, golvet y 118–195.
// P.x0/P.x1 är de synliga kanterna (bredare skärmar visar mer vägg och golv på sidorna).
// Ljuset kommer uppifrån vänster: ljusa kanter uppe/vänster, mörka nere/höger, skugga under allt som står.
import { C, WHITE, BLACK, mul, mix, hash, bayer, jit, qmix, clamp, woodPx, fabricPx, leaves, chrome, BRASS } from '../pix.js';
export { C, WHITE, BLACK, mul, mix, hash, bayer, jit, qmix, clamp, woodPx, fabricPx, leaves, chrome, BRASS };

export const WALL = 118, RW = 216, RH = 196;

// ---------- väggen ----------
// style: null (oinrett: blek, fläckig och flagnande), 'cream', 'stripe', 'rose', 'damask'
export function wall(P, style, seed = 1, y1 = WALL) {
  const x0 = P.x0, w = P.x1 - P.x0;
  P.area(x0, 0, w, y1, (X, Y) => {
    let c;
    if (!style) {
      const s = ((X + 400) % 14) < 5;
      c = s ? 0xb3a68d : 0xbcb099;
      if (((X + 400) % 14) === 9 && (Y + (X >> 3)) % 8 < 2) c = 0xa89a80;
      const st = hash(X >> 4, Y >> 4, seed + 3); if (st > 0.86) c = mix(c, 0x8e7a58, 0.18);
    } else if (style === 'cream') {
      c = 0xf3e6cd; const gx = ((X + 400) % 16), gy = Y % 14, row = Math.floor(Y / 14) & 1;
      const mx = (gx + (row ? 8 : 0)) % 16;
      if (gy >= 5 && gy <= 7 && mx >= 6 && mx <= 8 && !(gy === 5 && mx !== 7)) c = gy === 7 ? 0xd9c29a : 0xe8d4ae;
    } else if (style === 'stripe') {
      const k = (X + 400) % 12; c = k < 5 ? 0xa9dcdc : 0xd4efed; if (k === 7) c = 0xfffaf0; if (k === 5 || k === 11) c = mix(c, 0x6aa8b0, 0.25);
    } else if (style === 'rose') {
      c = 0xf9d6dd; const cx = (X + 400) % 20, cy = Y % 18, sh = (Math.floor(Y / 18) & 1) ? 10 : 0, mx = (cx + sh) % 20;
      const dx = mx - 9, dy = cy - 8, d = Math.hypot(dx, dy);
      if (d < 2.6) c = d < 1.2 ? 0xc96f87 : 0xeea0b3; else if (dy >= 2 && dy <= 3 && dx >= 2 && dx <= 4) c = 0x7cc49a; else if (dy === 3 && dx >= -4 && dx <= -2) c = 0x6aae88;
    } else if (style === 'damask') {
      c = 0x22556a; const cx = (X + 400) % 22, cy = Y % 22, sh = (Math.floor(Y / 22) & 1) ? 11 : 0, mx = (cx + sh) % 22 - 11, my = cy - 11;
      const ax = Math.abs(mx), r = Math.hypot(ax * 1.3, my);
      if ((r > 5 && r < 6.6) || (ax < 1 && Math.abs(my) < 8) || (Math.abs(my) < 1 && ax < 5) || (ax + Math.abs(my + 2) < 3)) c = 0xc49a3a;
      if (r < 1.5) c = 0xf2c14e;
    } else if (style === 'checks') {   // rutig gingham i havsgrönt
      const a = ((X + 400) % 10) < 4, b = (Y % 10) < 4; c = a && b ? 0x7cc4c4 : a || b ? 0xbfe6e3 : 0xfffaf0;
    } else if (style === 'stars') {    // natthimmel med små stjärnor
      c = 0x2a3f66; const cx = (X + 400) % 18, cy = Y % 18, sh = (Math.floor(Y / 18) & 1) ? 9 : 0, mx = (cx + sh) % 18;
      if ((mx === 8 && cy >= 7 && cy <= 9) || (cy === 8 && mx >= 7 && mx <= 9)) c = mx === 8 && cy === 8 ? 0xfff4c9 : 0xffe08a;
      else if (hash(X, Y, 77) > 0.985) c = 0xc8d4f0;
    } else if (style === 'holly') {    // jul: röda och vita ränder på snedden
      const k = (X + Y + 400) % 14; c = k < 5 ? 0xd2464e : k === 5 || k === 13 ? 0xf2c1c1 : 0xfffaf0;
    }
    // ljus uppifrån: lite mörkare upp mot taket, mjukt brus
    c = mix(c, 0x2a2030, clamp((26 - Y) / 26, 0, 1) * 0.22);
    return jit(c, X, Y, seed + 11, style ? 0.035 : 0.06);
  });
  if (!style) {
    // vattenfläckar, rivna bitar där putsen syns och flagnande hörn
    for (let i = 0; i < 7; i++) {
      const x = x0 + 10 + hash(i, 1, seed) * (w - 20), y = 12 + hash(i, 2, seed) * (y1 - 40);
      if (i < 3) P.ell(x, y, 9 + hash(i, 3, seed) * 8, 6 + hash(i, 4, seed) * 6, 0x6e5a3a, 0.28);
      else {
        const pw = 5 + (hash(i, 5, seed) * 8 | 0), ph = 4 + (hash(i, 6, seed) * 6 | 0);
        P.area(x, y, pw, ph, (X, Y, ii, jj) => (hash(X, Y, seed + 9) > 0.8 && (ii === 0 || jj === 0 || ii === pw - 1 || jj === ph - 1) ? null : jit(0xd9d0bf, X, Y, seed, 0.1)));
        P.hl(x + 1, y + ph, pw - 1, 0x7d6e55); P.vl(x + pw, y + 1, ph, 0x8e806a);
        P.line(x + pw - 1, y, x + pw + 2, y - 3, 0xcfc4ad); P.line(x + pw, y, x + pw + 3, y - 2, 0x9a8c72);
      }
    }
  }
  // taklist
  P.rows(x0, 0, w, [0xfffaf0, 0xe6d6b8, 0xc9b38f, 0x8a7a60]);
  P.darken(x0, 4, w, 1, 0.78); P.darken(x0, 5, w, 1, 0.9);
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
export function skirting(P, col = 0xfffaf0, h = 6) {
  const x0 = P.x0, w = P.x1 - P.x0, y = WALL - h;
  P.area(x0, y, w, h, (X, Y, i, j) => (j === 0 ? mix(col, BLACK, 0.4) : j === 1 ? mix(col, WHITE, 0.4) : j === h - 1 ? mul(col, 0.7) : jit(mul(col, 0.94), X, Y, 7, 0.04)));
}
// bröstpanel (målad eller trä): från y till fotlisten, med fält
export function wainscot(P, y, col, o = {}) {
  const x0 = P.x0, w = P.x1 - P.x0, h = WALL - y, pw = o.pw || 30;
  P.area(x0, y, w, h, (X, Y, i, j) => {
    const k = ((X + 400) % pw), lo = mul(col, 0.72), hi = mix(col, WHITE, 0.22);
    let c = o.wood ? woodPx(X, Y, col, 21) : jit(col, X, Y, 21, 0.04);
    if (j < 3) return j === 0 ? hi : j === 1 ? col : lo;
    if (k >= 4 && k <= pw - 4 && j >= 7 && j <= h - 6) { if (j === 7 || k === 4) c = lo; else if (j === h - 6 || k === pw - 4) c = hi; else c = mul(c, 0.96); }
    return c;
  });
  P.darken(x0, y + 3, w, 1, 0.85);
}

// ---------- golvet ----------
// 'planks' (ek), 'dark' (vindsgolv), 'tiles' (kakel), 'check' (schackrutigt), 'stone' (kalksten)
export function floor(P, kind, o = {}) {
  const x0 = P.x0, w = P.x1 - P.x0, H = RH - WALL;
  // brädornas höjd ökar mot betraktaren (perspektiv)
  const rowOf = (j) => { let y = 0, r = 0, h = 5; while (y + h <= j) { y += h; r++; h = 5 + Math.min(4, r >> 1); } return [r, j - y, h]; };
  const base = o.col ?? (kind === 'dark' ? 0x8a5d3b : 0xb07a48);
  P.area(x0, WALL, w, H, (X, Y, i, j) => {
    let c;
    if (kind === 'planks' || kind === 'dark') {
      const [row, yy, h] = rowOf(j), len = 52 + (row % 3) * 9, off = (row * 37) % len, seam = (X + 400 + off) % len === 0;
      const pl = hash(Math.floor((X + 400 + off) / len), row, 71);
      c = pl > 0.66 ? mix(base, WHITE, 0.07) : pl > 0.33 ? mul(base, 0.92) : base;
      c = woodPx(X, Y, c, 70 + row, { h: true, amt: 0.06 });
      if (yy === h - 1) c = mul(c, 0.68); else if (yy === 0) c = mix(c, WHITE, 0.1);
      if (seam) c = mul(c, 0.72);
      if (kind === 'dark' && hash(X >> 2, row, 5) > 0.95) c = mul(c, 0.85);
    } else if (kind === 'tiles' || kind === 'check') {
      // rutor i perspektiv: samma bredd, raderna blir högre mot betraktaren
      const ts = o.ts || 12, [ty, yy, rh] = (() => { let y = 0, r = 0, h = 6; while (y + h <= j) { y += h; r++; h = 6 + Math.min(5, r); } return [r, j - y, h]; })();
      const tx = Math.floor((X + 400) / ts), fy = yy === rh - 1, fx = (X + 400) % ts === ts - 1;
      const a = o.a ?? (kind === 'check' ? 0x2c2a30 : 0xc8ecea), b = o.b ?? (kind === 'check' ? 0xe8dfcc : 0x8fd0d3);
      c = (tx + ty) & 1 ? a : b; if (fx || fy) c = o.grout ?? mix(c, 0x1d1b2a, 0.25); else if ((X + 400) % ts === 0 || yy === 0) c = mix(c, WHITE, 0.15);
      if (hash(tx, ty, 81) > 0.85) c = mul(c, 0.96);
      c = jit(c, X, Y, 80, 0.05);
    } else {
      const sx = Math.floor((X + 400 + (Math.floor(j / 11) & 1) * 9) / 18), sy = Math.floor(j / 11), edge = (X + 400 + (Math.floor(j / 11) & 1) * 9) % 18 === 0 || j % 11 === 0;
      const hh = hash(sx, sy, 90); c = hh > 0.6 ? 0xd8cdb8 : hh > 0.3 ? 0xcabda5 : 0xbfb298; if (edge) c = 0x8e826c;
      c = jit(c, X, Y, 91, 0.07);
    }
    // mörkare längs väggen och längst fram
    if (j < 6) c = mix(c, 0x1d1b2a, (6 - j) * 0.06);
    return c;
  });
}

// ---------- ljus och skugga ----------
export const shadow = (P, cx, y, rx, ry = 3, a = 0.32) => P.ell(cx, y, rx, ry, 0x1d1b2a, a, 4);
export const lightPool = (P, cx, cy, rx, ry, a = 0.14, col = 0xffe6a8) => P.ell(cx, cy, rx, ry, col, a, 6);
// skugga mot väggen bakom en möbel (till höger/under, ljuset kommer från vänster)
export function wallShadow(P, x, y, w, h, a = 0.8) { P.darken(x + 2, y + 2, w, h, a); }

// ---------- möbler ----------
// låda/skåp sett framifrån: topp (ljus kant), front med ådring, mörk kant nere/höger
export function cabinet(P, x, y, w, h, col, o = {}) {
  const lo = mul(col, 0.55), hi = mix(col, WHITE, 0.25);
  P.area(x, y, w, h, (X, Y, i, j) => {
    if (i === 0 || j === 0 || i === w - 1 || j === h - 1) return mix(lo, 0x1d1b2a, 0.35);
    if (j === 1 || i === 1) return hi; if (j === h - 2 || i === w - 2) return lo;
    return o.paint ? jit(col, X, Y, 31, 0.04) : woodPx(X, Y, col, 31);
  });
  if (o.top) { // överskjutande skiva
    const tc = o.top === true ? mix(col, WHITE, 0.08) : o.top;
    P.area(x - 2, y - 3, w + 4, 4, (X, Y, i, j) => (j === 0 ? mix(tc, WHITE, 0.3) : j === 3 ? mul(tc, 0.5) : i === 0 || i === w + 3 ? mul(tc, 0.6) : woodPx(X, Y, tc, 33, { h: true })));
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
  const arm = o.arm ?? 7, back = Math.round(h * 0.5), lo = mul(col, 0.62), hi = mix(col, WHITE, 0.22);
  const blob = (bx, by, bw, bh, c, sh = 0.9) => P.area(bx, by, bw, bh, (X, Y, i, j) => {
    const edge = i === 0 || j === 0 || i === bw - 1 || j === bh - 1; if (edge && ((i === 0 || i === bw - 1) && (j === 0 || j === bh - 1))) return null;
    if (edge) return mix(mul(c, 0.5), 0x1d1b2a, 0.3); if (j === 1) return mix(c, WHITE, 0.25); if (j >= bh - 3) return mul(c, j === bh - 2 ? 0.66 : 0.78);
    if (i === 1) return mix(c, WHITE, 0.12); if (i === bw - 2) return mul(c, sh);
    return fabricPx(X, Y, c, 51);
  });
  blob(x + arm - 2, y, w - 2 * arm + 4, back + 4, col);                      // ryggen
  const n = o.cushions ?? 2, cw = Math.floor((w - 2 * arm) / n);
  for (let i = 0; i < n; i++) blob(x + arm + i * cw, y + back, cw + (i === n - 1 ? (w - 2 * arm) - n * cw : 0), h - back - 4, mix(col, WHITE, 0.06));
  blob(x, y + back - 6, arm + 1, h - back + 4, col); blob(x + w - arm - 1, y + back - 6, arm + 1, h - back + 4, mul(col, 0.94));
  P.hl(x + arm, y + h - 4, w - 2 * arm, lo); P.hl(x + arm, y + back, w - 2 * arm, hi);
  if (o.legs !== false) { const lc = o.legCol ?? 0x5e3d25; P.rect(x + 2, y + h, 3, 3, lc); P.rect(x + w - 5, y + h, 3, 3, mul(lc, 0.8)); }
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
  const fr = o.frame ?? 0xfffaf0, sky = Math.round(h * 0.56);
  P.area(x, y, w, h, (X, Y, i, j) => {
    if (j < sky) {
      let c = qmix(0x8fd0e6, 0xd6f2f0, j / sky, X, Y, 4);
      const cl = Math.sin((i + x * 0.3) * 0.22) * 2 + Math.sin(i * 0.5) + (j - sky * 0.35) * 0.9; if (Math.abs(cl) < 1.6 && j > 3 && j < sky * 0.6) c = mix(c, WHITE, 0.7);
      const sx = x + w - 9, sy = y + 7, d = Math.hypot(X - sx, Y - sy); if (d < 4) c = d < 3 ? 0xfff4c9 : 0xffe08a;
      return c;
    }
    if (j === sky) return 0x4f8fa0;
    let c = qmix(0x3a8ea0, 0x22556a, (j - sky) / (h - sky), X, Y, 3);
    if (hash(X >> 1, Y, 7) > 0.9) c = mix(c, 0xc8ecea, 0.45);
    return c;
  });
  // en ö med fyr långt borta
  P.area(x + 3, y + sky - 3, 12, 3, (X, Y, i, j) => (j + Math.abs(i - 5) * 0.5 > 2.2 || j >= 1 ? 0x3f6f5a : null));
  P.rect(x + 8, y + sky - 9, 2, 6, 0xfffaf0); P.px(x + 8, y + sky - 7, 0xe0645a); P.px(x + 9, y + sky - 7, 0xe0645a); P.px(x + 8, y + sky - 10, 0xffe08a); P.px(x + 9, y + sky - 10, 0xffe08a);
  if (o.crack) { const cx = x + (w >> 1); P.line(cx - 6, y + 3, cx + 1, y + (h >> 1), WHITE); P.line(cx + 1, y + (h >> 1), cx - 3, y + h - 3, WHITE); P.line(cx + 1, y + (h >> 1), cx + 8, y + (h >> 1) + 5, 0xdff4f2); P.line(cx + 1, y + (h >> 1), cx + 6, y + 6, 0xdff4f2); }
  // glasets glans
  P.line(x + 3, y + h - 4, x + 11, y + 3, WHITE, 0.35); P.line(x + 6, y + h - 4, x + 14, y + 3, WHITE, 0.2);
  // karmen
  const bar = (bx, by, bw, bh) => P.area(bx, by, bw, bh, (X, Y, i, j) => (i === 0 || j === 0 ? mix(fr, WHITE, 0.4) : i === bw - 1 || j === bh - 1 ? mul(fr, 0.72) : jit(fr, X, Y, 3, 0.03)));
  if (!o.noFrame) { bar(x - 3, y - 3, w + 6, 3); bar(x - 3, y + h, w + 6, 3); bar(x - 3, y, 3, h); bar(x + w, y, 3, h); }
  if (!o.noBars) { bar(x + (w >> 1) - 1, y, 2, h); bar(x, y + (h >> 1) - 1, w, 2); }
  if (o.sill !== false && !o.noFrame) { // fönsterbräda med skugga
    P.area(x - 6, y + h + 3, w + 12, 3, (X, Y, i, j) => (j === 0 ? WHITE : j === 2 ? mul(fr, 0.6) : mul(fr, 0.92)));
    P.darken(x - 5, y + h + 6, w + 11, 2, 0.8);
  }
}

// ---------- tavlor ----------
// art: 'sea' | 'boat' | 'flowers' | 'portrait' | 'map'; tilt: snedhet i px (trasig)
export function painting(P, cx, cy, w, h, art = 'sea', tilt = 0, fcol = 0xc49a3a) {
  const x = Math.round(cx - w / 2), y = Math.round(cy - h / 2);
  P.line(cx, y - 6, x + 3, y + Math.round(tilt * -0.4), 0x3a2414); P.line(cx, y - 6, x + w - 4, y + Math.round(tilt * 0.4), 0x3a2414); P.px(cx, y - 7, 0xd4b050);
  for (let j = 0; j < h; j++) {
    const sh = Math.round((j - h / 2) * tilt / h);
    for (let i = 0; i < w; i++) {
      const X = x + i - sh, Y = y + j, edge = i < 2 || j < 2 || i >= w - 2 || j >= h - 2; let c;
      if (edge) c = i === 0 || j === 0 ? mix(fcol, WHITE, 0.35) : i === w - 1 || j === h - 1 ? mul(fcol, 0.5) : fcol;
      else {
        const u = (i - 2) / (w - 4), v = (j - 2) / (h - 4);
        if (art === 'sea') c = v < 0.5 ? qmix(0x8fd0e6, 0xf6ecd8, v * 2, X, Y, 3) : v < 0.56 ? 0x4f8fa0 : qmix(0x2f7a8c, 0x183a4a, (v - 0.5) * 2, X, Y, 3);
        else if (art === 'boat') { c = v < 0.6 ? 0xf2c890 : 0x2f7a8c; if (v > 0.45 && v < 0.62 && u > 0.3 && u < 0.7) c = 0xe0645a; if (u > 0.48 && u < 0.53 && v < 0.5 && v > 0.12) c = 0x3a2414; if (v > 0.15 && v < 0.45 && u > 0.53 && u < 0.53 + (v - 0.1) * 0.6) c = 0xfffaf0; }
        else if (art === 'flowers') { c = 0x3f4a5a; const d = Math.hypot(u - 0.5, v - 0.42); if (d < 0.3) c = hash(i, j, 3) > 0.5 ? 0xf2a7b8 : 0xe0645a; if (d < 0.12) c = 0xffe08a; if (v > 0.7 && u > 0.35 && u < 0.65) c = 0x6dbf98; }
        else if (art === 'portrait') { c = 0x2f3a2a; const d = Math.hypot((u - 0.5) * 1.2, v - 0.38); if (d < 0.2) c = 0xe8c4a0; if (v > 0.62 && Math.abs(u - 0.5) < 0.32) c = 0x22556a; if (d < 0.22 && v < 0.28) c = 0x5e3d25; }
        else { c = 0xf3e6cd; if (Math.sin(u * 9) + Math.cos(v * 7) > 1.1) c = 0x8fd0d3; if (Math.abs(u - v) < 0.03) c = 0xe0645a; }
        c = jit(c, X, Y, 5, 0.06);
      }
      P.px(X, Y, c);
    }
  }
  P.darken(x + 2 - Math.round(tilt / 2), y + h, w, 2, 0.82); P.darken(x + w - Math.round(tilt / 2), y + 2, 2, h, 0.85);
}

// ---------- växt i kruka ----------
export function plant(P, cx, by, size = 1, seed = 1, o = {}) {
  const pw = Math.round(10 * size), ph = Math.round(9 * size), pc = o.pot ?? 0xd06a4a, x = cx - (pw >> 1);
  if (o.dry) {
    for (let i = 0; i < 5; i++) { const a = -1.2 + i * 0.6, l = 8 * size; P.line(cx, by - ph, cx + Math.cos(a - 1.57) * l * 0.6 + (i - 2) * 2, by - ph - Math.abs(Math.sin(a)) * l * 0.4 - l * 0.4, 0x8a6a2a); P.px(cx + (i - 2) * 3, by - ph - 2, 0xc48d2b); }
  } else {
    leaves(P, cx, by - ph - 7 * size, 8 * size, 7 * size, seed, 0x265c47, 0x3f8f6e, 0x6dbf98, 0.6);
    leaves(P, cx - 4 * size, by - ph - 3 * size, 5 * size, 4 * size, seed + 1, 0x265c47, 0x3f8f6e, 0x7cc05a, 0.6);
    leaves(P, cx + 5 * size, by - ph - 4 * size, 5 * size, 4 * size, seed + 2, 0x265c47, 0x3f8f6e, 0x6dbf98, 0.6);
    if (o.flowers) for (let i = 0; i < 4; i++) { const fx = cx - 6 * size + hash(i, 1, seed) * 12 * size, fy = by - ph - 4 - hash(i, 2, seed) * 12 * size; P.px(fx, fy, o.flowers); P.px(fx + 1, fy, mix(o.flowers, WHITE, 0.4)); P.px(fx, fy + 1, mul(o.flowers, 0.7)); }
  }
  P.area(x, by - ph, pw, ph, (X, Y, i, j) => (j < 2 ? (j === 0 ? mix(pc, WHITE, 0.3) : mul(pc, 0.8)) : (i < 1 + (j >> 2) || i >= pw - 1 - (j >> 2)) ? null : i === 1 + (j >> 2) ? mix(pc, WHITE, 0.15) : i === pw - 2 - (j >> 2) ? mul(pc, 0.65) : jit(pc, X, Y, 9, 0.05)));
  shadow(P, cx, by, pw * 0.6, 2, 0.3);
}

// ---------- mattor ----------
export function rug(P, style, cx, cy, rx = 48, ry = 15) {
  if (!style) return;
  const OVAL = { braid: [0x8a5d3b, 0xd9ab79, 0xfffaf0, 0xc96f87, 0xd9ab79], sea: [0x22556a, 0x4fa6b3, 0x8fd0d3, 0xfffaf0, 0x4fa6b3, 0x22556a], xmasrug: [0xa83f44, 0xfffaf0, 0x3f8a5a, 0xfffaf0, 0xd2464e] };
  if (style === 'rag' || style === 'shell' || OVAL[style]) {
    const cols = OVAL[style] || (style === 'rag' ? [0xe0645a, 0x4fa6b3, 0xf2c14e, 0x6dbf98, 0xffd8ca, 0x4fa6b3] : [0x22556a, 0xffe08a, 0x22556a, 0xf79a86, 0x22556a]);
    shadow(P, cx, cy + 2, rx + 1, ry + 1, 0.25);
    P.oval(cx, cy, rx, ry, (X, Y, t) => { const k = Math.min(cols.length - 1, Math.floor(t * cols.length * 0.999 + (hash(X, Y, 3) - 0.5) * 0.25)); let c = cols[cols.length - 1 - k]; if ((X + Y * 2) % 4 === 0) c = mul(c, 0.9); if (t > 0.96) c = mul(c, 0.7); return jit(c, X, Y, 4, 0.06); });
    if (style === 'xmasrug') for (let i = -2; i <= 2; i++) { const sx = cx + i * Math.round(rx / 3.2); for (let d = -2; d <= 2; d++) { P.px(sx + d, cy, 0xfffaf0); P.px(sx, cy + d, 0xfffaf0); } P.px(sx - 1, cy - 1, 0xe6d6b8); P.px(sx + 1, cy + 1, 0xe6d6b8); }
    if (style === 'shell') for (let i = -3; i <= 3; i++) { const sx = cx + i * Math.round(rx / 4.2); P.oval(sx, cy, 3, 2.4, (X, Y, t) => (t > 0.7 ? 0xa83f44 : (X - sx) % 2 === 0 ? 0xffd8ca : 0xf79a86)); }
  } else {
    const x = Math.round(cx - rx), y = Math.round(cy - ry), w = rx * 2, h = ry * 2;
    shadow(P, cx, cy + ry, rx, 3, 0.3);
    const pat = ['patch'].includes(style) ? [0xf79a86, 0x6dbf98, 0xffe08a, 0xc4b6e6, 0x8fd0d3, 0xf2a7b8] : null;
    const mcx = (w - 1) / 2, mcy = (h - 1) / 2;
    P.area(x, y, w, h, (X, Y, i, j) => {
      if (i === 0 || j === 0 || i === w - 1 || j === h - 1) return 0x3a2a3a;
      let c;
      if (pat) { c = pat[(Math.floor(i / 8) + Math.floor(j / 7) * 2) % 6]; if (i % 8 === 0 || j % 7 === 0) c = mix(c, 0xfffaf0, 0.6); }
      else {
        const e = Math.min(i, j, w - 1 - i, h - 1 - j);
        if (e <= 1) c = 0x7a2f3a;                                   // yttre kant, vinröd
        else if (e <= 4) { c = 0xc9a24a; if (e === 3 && (i + j) % 4 === 0) c = 0x7a2f3a; if (e === 2 || e === 4) c = 0x9a7a34; } // guldbård med prickar
        else {
          const dx = Math.abs(i - mcx) / Math.max(4, w * 0.2), dy = Math.abs(j - mcy) / Math.max(3, h * 0.36), d = dx + dy;
          c = 0x2a6a7c;                                             // fält
          if ((i * 2 + j) % 7 === 0 && (i - j * 2) % 5 === 0) c = 0x4fa6b3;
          if (d < 1) c = d > 0.82 ? 0xc9a24a : d > 0.55 ? 0x7a2f3a : d > 0.3 ? 0xf2c14e : 0xfffaf0; // medaljong
          else if (Math.abs(i - 6) + Math.abs(j - mcy) < 3 || Math.abs(i - (w - 7)) + Math.abs(j - mcy) < 3) c = 0xc9a24a;
        }
        if (j === h - 2 || i === w - 2) c = mul(c, 0.8); else if (j === 1 || i === 1) c = mix(c, 0xfffaf0, 0.15);
        if ((i + (j >> 1)) % 2 === 0) c = mul(c, 0.94);              // vävd textur
      }
      return jit(c, X, Y, 6, 0.05);
    });
    for (let j = 1; j < h - 1; j++) { const t = j % 2 ? 0xfffaf0 : 0xe6d6b8; P.px(x - 1, y + j, t); P.px(x + w, y + j, t); if (j % 2) { P.px(x - 2, y + j, 0xe6d6b8); P.px(x + w + 1, y + j, 0xe6d6b8); } }
  }
}

// ---------- taklampan ----------
// style: null (naken glödlampa), 'shade', 'lantern', 'tulip', 'chandelier'. on = lyser.
export function ceilingLamp(P, style, x, on) {
  const lit = on ? 0xfff4c9 : 0x9a968e, cord = 0x2b2a3f;
  P.vl(x, 4, style === 'chandelier' ? 8 : 10, cord); P.rect(x - 2, 4, 5, 2, 0x5d5a7d);
  if (!style) { P.rect(x - 1, 13, 3, 3, 0x76746f); P.oval(x + 0.5, 19, 3, 3.5, (X, Y, t) => (t > 0.85 ? mul(lit, 0.7) : X < x && Y < 19 ? WHITE : lit)); }
  else if (style === 'shade') { P.area(x - 13, 13, 27, 9, (X, Y, i, j) => { const half = 5 + j; if (Math.abs(X - x) > half) return null; if (j === 8) return 0x8a7a60; return jit(on ? mix(0xfffaf0, 0xffe08a, (j / 8) * 0.5) : 0xe6d6b8, X, Y, 2, 0.03); }); P.oval(x + 0.5, 23, 3, 2, lit); }
  else if (style === 'lantern') { P.oval(x + 0.5, 21, 9, 9, (X, Y, t) => { const band = ((Y + 1) % 3) === 0; let c = on ? 0xffb89a : 0xf79a86; if (band) c = mul(c, 0.82); if (t > 0.88) c = 0xa83f44; if (on && t < 0.45) c = mix(c, 0xfff4c9, 0.6); return c; }); P.rect(x - 3, 11, 7, 2, 0x2b2a3f); }
  else if (style === 'tulip') { for (const dx of [-10, 0, 10]) { P.line(x, 12, x + dx, 16, 0x7a5c1e); P.oval(x + dx + 0.5, 20, 4, 4, (X, Y, t) => (Y < 18 && Math.abs(X - x - dx) < 3 && Y % 2 ? null : t > 0.85 ? 0xc96f87 : dx ? 0xf2a7b8 : 0xffe08a)); P.px(x + dx, 24, lit); } }
  else if (style === 'chandelier') {
    P.area(x - 14, 16, 29, 2, (X, Y, i, j) => BRASS[j + 1]);
    P.line(x, 12, x - 13, 16, 0xb08a34); P.line(x, 12, x + 13, 16, 0xb08a34);
    for (const dx of [-13, -6, 0, 6, 13]) { P.vl(x + dx, 18, 4, 0xd4b050); P.vl(x + dx, 22, 2, 0xc8ecea); P.rect(x + dx - 1, 10, 3, 5, 0xfffaf0); P.px(x + dx, 8, on ? 0xffe08a : 0x9a968e); P.px(x + dx, 9, on ? 0xfff4c9 : 0x76746f); }
  }
  else if (style === 'globe') { P.vl(x, 12, 4, cord); P.oval(x + 0.5, 21, 7, 7, (X, Y, t) => (t > 0.88 ? 0xa8a094 : X < x - 1 && Y < 19 ? WHITE : on ? mix(0xfffaf0, 0xffe08a, t * 0.5) : 0xe6e0d4)); P.rect(x - 2, 13, 5, 2, 0xb08a34); }
  else if (style === 'pearl') { for (let k = -3; k <= 3; k++) { const dx = k * 3; P.line(x, 13, x + dx, 22, on ? 0xffd8ca : 0xe6c8be); P.line(x + (k > 0 ? 1 : 0), 13, x + dx + (k > 0 ? 1 : 0), 22, on ? 0xfff0e6 : 0xf2dcd4); } P.hl(x - 10, 22, 21, 0xc98a7a); P.hl(x - 9, 23, 19, 0xa86a5a); P.rect(x - 1, 12, 3, 2, 0xd4b050); }
  else if (style === 'starlamp') {   // jul: en stjärna av papper som lyser
    P.vl(x, 12, 3, cord);
    P.area(x - 10, 14, 21, 20, (X, Y) => { const dx = X - x, dy = Y - 24, a = Math.atan2(dy, dx), r = Math.hypot(dx, dy), lim = 5 + 4.5 * Math.pow(Math.abs(Math.cos(a * 2.5 + Math.PI / 2)), 3); if (r > lim) return null; return r > lim - 1.2 ? 0xa83f44 : on ? (r < 3 ? 0xfff4c9 : 0xf2c14e) : 0xd4b050; });
  }
  if (on) { P.ell(x + 0.5, 22, 30, 22, 0xfff0b8, 0.22, 6); lightPool(P, x, 166, 70, 20, 0.1); }
}

// ---------- små saker på hyllor och bord (pynt, inte plockbart) ----------
export function vase(P, cx, by, col = 0x4fa6b3, flower = 0xe0645a) {
  P.area(cx - 3, by - 8, 7, 8, (X, Y, i, j) => (j < 2 && (i < 2 || i > 4) ? null : i === 0 || (j < 2 && i === 2) ? mix(col, WHITE, 0.3) : i === 6 || (j < 2 && i === 4) ? mul(col, 0.6) : col));
  P.line(cx, by - 8, cx - 3, by - 15, 0x3f8f6e); P.line(cx + 1, by - 8, cx + 3, by - 14, 0x3f8f6e);
  P.rect(cx - 4, by - 17, 2, 2, flower); P.rect(cx + 2, by - 16, 2, 2, mix(flower, 0xffe08a, 0.5)); P.px(cx - 1, by - 13, 0x6dbf98);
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
