// Husvyn: Sudsbury House i genomskärning, som ett dockskåp. Varje rum syns som det ser ut just nu: klart och inrett,
// stökigt efter gästerna, halvstädat, nästa att öppna (med pris) eller låst. Hyran från gästerna hämtas här.
import { V, PAL as P, rect, px, disc, glow, sparkle, icon, panel } from './gfx.js';
import { text, para, textW } from './font.js';
import { button, hit, scroll, endScroll, scrollTo } from './ui.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import { play } from './sound.js';
import { ROOMS } from './data.js';
import { S, nextRoom, canOpen, openRoom, decorOf, rentDue, collectRent, curJob } from './state.js';
import { drawRoom, cat, RW, RH } from './scene.js';

// var rummen sitter: [kolumn, våning] (våning 0 = bottenvåningen)
const POS = { hall: [0, 0], kitchen: [1, 0], living: [0, 1], garden: [1, 1], bath: [0, 2], guest: [1, 2], library: [0, 3], attic: [1, 3] };
const thumbs = new Map();
function thumb(id, state) {
  const d = decorOf(id), key = id + state + JSON.stringify(d) + (Math.floor(G.t * 2) % 4);
  let e = thumbs.get(id);
  if (e && e.key === key) return e.cv;
  if (!e) { e = { cv: document.createElement('canvas') }; e.cv.width = RW; e.cv.height = RH; thumbs.set(id, e); }
  const c = e.cv.getContext('2d'); c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, RW, RH);
  drawRoom(c, id, 0, 0, { decor: state === 'done' || state === 'mess' ? d : {}, t: G.t, broken: state === 'done' || state === 'mess' ? new Set() : new Set([0, 1, 2]) });
  e.key = key;
  return e.cv;
}

