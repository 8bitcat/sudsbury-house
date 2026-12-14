// Ritytan och grafiken för Sudsbury House. Canvas i heltalsskala, logisk bredd 216–264 px, stående.
// Allt ritas i koden med pixlar – inga bildfiler behövs, så spelet startar direkt och utan nät.
// Formspråket: ett pensionat vid havet. Kakel med fogar, tvättlappar på klädnypor, lödderbubblor och havsljus.
import { text, textW } from './font.js';

export const PAL = {
  ink0: '#1d1b2a', ink1: '#2b2a3f', ink2: '#3f3d5a', ink3: '#5d5a7d', ink4: '#8a87a8',
  sea0: '#183a4a', sea1: '#22556a', sea2: '#2f7a8c', sea3: '#4fa6b3', sea4: '#8fd0d3', sea5: '#c8ecea',
  mint0: '#e3f6ea', mint1: '#a8dcc0', mint2: '#6dbf98', mint3: '#3f8f6e', mint4: '#265c47',
  coral0: '#ffd8ca', coral1: '#f79a86', coral2: '#e0645a', coral3: '#a83f44',
  butter0: '#fff4c9', butter1: '#ffe08a', butter2: '#f2c14e', butter3: '#c48d2b', butter4: '#7d5514',
  cream: '#f6ecd8', paper: '#fffaf0', cream2: '#e6d6b8', cream3: '#c9b38f',
  wood0: '#d9ab79', wood1: '#b5835a', wood2: '#8a5d3b', wood3: '#5e3d25', wood4: '#3a2414',
  lav0: '#ece6f8', lav1: '#c4b6e6', lav2: '#9580c4', lav3: '#62508f',
  rose0: '#fde0e6', rose1: '#f2a7b8', rose2: '#c96f87',
  grime0: '#a8987a', grime1: '#857455', grime2: '#5f513a', grime3: '#40362a',
  web: '#eef0f6', web2: '#b9bccb',
  grey0: '#dedbd5', grey1: '#a9a6a1', grey2: '#76746f', grey3: '#4b4a4d',
  white: '#ffffff', black: '#000000',
};

export const cv = document.getElementById('game');
export const ctx = cv.getContext('2d');
// V: logisk storlek, skala, säkra marginaler (notch/hemindikator) och innehållskolumnen (högst 264 bred)
export const V = { W: 216, H: 400, S: 5, top: 0, bot: 0, cx: 0, cw: 216 };

let probe = null;
function insets() {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
    document.body.appendChild(probe);
  }
  const cs = getComputedStyle(probe);
  return { top: parseFloat(cs.paddingTop) || 0, bot: parseFloat(cs.paddingBottom) || 0 };
}
export function resize() {
  const dpr = window.devicePixelRatio || 1, iw = window.innerWidth, ih = window.innerHeight;
  const dw = Math.round(iw * dpr), dh = Math.round(ih * dpr);
  const S = Math.max(1, Math.min(Math.floor(dw / 216), Math.floor(dh / 400)));
  V.S = S; V.W = Math.ceil(dw / S); V.H = Math.ceil(dh / S);
  cv.width = V.W; cv.height = V.H;
  cv.style.width = (V.W * S / dpr) + 'px'; cv.style.height = (V.H * S / dpr) + 'px';
  ctx.imageSmoothingEnabled = false;
  const ins = insets();
  let top = ins.top, bot = ins.bot;
  const native = !!window.Capacitor?.isNativePlatform?.();
  if (native && top === 0 && ih / iw > 2) { top = 50; bot = 30; }
  const q = new URLSearchParams(location.search);
  if (q.has('notch')) { top = 59; bot = 34; }
  V.top = Math.ceil(top * dpr / S); V.bot = Math.ceil(bot * dpr / S);
  V.cw = Math.min(V.W, 264); V.cx = Math.floor((V.W - V.cw) / 2);
}

