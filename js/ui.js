// Gränssnittets grund: tryck, rullning och knappar. Allt ritas om varje bildruta; varje knapp anmäler sin yta
// med hit(), och ett tryck går till den yta som anmäldes sist (överst). block() spärrar allt under en ruta.
import { V, PAL, rect, panel, icon, peg } from './gfx.js';
import { text, textW } from './font.js';
import { play } from './sound.js';
import { G } from './app.js';

// Apple: tryckytor minst 44 pt. En bildpunkt i spelet är 1,67 pt på iPhone, så minst 27 bildpunkter.
export const MIN_HIT = 27;

const P = { x: -1, y: -1, pressN: 0, down: false, sx: 0, sy: 0, moved: false, tap: null, scrollId: null, t0: 0 };
let hits = [], barrier = 0;
const scrolls = new Map();

export function initInput(cv) {
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (V.W / r.width), y: (e.clientY - r.top) * (V.H / r.height) }; };
  cv.addEventListener('pointerdown', (e) => { const p = pos(e); Object.assign(P, { x: p.x, y: p.y, sx: p.x, sy: p.y, down: true, moved: false, scrollId: null, t0: performance.now(), pressN: (P.pressN | 0) + 1 });
    for (const [id, s] of scrolls) if (s.live && p.x >= s.x && p.x < s.x + s.w && p.y >= s.y && p.y < s.y + s.h) { P.scrollId = id; s.v = 0; }
    try { cv.setPointerCapture(e.pointerId); } catch { /* ok */ } e.preventDefault(); });
  cv.addEventListener('pointermove', (e) => { if (!P.down) return; const p = pos(e), dy = p.y - P.y; P.x = p.x; P.y = p.y;
    if (Math.abs(p.x - P.sx) + Math.abs(p.y - P.sy) > 5) P.moved = true;
    const s = P.scrollId && scrolls.get(P.scrollId);
    if (s && P.moved) { s.off -= dy; s.v = -dy; } });
  const up = () => { if (!P.down) return; P.down = false; if (!P.moved) P.tap = { x: P.x, y: P.y }; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { P.down = false; });
}
export const pointer = P;
export function begin() { hits = []; barrier = 0; for (const s of scrolls.values()) s.live = false; }
// anmäl en tryckyta. → true om fingret hålls nere på den just nu (för nedtryckt utseende)
export function hit(x, y, w, h, fn, o = {}) {
  hits.push({ x, y, w, h, fn, clip: clipStack[clipStack.length - 1] || null, quiet: o.quiet });
  return P.down && !P.moved && inside(P.x, P.y, x, y, w, h);
}
const inside = (px, py, x, y, w, h) => px >= x && px < x + w && py >= y && py < y + h;
export function block() { barrier = hits.length; }
export function end() {
  const tp = P.tap; P.tap = null;
  if (window.__prov && window.__tl) window.__tl.hits = hits.slice(barrier).map((h) => ({ x: h.x, y: h.y, w: h.w, h: h.h }));
  if (!tp) return;
  for (let i = hits.length - 1; i >= barrier; i--) {
    const h = hits[i];
    if (!inside(tp.x, tp.y, h.x, h.y, h.w, h.h)) continue;
    if (h.clip && !inside(tp.x, tp.y, h.clip.x, h.clip.y, h.clip.w, h.clip.h)) continue;
    if (!h.quiet) play('klick');
    h.fn?.(tp);
    return;
  }
}
// rullyta: → förskjutning i y. Anropa endScroll() efteråt.
const clipStack = [];
export function scroll(c, id, x, y, w, h, contentH) {
  let s = scrolls.get(id);
  if (!s) { s = { off: 0, v: 0 }; scrolls.set(id, s); }
  Object.assign(s, { x, y, w, h, live: true });
  const max = Math.max(0, contentH - h);
  if (!(P.down && P.scrollId === id)) { s.off += s.v; s.v *= 0.92; if (Math.abs(s.v) < 0.1) s.v = 0; }
  s.off = Math.max(0, Math.min(max, s.off));
  c.save(); c.beginPath(); c.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.clip();
  clipStack.push({ x, y, w, h });
  if (max > 0) { const bh = Math.max(8, Math.round(h * h / contentH)); rect(c, x + w - 2, y + Math.round((h - bh) * s.off / max), 2, bh, 'rgba(47,122,140,0.7)'); }
  return Math.round(s.off);
}
export function endScroll(c) { clipStack.pop(); c.restore(); }
export function resetScroll(id) { scrolls.delete(id); }
export function scrollTo(id, off) { const s = scrolls.get(id) || { off: 0, v: 0 }; s.off = off; scrolls.set(id, s); }

