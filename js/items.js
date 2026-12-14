// Sakerna att plocka upp och ställena de ska till, ritade i koden. item(c, k, x, y) ritar saken med mitten i (x, y),
// ungefär 14 × 14 px. bin(c, id, x, y, w, h, o) ritar en korg/hylla/diskho som går att släppa saker i.
import { PAL as P, rect, px, disc, ellipse, line, ball } from './gfx.js';
import { Pix } from './pix.js';
import { SPR_A } from './sprites-a.js';
import { SPR_B } from './sprites-b.js';

const O = P.ink0;
const ITEM = {
  paper: (c, x, y) => { rect(c, x - 7, y - 4, 14, 9, O); rect(c, x - 6, y - 3, 12, 7, P.grey0); rect(c, x - 5, y - 2, 5, 3, P.grey2); for (let i = 0; i < 3; i++) rect(c, x + 1, y - 2 + i * 2, 4, 1, P.grey1); rect(c, x - 5, y + 2, 10, 1, P.grey1); },
  banana: (c, x, y) => { for (let i = -5; i <= 5; i++) { const yy = y + Math.round((i * i) / 9) - 2; rect(c, x + i, yy - 1, 1, 4, O); rect(c, x + i, yy, 1, 2, P.butter2); } rect(c, x - 6, y + 1, 2, 3, P.butter3); rect(c, x + 5, y + 1, 2, 3, P.wood3); rect(c, x - 2, y + 2, 4, 1, P.butter3); },
  can: (c, x, y) => { rect(c, x - 4, y - 6, 9, 13, O); rect(c, x - 3, y - 5, 7, 11, P.coral2); rect(c, x - 3, y - 1, 7, 3, P.paper); rect(c, x - 3, y - 5, 7, 1, P.grey0); rect(c, x - 2, y - 4, 1, 9, P.coral1); },
  core: (c, x, y) => { rect(c, x - 3, y - 6, 7, 3, O); rect(c, x - 2, y - 5, 5, 2, P.coral2); rect(c, x - 1, y - 3, 3, 6, O); rect(c, x, y - 3, 1, 6, P.butter0); rect(c, x - 3, y + 3, 7, 3, O); rect(c, x - 2, y + 3, 5, 2, P.coral2); rect(c, x, y - 8, 1, 2, P.wood3); },
  wrap: (c, x, y) => { ball(c, x, y, 5, P.paper); rect(c, x - 3, y - 1, 3, 1, P.grey1); rect(c, x + 1, y + 1, 3, 1, P.grey1); rect(c, x - 1, y - 4, 1, 3, P.grey1); px(c, x + 2, y - 2, P.grey2); },
  bottle: (c, x, y) => { rect(c, x - 3, y - 2, 7, 9, O); rect(c, x - 2, y - 1, 5, 7, P.mint2); rect(c, x - 1, y - 7, 3, 6, O); rect(c, x, y - 6, 1, 5, P.mint2); rect(c, x - 2, y + 1, 5, 3, P.paper); rect(c, x - 1, y - 8, 3, 2, P.coral2); },
  sock: (c, x, y) => { rect(c, x - 3, y - 7, 6, 10, O); rect(c, x - 2, y - 6, 4, 9, P.lav1); rect(c, x - 2, y - 6, 4, 2, P.coral1); rect(c, x - 3, y + 1, 9, 5, O); rect(c, x - 2, y + 2, 7, 3, P.lav1); rect(c, x + 3, y + 2, 2, 3, P.coral1); },
  shirt: (c, x, y) => { rect(c, x - 7, y - 5, 15, 5, O); rect(c, x - 4, y - 5, 9, 12, O); rect(c, x - 6, y - 4, 13, 3, P.sea3); rect(c, x - 3, y - 4, 7, 10, P.sea3); rect(c, x - 1, y - 5, 3, 2, P.paper); for (let i = 0; i < 3; i++) px(c, x, y - 2 + i * 3, P.paper); },
  towel: (c, x, y) => { rect(c, x - 7, y - 5, 15, 11, O); rect(c, x - 6, y - 4, 13, 9, P.coral1); rect(c, x - 6, y - 2, 13, 1, P.paper); rect(c, x - 6, y + 2, 13, 1, P.paper); rect(c, x - 6, y + 4, 13, 1, P.coral2); },
  scarf: (c, x, y) => { line(c, x - 6, y - 4, x + 5, y + 3, O, 5); line(c, x - 6, y - 4, x + 5, y + 3, P.mint2, 3); for (let i = 0; i < 3; i++) rect(c, x - 4 + i * 4, y - 3 + i * 2, 2, 2, P.paper); rect(c, x + 4, y + 4, 1, 3, P.mint3); rect(c, x + 6, y + 3, 1, 3, P.mint3); },
  book: (c, x, y) => { rect(c, x - 6, y - 5, 13, 11, O); rect(c, x - 5, y - 4, 11, 9, P.sea2); rect(c, x - 5, y - 4, 2, 9, P.sea1); rect(c, x - 1, y - 2, 5, 1, P.butter1); rect(c, x - 1, y, 4, 1, P.butter1); rect(c, x - 5, y + 4, 11, 1, P.paper); },
  cup: (c, x, y) => { rect(c, x - 5, y - 4, 9, 9, O); rect(c, x - 4, y - 3, 7, 7, P.paper); rect(c, x - 4, y - 3, 7, 2, P.wood2); rect(c, x + 4, y - 2, 3, 5, O); rect(c, x + 4, y - 1, 2, 3, P.paper); rect(c, x - 3, y + 1, 5, 1, P.sea3); rect(c, x - 6, y + 5, 12, 2, O); },
  plate: (c, x, y) => { ellipse(c, x, y, 7, 4, O); ellipse(c, x, y, 6, 3, P.paper); ellipse(c, x, y, 3, 1.5, P.sea4); rect(c, x - 2, y - 1, 2, 1, P.wood1); px(c, x + 2, y, P.coral1); },
  pan: (c, x, y) => { ball(c, x - 2, y, 5, P.grey3); disc(c, x - 2, y, 3, P.grey2); rect(c, x + 3, y - 1, 6, 3, O); rect(c, x + 4, y, 4, 1, P.wood2); rect(c, x - 4, y - 1, 2, 2, P.wood3); },
  duck: (c, x, y) => { ellipse(c, x, y + 2, 7, 4, O); ellipse(c, x, y + 2, 6, 3, P.butter1); ball(c, x - 3, y - 3, 3, P.butter1); rect(c, x - 9, y - 3, 3, 2, P.coral2); px(c, x - 3, y - 4, O); rect(c, x + 3, y + 1, 3, 1, P.butter2); },
  shoe: (c, x, y) => { rect(c, x - 4, y - 7, 6, 10, O); rect(c, x - 3, y - 6, 4, 9, P.wood2); rect(c, x - 4, y + 1, 11, 6, O); rect(c, x - 3, y + 2, 9, 3, P.wood2); rect(c, x - 4, y + 5, 11, 2, P.ink2); rect(c, x - 2, y - 4, 2, 1, P.butter2); rect(c, x - 2, y - 2, 2, 1, P.butter2); },
  umbrella: (c, x, y) => { for (let i = 0; i < 5; i++) rect(c, x - 2 - i, y - 7 + i, 5 + i * 2, 1, O); for (let i = 1; i < 5; i++) rect(c, x - 1 - i, y - 7 + i, 3 + i * 2, 1, i % 2 ? P.coral2 : P.coral1); rect(c, x - 7, y - 2, 15, 1, O); rect(c, x, y - 2, 1, 9, O); rect(c, x - 2, y + 6, 3, 1, O); rect(c, x - 2, y + 5, 1, 1, O); },
  letter: (c, x, y) => { rect(c, x - 7, y - 4, 14, 10, O); rect(c, x - 6, y - 3, 12, 8, P.cream); line(c, x - 6, y - 3, x, y + 1, P.cream3); line(c, x + 5, y - 3, x, y + 1, P.cream3); rect(c, x + 2, y - 2, 3, 3, P.coral2); },
  teddy: (c, x, y) => { ball(c, x - 4, y - 6, 2, P.wood1); ball(c, x + 4, y - 6, 2, P.wood1); ball(c, x, y - 3, 4, P.wood1); ball(c, x, y + 4, 4, P.wood1); rect(c, x - 2, y - 4, 1, 1, O); rect(c, x + 2, y - 4, 1, 1, O); rect(c, x - 1, y - 2, 3, 2, P.wood0); rect(c, x - 2, y + 3, 5, 3, P.wood0); },
  cushion: (c, x, y) => { rect(c, x - 7, y - 5, 15, 11, O); rect(c, x - 6, y - 4, 13, 9, P.rose1); rect(c, x - 6, y - 4, 13, 2, P.rose0); rect(c, x - 1, y - 1, 3, 3, P.rose2); px(c, x - 7, y - 5, P.rose2); px(c, x + 7, y + 5, P.rose2); },
  yarn: (c, x, y) => { ball(c, x, y, 5, P.coral1); line(c, x - 4, y - 2, x + 3, y + 4, P.coral2); line(c, x - 3, y + 3, x + 4, y - 3, P.coral2); line(c, x + 5, y + 3, x + 8, y + 6, P.coral2); },
  boat: (c, x, y) => { rect(c, x - 7, y + 1, 15, 5, O); rect(c, x - 6, y + 2, 13, 3, P.coral2); rect(c, x - 5, y + 5, 11, 1, O); rect(c, x, y - 8, 1, 10, O); for (let i = 0; i < 7; i++) rect(c, x + 1, y - 7 + i, 1 + Math.floor(i * 0.8), 1, P.paper); },
  map: (c, x, y) => { rect(c, x - 7, y - 5, 15, 11, O); rect(c, x - 6, y - 4, 13, 9, P.cream); rect(c, x - 6, y - 4, 4, 9, P.sea4); rect(c, x + 2, y - 2, 3, 3, P.mint2); line(c, x - 3, y + 3, x + 4, y - 2, P.coral2); px(c, x + 4, y - 2, P.coral3); },
  candle: (c, x, y) => { rect(c, x - 2, y - 3, 5, 10, O); rect(c, x - 1, y - 2, 3, 8, P.paper); rect(c, x, y - 6, 1, 3, O); rect(c, x - 1, y - 9, 3, 3, P.butter1); rect(c, x - 5, y + 6, 11, 2, O); rect(c, x - 4, y + 6, 9, 1, P.butter2); },
  hat: (c, x, y) => { ellipse(c, x, y + 3, 8, 3, O); ellipse(c, x, y + 3, 7, 2, P.butter1); rect(c, x - 4, y - 4, 9, 7, O); rect(c, x - 3, y - 3, 7, 6, P.butter1); rect(c, x - 3, y + 1, 7, 2, P.coral2); },
  leaf: (c, x, y) => { for (const [dx, dy, col] of [[-3, -2, P.butter3], [2, 1, P.wood1], [-1, 3, P.coral2]]) { ellipse(c, x + dx, y + dy, 4, 2.5, O); ellipse(c, x + dx, y + dy, 3, 1.5, col); } },
  pot: (c, x, y) => { rect(c, x - 5, y - 1, 11, 8, O); rect(c, x - 4, y, 9, 6, P.coral2); rect(c, x - 6, y - 2, 13, 3, O); rect(c, x - 5, y - 1, 11, 1, P.coral1); line(c, x, y - 2, x - 3, y - 7, P.mint3, 2); line(c, x + 1, y - 2, x + 4, y - 6, P.mint2, 2); },
  shell: (c, x, y) => { for (let i = 0; i < 5; i++) { const a = Math.PI + i * Math.PI / 4; line(c, x, y + 4, x + Math.cos(a) * 7, y + 4 + Math.sin(a) * 7, O, 3); line(c, x, y + 4, x + Math.cos(a) * 6, y + 4 + Math.sin(a) * 6, i % 2 ? P.coral0 : P.rose1, 1); } rect(c, x - 2, y + 4, 5, 2, P.rose2); },
  brush: (c, x, y) => { ellipse(c, x - 2, y - 2, 5, 4, O); ellipse(c, x - 2, y - 2, 4, 3, P.lav2); for (let i = 0; i < 4; i++) px(c, x - 4 + i * 2, y - 3 + (i % 2), P.lav0); line(c, x + 1, y + 1, x + 6, y + 6, O, 3); line(c, x + 1, y + 1, x + 6, y + 6, P.lav1, 1); },
  jar: (c, x, y) => { rect(c, x - 4, y - 4, 9, 11, O); rect(c, x - 3, y - 3, 7, 9, P.coral2); rect(c, x - 3, y - 3, 7, 2, P.rose0); rect(c, x - 4, y - 7, 9, 4, O); rect(c, x - 3, y - 6, 7, 2, P.paper); rect(c, x - 1, y, 3, 2, P.paper); },
};
// Nya stilen: sakerna målas per pixel i en 24 × 24-ruta (mitten 12, 12) i js/sprites-a.js och js/sprites-b.js,
// får en sel-out-kontur och sparas. Spegelvänd (f) för variation. Saker utan ny målning ritas som förut.
const SPR = { ...SPR_A, ...SPR_B }, CACHE = new Map();
export function sprite(k, f) {
  const key = k + (f ? '~' : ''); let cv = CACHE.get(key);
  if (!cv) {
    const P = new Pix(24, 24); SPR[k](P); P.outline(); cv = P.flush();
    if (f) { const m = document.createElement('canvas'); m.width = 24; m.height = 24; const g = m.getContext('2d'); g.translate(24, 0); g.scale(-1, 1); g.drawImage(cv, 0, 0); cv = m; }
    CACHE.set(key, cv);
  }
  return cv;
}
export function item(c, k, x, y, f) {
  if (SPR[k]) { c.drawImage(sprite(k, f), Math.round(x) - 12, Math.round(y) - 12); return; }
  (ITEM[k] || ITEM.wrap)(c, Math.round(x), Math.round(y));
}

