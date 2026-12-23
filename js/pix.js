// Pixelmålaren: samma teknik som Cafe Tycoon (D:\GamesProjects\cafe-tycoon\js\core\floor-pix.js + cafe-room.js).
// Rummen målas EN gång per pixel i en ImageData (brus i ytorna, kvantiserade gradienter, skuggor, ljuspölar) och
// sparas som canvas. Färger är heltal 0xRRGGBB. Allt i rummets koordinater (216 × 196).
import { PAL } from './gfx.js';

export const C = Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, parseInt(v.slice(1), 16)]));
// Ljuset är varmt: gräddvitt i stället för vitt, varmbrunt bläck i stället för svart (omritningen dec 2026).
export const WHITE = 0xfff8ec, BLACK = 0x24161a, INK = 0x2a1c1e;
export const css = (c) => '#' + (c & 0xffffff).toString(16).padStart(6, '0');
// skuggning med färgskift: det röda dröjer kvar och det gröna faller först, så att skuggor blir varma och lite vinröda
export function mul(c, f) {
  let r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
  if (f < 1) { const d = 1 - f; r *= f + d * 0.10; g *= f - d * 0.03; b *= f + d * 0.05; } else { r *= f; g *= f; b *= f; }
  return (Math.min(255, r) << 16) | (Math.min(255, Math.max(0, g)) << 8) | Math.min(255, b);
}
export function mix(a, b, t) {
  t = Math.max(0, Math.min(1, t));
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  return (((ar + (((b >> 16) & 255) - ar) * t) | 0) << 16) | (((ag + (((b >> 8) & 255) - ag) * t) | 0) << 8) | ((ab + ((b & 255) - ab) * t) | 0);
}
export function hash(x, y, s = 0) {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// materialets liv: ytan är ren, med enstaka korta strån en ton ljusare eller mörkare (inget brus i varje bildpunkt)
export function jit(c, x, y, s = 0, amt = 0.08) {
  const h = hash(x >> 1, y, s + 17);
  return h > 1 - amt * 0.42 ? mix(c, WHITE, 0.07) : h < amt * 0.42 ? mul(c, 0.95) : c;
}
// gradient i rena toner (steps band), utan raster
export function qmix(a, b, f, x, y, steps = 4) { return mix(a, b, clamp(Math.round(clamp(f, 0, 1) * steps) / steps, 0, 1)); }

export class Pix {
  constructor(w, h, ox = 0, oy = 0) {
    this.w = w; this.h = h; this.ox = ox; this.oy = oy;
    this.canvas = document.createElement('canvas'); this.canvas.width = w; this.canvas.height = h;
    this.ctx = this.canvas.getContext('2d'); this.img = this.ctx.createImageData(w, h); this.d = this.img.data; this.cl = null;
  }
  // rummets synliga kanter (bredare skärmar visar mer vägg och golv på sidorna)
  get x0() { return this.ox; }
  get x1() { return this.ox + this.w; }
  clip(x0, y0, x1, y1) { this.cl = x0 === undefined ? null : [x0, y0, x1, y1]; }
  px(x, y, c, a = 1) {
    x = Math.floor(x); y = Math.floor(y);
    const cl = this.cl; if (cl && (x < cl[0] || y < cl[1] || x >= cl[2] || y >= cl[3])) return;
    x -= this.ox; y -= this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || a <= 0) return;
    const d = this.d, i = (y * this.w + x) * 4, r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
    if (a >= 1 || d[i + 3] === 0) { d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = a >= 1 ? 255 : a * 255; return; }
    const da = d[i + 3] / 255, oa = a + da * (1 - a), k = da * (1 - a);
    d[i] = (r * a + d[i] * k) / oa; d[i + 1] = (g * a + d[i + 1] * k) / oa; d[i + 2] = (b * a + d[i + 2] * k) / oa; d[i + 3] = oa * 255;
  }
  get(x, y) {
    x = Math.floor(x) - this.ox; y = Math.floor(y) - this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return -1;
    const i = (y * this.w + x) * 4, d = this.d; if (!d[i + 3]) return -1;
    return (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
  }
  rect(x, y, w, h, c, a = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c, a); }
  hl(x, y, w, c, a = 1) { this.rect(x, y, w, 1, c, a); }
  vl(x, y, h, c, a = 1) { this.rect(x, y, 1, h, c, a); }
  box(x, y, w, h, c, a = 1) { this.hl(x, y, w, c, a); this.hl(x, y + h - 1, w, c, a); this.vl(x, y + 1, h - 2, c, a); this.vl(x + w - 1, y + 1, h - 2, c, a); }
  bevel(x, y, w, h, hi, lo) { this.hl(x, y, w, hi); this.vl(x, y + 1, h - 1, hi); this.hl(x + 1, y + h - 1, w - 1, lo); this.vl(x + w - 1, y + 1, h - 2, lo); }
  darken(x, y, w, h, f) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const xx = Math.floor(x + i) - this.ox, yy = Math.floor(y + j) - this.oy;
      if (xx < 0 || yy < 0 || xx >= this.w || yy >= this.h) continue;
      const k = (yy * this.w + xx) * 4, d = this.d; d[k] *= f; d[k + 1] *= f; d[k + 2] *= f;
    }
  }
  dith(x, y, w, h, c, level, a = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (bayer(x + i, y + j) < level) this.px(x + i, y + j, c, a); }
  // mjuk ellips (ljus eller skugga) i rena band
  ell(cx, cy, rx, ry, c, amax, steps = 5) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const t = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry); if (t >= 1) continue;
      const q = Math.min(steps, Math.ceil((1 - t) * steps)) / steps;
      if (q > 0) this.px(x, y, c, amax * q);
    }
  }
  // fylld ellips med färgfunktion
  oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const t = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry); if (t > 1) continue;
      const c = typeof fn === 'function' ? fn(x, y, t) : fn; if (c != null) this.px(x, y, c);
    }
  }
  line(x0, y0, x1, y1, c, a = 1, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;) { if (w > 1) this.rect(x0 - (w >> 1), y0 - (w >> 1), w, w, c, a); else this.px(x0, y0, c, a); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  // fyll ett område pixel för pixel: fn(x, y, i, j) → färg eller null
  area(x, y, w, h, fn) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = fn(x + i, y + j, i, j); if (c != null) this.px(x + i, y + j, c); } }
  rows(x, y, w, cols) { cols.forEach((c, i) => { if (c != null) this.hl(x, y + i, w, c); }); }
  // liten pixelkarta: rader med tecken, pal: { tecken: färg }
  map(x, y, rows, pal) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c != null) this.px(x + i, y + j, c); } }); }
  // sel-out-kontur: en mörkare, varm ton av grannfärgen. Ljusare på ljussidan (uppe och till vänster), mörkast under.
  outline() {
    const { w, h, d } = this, src = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) src[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (src[y * w + x]) continue;
      for (const [dx, dy, f, t] of [[0, -1, 0.34, 0.5], [-1, 0, 0.4, 0.42], [0, 1, 0.56, 0.26], [1, 0, 0.52, 0.3]]) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h || !src[yy * w + xx]) continue;
        const k = (yy * w + xx) * 4, c = mix(mul((d[k] << 16) | (d[k + 1] << 8) | d[k + 2], f), INK, t), o = (y * w + x) * 4;
        d[o] = (c >> 16) & 255; d[o + 1] = (c >> 8) & 255; d[o + 2] = c & 255; d[o + 3] = 255; break;
      }
    }
  }
  flush() { this.ctx.putImageData(this.img, 0, 0); return this.canvas; }
}