// ---------- små hjälpare ----------
export function rect(c, x, y, w, h, col) { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
export function px(c, x, y, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); }
export const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
// deterministiskt slumptal 0..1 ur ett heltal
export const rnd = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
export function line(c, x0, y0, x1, y1, col, w = 1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy, n = 0;
  c.fillStyle = col;
  const o = Math.floor(w / 2);
  for (;;) {
    c.fillRect(x0 - o, y0 - o, w, w);
    if ((x0 === x1 && y0 === y1) || n++ > 2000) break;
    const e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
  }
}
const discs = new Map();
export function disc(c, cx, cy, r, col) {
  const key = r + col;
  let k = discs.get(key);
  if (!k) {
    const d = Math.max(1, Math.ceil(r * 2) + 1); k = document.createElement('canvas'); k.width = k.height = d;
    const g = k.getContext('2d'); g.fillStyle = col;
    const m = d / 2;
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) if ((x + 0.5 - m) ** 2 + (y + 0.5 - m) ** 2 <= r * r) g.fillRect(x, y, 1, 1);
    discs.set(key, k);
  }
  c.drawImage(k, Math.round(cx - k.width / 2), Math.round(cy - k.height / 2));
}
export function ball(c, cx, cy, r, col, edge = PAL.ink0) { disc(c, cx, cy, r + 1, edge); disc(c, cx, cy, r, col); }
const ells = new Map();
export function ellipse(c, cx, cy, rx, ry, col) {
  const key = rx + ',' + ry + col;
  let k = ells.get(key);
  if (!k) {
    const w = Math.ceil(rx * 2) + 1, h = Math.ceil(ry * 2) + 1; k = document.createElement('canvas'); k.width = w; k.height = h;
    const g = k.getContext('2d'); g.fillStyle = col;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (((x + 0.5 - w / 2) / rx) ** 2 + ((y + 0.5 - h / 2) / ry) ** 2 <= 1) g.fillRect(x, y, 1, 1);
    ells.set(key, k);
  }
  c.drawImage(k, Math.round(cx - k.width / 2), Math.round(cy - k.height / 2));
}
const glows = new Map();
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function glow(c, x, y, r, color = PAL.butter1, strength = 1) {
  r = Math.max(2, Math.round(r));
  const key = r + color;
  let g = glows.get(key);
  if (!g) {
    g = document.createElement('canvas'); g.width = g.height = r * 2;
    const k = g.getContext('2d'); k.fillStyle = color;
    for (let py = 0; py < r * 2; py++) for (let px2 = 0; px2 < r * 2; px2++) {
      const d = Math.hypot(px2 - r + 0.5, py - r + 0.5) / r;
      if (d >= 1) continue;
      const v = (1 - d) * (1 - d) * 1.25;
      if (v * 16 > BAYER[(px2 & 3) + (py & 3) * 4] + 0.5) k.fillRect(px2, py, 1, 1);
    }
    glows.set(key, g);
  }
  c.save(); c.globalAlpha = 0.24 * strength; c.globalCompositeOperation = 'lighter';
  c.drawImage(g, Math.round(x - r), Math.round(y - r)); c.restore();
}
export function dither(c, x, y, w, h, col, level = 8) {
  c.fillStyle = col;
  for (let py = 0; py < h; py++) for (let px2 = 0; px2 < w; px2++) if (BAYER[((x + px2) & 3) + (((y + py) & 3) * 4)] < level) c.fillRect(Math.round(x + px2), Math.round(y + py), 1, 1);
}
// glittrande stjärna (fyra uddar) – rent rum, belöningar
export function sparkle(c, x, y, s, col = PAL.white) {
  x = Math.round(x); y = Math.round(y);
  rect(c, x - s, y, s * 2 + 1, 1, col); rect(c, x, y - s, 1, s * 2 + 1, col);
  if (s > 2) { rect(c, x - 1, y - 1, 3, 3, col); }
}
// lödderbubbla
export function bubble(c, x, y, r) { disc(c, x, y, r + 1, PAL.sea3); disc(c, x, y, r, PAL.sea5); if (r > 1) { disc(c, x, y, r - 1, PAL.white); disc(c, x + 0.5, y + 0.5, Math.max(0, r - 2), PAL.sea5); } px(c, x - r / 2, y - r / 2, PAL.white); }

