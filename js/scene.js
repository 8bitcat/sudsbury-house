// Rummen i Sudsbury House, ritade i pixlar: vägg med tapet, golv med matta, möbler, taklampa och det som är trasigt.
// drawRoom(c, id, ox, oy, o) ritar rummet i rutan 216 × 196 med övre vänstra hörnet i (ox, oy).
// o: { decor: { wall, rug, lamp }, broken: Set med index på det som fortfarande är trasigt, t, w (ritbredd ≥ 216) }
import { PAL as P, rect, px, disc, ellipse, line, ball, glow, dither, sparkle } from './gfx.js';
import { ROOMS, ROOM_IDX } from './data.js';
import { ART } from './rooms/index.js';
import { ceilingLamp } from './rooms/kit.js';
import { Pix } from './pix.js';

export const RW = 216, RH = 196, WALL = 118;
const O = P.ink0;

// ---------- väggen ----------
function wallpaper(c, style, x, y, w, h) {
  if (!style) { // innan rummet har inretts: blekt och flagnande
    rect(c, x, y, w, h, '#b9ad97');
    for (let xx = x + 4; xx < x + w; xx += 14) rect(c, xx, y, 4, h, '#b0a38c');
    for (let i = 0; i < 6; i++) { const px2 = x + ((i * 53) % w), py = y + 20 + ((i * 37) % (h - 30)); rect(c, px2, py, 9, 6, '#cfc4ad'); rect(c, px2 + 2, py + 6, 6, 1, '#93876f'); }
    return;
  }
  if (style === 'cream') { rect(c, x, y, w, h, P.cream); for (let yy = y + 6; yy < y + h; yy += 12) for (let xx = x + ((yy / 12) % 2) * 8 + 4; xx < x + w; xx += 16) { px(c, xx, yy, P.cream3); px(c, xx + 1, yy + 1, P.cream2); } }
  else if (style === 'stripe') { rect(c, x, y, w, h, P.sea5); for (let xx = x; xx < x + w; xx += 12) { rect(c, xx, y, 4, h, P.sea4); rect(c, xx + 6, y, 1, h, P.paper); } }
  else if (style === 'rose') { rect(c, x, y, w, h, P.rose0); for (let yy = y + 8; yy < y + h; yy += 16) for (let xx = x + ((yy / 16) % 2) * 10 + 5; xx < x + w; xx += 20) { disc(c, xx, yy, 2.5, P.rose1); px(c, xx, yy, P.rose2); rect(c, xx + 3, yy + 2, 3, 1, P.mint2); } }
  else if (style === 'damask') { rect(c, x, y, w, h, P.sea1); for (let yy = y + 4; yy < y + h; yy += 18) for (let xx = x + ((yy / 18) % 2) * 11 + 4; xx < x + w; xx += 22) { rect(c, xx + 3, yy, 2, 10, P.butter3); rect(c, xx, yy + 3, 8, 2, P.butter3); px(c, xx + 4, yy - 1, P.butter2); disc(c, xx + 4, yy + 4, 1.5, P.butter2); } }
}
function floor(c, id, x, y, w, h) {
  const tiles = id === 'bath' || id === 'kitchen';
  if (tiles) {
    for (let yy = y; yy < y + h; yy += 8) for (let xx = x; xx < x + w; xx += 8) rect(c, xx, yy, 8, 8, (((xx - x) / 8 + (yy - y) / 8) % 2) ? (id === 'bath' ? P.sea5 : P.paper) : (id === 'bath' ? P.sea4 : P.grey1));
    for (let yy = y; yy < y + h; yy += 8) rect(c, x, yy, w, 1, 'rgba(0,0,0,0.08)');
    return;
  }
  const a = id === 'attic' ? P.wood2 : id === 'garden' ? P.grey0 : P.wood1, b = id === 'attic' ? P.wood3 : id === 'garden' ? P.grey1 : P.wood2;
  rect(c, x, y, w, h, a);
  for (let yy = y + 6, i = 0; yy < y + h; yy += 7, i++) { rect(c, x, yy, w, 1, b); for (let xx = x + ((i * 37) % 60); xx < x + w; xx += 60) rect(c, xx, yy - 6, 1, 6, b); }
}
function rug(c, style, cx, cy) {
  if (!style) return;
  if (style === 'rag') { ellipse(c, cx, cy, 46, 14, O); const cols = [P.coral1, P.sea3, P.butter1, P.mint1, P.coral0]; for (let i = 0; i < 5; i++) ellipse(c, cx, cy, 45 - i * 8, 13 - i * 2.4, cols[i]); }
  else if (style === 'runner') { rect(c, cx - 50, cy - 11, 100, 22, O); rect(c, cx - 49, cy - 10, 98, 20, P.sea2); rect(c, cx - 45, cy - 7, 90, 14, P.sea3); for (let xx = cx - 42; xx < cx + 42; xx += 8) rect(c, xx, cy - 2, 4, 4, P.paper); for (let i = 0; i < 12; i++) { rect(c, cx - 52, cy - 10 + i * 2, 2, 1, P.paper); rect(c, cx + 50, cy - 10 + i * 2, 2, 1, P.paper); } }
  else if (style === 'patch') { rect(c, cx - 48, cy - 12, 96, 24, O); const cols = [P.coral1, P.mint1, P.butter1, P.lav1, P.sea4, P.rose1]; for (let j = 0; j < 3; j++) for (let i = 0; i < 12; i++) rect(c, cx - 47 + i * 8, cy - 11 + j * 8, 8, 7, cols[(i + j * 2) % 6]); }
  else if (style === 'shell') { ellipse(c, cx, cy, 50, 15, O); ellipse(c, cx, cy, 49, 14, P.sea1); ellipse(c, cx, cy, 44, 11, P.butter1); ellipse(c, cx, cy, 40, 9, P.sea1); for (let i = -3; i <= 3; i++) { const sx = cx + i * 12; disc(c, sx, cy, 3, P.coral0); rect(c, sx - 1, cy + 2, 3, 1, P.butter2); } }
}

