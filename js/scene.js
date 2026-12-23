// Rummen i Sudsbury House. Varje rum målas per pixel i js/rooms/<id>.js (Cafe Tycoons stil) och sparas som bild.
// drawRoom(c, id, ox, oy, o) ritar rummet i rutan 216 × 196 med övre vänstra hörnet i (ox, oy).
// o: { decor: { wall, rug, lamp }, broken: Set med index på det som fortfarande är trasigt, t, w (ritbredd ≥ 216) }
import { PAL as P, rect, px, ellipse, line, ball, sparkle } from './gfx.js';
import { ROOMS, ROOM_IDX } from './data.js';
import { ART } from './rooms/index.js';
import { ceilingLamp, potPlant, roomLight } from './rooms/kit.js';
import { Pix } from './pix.js';
import { drawPip } from './pip.js';

export const RW = 216, RH = 196, WALL = 118;
const O = P.ink0;

// Nya stilen: rummet målas per pixel en gång (js/rooms/<id>.js) och sparas; det som rör sig ritas ovanpå varje bild.
const CACHE = new Map();
function drawPainted(c, art, id, ox, oy, o) {
  const t = o.t || 0, decor = o.decor || {}, broken = o.broken || new Set(), w = o.w || RW;
  const room = ROOMS[ROOM_IDX[id]], ex = Math.round((w - RW) / 2);
  const kinds = new Set([...broken].map((i) => room.fixes[i]?.[0]));
  const bulbI = room.fixes.findIndex((f) => f[0] === 'bulb'), on = !(bulbI >= 0 && broken.has(bulbI));
  const k = { decor, broken: kinds, on };
  const key = [id, w, decor.wall || '', decor.rug || '', decor.lamp || '', decor.plant || '', [...kinds].sort().join(','), on].join('|');
  let cv = CACHE.get(key);
  if (!cv) {
    const Px = new Pix(w, RH, -ex, 0);
    art.paint(Px, k);
    if (art.lamp !== false) ceilingLamp(Px, decor.lamp, art.lampX ?? 108, on);
    if (decor.plant) potPlant(Px, decor.plant, art.plantX ?? RW - 16, art.plantY ?? RH - 8);
    roomLight(Px, art.sun, !!decor.wall);
    cv = Px.flush();
    if (CACHE.size > 30) CACHE.delete(CACHE.keys().next().value);
    CACHE.set(key, cv);
  }
  // ox = vänsterkanten på hela bredden; rummets x 0 hamnar ex in (samma som rumsrutan i room.js)
  c.drawImage(cv, Math.round(ox), Math.round(oy));
  c.save(); c.translate(Math.round(ox) + ex, Math.round(oy)); c.beginPath(); c.rect(-ex, 0, w, RH); c.clip();
  art.anim?.(c, t, k);
  if (o.sparkle) for (let i = 0; i < 8; i++) { const q = (t * 0.6 + i / 8) % 1; sparkle(c, 20 + ((i * 61) % 180), 20 + ((i * 43) % 150), q < 0.5 ? 2 : 1, i % 2 ? P.white : P.butter0); }
  c.restore();
}
// fönstret i hallen ligger i dörren; trasigt fönster i vinterträdgården och på vinden ritas av rummet
export function drawRoom(c, id, ox, oy, o = {}) { return drawPainted(c, ART[id], id, ox, oy, o); }
// var det trasiga sitter (för trycket): [x, y, r]
export function fixSpot(id, i) { const [k, x, y] = ROOMS[ROOM_IDX[id]].fixes[i]; return k === 'bulb' ? [x, 16, 12] : k === 'window' ? [x, y, 18] : k === 'curtain' ? [x, y + 14, 22] : [x, y, 14]; }

// ---------- katten Pip ----------
// målas per pixel i js/pip.js (gång, sittande, blink, glad) och sparas; här bara drawImage
export function cat(c, x, y, o = {}) { drawPip(c, x, y, o); }
export { RW as ROOM_W };
// samma sak för bilder som rör sig (husvyn): grafikkortet skalar, så ingen bild behöver läsas tillbaka. En liten soft-light-omgång ger kontrasten.
export function smallLive(im, w, h, key) {
  w = Math.round(w); h = Math.round(h); key += w + 'x' + h; let e = SMALL.get(im); if (e?.key === key) return e.cv;
  if (!e || e.cv.width !== w || e.cv.height !== h) { e = { cv: document.createElement('canvas') }; e.cv.width = w; e.cv.height = h; SMALL.set(im, e); }
  const g = e.cv.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(im, 0, 0, w, h);
  g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.3; g.drawImage(im, 0, 0, w, h); e.key = key; return e.cv;
}
// förminskad bild i skärmens egna bildpunkter (medelvärde av de punkter som slås ihop, sedan lite mer kontrast)
const SMALL = new WeakMap();
export function small(im, w, h, key = '') {
  w = Math.round(w); h = Math.round(h); key += w + 'x' + h; const e = SMALL.get(im); if (e?.key === key) return e.cv;
  const cv = e?.cv || document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true });
  const sw = im.width, sh = im.height, src = im.getContext('2d').getImageData(0, 0, sw, sh).data, out = g.createImageData(w, h), o = out.data;
  // först i sidled, sedan på höjden, med färdiga vikter: samma medelvärde men en bråkdel av arbetet
  const vikt = (a, b) => { const r = []; for (let k = 0; k < b; k++) { const p = k * a / b, q = (k + 1) * a / b, v = []; for (let n = Math.floor(p); n < q - 1e-9; n++) v.push(n, (Math.min(q, n + 1) - Math.max(p, n)) * b / a); r.push(v); } return r; };
  const vx = vikt(sw, w), vy = vikt(sh, h), mid = new Float32Array(w * sh * 3);
  for (let x = 0; x < w; x++) { const v = vx[x]; for (let y = 0; y < sh; y++) { let r = 0, gg = 0, b = 0; for (let k = 0; k < v.length; k += 2) { const n = (y * sw + v[k]) * 4, q = v[k + 1]; r += src[n] * q; gg += src[n + 1] * q; b += src[n + 2] * q; } const m = (y * w + x) * 3; mid[m] = r; mid[m + 1] = gg; mid[m + 2] = b; } }
  for (let y = 0; y < h; y++) { const v = vy[y]; for (let x = 0; x < w; x++) {
    let r = 0, gg = 0, b = 0; for (let k = 0; k < v.length; k += 2) { const m = (v[k] * w + x) * 3, q = v[k + 1]; r += mid[m] * q; gg += mid[m + 1] * q; b += mid[m + 2] * q; }
    const l = (r + gg + b) / 3, o1 = (y * w + x) * 4;
    o[o1] = ((l + (r - l) * 1.16) - 128) * 1.1 + 130; o[o1 + 1] = ((l + (gg - l) * 1.16) - 128) * 1.1 + 130; o[o1 + 2] = ((l + (b - l) * 1.16) - 128) * 1.1 + 130; o[o1 + 3] = 255;
  } }
  g.putImageData(out, 0, 0); SMALL.set(im, { key, cv }); return cv;
}