// ---------- rutor ----------
// kind: 'tile' (kakel med fogar) | 'card' (tvättlapp, gräddvit) | 'sea' (havsblå) | 'mint' | 'coral' | 'dark' | 'butter'
const PANEL = {
  tile: { a: PAL.sea5, b: PAL.sea4, edge: PAL.sea1, hi: PAL.white, lo: PAL.sea3 },
  card: { a: PAL.paper, b: PAL.cream, edge: PAL.ink2, hi: PAL.white, lo: PAL.cream2 },
  sea: { a: PAL.sea2, b: PAL.sea1, edge: PAL.ink0, hi: PAL.sea3, lo: PAL.sea1 },
  mint: { a: PAL.mint1, b: PAL.mint2, edge: PAL.mint4, hi: PAL.mint0, lo: PAL.mint2 },
  coral: { a: PAL.coral1, b: PAL.coral2, edge: PAL.coral3, hi: PAL.coral0, lo: PAL.coral2 },
  butter: { a: PAL.butter1, b: PAL.butter2, edge: PAL.butter4, hi: PAL.butter0, lo: PAL.butter2 },
  dark: { a: PAL.ink1, b: PAL.ink0, edge: PAL.ink0, hi: PAL.ink2, lo: PAL.ink0 },
};
export function panel(c, x, y, w, h, kind = 'card') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = PANEL[kind] || PANEL.card;
  rect(c, x + 2, y + h, w - 2, 2, 'rgba(10,20,30,0.35)');
  rect(c, x + 2, y, w - 4, h, K.edge); rect(c, x + 1, y + 1, w - 2, h - 2, K.edge); rect(c, x, y + 2, w, h - 4, K.edge);
  rect(c, x + 2, y + 1, w - 4, h - 2, K.a); rect(c, x + 1, y + 2, w - 2, h - 4, K.a);
  if (kind === 'tile') {   // kakelfogar
    for (let py = y + 12; py < y + h - 3; py += 12) rect(c, x + 1, py, w - 2, 1, K.b);
    for (let px2 = x + 12; px2 < x + w - 3; px2 += 12) rect(c, px2, y + 1, 1, h - 2, K.b);
  }
  rect(c, x + 3, y + 1, w - 6, 1, K.hi); rect(c, x + 1, y + 3, 1, h - 6, K.hi);
  rect(c, x + 3, y + h - 2, w - 6, 1, K.lo);
}
// klädnypa (håller rubriken på en tvättlapp)
export function peg(c, x, y, col = PAL.wood1) { x = Math.round(x); y = Math.round(y); rect(c, x, y, 4, 11, PAL.ink0); rect(c, x + 1, y + 1, 2, 9, col); rect(c, x + 1, y + 1, 1, 9, PAL.wood0); rect(c, x, y + 5, 4, 1, PAL.grey1); }