// ---------- taklampan ----------
function lamp(c, style, x, on, t) {
  const y = 0;
  rect(c, x, y, 1, 10, O);
  if (on) glow(c, x, y + 18, 46, P.butter0, 1.4);
  const lit = on ? P.butter0 : P.grey1;
  if (!style) { rect(c, x - 2, y + 10, 5, 3, P.grey2); ball(c, x, y + 16, 3, on ? P.butter0 : P.grey0); return; }
  if (style === 'shade') { for (let i = 0; i < 8; i++) rect(c, x - 5 - i, y + 10 + i, 11 + i * 2, 1, i === 0 || i === 7 ? O : P.paper); rect(c, x - 13, y + 18, 27, 1, O); disc(c, x, y + 20, 2, lit); }
  else if (style === 'lantern') { ball(c, x, y + 18, 8, P.coral0); for (let i = -6; i <= 6; i += 3) rect(c, x - 7, y + 18 + i, 15, 1, P.coral1); rect(c, x - 3, y + 9, 7, 2, O); if (on) disc(c, x, y + 18, 3, P.butter0); }
  else if (style === 'tulip') { for (const dx of [-9, 0, 9]) { line(c, x, y + 10, x + dx, y + 16, O); rect(c, x + dx - 3, y + 16, 7, 6, O); rect(c, x + dx - 2, y + 17, 5, 4, dx ? P.rose1 : P.butter1); px(c, x + dx, y + 22, lit); } }
  else if (style === 'chandelier') { rect(c, x - 12, y + 14, 25, 2, P.butter3); for (const dx of [-12, -6, 0, 6, 12]) { rect(c, x + dx, y + 16, 1, 4, P.butter3); rect(c, x + dx - 1, y + 10, 3, 4, P.paper); px(c, x + dx, y + 8, on ? P.butter1 : P.grey1); px(c, x + dx + ((t * 3 | 0) % 2), y + 21, P.sea5); } line(c, x, y + 10, x - 12, y + 14, P.butter3); line(c, x, y + 10, x + 12, y + 14, P.butter3); }
}

