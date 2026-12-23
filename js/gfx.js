// Ritytan och grafiken för Sudsbury House. Canvas i heltalsskala, logisk bredd 216–264 px, stående.
// Allt ritas i koden med pixlar – inga bildfiler behövs, så spelet startar direkt och utan nät.
// Formspråket: ett pensionat vid havet. Kakel med fogar, tvättlappar på klädnypor, lödderbubblor och havsljus.
import { text, textW } from './font.js';
import { ICON_ART, paintIcon } from './icons-art.js';

export const PAL = {
  ink0: '#2a1c1e', ink1: '#412d36', ink2: '#5c4652', ink3: '#79636c', ink4: '#a8979c',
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
  white: '#fff8ec', black: '#24161a',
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
// svagt vågmönster på överraden och flikraden
export function waves(c, x, y, w, h, col) {
  c.fillStyle = col;
  for (let j = 0, r = 0; j + 3 < h; j += 8, r++) for (let i = (r & 1) * 8 - 8; i < w; i += 16) for (const [dx, dy, l] of [[0, 2, 2], [2, 1, 2], [4, 0, 3], [7, 1, 2], [9, 2, 2]]) { const a = Math.max(0, i + dx), b = Math.min(w, i + dx + l); if (b > a) c.fillRect(x + a, y + j + dy, b - a, 1); }
}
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
const tileCv = new Map();
function tiles(w, h) {
  const key = w + 'x' + h; let k = tileCv.get(key); if (k) return k;
  if (tileCv.size > 12) tileCv.clear();
  k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'), N = 16;
  g.beginPath(); g.rect(1, 0, w - 2, h); g.rect(0, 1, w, h - 2); g.clip();
  rect(g, 0, 0, w, h, '#a3d6d8');
  const x0 = -Math.floor((N - (w % N)) / 2) % N;
  for (let r = 0; r * N < h; r++) for (let q = 0; x0 + q * N < w; q++) {
    const x = x0 + q * N, y = r * N, v = rnd(q * 31 + r * 97 + 5);
    rect(g, x, y, N - 1, N - 1, v > 0.8 ? '#c0e6e6' : v < 0.2 ? '#d2f0ee' : '#c8ecea');
    rect(g, x, y, N - 1, 1, '#e3f7f3'); rect(g, x, y, 1, N - 1, '#e3f7f3'); rect(g, x, y + N - 2, N - 1, 1, '#b2dddd'); rect(g, x + N - 2, y + 1, 1, N - 2, '#b2dddd');
    if (r > 0 && (q + r * 3) % 7 === 3) { // snäcka
      const cx = x + 7, cy = y + 5, m = '#9ccfd2'; rect(g, cx - 2, cy - 1, 5, 1, m); rect(g, cx - 3, cy, 7, 3, m); rect(g, cx - 2, cy + 3, 5, 1, m); rect(g, cx - 1, cy + 4, 3, 1, m); rect(g, cx - 1, cy, 1, 3, '#d8f2ef'); rect(g, cx + 1, cy, 1, 3, '#d8f2ef');
    }
  }
  tileCv.set(key, k); return k;
}
export function panel(c, x, y, w, h, kind = 'card') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = PANEL[kind] || PANEL.card;
  rect(c, x + 2, y + h, w - 2, 2, 'rgba(10,20,30,0.35)');
  rect(c, x + 2, y, w - 4, h, K.edge); rect(c, x + 1, y + 1, w - 2, h - 2, K.edge); rect(c, x, y + 2, w, h - 4, K.edge);
  rect(c, x + 2, y + 1, w - 4, h - 2, K.a); rect(c, x + 1, y + 2, w - 2, h - 4, K.a);
  if (kind === 'tile' && h > 64) c.drawImage(tiles(w - 2, h - 2), x + 1, y + 1);
  rect(c, x + 3, y + 1, w - 6, 1, K.hi); rect(c, x + 1, y + 3, 1, h - 6, K.hi);
  rect(c, x + 3, y + h - 2, w - 6, 1, K.lo);
}
// klädnypa (håller rubriken på en tvättlapp)
export function peg(c, x, y, col = PAL.wood1) { x = Math.round(x); y = Math.round(y); rect(c, x, y, 4, 11, PAL.ink0); rect(c, x + 1, y + 1, 2, 9, col); rect(c, x + 1, y + 1, 1, 9, PAL.wood0); rect(c, x, y + 5, 4, 1, PAL.grey1); }

// ---------- ikoner (16×16), målade pixel för pixel i js/icons-art.js och sparade per namn ----------
const iconCache = new Map();
let iconK = null;
export function icon(c, name, x, y, o = {}) {
  x = Math.round(x); y = Math.round(y);
  let k = iconCache.get(name);
  if (k === undefined) {
    iconK ??= Object.fromEntries(Object.entries(PAL).map(([n, v]) => [n, parseInt(v.slice(1), 16)]));
    k = paintIcon(name, iconK); iconCache.set(name, k);
  }
  if (k) {
    if (o.alpha != null) { c.save(); c.globalAlpha = o.alpha; c.drawImage(k, x - 1, y - 1); c.restore(); }
    else c.drawImage(k, x - 1, y - 1);
    return;
  }
  rect(c, x + 2, y + 2, 12, 12, PAL.ink3); text(c, String(name)[0].toUpperCase(), x + 8, y + 4, { align: 'c', color: PAL.butter1 });
}
export const ICONS = ICON_ART;

export { textW };