export function drawHouse(c) {
  const top = V.top + 26, bot = V.H - V.bot - 33, x0 = V.cx + 6, w = V.cw - 12;
  // himmel och hav
  rect(c, 0, top, V.W, bot - top, P.sea4); rect(c, 0, top, V.W, 40, P.sea5);
  const cw = Math.floor((w - 18) / 2), ch = Math.round(cw * RH / RW * 0.8), floorH = ch + 18;
  const rentH = 30, roofH = 46, contentH = rentH + roofH + 4 * floorH + 70;
  const off = scroll(c, 'house', 0, top, V.W, bot - top, contentH);
  let y = top + 4 - off;
  // hyran
  const due = rentDue();
  panel(c, x0, y, w, 26, due ? 'butter' : 'card');
  icon(c, 'guest', x0 + 6, y + 5);
  const guests = ROOMS.filter((r) => S.rooms[r.id].done).length;
  text(c, guests ? L(['{0} rooms with guests', '{0} rum med gäster'], guests) : L(['No guests yet', 'Inga gäster än'], guests), x0 + 26, y + 4, { color: P.ink1 });
  text(c, guests ? L(['Rent: {0} coins a day', 'Hyra: {0} mynt om dagen'], guests * 8) : L(['Finish the hall to let guests in.', 'Gör klart hallen så kommer gäster.']), x0 + 26, y + 14, { color: P.ink3 });
  if (due) button(c, x0 + w - 70, y + 3, 66, 20, '+' + due, () => { const n = collectRent(); if (n) { play('mynt'); G.st8('hyra'); say1(L(['The guests paid {0} coins in rent.', 'Gästerna betalade {0} mynt i hyra.'], n)); } }, { kind: 'coral', icon: 'coin', dot: true });
  y += rentH + 2;
  // taket
  const hx = x0 + 2, hw = w - 4, roofY = y;
  for (let i = 0; i < roofH - 6; i++) { const k = Math.round((roofH - 6 - i) * (hw / 2) / (roofH - 6)); rect(c, hx + k, roofY + i, hw - 2 * k, 1, i === 0 ? P.ink0 : i % 5 === 0 ? P.coral3 : P.coral2); }
  rect(c, hx - 4, roofY + roofH - 7, hw + 8, 4, P.ink0); rect(c, hx - 3, roofY + roofH - 6, hw + 6, 2, P.coral3);
  rect(c, hx + hw - 40, roofY + 8, 10, 22, P.ink0); rect(c, hx + hw - 39, roofY + 9, 8, 21, P.coral1); for (let i = 0; i < 3; i++) disc(c, hx + hw - 35 + i * 3, roofY + 4 - ((G.t * 8 + i * 5) % 14), 2 + i * 0.5, P.paper);
  const sign = 'SUDSBURY HOUSE';
  rect(c, V.W / 2 - textW(sign) / 2 - 5, roofY + roofH - 21, textW(sign) + 10, 12, P.ink0); rect(c, V.W / 2 - textW(sign) / 2 - 4, roofY + roofH - 20, textW(sign) + 8, 10, P.paper);
  text(c, sign, V.W / 2, roofY + roofH - 19, { align: 'c', color: P.sea1 });
  y += roofH;
  // fasaden: fyra våningar, översta överst
  rect(c, hx, y, hw, 4 * floorH + 6, P.ink0); rect(c, hx + 1, y, hw - 2, 4 * floorH + 5, P.cream);
  for (let yy = y + 3; yy < y + 4 * floorH; yy += 5) rect(c, hx + 1, yy, hw - 2, 1, P.cream2);
  const nr = nextRoom();
  for (const r of ROOMS) {
    const [col, fl] = POS[r.id], rx = hx + 6 + col * (cw + 6), ry = y + (3 - fl) * floorH + 4;
    const st = S.rooms[r.id];
    const state = st.done ? (st.mess ? 'mess' : 'done') : st.open ? 'open' : r === nr ? 'next' : 'locked';
    rect(c, rx - 1, ry - 1, cw + 2, ch + 2, P.ink0);
    if (state === 'locked' || state === 'next') {
      rect(c, rx, ry, cw, ch, state === 'next' ? P.ink2 : P.ink1);
      for (let k = 0; k < 6; k++) rect(c, rx + 4 + k * (cw - 8) / 6, ry + 4, 1, ch - 8, P.ink0);
      if (state === 'next') { icon(c, 'lock', rx + cw / 2 - 8, ry + Math.max(3, ch - 56)); text(c, L(r.name), rx + cw / 2, ry + ch - 38, { align: 'c', color: P.sea5 }); }
      else icon(c, 'lock', rx + cw / 2 - 8, ry + ch / 2 - 10);
    } else {
      const im = thumb(r.id, state);
      c.save(); c.beginPath(); c.rect(rx, ry, cw, ch); c.clip();
      c.imageSmoothingEnabled = false;
      const sc = cw / RW; c.drawImage(im, rx, ry - Math.round((RH * sc - ch) * 0.35), cw, Math.round(RH * sc));
      if (state === 'open') { rect(c, rx, ry, cw, ch, 'rgba(95,81,58,0.35)'); }
      if (state === 'done') { for (let i = 0; i < 3; i++) { const k = (G.t * 0.5 + i / 3 + r.cost * 0.001) % 1; if (k < 0.3) sparkle(c, rx + 8 + ((i * 37 + r.cost) % (cw - 16)), ry + 6 + ((i * 23) % (ch - 12)), 1, P.white); } }
      c.restore();
    }
    // namnskylt under rummet
    const lab = state === 'next' ? L(['Open · {0}', 'Öppna · {0}'], r.cost) : L(r.name);
    if (state !== 'next') text(c, lab, rx + cw / 2, ry + ch + 4, { align: 'c', color: state === 'locked' ? P.ink4 : P.ink1 });
    if (state === 'done') for (let s = 0; s < 3; s++) text(c, s < st.stars ? '★' : '☆', rx + 4 + s * 8, ry + 3, { color: P.butter1, outline: P.ink0 });
    if (state === 'mess') { const bob = Math.round(Math.sin(G.t * 5) * 2); panel(c, rx + 4, ry + 4 + bob, cw - 8, 16, 'coral'); icon(c, 'broom', rx + 6, ry + 4 + bob); text(c, L(['Guests left!', 'Gäster åkte!']), rx + 24, ry + 8 + bob, { color: P.ink0 }); }
    if (state === 'open') { panel(c, rx + 4, ry + ch - 22, cw - 8, 18, 'mint'); text(c, curJob()?.room === r.id ? L(['Continue', 'Fortsätt']) : L(['Clean it!', 'Städa!']), rx + cw / 2, ry + ch - 17, { align: 'c', color: P.ink0 }); }
    if (state === 'next') button(c, rx + 6, ry + ch - 26, cw - 12, 22, String(r.cost), () => doOpen(), { kind: canOpen() ? 'coral' : 'dark', icon: 'coin', disabled: !canOpen(), onDisabled: () => { play('fel'); say1(L(['{0} more coins needed. Guests pay rent every day, and quick cleans pay too.', '{0} mynt till behövs. Gästerna betalar hyra varje dag, och snabbstädningar ger också.'], r.cost - S.coins), 'bad'); } });
    hit(rx, ry, cw, state === 'next' ? ch - 28 : ch, () => tapRoom(r, state));
  }
  y += 4 * floorH + 6;
  // trädgården och havet nedanför
  rect(c, 0, y, V.W, 14, P.mint2); rect(c, 0, y + 14, V.W, 60, P.sea2);
  for (let i = 0; i < 6; i++) rect(c, ((i * 47 + G.t * 8) % V.W), y + 20 + i * 7, 10, 1, P.sea4);
  cat(c, hx + hw / 2 + Math.sin(G.t * 0.4) * 30, y + 12, { t: G.t, face: Math.cos(G.t * 0.4) > 0 ? 1 : -1 });
  endScroll(c);
  if (!G.data?.scrolled) { G.data = { ...(G.data || {}), scrolled: 1 }; const fl = POS[(nr || ROOMS[0]).id][1]; scrollTo('house', Math.max(0, rentH + roofH + (3 - fl) * floorH - 60)); }
  void px; void glow; void para;
}
function doOpen() {
  const r = openRoom();
  if (!r) return;
  play('dorr'); G.st8('rum_oppnat_' + r.id);
  G.onRoomOpened?.(r);
}
function tapRoom(r, state) {
  if (state === 'locked') { say1(L(['Open the rooms below first.', 'Öppna rummen före först.'])); return; }
  if (state === 'next') return;
  if (state === 'open') { G.startClean?.(r.id, false); return; }
  if (state === 'mess') { G.startClean?.(r.id, true); return; }
  G.show('roominfo', { id: r.id });
}