// ---------- fönster mot havet ----------
function seaWindow(c, x, y, w, h, t, o = {}) {
  rect(c, x - 2, y - 2, w + 4, h + 4, O); rect(c, x - 1, y - 1, w + 2, h + 2, P.paper);
  const sky = Math.round(h * 0.55);
  rect(c, x, y, w, sky, P.sea4); rect(c, x, y, w, Math.round(sky / 3), P.sea5);
  disc(c, x + w - 9, y + 8, 4, P.butter0);
  rect(c, x, y + sky, w, h - sky, P.sea2);
  for (let i = 0; i < 4; i++) { const wx = x + ((i * 17 + Math.floor(t * 6)) % Math.max(1, w - 6)); rect(c, wx, y + sky + 3 + i * 4, 5, 1, P.sea4); }
  rect(c, x + Math.round(w * 0.3), y + sky - 3, 8, 3, P.paper); rect(c, x + Math.round(w * 0.3) + 3, y + sky - 9, 1, 6, O); rect(c, x + Math.round(w * 0.3) + 4, y + sky - 8, 3, 4, P.coral1);
  if (o.crack) { line(c, x + w / 2 - 6, y + 4, x + w / 2 + 2, y + h / 2, P.white); line(c, x + w / 2 + 2, y + h / 2, x + w / 2 - 3, y + h - 4, P.white); line(c, x + w / 2 + 2, y + h / 2, x + w / 2 + 9, y + h / 2 + 5, P.white); }
  if (!o.noBars) { rect(c, x + Math.round(w / 2), y, 1, h, P.paper); rect(c, x, y + Math.round(h / 2), w, 1, P.paper); }
}

// ---------- det som kan vara trasigt ----------
function drawFix(c, k, x, y, broken, t, id) {
  switch (k) {
    case 'frame': {
      const tilt = broken ? 3 : 0;
      for (let i = 0; i < 20; i++) { const sh = Math.round((i - 10) * tilt / 10); rect(c, x - 13, y - 10 + i, 26, 1, i === 0 || i === 19 ? O : P.butter3); rect(c, x - 11 + sh, y - 10 + i, 1, 1, O); }
      for (let i = 2; i < 18; i++) { const sh = Math.round((i - 10) * tilt / 10); rect(c, x - 10 + sh, y - 10 + i, 20, 1, i < 11 ? P.sea4 : P.mint2); }
      if (!broken) { disc(c, x + 5, y - 4, 2, P.butter1); rect(c, x - 6, y + 2, 8, 2, P.mint3); }
      if (id === 'library' && !broken) rect(c, x - 3, y - 2, 6, 5, P.wood3);
      rect(c, x, y - 15, 1, 5, O);
      break;
    }
    case 'bulb': break;   // ritas av lampan
    case 'drawer': {
      rect(c, x - 10, y - 5, 20, 10, O); rect(c, x - 9, y - 4, 18, 8, P.wood1); rect(c, x - 2, y - 1, 4, 2, P.butter3);
      if (broken) { rect(c, x - 11, y + 4, 22, 5, O); rect(c, x - 10, y + 4, 20, 4, P.wood0); rect(c, x - 6, y + 2, 4, 3, P.paper); rect(c, x + 3, y + 1, 3, 4, P.coral1); }
      break;
    }
    case 'clock': {
      ball(c, x, y, 8, P.paper); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; px(c, x + Math.cos(a) * 6, y + Math.sin(a) * 6, P.ink3); }
      const a1 = broken ? 2.1 : t * 0.5, a2 = broken ? -0.9 : t * 0.05;
      line(c, x, y, x + Math.cos(a1) * 6, y + Math.sin(a1) * 6, O); line(c, x, y, x + Math.cos(a2) * 4, y + Math.sin(a2) * 4, P.coral3);
      break;
    }
    case 'plant': {
      rect(c, x - 7, y + 6, 14, 14, O); rect(c, x - 6, y + 7, 12, 12, P.coral2); rect(c, x - 8, y + 5, 16, 3, O); rect(c, x - 7, y + 6, 14, 1, P.coral1);
      if (broken) { for (const [dx, dy] of [[-6, 2], [5, 3], [-2, -3]]) { line(c, x, y + 5, x + dx, y + dy + 4, P.butter3, 2); disc(c, x + dx, y + dy + 5, 2, P.butter3); } }
      else { for (const [dx, dy] of [[-8, -6], [7, -8], [-3, -14], [3, -18], [-6, -20]]) { line(c, x, y + 5, x + dx, y + dy, P.mint3, 2); ellipse(c, x + dx, y + dy, 4, 2.5, P.mint2); } if (id === 'garden') { disc(c, x - 5, y - 10, 2, P.butter1); disc(c, x + 5, y - 14, 2, P.butter1); } }
      break;
    }
    case 'mirror': {
      ball(c, x, y, 14, P.sea4); disc(c, x, y, 12, broken ? P.grey0 : P.sea5);
      if (broken) dither(c, x - 10, y - 10, 20, 20, P.grey1, 8); else { line(c, x - 7, y - 3, x - 2, y - 8, P.white); line(c, x - 4, y + 1, x + 3, y - 6, P.white); }
      break;
    }
    case 'tap': {
      rect(c, x - 3, y - 10, 6, 4, O); rect(c, x - 2, y - 9, 4, 2, P.grey0); rect(c, x - 1, y - 6, 3, 4, P.grey1);
      if (broken) { const d = (t * 2) % 1; disc(c, x, y - 1 + d * 12, 1.5, P.sea3); }
      break;
    }
    case 'curtain': break;   // ritas med fönstret
    case 'window': break;
  }
}

