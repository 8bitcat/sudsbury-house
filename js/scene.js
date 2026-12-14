// Rummen i Sudsbury House. Varje rum målas per pixel i js/rooms/<id>.js (Cafe Tycoons stil) och sparas som bild.
// drawRoom(c, id, ox, oy, o) ritar rummet i rutan 216 × 196 med övre vänstra hörnet i (ox, oy).
// o: { decor: { wall, rug, lamp }, broken: Set med index på det som fortfarande är trasigt, t, w (ritbredd ≥ 216) }
import { PAL as P, rect, px, ellipse, line, ball, sparkle } from './gfx.js';
import { ROOMS, ROOM_IDX } from './data.js';
import { ART } from './rooms/index.js';
import { ceilingLamp } from './rooms/kit.js';
import { Pix } from './pix.js';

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
  const key = [id, w, decor.wall || '', decor.rug || '', decor.lamp || '', [...kinds].sort().join(','), on].join('|');
  let cv = CACHE.get(key);
  if (!cv) {
    const Px = new Pix(w, RH, -ex, 0);
    art.paint(Px, k);
    if (art.lamp !== false) ceilingLamp(Px, decor.lamp, art.lampX ?? 108, on);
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
export function cat(c, x, y, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const t = o.t || 0, f = o.face || 1, sit = o.sit, blink = (t % 3.3) < 0.12;
  const tailA = Math.sin(t * 3) * 3;
  // svans
  line(c, x - 6 * f, y - 2, x - 10 * f, y - 8 + tailA, O, 3); line(c, x - 6 * f, y - 2, x - 10 * f, y - 8 + tailA, P.butter2, 1);
  // kropp
  if (sit) { ellipse(c, x, y - 4, 6, 5, O); ellipse(c, x, y - 4, 5, 4, P.butter2); }
  else { ellipse(c, x, y - 4, 8, 4, O); ellipse(c, x, y - 4, 7, 3, P.butter2); rect(c, x - 3, y - 5, 1, 3, P.butter3); rect(c, x, y - 6, 1, 3, P.butter3); const st = Math.floor(t * 8) % 2; rect(c, x - 5, y - 1, 2, 2 + st, O); rect(c, x + 4, y - 1, 2, 3 - st, O); }
  // huvud
  const hx = x + (sit ? 0 : 7 * f), hy = y - (sit ? 11 : 8);
  ball(c, hx, hy, 4, P.butter2);
  rect(c, hx - 4, hy - 6, 2, 3, O); rect(c, hx + 3, hy - 6, 2, 3, O); px(c, hx - 3, hy - 4, P.coral1); px(c, hx + 3, hy - 4, P.coral1);
  if (blink) { rect(c, hx - 2, hy - 1, 2, 1, O); rect(c, hx + 1, hy - 1, 2, 1, O); } else { rect(c, hx - 2, hy - 2, 1, 2, O); rect(c, hx + 2, hy - 2, 1, 2, O); }
  px(c, hx, hy + 1, P.coral2);
  if (o.happy) { sparkle(c, hx + 7, hy - 7, 2, P.butter0); }
}
export { RW as ROOM_W };