// ---------- ställena (under rummet, ritade i spelets stil). o.hot = en sak hänger över, o.shake = fel ----------
export function bin(c, id, x, y, w, h, o = {}) {
  x = Math.round(x + (o.shake ? Math.round(Math.sin(o.shake * 40) * 2) : 0)); y = Math.round(y);
  const cx = x + w / 2, by = y + h;
  if (o.hot) { rect(c, x - 2, y - 2, w + 4, h + 4, P.butter1); }
  switch (id) {
    case 'trash': { // soppåse med knut
      ellipse(c, cx, by - 13, 16, 13, O); ellipse(c, cx, by - 13, 15, 12, P.ink2); ellipse(c, cx - 4, by - 17, 6, 5, P.ink3);
      rect(c, cx - 4, by - 30, 8, 6, O); rect(c, cx - 3, by - 29, 6, 4, P.ink2); rect(c, cx - 7, by - 33, 5, 4, O); rect(c, cx + 2, by - 33, 5, 4, O); rect(c, cx - 6, by - 32, 3, 2, P.ink3); rect(c, cx + 3, by - 32, 3, 2, P.ink3);
      break;
    }
    case 'laundry': { // flätad tvättkorg
      rect(c, cx - 17, by - 24, 34, 24, O); rect(c, cx - 16, by - 23, 32, 22, P.wood0);
      for (let yy = by - 21; yy < by - 2; yy += 4) for (let xx = cx - 16 + ((yy >> 2) % 2) * 3; xx < cx + 15; xx += 6) rect(c, xx, yy, 3, 2, P.wood1);
      rect(c, cx - 18, by - 26, 36, 4, O); rect(c, cx - 17, by - 25, 34, 2, P.wood1); rect(c, cx - 10, by - 30, 8, 5, P.sea3); rect(c, cx + 2, by - 29, 7, 4, P.coral1);
      break;
    }
    case 'box': { // pappkartong med lock
      rect(c, cx - 17, by - 24, 34, 24, O); rect(c, cx - 16, by - 23, 32, 22, P.wood0); rect(c, cx - 16, by - 23, 32, 3, P.butter2);
      rect(c, cx - 20, by - 29, 14, 7, O); rect(c, cx - 19, by - 28, 12, 5, P.wood0); rect(c, cx + 6, by - 29, 14, 7, O); rect(c, cx + 7, by - 28, 12, 5, P.wood0);
      rect(c, cx - 6, by - 14, 12, 6, P.paper); rect(c, cx - 4, by - 12, 8, 1, P.grey1);
      break;
    }
    case 'sink': { // diskho med kran och lödder
      rect(c, cx - 19, by - 18, 38, 18, O); rect(c, cx - 18, by - 17, 36, 16, P.grey0); rect(c, cx - 15, by - 15, 30, 10, P.sea2); rect(c, cx - 15, by - 15, 30, 2, P.sea1);
      rect(c, cx - 2, by - 30, 4, 14, O); rect(c, cx - 1, by - 29, 2, 12, P.grey1); rect(c, cx - 2, by - 30, 10, 4, O); rect(c, cx - 1, by - 29, 8, 2, P.grey1);
      for (let i = 0; i < 5; i++) disc(c, cx - 11 + i * 5, by - 15 + (i % 2), 2.5, P.white);
      break;
    }
    case 'shelf': case 'cabinet': { // hylla / skåp med böcker eller burkar
      rect(c, cx - 18, by - 30, 36, 30, O); rect(c, cx - 17, by - 29, 34, 28, id === 'shelf' ? P.wood1 : P.paper);
      rect(c, cx - 17, by - 16, 34, 2, id === 'shelf' ? P.wood3 : P.cream3);
      const cols = [P.sea2, P.coral2, P.mint2, P.butter2, P.lav2];
      for (let i = 0; i < 5; i++) { rect(c, cx - 15 + i * 4, by - 27 + (i % 2) * 2, 3, 11 - (i % 2) * 2, cols[i]); rect(c, cx + 2 + i * 3, by - 13 + (i % 3), 2, 11 - (i % 3), cols[(i + 2) % 5]); }
      if (id === 'cabinet') { rect(c, cx, by - 29, 1, 28, P.cream3); disc(c, cx - 3, by - 8, 1, P.butter3); disc(c, cx + 4, by - 8, 1, P.butter3); }
      break;
    }
    case 'chest': { // sjömanskista
      rect(c, cx - 19, by - 22, 38, 22, O); rect(c, cx - 18, by - 21, 36, 20, P.wood2); rect(c, cx - 18, by - 14, 36, 2, P.wood3);
      for (let yy = by - 28; yy < by - 22; yy++) { const k = Math.round(Math.sqrt(Math.max(0, 36 - (yy - by + 22) ** 2)) * 3); rect(c, cx - 19, yy, 38, 1, O); rect(c, cx - 17, yy + 1, 34, 1, P.wood1); void k; }
      rect(c, cx - 3, by - 16, 6, 6, O); rect(c, cx - 2, by - 15, 4, 4, P.butter2); rect(c, cx - 14, by - 21, 3, 20, P.butter3); rect(c, cx + 11, by - 21, 3, 20, P.butter3);
      break;
    }
    case 'compost': { // kompostlåda av trä
      rect(c, cx - 18, by - 24, 36, 24, O); rect(c, cx - 17, by - 23, 34, 22, P.wood2);
      for (let yy = by - 20; yy < by - 2; yy += 6) rect(c, cx - 17, yy, 34, 2, P.wood3);
      ellipse(c, cx, by - 24, 15, 4, P.grime2); ellipse(c, cx - 4, by - 25, 5, 2, P.mint3); ellipse(c, cx + 6, by - 25, 4, 2, P.butter3);
      break;
    }
  }
  if (o.ok) { for (let i = 0; i < 4; i++) disc(c, cx - 9 + i * 6, y + 2 - (o.ok * 8 + i) % 8, 1.5, P.white); }
}