// ---------- ikoner (16×16), ritade i koden ----------
export function icon(c, name, x, y, o = {}) {
  const f = ICONS[name];
  x = Math.round(x); y = Math.round(y);
  if (f) { c.save(); if (o.alpha != null) c.globalAlpha = o.alpha; f(c, x, y, o); c.restore(); return; }
  rect(c, x + 2, y + 2, 12, 12, PAL.ink3); text(c, String(name)[0].toUpperCase(), x + 8, y + 4, { align: 'c', color: PAL.butter1 });
}
const I = PAL;
export const ICONS = {
  coin: (c, x, y) => { ball(c, x + 8, y + 8, 6, I.butter2); disc(c, x + 8, y + 8, 4, I.butter1); rect(c, x + 6, y + 5, 4, 1, I.butter3); rect(c, x + 6, y + 7, 4, 1, I.butter3); rect(c, x + 6, y + 9, 4, 1, I.butter3); rect(c, x + 5, y + 4, 2, 1, I.butter0); },
  flame: (c, x, y) => { disc(c, x + 8, y + 10, 5, I.ink0); disc(c, x + 8, y + 10, 4, I.coral2); rect(c, x + 7, y + 2, 2, 5, I.coral2); rect(c, x + 6, y + 4, 1, 3, I.ink0); rect(c, x + 9, y + 3, 1, 4, I.ink0); disc(c, x + 8, y + 11, 2, I.butter1); },
  gift: (c, x, y) => { rect(c, x + 2, y + 6, 12, 9, I.ink0); rect(c, x + 3, y + 7, 10, 7, I.sea3); rect(c, x + 7, y + 6, 2, 9, I.coral1); rect(c, x + 2, y + 6, 12, 2, I.sea2); rect(c, x + 4, y + 2, 3, 4, I.coral1); rect(c, x + 9, y + 2, 3, 4, I.coral1); rect(c, x + 7, y + 4, 2, 2, I.coral2); },
  broom: (c, x, y) => { line(c, x + 12, y + 1, x + 6, y + 9, I.wood3, 2); rect(c, x + 2, y + 9, 8, 3, I.ink0); for (let i = 0; i < 5; i++) rect(c, x + 2 + i * 2, y + 11, 1, 4 - (i % 2), I.butter2); rect(c, x + 3, y + 10, 6, 1, I.coral2); },
  house: (c, x, y) => { for (let i = 0; i < 7; i++) rect(c, x + 8 - i, y + 1 + i, i * 2 + 1, 1, I.ink0); for (let i = 1; i < 6; i++) rect(c, x + 9 - i, y + 2 + i, i * 2 - 1, 1, I.coral2); rect(c, x + 3, y + 8, 10, 7, I.ink0); rect(c, x + 4, y + 8, 8, 6, I.cream); rect(c, x + 7, y + 10, 3, 4, I.sea2); rect(c, x + 5, y + 9, 2, 2, I.butter1); },
  shop: (c, x, y) => { rect(c, x + 2, y + 6, 12, 9, I.ink0); rect(c, x + 3, y + 7, 10, 7, I.mint1); for (let i = 0; i < 4; i++) rect(c, x + 2 + i * 3, y + 3, 3, 4, i % 2 ? I.paper : I.coral2); rect(c, x + 2, y + 2, 12, 1, I.ink0); rect(c, x + 7, y + 10, 3, 4, I.wood2); },
  menu: (c, x, y) => { for (let i = 0; i < 3; i++) { rect(c, x + 2, y + 3 + i * 4, 12, 3, I.ink0); rect(c, x + 3, y + 4 + i * 4, 10, 1, I.cream); } },
  bell: (c, x, y) => { disc(c, x + 8, y + 8, 6, I.ink0); disc(c, x + 8, y + 8, 5, I.butter2); rect(c, x + 2, y + 11, 12, 3, I.ink0); rect(c, x + 3, y + 11, 10, 2, I.butter1); rect(c, x + 7, y + 13, 2, 2, I.ink0); rect(c, x + 7, y + 1, 2, 2, I.ink0); rect(c, x + 5, y + 5, 2, 2, I.butter0); },
  bell_off: (c, x, y) => { ICONS.bell(c, x, y); line(c, x + 2, y + 2, x + 14, y + 14, I.coral2, 2); },
  music: (c, x, y) => { rect(c, x + 5, y + 2, 2, 10, I.ink0); rect(c, x + 11, y + 1, 2, 9, I.ink0); rect(c, x + 5, y + 2, 8, 2, I.ink0); ball(c, x + 4, y + 12, 2, I.sea3); ball(c, x + 10, y + 10, 2, I.sea3); },
  music_off: (c, x, y) => { ICONS.music(c, x, y); line(c, x + 2, y + 2, x + 14, y + 14, I.coral2, 2); },
  sound: (c, x, y) => { rect(c, x + 2, y + 6, 4, 5, I.ink0); rect(c, x + 3, y + 7, 2, 3, I.sea3); for (let i = 0; i < 4; i++) rect(c, x + 6 + i, y + 6 - i, 1, 5 + i * 2, I.ink0); rect(c, x + 12, y + 5, 1, 7, I.sea2); rect(c, x + 14, y + 3, 1, 11, I.sea2); },
  sound_off: (c, x, y) => { ICONS.sound(c, x, y); line(c, x + 2, y + 2, x + 14, y + 14, I.coral2, 2); },
  language: (c, x, y) => { ball(c, x + 8, y + 8, 6, I.sea3); rect(c, x + 2, y + 8, 12, 1, I.ink0); ellipse(c, x + 8, y + 8, 3, 6, I.sea3); rect(c, x + 8, y + 2, 1, 12, I.ink0); },
  friends: (c, x, y) => { ball(c, x + 5, y + 6, 3, I.coral1); ball(c, x + 11, y + 6, 3, I.mint2); rect(c, x + 1, y + 10, 8, 5, I.ink0); rect(c, x + 2, y + 11, 6, 4, I.coral1); rect(c, x + 7, y + 10, 8, 5, I.ink0); rect(c, x + 8, y + 11, 6, 4, I.mint2); },
  share: (c, x, y) => { rect(c, x + 3, y + 7, 10, 8, I.ink0); rect(c, x + 4, y + 8, 8, 6, I.paper); rect(c, x + 7, y + 2, 2, 9, I.ink0); rect(c, x + 5, y + 3, 6, 2, I.ink0); rect(c, x + 6, y + 2, 4, 1, I.ink0); },
  restore: (c, x, y) => { for (let a = 0; a < 26; a++) { const ang = a / 26 * Math.PI * 1.6 - 0.3; rect(c, x + 7 + Math.round(Math.cos(ang) * 5), y + 7 + Math.round(Math.sin(ang) * 5), 2, 2, I.ink0); } rect(c, x + 11, y + 1, 4, 2, I.ink0); rect(c, x + 13, y + 1, 2, 4, I.ink0); },
  star: (c, x, y) => { text(c, '★', x + 1, y + 4, { color: I.butter2, outline: I.ink0 }); },
  info: (c, x, y) => { ball(c, x + 8, y + 8, 6, I.sea2); rect(c, x + 7, y + 7, 2, 5, I.paper); rect(c, x + 7, y + 4, 2, 2, I.paper); },
  more: (c, x, y) => { for (let i = 0; i < 4; i++) { const bx = x + 2 + (i % 2) * 7, by = y + 2 + Math.floor(i / 2) * 7; rect(c, bx, by, 6, 6, I.ink0); rect(c, bx + 1, by + 1, 4, 4, [I.coral1, I.mint2, I.sea3, I.butter2][i]); } },
  play: (c, x, y) => { for (let i = 0; i < 6; i++) rect(c, x + 5 + i, y + 3 + i, 1, 11 - i * 2, I.ink0); for (let i = 0; i < 4; i++) rect(c, x + 6 + i, y + 5 + i, 1, 7 - i * 2, I.coral2); },
  close: (c, x, y) => { line(c, x + 4, y + 4, x + 11, y + 11, I.paper, 2); line(c, x + 11, y + 4, x + 4, y + 11, I.paper, 2); },
  check: (c, x, y) => { line(c, x + 3, y + 8, x + 6, y + 11, I.mint3, 2); line(c, x + 6, y + 11, x + 12, y + 4, I.mint3, 2); },
  lock: (c, x, y) => { rect(c, x + 3, y + 7, 10, 8, I.ink0); rect(c, x + 4, y + 8, 8, 6, I.butter2); rect(c, x + 5, y + 2, 6, 6, I.ink0); rect(c, x + 6, y + 3, 4, 4, I.sea1); rect(c, x + 7, y + 10, 2, 3, I.ink0); },
  key: (c, x, y) => { ball(c, x + 5, y + 6, 3, I.butter2); disc(c, x + 5, y + 6, 1, I.ink0); rect(c, x + 8, y + 5, 7, 2, I.ink0); rect(c, x + 8, y + 5, 6, 1, I.butter1); rect(c, x + 12, y + 7, 2, 3, I.ink0); rect(c, x + 10, y + 7, 1, 2, I.ink0); },
  bucket: (c, x, y) => { rect(c, x + 2, y + 5, 12, 10, I.ink0); rect(c, x + 3, y + 6, 10, 8, I.sea3); rect(c, x + 3, y + 6, 10, 2, I.sea5); for (let i = 0; i < 3; i++) disc(c, x + 5 + i * 3, y + 5, 2, I.white); line(c, x + 2, y + 5, x + 8, y + 1, I.ink0); line(c, x + 8, y + 1, x + 14, y + 5, I.ink0); },
  mop: (c, x, y) => { line(c, x + 13, y + 1, x + 7, y + 10, I.wood2, 2); rect(c, x + 2, y + 10, 10, 2, I.ink0); for (let i = 0; i < 5; i++) rect(c, x + 2 + i * 2, y + 12, 1, 3, I.sea4); },
  sponge: (c, x, y) => { rect(c, x + 2, y + 5, 12, 8, I.ink0); rect(c, x + 3, y + 6, 10, 3, I.butter1); rect(c, x + 3, y + 9, 10, 3, I.mint2); px(c, x + 5, y + 7, I.butter3); px(c, x + 9, y + 6, I.butter3); px(c, x + 11, y + 8, I.butter3); bubble(c, x + 13, y + 4, 2); },
  cloth: (c, x, y) => { rect(c, x + 2, y + 4, 12, 10, I.ink0); rect(c, x + 3, y + 5, 10, 8, I.coral1); for (let i = 0; i < 4; i++) rect(c, x + 3, y + 6 + i * 2, 10, 1, I.coral0); rect(c, x + 3, y + 12, 4, 1, I.coral2); },
  duster: (c, x, y) => { line(c, x + 11, y + 9, x + 14, y + 15, I.wood3, 2); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 - 0.9 + i * 0.36; line(c, x + 9, y + 8, x + 9 + Math.cos(a) * 7, y + 8 + Math.sin(a) * 7, [I.rose1, I.lav1, I.butter1][i % 3], 2); } disc(c, x + 9, y + 8, 2, I.coral2); },
  hand: (c, x, y) => { rect(c, x + 5, y + 2, 3, 8, I.ink0); rect(c, x + 6, y + 3, 1, 6, I.paper); rect(c, x + 4, y + 8, 9, 7, I.ink0); rect(c, x + 5, y + 9, 7, 5, I.paper); rect(c, x + 8, y + 6, 2, 3, I.ink0); rect(c, x + 10, y + 7, 2, 2, I.ink0); },
  paint: (c, x, y) => { rect(c, x + 2, y + 2, 10, 6, I.ink0); rect(c, x + 3, y + 3, 8, 4, I.coral1); rect(c, x + 12, y + 4, 2, 6, I.ink0); rect(c, x + 7, y + 9, 2, 6, I.ink0); rect(c, x + 7, y + 8, 7, 2, I.ink0); },
  cat: (c, x, y) => { rect(c, x + 3, y + 6, 10, 8, I.ink0); rect(c, x + 4, y + 7, 8, 6, I.butter2); rect(c, x + 3, y + 3, 3, 4, I.ink0); rect(c, x + 10, y + 3, 3, 4, I.ink0); rect(c, x + 4, y + 4, 1, 3, I.butter2); rect(c, x + 11, y + 4, 1, 3, I.butter2); rect(c, x + 5, y + 9, 2, 1, I.ink0); rect(c, x + 9, y + 9, 2, 1, I.ink0); rect(c, x + 7, y + 11, 2, 1, I.coral2); },
  guest: (c, x, y) => { ball(c, x + 8, y + 5, 3, I.coral0); rect(c, x + 3, y + 9, 10, 6, I.ink0); rect(c, x + 4, y + 10, 8, 5, I.sea3); rect(c, x + 6, y + 2, 5, 2, I.wood3); },
  sparkles: (c, x, y) => { sparkle(c, x + 6, y + 6, 4, I.butter1); sparkle(c, x + 12, y + 11, 2, I.sea4); sparkle(c, x + 3, y + 13, 1, I.white); },
  jar: (c, x, y) => { rect(c, x + 3, y + 4, 10, 11, I.ink0); rect(c, x + 4, y + 5, 8, 9, I.sea5); rect(c, x + 4, y + 2, 8, 3, I.ink0); rect(c, x + 5, y + 3, 6, 1, I.wood1); ball(c, x + 7, y + 11, 2, I.butter2); ball(c, x + 10, y + 9, 2, I.butter2); ball(c, x + 6, y + 8, 1, I.butter1); },
  crate: (c, x, y) => { rect(c, x + 1, y + 4, 14, 11, I.ink0); rect(c, x + 2, y + 5, 12, 9, I.sea3); rect(c, x + 2, y + 9, 12, 1, I.sea1); rect(c, x + 7, y + 5, 2, 9, I.coral1); rect(c, x + 5, y + 1, 3, 4, I.coral1); rect(c, x + 8, y + 1, 3, 4, I.coral1); },
  palette: (c, x, y) => { ellipse(c, x + 8, y + 8, 7, 6, I.ink0); ellipse(c, x + 8, y + 8, 6, 5, I.wood0); disc(c, x + 5, y + 6, 1.5, I.coral2); disc(c, x + 9, y + 5, 1.5, I.sea3); disc(c, x + 12, y + 8, 1.5, I.mint2); disc(c, x + 6, y + 10, 1.5, I.butter2); disc(c, x + 10, y + 11, 1.5, I.wood3); },
  bighouse: (c, x, y) => { ICONS.house(c, x, y); sparkle(c, x + 14, y + 2, 2, I.butter1); },
};

export { textW };