// Knapparna är kakelplattor med fogkant och en lödderglans i hörnet, i pensionatets färger:
// coral (huvudknapp), sea (havsblå), mint, butter (smörgul), card (tvättlapp), dark (låst/kväll).
// Äldre namn från mallen (lamp, brass, wood, cream, green) pekar på de nya.
// o: { kind, icon, disabled, dot }
const KINDS = {
  coral: { top: PAL.coral0, mid: PAL.coral1, low: PAL.coral2, edge: PAL.coral3, ink: PAL.ink0 },
  sea: { top: PAL.sea4, mid: PAL.sea3, low: PAL.sea2, edge: PAL.sea0, ink: PAL.ink0 },
  mint: { top: PAL.mint0, mid: PAL.mint1, low: PAL.mint2, edge: PAL.mint4, ink: PAL.ink0 },
  butter: { top: PAL.butter0, mid: PAL.butter1, low: PAL.butter2, edge: PAL.butter4, ink: PAL.ink0 },
  card: { top: PAL.white, mid: PAL.paper, low: PAL.cream2, edge: PAL.ink2, ink: PAL.ink1 },
  dark: { top: PAL.ink2, mid: PAL.ink1, low: PAL.ink0, edge: PAL.ink0, ink: PAL.ink4 },
};
const ALIAS = { lamp: 'coral', brass: 'sea', wood: 'butter', cream: 'card', green: 'mint' };
const kindOf = (k) => KINDS[ALIAS[k] || k] || KINDS.sea;
export function button(c, x, y, w, h, label, fn, o = {}) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = o.disabled ? KINDS.dark : kindOf(o.kind || 'sea');
  const hh = Math.max(h + 2, MIN_HIT), hy = y - 2 - Math.floor((hh - h - 2) / 2);
  const down = hit(x, hy, w, hh, o.disabled ? o.onDisabled || null : fn, { quiet: o.quiet || (o.disabled && !o.onDisabled) }) && !o.disabled;
  const dy = down ? 1 : 0;
  rect(c, x + 2, y + h - 1, w - 3, 2, 'rgba(10,20,30,0.4)');
  rect(c, x + 2, y + dy, w - 4, h - 1, K.edge); rect(c, x + 1, y + 1 + dy, w - 2, h - 3, K.edge); rect(c, x, y + 2 + dy, w, h - 5, K.edge);
  rect(c, x + 2, y + 1 + dy, w - 4, h - 3, K.mid); rect(c, x + 1, y + 2 + dy, w - 2, h - 5, K.mid);
  rect(c, x + 1, y + h - 5 + dy, w - 2, 2, K.low); rect(c, x + 2, y + h - 3 + dy, w - 4, 1, K.low);
  rect(c, x + 3, y + 1 + dy, w - 6, 1, K.top);
  // lödderglans uppe till vänster
  if (h >= 16 && w >= 24 && !o.noShine) { rect(c, x + 3, y + 3 + dy, 2, 2, K.top); px(c, x + 6, y + 3 + dy, K.top); }
  const tw = textW(label) + (o.icon ? 18 : 0), tx = x + Math.round((w - tw) / 2), ty = y + Math.round((h - 9) / 2) + dy;
  if (o.icon) icon(c, o.icon, tx, y + Math.round((h - 17) / 2) + dy);
  text(c, label, tx + (o.icon ? 18 : 0), ty, { color: o.disabled ? PAL.ink4 : K.ink });
  if (o.dot) dot(c, x + w - 5, y - 2);
}
export function dot(c, x, y) { rect(c, x, y, 6, 6, PAL.ink0); rect(c, x + 1, y + 1, 4, 4, PAL.coral2); rect(c, x + 1, y + 1, 2, 1, PAL.coral0); }
function px(c, x, y, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); }
// rund ikonknapp: en lödderbubbla
export function iconButton(c, x, y, name, fn, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const s = o.size || 22, hs = Math.max(s + 6, MIN_HIT), ho = Math.floor((hs - s) / 2), down = hit(x - ho, y - ho, hs, hs, fn), dy = down ? 1 : 0;
  const fill = o.on ? PAL.coral1 : o.kind === 'mint' ? PAL.mint1 : PAL.sea4, hi = o.on ? PAL.coral0 : PAL.sea5, lo = o.on ? PAL.coral2 : PAL.sea3;
  rect(c, x + 3, y + dy, s - 6, s, PAL.ink0); rect(c, x + 1, y + 2 + dy, s - 2, s - 4, PAL.ink0); rect(c, x, y + 3 + dy, s, s - 6, PAL.ink0); rect(c, x + 2, y + 1 + dy, s - 4, s - 2, PAL.ink0);
  rect(c, x + 3, y + 1 + dy, s - 6, s - 2, fill); rect(c, x + 1, y + 3 + dy, s - 2, s - 6, fill); rect(c, x + 2, y + 2 + dy, s - 4, s - 4, fill);
  rect(c, x + 3, y + 2 + dy, 2, 2, hi); rect(c, x + 3, y + s - 3 + dy, s - 6, 1, lo);
  icon(c, name, x + ((s - 16) >> 1), y + ((s - 16) >> 1) + dy);
  if (o.dot) dot(c, x + s - 5, y - 2);
  if (o.badge != null) { const tw = textW(String(o.badge)); rect(c, x + s - tw - 3, y + s - 9, tw + 4, 9, PAL.ink0); text(c, String(o.badge), x + s - tw - 1, y + s - 8, { color: PAL.butter1 }); }
}
// mörk slöja + en tvättlapp som hänger på två klädnypor. → { x, y, w, h } för innehållet
let mKey = null, mKey2 = null, mT = 0;
const swing = (k) => (k >= 1 ? 0 : -26 * Math.cos(k * Math.PI * 1.5) * (1 - k));   // fälls ner, gungar en gång, stannar
export function modal(c, w, h, title, onClose, kind = 'card') {
  if (G.modal !== mKey || G.mdata !== mKey2) { mKey = G.modal; mKey2 = G.mdata; mT = G.t; }
  const mk = Math.min(1, (G.t - mT) / 0.3), sy = Math.round(swing(mk));
  rect(c, 0, 0, V.W, V.H, `rgba(12,26,36,${(0.72 * Math.min(1, mk * 2.5)).toFixed(3)})`);
  block();
  hit(0, 0, V.W, V.H, onClose || null, { quiet: true });
  w = Math.min(w, V.cw - 8); h = Math.min(h, V.H - V.top - V.bot - 20);
  const x = Math.round((V.W - w) / 2), y = Math.round(V.top + 4 + (V.H - V.top - V.bot - h) / 2) + sy;
  hit(x, y, w, h, null, { quiet: true });
  // tvättlina
  rect(c, x - 6, y - 4 - sy, w + 12, 1, PAL.cream3);
  panel(c, x, y, w, h, kind);
  if (kind === 'card') { for (let i = 0; i < w - 8; i += 6) rect(c, x + 4 + i, y + h - 5, 3, 1, PAL.cream2); }
  peg(c, x + 10, y - 8); peg(c, x + w - 14, y - 8);
  if (title) {
    const tw = textW(title) + 16, tx = Math.round(V.W / 2 - tw / 2);
    rect(c, tx, y - 7, tw, 15, PAL.ink0); rect(c, tx + 1, y - 6, tw - 2, 13, PAL.sea3); rect(c, tx + 1, y - 6, tw - 2, 1, PAL.sea5); rect(c, tx + 1, y + 6, tw - 2, 1, PAL.sea2);
    text(c, title, V.W / 2, y - 3, { align: 'c', color: PAL.ink0 });
  }
  if (onClose) iconButton(c, x + w - 14, y - 9, 'close', onClose, { size: 18, on: true });
  return { x: x + 8, y: y + 14, w: w - 16, h: h - 20 };
}
