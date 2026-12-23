// Husvyn: Sudsbury House i genomskärning, som ett dockskåp. Varje rum syns som det ser ut just nu: klart och inrett,
// stökigt efter gästerna, halvstädat, nästa att öppna (med pris) eller låst. Hyran från gästerna hämtas här.
import { V, PAL as P, rect, disc, sparkle, icon, panel } from './gfx.js';
import { text, textW } from './font.js';
import { button, hit, scroll, endScroll, scrollTo } from './ui.js';
import { G, say1, flyCoins, coinTarget } from './app.js';
import { L } from './i18n.js';
import { play } from './sound.js';
import { ROOMS } from './data.js';
import { S, nextRoom, canOpen, openRoom, decorOf, rentDue, collectRent, curJob, today, wishOf } from './state.js';
import { heart } from './room.js';
import { drawRoom, cat, small, RW, RH } from './scene.js';
import { houseArt, boatSprite, SKY_TOP, SEA_DEEP } from './house-art.js';
import { lage as handelseLage } from './handelse.js';

// var rummen sitter: [kolumn, våning] (våning 0 = bottenvåningen)
const POS = { hall: [0, 0], kitchen: [1, 0], living: [0, 1], garden: [1, 1], bath: [0, 2], guest: [1, 2], library: [0, 3], attic: [1, 3] };
const thumbs = new Map();
function thumb(id, state) {
  const d = decorOf(id), key = id + state + JSON.stringify(d) + (state === 'locked' ? 0 : Math.floor(G.t) % 4);
  let e = thumbs.get(id);
  if (e && e.key === key) return e.cv;
  if (!e) { e = { cv: document.createElement('canvas') }; e.cv.width = RW; e.cv.height = RH; thumbs.set(id, e); }
  const c = e.cv.getContext('2d'); c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, RW, RH);
  drawRoom(c, id, 0, 0, { decor: state === 'done' || state === 'mess' ? d : {}, t: G.t, broken: state === 'done' || state === 'mess' ? new Set() : new Set([0, 1, 2]) });
  e.key = key; e.n = (e.n | 0) + 1;
  return e.cv;
}