// ---------- möblerna per rum ----------
function stairs(c, t) {
  for (let i = 0; i < 9; i++) { const sx = 150 + i * 8, sy = 118 - (i + 1) * 9; rect(c, sx, sy, 216 - sx, 9, O); rect(c, sx + 1, sy + 1, 216 - sx - 1, 3, P.wood0); rect(c, sx + 1, sy + 4, 216 - sx - 1, 5, P.wood2); }
  for (let i = 0; i < 9; i++) { const bx = 154 + i * 8, by = 118 - (i + 1) * 9; rect(c, bx, by - 22, 2, 22, P.wood3); }
  line(c, 150, 80, 216, 4, P.wood3, 3);
  void t;
}
const F = {
  hall(c, t) {
    // dörren med runt fönster
    rect(c, 86, 36, 44, 82, O); rect(c, 88, 38, 40, 80, P.wood2); rect(c, 92, 66, 14, 22, P.wood1); rect(c, 110, 66, 14, 22, P.wood1); rect(c, 92, 92, 14, 22, P.wood1); rect(c, 110, 92, 14, 22, P.wood1);
    ball(c, 108, 52, 9, P.sea4); rect(c, 100, 52, 17, 1, P.paper); rect(c, 108, 44, 1, 17, P.paper); disc(c, 122, 90, 2, P.butter2);
    stairs(c, t);
    // klädhängaren
    rect(c, 24, 30, 3, 88, O); rect(c, 25, 30, 1, 88, P.wood2); rect(c, 16, 34, 19, 3, O); rect(c, 18, 114, 15, 4, O);
    rect(c, 14, 36, 8, 30, O); rect(c, 15, 37, 6, 28, P.coral2); rect(c, 15, 37, 6, 4, P.coral3); rect(c, 29, 36, 6, 4, P.sea2);
    // konsolbord
    rect(c, 48, 92, 36, 4, O); rect(c, 49, 93, 34, 2, P.wood0); rect(c, 51, 96, 3, 22, O); rect(c, 78, 96, 3, 22, O);
    rect(c, 58, 82, 8, 10, O); rect(c, 59, 83, 6, 9, P.sea3); line(c, 62, 82, 59, 74, P.mint3, 2); line(c, 62, 82, 66, 75, P.mint2, 2); disc(c, 66, 74, 2, P.coral1);
    return { rug: [108, 160] };
  },
  kitchen(c, t) {
    seaWindow(c, 124, 24, 52, 44, t);
    // överskåp
    rect(c, 6, 18, 76, 34, O); for (let i = 0; i < 3; i++) { rect(c, 8 + i * 25, 20, 23, 30, P.mint1); rect(c, 10 + i * 25, 22, 19, 26, P.mint0); rect(c, 26 + i * 25, 33, 2, 4, P.butter3); }
    // bänken med spis och diskho
    rect(c, 0, 84, 160, 34, O); rect(c, 0, 86, 158, 32, P.mint1); rect(c, 0, 82, 162, 5, O); rect(c, 0, 83, 160, 3, P.paper);
    rect(c, 6, 90, 52, 26, P.grey2); rect(c, 8, 92, 48, 6, P.grey3); for (let i = 0; i < 4; i++) disc(c, 14 + i * 12, 95, 2, P.coral2); rect(c, 12, 100, 40, 14, O); rect(c, 13, 101, 38, 12, P.grey3); rect(c, 22, 103, 20, 1, P.grey1);
    rect(c, 64, 92, 26, 22, P.mint2); rect(c, 66, 94, 22, 18, P.mint1);
    rect(c, 100, 78, 40, 6, P.grey1); rect(c, 118, 68, 3, 12, P.grey2); rect(c, 118, 68, 9, 3, P.grey2);
    // kylen
    rect(c, 176, 34, 32, 84, O); rect(c, 177, 35, 30, 82, P.paper); rect(c, 177, 62, 30, 1, P.grey1); rect(c, 201, 44, 2, 12, P.grey2); rect(c, 201, 70, 2, 16, P.grey2); rect(c, 182, 40, 6, 6, P.coral1); rect(c, 190, 42, 5, 5, P.butter1);
    // bordet
    rect(c, 70, 148, 80, 6, O); rect(c, 71, 149, 78, 3, P.wood0); rect(c, 74, 154, 3, 30, O); rect(c, 143, 154, 3, 30, O); rect(c, 71, 152, 78, 2, P.coral1);
    for (const sx of [58, 152]) { rect(c, sx, 140, 10, 3, O); rect(c, sx + (sx < 100 ? 0 : 8), 128, 2, 40, O); rect(c, sx, 156, 10, 3, P.wood2); rect(c, sx, 159, 2, 18, O); rect(c, sx + 8, 159, 2, 18, O); }
    return { rug: null };
  },
  bath(c, t, br) {
    // kakel upp till halva väggen
    for (let yy = 66; yy < 118; yy += 8) for (let xx = 0; xx < 216; xx += 8) { rect(c, xx, yy, 8, 8, P.sea4); rect(c, xx, yy, 7, 7, ((xx + yy) / 8) % 2 ? P.sea5 : P.mint0); }
    rect(c, 0, 64, 216, 3, P.paper);
    seaWindow(c, 18, 18, 34, 32, t);
    // badkaret på tassar
    rect(c, 8, 96, 86, 30, O); rect(c, 10, 98, 82, 26, P.paper); rect(c, 6, 94, 90, 6, O); rect(c, 8, 95, 86, 3, P.paper); rect(c, 12, 100, 78, 3, P.sea4);
    for (const fx of [14, 82]) { rect(c, fx, 126, 6, 6, O); rect(c, fx + 1, 126, 4, 5, P.butter2); }
    rect(c, 84, 76, 3, 20, O); rect(c, 84, 76, 10, 3, O); disc(c, 92, 82, 3, P.grey1);
    for (let i = 0; i < 6; i++) disc(c, 22 + i * 12, 96, 3, P.white);
    // tvättställ
    rect(c, 134, 84, 32, 8, O); rect(c, 135, 85, 30, 5, P.paper); rect(c, 144, 92, 12, 26, O); rect(c, 145, 92, 10, 26, P.paper);
    // handduksstång
    rect(c, 188, 70, 20, 2, P.grey2); rect(c, 190, 72, 14, 22, O); rect(c, 191, 72, 12, 21, P.coral1); rect(c, 191, 80, 12, 2, P.paper);
    void br;
    return { rug: [108, 162] };
  },
  guest(c, t, br) {
    seaWindow(c, 22, 22, 42, 50, t);
    // gardinen (sned om den är trasig)
    const fallen = br.has('curtain');
    rect(c, 16, 18, 54, 3, O);
    if (fallen) { for (let i = 0; i < 46; i++) rect(c, 16 + Math.round(i * 0.18), 21 + i, 10 - Math.round(i * 0.1), 1, P.rose1); rect(c, 58, 20, 10, 4, P.rose1); }
    else { for (const cx2 of [16, 58]) { rect(c, cx2, 21, 12, 56, O); rect(c, cx2 + 1, 21, 10, 55, P.rose1); for (let yy = 26; yy < 76; yy += 6) rect(c, cx2 + 3, yy, 1, 4, P.rose2); } }
    // sängen
    rect(c, 120, 70, 84, 50, O); rect(c, 122, 72, 80, 46, P.wood1); rect(c, 126, 76, 72, 10, P.wood0);
    rect(c, 112, 104, 100, 40, O); rect(c, 114, 106, 96, 36, P.paper); rect(c, 114, 116, 96, 26, P.sea3); for (let xx = 118; xx < 208; xx += 10) rect(c, xx, 118, 5, 22, P.sea4);
    ellipse(c, 142, 108, 14, 5, P.paper); ellipse(c, 180, 108, 14, 5, P.paper); rect(c, 112, 142, 4, 8, O); rect(c, 206, 142, 4, 8, O);
    // nattduksbord
    rect(c, 88, 98, 22, 26, O); rect(c, 89, 99, 20, 24, P.wood2); rect(c, 92, 104, 14, 1, P.wood3); disc(c, 99, 110, 1, P.butter2);
    rect(c, 94, 88, 10, 10, O); rect(c, 95, 89, 8, 9, P.butter1);
    return { rug: [74, 166] };
  },
  living(c, t, br) {
    // öppna spisen
    rect(c, 86, 64, 44, 54, O); rect(c, 88, 66, 40, 52, P.coral3); for (let yy = 70; yy < 118; yy += 6) for (let xx = 88 + ((yy / 6) % 2) * 5; xx < 126; xx += 10) rect(c, xx, yy, 8, 4, P.coral2);
    rect(c, 82, 60, 52, 6, O); rect(c, 83, 61, 50, 4, P.wood0); rect(c, 98, 84, 20, 34, O); rect(c, 99, 85, 18, 33, P.ink1);
    if (!br.size) { for (let i = 0; i < 3; i++) { const f = Math.sin(t * 9 + i * 2) * 2; rect(c, 102 + i * 5, 104 - f, 4, 12 + f, P.coral1); rect(c, 103 + i * 5, 108 - f, 2, 8 + f, P.butter1); } glow(c, 108, 110, 26, P.coral1, 1.2); }
    rect(c, 100, 114, 16, 3, P.wood3);
    // golvuret
    rect(c, 182, 30, 20, 88, O); rect(c, 183, 31, 18, 86, P.wood2); rect(c, 186, 60, 12, 44, P.wood3); rect(c, 191, 64, 2, 24 + Math.round(Math.sin(t * 3)), P.butter2); disc(c, 192, 90 + Math.round(Math.sin(t * 3)), 3, P.butter2);
    // soffan
    rect(c, 28, 92, 58, 40, O); rect(c, 30, 94, 54, 22, P.sea2); rect(c, 30, 112, 54, 16, P.sea3); rect(c, 26, 104, 8, 26, O); rect(c, 27, 105, 6, 24, P.sea2); rect(c, 80, 104, 8, 26, O); rect(c, 81, 105, 6, 24, P.sea2);
    rect(c, 34, 98, 20, 14, P.sea4); rect(c, 58, 98, 20, 14, P.sea4); rect(c, 32, 132, 3, 4, O); rect(c, 80, 132, 3, 4, O);
    // fåtöljen
    rect(c, 140, 98, 36, 34, O); rect(c, 142, 100, 32, 30, P.butter2); rect(c, 138, 110, 6, 22, O); rect(c, 172, 110, 6, 22, O); rect(c, 146, 116, 24, 10, P.butter1);
    // soffbord
    ellipse(c, 108, 156, 24, 6, O); ellipse(c, 108, 155, 23, 5, P.wood0); rect(c, 92, 158, 3, 16, O); rect(c, 122, 158, 3, 16, O);
    return { rug: [108, 160] };
  },
  library(c, t) {
    const shelf = (x0, x1) => { rect(c, x0, 8, x1 - x0, 110, O); rect(c, x0 + 2, 10, x1 - x0 - 4, 108, P.wood2); const cols = [P.sea2, P.coral2, P.mint3, P.butter3, P.lav3, P.coral3, P.sea1];
      for (let yy = 12, r = 0; yy < 110; yy += 22, r++) { rect(c, x0 + 2, yy + 18, x1 - x0 - 4, 3, P.wood3); for (let xx = x0 + 4, k = r * 3; xx < x1 - 6; k++) { const bw = 3 + ((k * 7) % 3), bh = 12 + ((k * 5) % 6); rect(c, xx, yy + 18 - bh, bw, bh, cols[k % cols.length]); px(c, xx + 1, yy + 20 - bh, P.butter1); xx += bw + 1; } } };
    shelf(0, 62); shelf(154, 216);
    // skrivbord
    rect(c, 78, 96, 60, 6, O); rect(c, 79, 97, 58, 3, P.wood0); rect(c, 80, 102, 56, 16, P.wood2); rect(c, 80, 102, 1, 16, O); rect(c, 135, 102, 1, 16, O);
    rect(c, 84, 86, 8, 10, O); rect(c, 85, 87, 6, 9, P.butter1); rect(c, 120, 88, 12, 8, O); rect(c, 121, 89, 10, 6, P.paper);
    // jordglob
    rect(c, 66, 124, 12, 4, O); rect(c, 71, 114, 2, 10, O); ball(c, 72, 106, 7, P.sea3); rect(c, 68, 103, 5, 3, P.mint2); rect(c, 74, 108, 3, 2, P.mint2);
    // läsfåtölj
    rect(c, 150, 128, 40, 36, O); rect(c, 152, 130, 36, 18, P.coral2); rect(c, 152, 146, 36, 14, P.coral1); rect(c, 146, 138, 6, 26, O); rect(c, 188, 138, 6, 26, O);
    void t;
    return { rug: [100, 166] };
  },
  attic(c, t, br) {
    // takbjälkarna
    for (let yy = 0; yy < 70; yy++) { const k = Math.round((70 - yy) * 1.45); rect(c, 0, yy, Math.min(108, k), 1, yy % 9 === 0 ? P.wood4 : P.wood3); rect(c, 216 - Math.min(108, k), yy, Math.min(108, k), 1, yy % 9 === 0 ? P.wood4 : P.wood3); }
    line(c, 0, 70, 104, -1, P.wood4, 3); line(c, 216, 70, 112, -1, P.wood4, 3);
    // runt fönster
    const crack = br.has('window');
    disc(c, 56, 56, 15, O); c.save(); c.beginPath(); c.arc(56.5, 56.5, 13, 0, Math.PI * 2); c.clip(); seaWindow(c, 43, 43, 27, 27, t, { crack, noBars: true }); c.restore(); rect(c, 56, 42, 1, 28, P.paper); rect(c, 42, 56, 28, 1, P.paper);
    // lådor
    rect(c, 6, 90, 36, 28, O); rect(c, 7, 91, 34, 26, P.wood0); rect(c, 7, 100, 34, 2, P.butter2); rect(c, 12, 72, 26, 18, O); rect(c, 13, 73, 24, 16, P.wood0); rect(c, 22, 76, 6, 4, P.paper);
    // gunghäst
    line(c, 160, 132, 204, 132, O, 3); line(c, 166, 112, 162, 130, P.wood2, 2); line(c, 196, 112, 200, 130, P.wood2, 2); rect(c, 164, 104, 34, 12, O); rect(c, 165, 105, 32, 10, P.paper); rect(c, 192, 90, 10, 18, O); rect(c, 193, 91, 8, 16, P.paper); rect(c, 186, 92, 6, 12, P.coral2); px(c, 198, 95, O);
    // gammal spegel lutad mot väggen
    rect(c, 120, 74, 22, 44, O); rect(c, 122, 76, 18, 40, P.sea4); line(c, 125, 80, 131, 72 + 14, P.white);
    return { rug: [108, 162] };
  },
  garden(c, t, br) {
    // glasväggen
    rect(c, 0, 8, 216, 84, O);
    for (let i = 0; i < 4; i++) { const wx = 4 + i * 53; seaWindow(c, wx, 12, 49, 76, t, { crack: br.has('window') && i === 2 - 0 && false, noBars: true }); }
    if (br.has('window')) { line(c, 100, 20, 108, 44, P.white); line(c, 108, 44, 102, 70, P.white); line(c, 108, 44, 118, 52, P.white); }
    for (let i = 0; i <= 4; i++) rect(c, 2 + i * 53, 8, 3, 84, P.paper);
    rect(c, 0, 48, 216, 2, P.paper);
    // korgstolar och bord
    for (const cx2 of [64, 152]) { ellipse(c, cx2, 136, 16, 18, O); ellipse(c, cx2, 136, 15, 17, P.wood0); for (let yy = 122; yy < 152; yy += 4) rect(c, cx2 - 12, yy, 24, 1, P.wood1); rect(c, cx2 - 10, 140, 20, 6, P.coral1); }
    ellipse(c, 108, 140, 14, 5, O); ellipse(c, 108, 139, 13, 4, P.paper); rect(c, 107, 143, 3, 20, O);
    // vattenkanna
    rect(c, 96, 104, 12, 12, O); rect(c, 97, 105, 10, 10, P.mint2); line(c, 107, 108, 114, 102, P.mint3, 2);
    return { rug: [108, 172] };
  },
};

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
export function drawRoom(c, id, ox, oy, o = {}) {
  const art = ART[id];
  if (art && art.paint) return drawPainted(c, art, id, ox, oy, o);
  const t = o.t || 0, decor = o.decor || {}, broken = o.broken || new Set(), w = o.w || RW;
  const room = ROOMS[ROOM_IDX[id]], ex = Math.round((w - RW) / 2);
  c.save(); c.translate(Math.round(ox), Math.round(oy));
  c.beginPath(); c.rect(0, 0, w, RH); c.clip();
  // vägg och golv över hela bredden
  wallpaper(c, decor.wall, 0, 0, w, WALL);
  floor(c, id, 0, WALL, w, RH - WALL);
  rect(c, 0, WALL - 3, w, 4, O); rect(c, 0, WALL - 2, w, 2, P.paper);
  c.translate(ex, 0);
  const brokenKinds = new Set([...broken].map((i) => room.fixes[i]?.[0]));
  const r = F[id](c, t, brokenKinds) || {};
  if (r.rug) rug(c, decor.rug, r.rug[0], r.rug[1]);
  room.fixes.forEach(([k, x, y], i) => { if (k !== 'window' && k !== 'curtain' && k !== 'bulb') drawFix(c, k, x, y, broken.has(i), t, id); });
  const bulbI = room.fixes.findIndex((f) => f[0] === 'bulb');
  lamp(c, decor.lamp, 108, !(bulbI >= 0 && broken.has(bulbI)), t);
  if (o.sparkle) for (let i = 0; i < 8; i++) { const k = (t * 0.6 + i / 8) % 1; sparkle(c, 20 + ((i * 61) % 180), 20 + ((i * 43) % 150), k < 0.5 ? 2 : 1, i % 2 ? P.white : P.butter0); }
  c.restore();
}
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