// ---------- material ----------
// trä: långa fibrer i tre toner och en kvist här och var; o.h = liggande ådring
export function woodPx(X, Y, base, seed = 1, o = {}) {
  const u = o.h ? X : Y, v = o.h ? Y : X, len = 9 + (hash(v, 3, seed) * 15 | 0), seg = Math.floor((u + 400 + hash(v, 5, seed) * 40) / len), h = hash(seg, v, seed);
  // kvisten: ett mörkt öga med en ring
  const ku = Math.floor((u + 400) / 34), kv = Math.floor((v + 400) / 11);
  if (hash(ku, kv, seed + 8) > 0.86) {
    const cu = ku * 34 - 400 + 6 + hash(ku, kv, seed + 9) * 22, cv = kv * 11 - 400 + 5, d = Math.hypot((u - cu) / 2.4, (v - cv) / 1.25);
    if (d < 0.6) return mul(base, 0.66); if (d < 1.25) return mul(base, 0.86);
  }
  return h > 0.8 ? mix(base, 0xffe0b0, 0.13) : h < 0.24 ? mul(base, 0.86) : h < 0.34 ? mul(base, 0.93) : base;
}
// tyg: lugn yta med glesa stygn
export function fabricPx(X, Y, base, seed = 2) { return (X + Y * 2) % 5 === 0 && (Y & 1) ? mul(base, 0.93) : hash(X >> 1, Y, seed) > 0.96 ? mix(base, WHITE, 0.1) : base; }
// metall/porslin: vertikal glans
const CHROME = [0x5a525c, 0x7a747e, 0xa8a4ac, 0xd0ccd0, 0xf4f0ec, 0xfffaf0, 0xe6e0de, 0xc2bcc0, 0xa49ea6, 0x968f9a, 0x827a86, 0x625a66];
export const chrome = (i, w) => CHROME[clamp(Math.floor((i / w) * CHROME.length), 0, CHROME.length - 1)];
export const BRASS = [0xfff0a8, 0xf0d27a, 0xd4b050, 0xb08a34, 0x7a5c1e];
export function brickPx(X, Y, base, seed, o = {}) {
  const bw = o.bw || 8, bh = o.bh || 4, row = Math.floor(Y / bh), ry = Y - row * bh;
  const xx = X + (row & 1 ? bw >> 1 : 0) + 64, col = Math.floor(xx / bw), rx = xx - col * bw;
  const mortar = o.mortar ?? mix(base, 0xcfc4b0, 0.5);
  if (ry === bh - 1 || rx === bw - 1) return jit(mortar, X, Y, seed + 1, 0.1);
  const h = hash(col, row, seed); let c = h > 0.66 ? mix(base, 0xc8764e, 0.2) : h < 0.25 ? mix(base, 0x4a2418, 0.25) : base;
  if (ry === 0) c = mix(c, WHITE, 0.12); if (rx === bw - 2) c = mul(c, 0.86);
  return jit(c, X, Y, seed, 0.08);
}
// lövklump: små blad (3 × 2 bildpunkter) i förskjutna rader, ljusa uppe till vänster och djup skugga nere till höger
export function leaves(P, cx, cy, rx, ry, seed, dark, mid, light, dens = 0.55) {
  for (let r = Math.floor((cy - ry) / 2) - 1; r <= (cy + ry) / 2 + 1; r++) for (let q = Math.floor((cx - rx) / 3) - 1; q <= (cx + rx) / 3 + 1; q++) {
    const bx = q * 3 + (r & 1 ? 1 : 0), by = r * 2, nx = (bx + 1.5 - cx) / rx, ny = (by + 1 - cy) / ry, d = Math.hypot(nx, ny), h = hash(q, r, seed);
    if (d > 1.02 || (d > 0.78 && h > dens + 0.12)) continue;
    const l = -(nx * 0.6 + ny * 0.8) + (h - 0.5) * 0.75;
    const c = l > 0.55 ? mix(light, 0xfff0a0, 0.28) : l > 0.16 ? light : l > -0.34 ? mid : dark;
    P.px(bx, by, mix(c, 0xfff0a0, 0.12)); P.px(bx + 1, by, c); P.px(bx + 1, by + 1, c); P.px(bx + 2, by + 1, mul(c, 0.8));
    if (h > 0.5) P.px(bx + 2, by, c); if (h < 0.7) P.px(bx, by + 1, mul(c, 0.88));
  }
}