export function drawHouse(c) {
  const top = V.top + 26, bot = V.H - V.bot - 33, x0 = V.cx + 6, w = V.cw - 12;
  const cw = Math.floor((w - 18) / 2), ch = Math.round(cw * RH / RW * 0.8), floorH = ch + 18;
  const rentH = 30, roofH = 60, hx = x0, hw = w, m = Math.floor((hw - 2 * cw - 6) / 2);
  // innehållets koordinater: y 0 = hyrespanelen; taket, fyra våningar, sedan trädgården, stranden och havet
  const RY = rentH + 2, FY0 = RY + roofH, GY = FY0 + 4 * floorH + 6, SY = GY + 92, contentH = SY + floorH + 34;
  rect(c, 0, top, V.W, bot - top, SKY_TOP);
  const off = scroll(c, 'house', 0, top, V.W, bot - top, contentH);
  const oy = top + 4 - off, t = G.t;
  const nr = nextRoom();
  const sign = 'SUDSBURY HOUSE';
  const rooms = ROOMS.map((r) => {
    const st = S.rooms[r.id], state = st.done ? (st.mess ? 'mess' : 'done') : st.open ? 'open' : r === nr ? 'next' : 'locked';
    if (r.outside) { const col = r.id === 'beach' ? 0 : 1; return { r, st, state, col, fl: -1, x: hx + m + col * (cw + 6), y: SY + 22, outside: true }; }
    const [col, fl] = POS[r.id];
    return { r, st, state, col, fl, x: hx + m + col * (cw + 6), y: FY0 + (3 - fl) * floorH + 4 };
  });
  const art = houseArt({ W: V.W, hx, hw, cw, ch, floorH, RY, FY0, GY, signW: textW(sign) + 16, rooms: rooms.filter((o) => !o.outside).map((o) => ({ x: o.x, y: o.y, st: o.state === 'locked' ? 'L' : o.state === 'next' ? 'N' : 'O', v: o.col + o.fl * 2, pw: o.state === 'next' ? 0 : textW(L(o.r.name)) + 10 })) });
  c.drawImage(art.cv, 0, oy);
  if (oy + art.H < bot) rect(c, 0, oy + art.H, V.W, bot - oy - art.H, SEA_DEEP);
  // bryggan vid havet med Strandboden och fyren (s7)
  { const py = oy + SY, ph = floorH + 30;
    rect(c, 0, py, V.W, ph, SEA_DEEP);
    for (let i = 0; i < 9; i++) { const k = (t * 0.5 + i * 0.29) % 1; if (k < 0.3) rect(c, (i * 47 + 13) % V.W, py + 6 + ((i * 31) % (ph - 10)), 3, 1, P.sea5); }
    rect(c, hx + 4, py + ch + 30, hw - 8, 6, P.wood1); rect(c, hx + 4, py + ch + 30, hw - 8, 1, P.wood0); for (let xx = hx + 8; xx < hx + hw - 6; xx += 10) rect(c, xx, py + ch + 36, 2, 6, P.wood2);
    text(c, L(['By the sea', 'Vid havet']), hx + 6, py + 2, { color: P.paper, outline: P.ink0 });
    for (const o of rooms) if (o.outside) {
      const rx = o.x, ry = oy + o.y;
      if (o.r.id === 'beach') { for (let j = 0; j < 8; j++) rect(c, rx - 2 + j, ry - 8 + j, cw + 4 - j * 2, 1, j % 2 ? P.coral1 : P.paper); }
      else { rect(c, rx + cw / 2 - 9, ry - 12, 18, 12, P.paper); rect(c, rx + cw / 2 - 9, ry - 8, 18, 4, P.coral1); rect(c, rx + cw / 2 - 5, ry - 16, 10, 4, P.butter1); if (Math.sin(t * 2) > 0) rect(c, rx + cw / 2 - 30, ry - 15, 22, 1, P.butter0); }
      rect(c, rx - 2, ry - 1, cw + 4, ch + 2, P.ink0);
      if (o.state === 'locked' || o.state === 'next') rect(c, rx, ry, cw, ch, o.r.id === 'beach' ? P.sea2 : P.grey2);
    } }
  // måsar och röken ur skorstenen
  for (let i = 0; i < 3; i++) {
    const gx = ((t * (7 + i * 2) + i * 97) % (V.W + 40)) - 20, gy = oy + RY + 6 + i * 9 + Math.sin(t * 0.9 + i * 2) * 3, up = (Math.floor(t * 3.2 + i * 1.3) & 1) === 0;
    const col = i === 1 ? P.ink3 : P.ink2;
    rect(c, gx - 3, gy + (up ? -1 : 0), 1, 1, col); rect(c, gx - 2, gy + (up ? -1 : -1), 1, 1, col); rect(c, gx - 1, gy, 1, 1, col); rect(c, gx, gy + 1, 1, 1, P.white);
    rect(c, gx + 1, gy, 1, 1, col); rect(c, gx + 2, gy - 1, 1, 1, col); rect(c, gx + 3, gy + (up ? -1 : 0), 1, 1, col);
  }
  c.save();
  for (let i = 0; i < 4; i++) {
    const k = (t * 0.35 + i / 4) % 1, sx = art.chim[0] + k * 14 + Math.sin(t * 1.3 + i) * 1.5, sy = oy + art.chim[1] - k * 18, r = 1.6 + k * 3.2;
    c.globalAlpha = (1 - k) * 0.9;
    disc(c, sx + 0.8, sy + 0.8, r, P.grey1); disc(c, sx, sy, r * 0.85, P.grey0);
  }
  c.restore();
  // hyran
  let y = oy;
  const due = rentDue();
  panel(c, x0, y, w, 26, due ? 'butter' : 'card');
  icon(c, 'guest', x0 + 6, y + 5);
  const guests = ROOMS.filter((r) => S.rooms[r.id].done).length;
  text(c, guests ? L(['{0} rooms with guests', '{0} rum med gäster'], guests) : L(['No guests yet', 'Inga gäster än'], guests), x0 + 26, y + 4, { color: P.ink1 });
  text(c, guests ? L(['Rent: {0} coins a day', 'Hyra: {0} mynt om dagen'], guests * 8) : L(['Finish the hall to let guests in.', 'Gör klart hallen så kommer gäster.']), x0 + 26, y + 14, { color: P.ink3 });
  if (due) button(c, x0 + w - 70, y + 3, 66, 20, '+' + due, () => { const n = collectRent(); if (n) { flyCoins(x0 + w - 37, y + 13, n, false); G.st8('hyra'); say1(L(['The guests paid {0} coins in rent.', 'Gästerna betalade {0} mynt i hyra.'], n)); } }, { kind: 'coral', icon: 'coin', dot: true });
  // händelsen (js/handelse.js): snö över huset och en skylt under hyran med målet
  const hl = handelseLage();
  if (hl) {
    for (let i = 0; i < 46; i++) {
      const sx = (i * 53.7 + Math.sin(t * 0.7 + i) * 6 + t * (3 + (i % 3))) % V.W, sy = top + ((i * 97.3 + t * (9 + (i % 4) * 3)) % (bot - top));
      rect(c, Math.round(sx), Math.round(sy), i % 5 ? 1 : 2, i % 5 ? 1 : 2, P.white);
    }
    const bw = Math.min(w, 176), bx = x0 + w - bw, by = y + 29;
    panel(c, bx, by, bw, 18, 'sea');
    const fx = bx + 9, fy = by + 9;   // snöflingan, 7×7 bildpunkter
    for (let k = -3; k <= 3; k++) { rect(c, fx + k, fy, 1, 1, P.white); rect(c, fx, fy + k, 1, 1, P.white); if (Math.abs(k) < 3) { rect(c, fx + k, fy + k, 1, 1, P.cream2); rect(c, fx + k, fy - k, 1, 1, P.cream2); } }
    const lab = hl.klar ? L(['Winter Tidy-Up done!', 'Vinterstädningen klar!']) : L(['Winter Tidy-Up {0}/{1}', 'Vinterstädningen {0}/{1}'], hl.n, hl.ev.mal);
    text(c, lab, bx + 18, by + 5, { color: P.white, shadow: P.sea1 });
    text(c, L(['{0} d', '{0} d'], hl.dagar), bx + bw - 6, by + 5, { align: 'r', color: P.cream2 });
    hit(bx, by, bw, 18, () => say1(L(['Winter Tidy-Up: +50% coins for every clean. Tidy {0} times before it ends for {1} coins and {2} soap bombs.', 'Vinterstädningen: +50 % mynt för varje städning. Städa {0} gånger innan den tar slut så får du {1} mynt och {2} lödderbomber.'], hl.ev.mal, hl.ev.gava?.coins || 0, hl.ev.gava?.soap || 0)));
  }
  // skylten på taket
  text(c, sign, Math.round(art.cx), oy + FY0 - 21, { align: 'c', color: P.sea1 });
  // rummen
  for (const { r, st, state, x, y: ry0 } of rooms) {
    const rx = x, ry = oy + ry0;
    if (state !== 'locked' && state !== 'next') {
      const im = thumb(r.id, state);
      c.save(); c.beginPath(); c.rect(rx, ry, cw, ch); c.clip();
      c.imageSmoothingEnabled = false;
      const sc = cw / RW; c.drawImage(small(im, cw, RH * sc, thumbs.get(r.id).n + ':'), rx, ry - Math.round((RH * sc - ch) * 0.35));
      if (state === 'open') { rect(c, rx, ry, cw, ch, 'rgba(95,81,58,0.35)'); }
      if (state === 'done') { for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3 + r.cost * 0.001) % 1; if (k < 0.3) sparkle(c, rx + 8 + ((i * 37 + r.cost) % (cw - 16)), ry + 6 + ((i * 23) % (ch - 12)), 1, P.white); } }
      c.restore();
    }
    // väggens djup: skugga inne i öppningen uppe och till vänster (ljuset från vänster)
    rect(c, rx, ry, cw, 1, 'rgba(42,28,30,0.45)'); rect(c, rx, ry + 1, cw, 1, 'rgba(42,28,30,0.28)'); rect(c, rx, ry + 2, cw, 1, 'rgba(42,28,30,0.12)');
    rect(c, rx, ry + 1, 1, ch - 1, 'rgba(42,28,30,0.3)'); rect(c, rx + 1, ry + 1, 1, ch - 1, 'rgba(42,28,30,0.14)');
    if (state === 'next') {
      for (let i = 0; i < 4; i++) { const k = (t * 0.25 + i / 4) % 1; rect(c, rx + 12 + ((i * 29) % (cw - 24)) + Math.sin(t + i) * 2, ry + ch - 30 - k * 30, 1, 1, k < 0.85 ? P.butter0 : P.butter1); }
      icon(c, 'lock', rx + cw / 2 - 8, ry + Math.max(3, ch - 56));
      text(c, L(r.name), rx + cw / 2, ry + ch - 38, { align: 'c', color: P.paper, outline: P.ink0 });
    } else if (state === 'locked') icon(c, 'lock', rx + cw / 2 - 8, ry + ch / 2 - 10);
    // namnskylt under rummet
    if (state !== 'next') text(c, L(r.name), rx + cw / 2, ry + ch + 5, { align: 'c', color: state === 'locked' ? P.ink3 : P.ink0 });
    if (state === 'done') for (let s = 0; s < 3; s++) text(c, s < st.stars ? '★' : '☆', rx + 4 + s * 8, ry + 3, { color: P.butter1, outline: P.ink0 });
    if (state === 'done') { const w = wishOf(r.id); if (w) { const bob = w.ok ? 0 : Math.round(Math.sin(t * 4 + r.cost) * 1.5); panel(c, rx + cw - 17, ry + 3 + bob, 14, 12, w.ok ? 'mint' : 'card'); heart(c, rx + cw - 14, ry + 6 + bob, w.ok ? P.coral1 : P.coral2); } }
    if (state === 'mess') { const bob = Math.round(Math.sin(t * 5) * 2); panel(c, rx + 4, ry + 4 + bob, cw - 8, 16, 'coral'); icon(c, 'broom', rx + 6, ry + 4 + bob); text(c, L(['Guests left!', 'Gäster åkte!']), rx + 24, ry + 8 + bob, { color: P.ink0 }); }
    if (state === 'open') { panel(c, rx + 4, ry + ch - 22, cw - 8, 18, 'mint'); text(c, curJob()?.room === r.id ? L(['Continue', 'Fortsätt']) : L(['Clean it!', 'Städa!']), rx + cw / 2, ry + ch - 17, { align: 'c', color: P.ink0 }); }
    if (state === 'next') button(c, rx + 6, ry + ch - 26, cw - 12, 22, String(r.cost), () => doOpen(rx + cw / 2, ry + Math.max(3, ch - 56) + 8), { kind: canOpen() ? 'coral' : 'dark', icon: 'coin', disabled: !canOpen(), onDisabled: () => { if (shortOffer(r)) return; play('fel'); say1(L(['{0} more coins needed. Guests pay rent every day, and quick cleans pay too.', '{0} mynt till behövs. Gästerna betalar hyra varje dag, och snabbstädningar ger också.'], r.cost - S.coins), 'bad'); } });
    hit(rx, ry, cw, state === 'next' ? ch - 28 : ch, () => tapRoom(r, state));
    if (opening && opening.id === r.id) drawOpening(c, rx, ry, cw, ch);
  }
  // havet: glitter och båten som guppar
  for (let i = 0; i < art.glints.length; i++) {
    const k = (t * 0.7 + i * 0.37) % 1; if (k > 0.3) continue;
    const [gx, gy] = art.glints[i], s = k < 0.1 || k > 0.2 ? 1 : 2;
    rect(c, gx - s + 1, oy + gy, s * 2 - 1, 1, P.white); if (s > 1) rect(c, gx, oy + gy - 1, 1, 3, P.sea5);
  }
  c.drawImage(boatSprite(), art.boat[0], oy + art.boat[1] + Math.round(Math.sin(t * 1.6) * 0.8));
  // Pip i trädgården
  cat(c, hx + hw / 2 + Math.sin(t * 0.4) * 30, oy + GY + 12, { t, face: Math.cos(t * 0.4) > 0 ? 1 : -1 });
  endScroll(c);
  if (!G.data?.scrolled) { G.data = { ...(G.data || {}), scrolled: 1 }; const tr = nr || ROOMS[0]; scrollTo('house', Math.max(0, tr.outside ? SY - 40 : rentH + roofH + (3 - POS[tr.id][1]) * floorH - 60)); }
}
// nytt rum öppnas (a3): mynten flyger till låset, låset faller, gardinen dras undan och kameran glider in i rummet
let opening = null;
function doOpen(lx, ly) {
  if (opening) return;
  const r = openRoom();
  if (!r) return;
  play('mynt'); G.st8('rum_oppnat_' + r.id);
  opening = { id: r.id, r, t: G.t, lx, ly, done: false };
}
function drawOpening(c, rx, ry, cw, ch) {
  const o = opening, k = G.t - o.t, to = coinTarget();
  hit(0, 0, V.W, V.H, null, { quiet: true });   // inget annat går att trycka på medan rummet öppnas
  // 0–0,5 s: mynten flyger från räknaren till låset
  if (k < 0.5) for (let i = 0; i < 6; i++) { const q = Math.max(0, Math.min(1, (k - i * 0.04) / 0.4)); if (q <= 0 || q >= 1) continue; const e = q * q * (3 - 2 * q); icon(c, 'coin', Math.round(to.x + (o.lx - to.x) * e - 8), Math.round(to.y + (o.ly - to.y) * e - Math.sin(q * Math.PI) * 24 - 8)); }
  // gardinen: två halvor som dras isär (0,6–1,2 s)
  const g = Math.max(0, Math.min(1, (k - 0.6) / 0.6)), half = Math.round((cw / 2) * (1 - g * g));
  if (half > 0) for (const [x, ww] of [[rx, half], [rx + cw - half, half]]) { rect(c, x, ry, ww, ch, P.coral2); for (let i = 2; i < ww; i += 5) rect(c, x + i, ry, 1, ch, P.coral3); rect(c, x, ry + ch - 3, ww, 3, P.butter2); }
  // låset hoppar till och faller (0,5–1,0 s)
  if (k < 1.1) { const f = Math.max(0, k - 0.5), lx = o.lx - 8 + Math.round(f * 20), ly = o.ly - 8 + Math.round(f * f * 300 - (k < 0.55 ? 3 : 0)); if (k >= 0.5 && !o.clink) { o.clink = 1; play('dorr'); } icon(c, 'lock', lx, ly, { alpha: k < 0.9 ? 1 : Math.max(0, 1 - (k - 0.9) * 5) }); }
  // 1,2–1,6 s: kameran glider in, rummets bild växer mot hela skärmen
  if (k > 1.2) {
    const z = Math.min(1, (k - 1.2) / 0.4), e = z * z, top = V.top + 26, bot = V.H - V.bot - 33;
    const x = rx + (0 - rx) * e, y = ry + (top - ry) * e, w = cw + (V.W - cw) * e, h = ch + (bot - top - ch) * e;
    rect(c, Math.round(x), Math.round(y), Math.round(w), Math.round(h), `rgba(42,60,72,${(0.6 * e).toFixed(2)})`);
  }
  if (k > 1.6 && !o.done) { o.done = true; const r = o.r; opening = null; G.onRoomOpened?.(r); }
}
// för lite mynt till nästa rum (p4): en gång om dagen visas rutan med gratisvägen och köpen, annars bara texten
function shortOffer(r) {
  if (S.shortDay === today()) return false;
  S.shortDay = today(); G.show('short', { id: r.id, need: r.cost - S.coins }); G.st8('erbjudande_visat_brist'); return true;
}
function tapRoom(r, state) {
  if (state === 'locked') { say1(L(['Open the rooms below first.', 'Öppna rummen före först.'])); return; }
  if (state === 'next') return;
  if (state === 'open') { G.startClean?.(r.id, false); return; }
  if (state === 'mess') { G.startClean?.(r.id, true); return; }
  G.show('roominfo', { id: r.id });
}
