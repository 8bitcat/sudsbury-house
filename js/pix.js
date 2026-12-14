// Pixelmålaren: samma teknik som Cafe Tycoon (D:\GamesProjects\cafe-tycoon\js\core\floor-pix.js + cafe-room.js).
// Rummen målas EN gång per pixel i en ImageData (brus i ytorna, kvantiserade gradienter, skuggor, ljuspölar) och
// sparas som canvas. Färger är heltal 0xRRGGBB. Allt i rummets koordinater (216 × 196).
import { PAL } from './gfx.js';

export const C = Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, parseInt(v.slice(1), 16)]));
export const WHITE = 0xffffff, BLACK = 0x000000;
export const css = (c) => '#' + (c & 0xffffff).toString(16).padStart(6, '0');
export function mul(c, f) {
  const r = Math.min(255, ((c >> 16) & 255) * f) | 0, g = Math.min(255, ((c >> 8) & 255) * f) | 0, b = Math.min(255, (c & 255) * f) | 0;
  return (r << 16) | (g << 8) | b;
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
// färg med lätt brus → levande ytor utan platta fält
export function jit(c, x, y, s = 0, amt = 0.08) {
  const n = (hash(x, y, s) - 0.5) * amt + (bayer(x, y) - 0.5) * amt * 0.4;
  return n >= 0 ? mix(c, WHITE, n) : mix(c, BLACK, -n);
}
// kvantiserad gradient med bayer-dither (några toner i stället för mjuk övergång)
export function qmix(a, b, f, x, y, steps = 4) {
  const q = Math.floor(clamp(f, 0, 1) * steps + bayer(x, y)) / steps;
  return mix(a, b, clamp(q, 0, 1));
}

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
  // mjuk ellips (ljus eller skugga) med kvantiserad, dithrad avtoning
  ell(cx, cy, rx, ry, c, amax, steps = 5) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const t = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry); if (t >= 1) continue;
      const q = Math.max(0, Math.min(steps, Math.round((1 - t) * steps + bayer(x, y) - 0.5))) / steps;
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
  // sel-out-kontur: tomma pixlar intill något målat blir en mörk ton av grannen
  outline(f = 0.38) {
    const { w, h, d } = this, src = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) src[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (src[y * w + x]) continue;
      for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h || !src[yy * w + xx]) continue;
        const k = (yy * w + xx) * 4, c = mix(mul((d[k] << 16) | (d[k + 1] << 8) | d[k + 2], f), 0x1d1b2a, 0.45), o = (y * w + x) * 4;
        d[o] = (c >> 16) & 255; d[o + 1] = (c >> 8) & 255; d[o + 2] = c & 255; d[o + 3] = 255; break;
      }
    }
  }
  flush() { this.ctx.putImageData(this.img, 0, 0); return this.canvas; }
}

// ---------- material ----------
// trä med ådring (vågiga linjer) och plankskarvar; dir 'h' = liggande ådring
export function woodPx(X, Y, base, seed = 1, o = {}) {
  const gr = o.h ? Math.sin((X * 0.08 + Math.sin(Y * 0.5 + seed) * 1.4) * 2 + Y * 0.9) : Math.sin((Y * 0.08 + Math.sin(X * 0.5 + seed) * 1.4) * 2 + X * 0.9);
  let c = base;
  if (gr > 0.86) c = mul(c, 0.88); else if (gr < -0.9) c = mix(c, WHITE, 0.06);
  return jit(c, X, Y, seed, o.amt ?? 0.07);
}
// tyg: fin väv
export function fabricPx(X, Y, base, seed = 2) { let c = base; if ((X + Y) % 2 === 0) c = mul(c, 0.96); if (hash(X >> 1, Y >> 1, seed) > 0.93) c = mix(c, WHITE, 0.08); return jit(c, X, Y, seed, 0.05); }
// metall/porslin: vertikal glans
const CHROME = [0x4a525c, 0x6a747e, 0x98a2ae, 0xc4ccd4, 0xeef3f6, 0xffffff, 0xdce4ea, 0xb4bec8, 0x98a2ae, 0x8e98a4, 0x7a848e, 0x5a646e];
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
// lövklump: ljus uppe till vänster, taggig kant
export function leaves(P, cx, cy, rx, ry, seed, dark, mid, light, dens = 0.55) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const d = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry); if (d > 1) continue;
    const h = hash(x, y, seed); if (d > 0.72 && h > dens) continue;
    const l = ((cx - x) / rx + (cy - y) / ry) * 0.45 + (h - 0.5) * 0.9;
    P.px(x, y, l > 0.35 ? light : l > -0.25 ? mid : dark);
  }
}
