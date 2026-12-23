// Städskärmen: ett rum i taget. Stegen är Plocka (dra sakerna till rätt ställe), Skrubba (gnugga bort damm, fläckar
// och spindelnät med rätt verktyg), Laga (tryck på det trasiga) och Inred (tapet, matta, lampa). Snabbstädningen
// när gäster har checkat ut är bara Plocka + Skrubba.
// Smutsen ligger i ett rutnät (3 × 3 px per ruta) och ritas på en egen canvas som bara ändras där fingret har varit.
import { V, PAL as P, rect, px, disc, glow, sparkle, bubble, icon, panel, BAYER } from './gfx.js';
import { text, para, textW, LINE } from './font.js';
import { button, hit, pointer, iconButton } from './ui.js';
import { G, say1, say, drawBubble, flyCoins } from './app.js';
import { L } from './i18n.js';
import { play, loopOn, loopOff } from './sound.js';
import { ROOMS, ROOM_IDX, BINS, ITEMS, FIXES, TOOLS, DIRT_NAME, SLOTS, STYLES, ROOM_PAY, QUICK_PAY, DAY_PAY } from './data.js';
import { stylesFor, checkWish, wishOf, nastaGast, gearOf, soapPart, stdTip, stdOf, stdCost, nextStd } from './state.js';
import { S, persist, startJob, finishJob, curJob, stars, roomOf, decorOf, setDecor, styleOwned, buyStyle, hasPro, hasSteam, hasStyles, unfinished, messy, nextRoom, doneRooms } from './state.js';
import { item, bin } from './items.js';
import { drawRoom, cat, fixSpot, RW, RH } from './scene.js';
import { Pix } from './pix.js';
import * as K from './rooms/kit.js';
import * as EV from './handelse.js';

const CELL = 3, GW = Math.ceil(RW / CELL), GH = Math.ceil(RH / CELL);
const rndf = (seed) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

// W: läget på skärmen (det som inte sparas)
export const W = { job: null, dirtType: null, dirtHp: null, total: 0, left: 0, layer: null, dirtyCells: [], tool: 'cloth', drag: null, lastPress: 0, lastP: null, fx: [], shake: {}, stageT: 0, bannerT: -9, fly: [], combo: { n: 0, t: -9 }, lostT: -9, preview: null, before: null, cat: { x: 60, y: 176, tx: 60, face: 1, sit: 0, t: 0 }, wrongT: -9, scrubT: 0, slot: 'wall', box: null, idleT: 0, hintCell: -1 };

// ---------- smutsen ----------
function noise(seed) {   // mjukt brus 0..1 över rutnätet (bilinjär interpolation av ett grovt slumpnät)
  const r = rndf(seed), N = 10, g = Array.from({ length: (N + 1) * (N + 1) }, () => r());
  return (x, y) => { const fx = x / GW * N, fy = y / GH * N, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
    const a = g[iy * (N + 1) + ix], b = g[iy * (N + 1) + ix + 1], c2 = g[(iy + 1) * (N + 1) + ix], d = g[(iy + 1) * (N + 1) + ix + 1];
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c2 * (1 - tx) + d * tx) * ty; };
}
function makeDirt(room, seed, quick, first) {
  const webs = [], type = new Uint8Array(GW * GH), hp = new Uint8Array(GW * GH), r = rndf(seed * 31 + 7), n = noise(seed);
  const d = room.dirt, cover = quick ? d.dust * 0.45 : first ? d.dust * 0.5 : d.dust;
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const v = n(x, y); if (v < cover) { const i = y * GW + x; type[i] = 1; hp[i] = v < cover * 0.5 ? 6 : 3; } }
  const nStains = quick || first ? Math.ceil(d.stains / 2) : d.stains;
  for (let s = 0; s < nStains; s++) {
    const cx = Math.floor(r() * (GW - 10)) + 5, cy = Math.floor((r() < 0.75 ? 42 + r() * (GH - 46) : 8 + r() * 28)), rad = 2.2 + r() * 2.8;
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const dd = Math.hypot(x, y * 1.2) + r() * 0.8; if (dd > rad) continue; const i = (cy + y) * GW + cx + x; if (cy + y < 0 || cy + y >= GH || cx + x < 0 || cx + x >= GW) continue; type[i] = 2; hp[i] = dd < rad * 0.55 ? 9 : 6; }
  }
  const nWebs = quick || first ? Math.ceil(d.webs / 2) : d.webs;
  for (let s = 0; s < nWebs; s++) {
    const left = s % 2 === 0, ax = left ? Math.floor(r() * 6) : GW - 1 - Math.floor(r() * 6), ay = Math.floor(r() * 10), len = 8 + Math.floor(r() * 5), dir = left ? 1 : -1; webs.push([ax, ay, len, dir]);
    const put = (x, y) => { if (x < 0 || y < 0 || x >= GW || y >= GH) return; const i = y * GW + x; type[i] = 3; hp[i] = 4; };
    for (let k = 0; k < 4; k++) { const a = (k / 3) * Math.PI / 2; for (let j = 0; j < len; j++) put(ax + Math.round(Math.cos(a) * j * dir), ay + Math.round(Math.sin(a) * j)); }
    for (const rr of [3, 6, 9]) for (let k = 0; k <= 12; k++) { const a = (k / 12) * Math.PI / 2; put(ax + Math.round(Math.cos(a) * rr * dir), ay + Math.round(Math.sin(a) * rr)); }
  }
  return { type, hp, webs };
}
const enc = (W2) => { let s = ''; for (let i = 0; i < W2.dirtType.length; i++) s += (W2.dirtType[i] * 16 + W2.dirtHp[i]).toString(36).padStart(2, '0'); return s; };
function dec(str) { const n = GW * GH, type = new Uint8Array(n), hp = new Uint8Array(n); if (!str || str.length !== n * 2) return null; for (let i = 0; i < n; i++) { const v = parseInt(str.substr(i * 2, 2), 36) || 0; type[i] = v >> 4; hp[i] = v & 15; } return { type, hp }; }
function paintCell(i) {
  const g = W.layer.getContext('2d'), x0 = (i % GW) * CELL, y0 = Math.floor(i / GW) * CELL, t = W.dirtType[i], h = W.dirtHp[i];
  g.clearRect(x0, y0, CELL, CELL);
  if (!h) return;
  const at = (dx, dy) => { const gx = (i % GW) + dx, gy = Math.floor(i / GW) + dy; if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) return 0; const k = gy * GW + gx; return W.dirtHp[k] ? W.dirtType[k] : 0; };
  if (t === 3) { // spindelnätet: den bit av nätbilden som hör till cellen (saknas nätbilden: en trådprick)
    const w = W.web; let any = 0;
    if (w) for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) { const v = w[(y0 + y) * RW + x0 + x]; if (!v) continue; any = 1; g.fillStyle = v === 2 ? '#fffaf0' : v === 3 ? 'rgba(255,248,236,0.55)' : 'rgba(255,248,236,0.84)'; g.fillRect(x0 + x, y0 + y, 1, 1); }
    if (!any) { g.fillStyle = 'rgba(255,248,236,0.4)'; g.fillRect(x0 + 1, y0 + 1, 1, 1); }
    return;
  }
  // damm: en jämn, halvgenomskinlig hinna i två tjocklekar med tussar och korn. Fläckar: klibbiga klickar med blank kant.
  const up = at(0, -1), dn = at(0, 1), lf = at(-1, 0), rt = at(1, 0);
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
    const X = x0 + x, Y = y0 + y, n = hsh(X, Y), m = CELL - 1;
    const horn = (x === 0 && y === 0 && !up && !lf) || (x === m && y === 0 && !up && !rt) || (x === 0 && y === m && !dn && !lf) || (x === m && y === m && !dn && !rt);
    if (horn) continue;   // rundade hörn i ytterkanten
    if (t === 1) {
      // tussar: små ljusa valkar med skugga under, högst en per 13 × 8 bildpunkter
      const tx = Math.floor(X / 13), ty = Math.floor(Y / 8), q = hsh(tx, ty + 900), dx = X - tx * 13 - 4 - Math.floor(q * 50) % 5, dy = Y - ty * 8 - 3 - Math.floor(q * 90) % 2, tjock = h > 3;
      const tuss = q > 0.45 ? 0 : Math.abs(dx) + Math.abs(dy) * 1.8 < 3.4 ? 1 : dy > 0 && Math.abs(dx - 1) + Math.abs(dy - 1) * 1.8 < 3.4 ? 2 : 0;
      g.fillStyle = tuss === 1 ? (tjock ? 'rgba(202,186,156,0.8)' : 'rgba(202,186,156,0.55)') : tuss === 2 ? (tjock ? 'rgba(112,92,66,0.72)' : 'rgba(122,102,76,0.46)') : tjock ? 'rgba(160,140,110,0.62)' : 'rgba(160,140,110,0.38)';
      if (!tuss && n > 0.988) g.fillStyle = 'rgba(92,72,50,0.75)';
    } else {
      const top = (y === 0 && up !== 2) || (x === 0 && lf !== 2), bot = (y === m && dn !== 2) || (x === m && rt !== 2);
      g.fillStyle = h > 6 ? (top ? '#7a5c40' : bot ? '#2e1f1a' : n > 0.93 ? '#8a6c4c' : '#46322a') : h > 3 ? (top ? '#92745a' : bot ? '#4a362c' : '#644a38') : (bot ? 'rgba(100,74,56,0.8)' : 'rgba(142,112,84,0.7)');
    }
    g.fillRect(X, Y, 1, 1);
  }
}
// nätets trådar i rummets bildpunkter: 1 = tråd, 2 = knut med ljus, 3 = tunn tråd. Samma geometri som cellerna i makeDirt.
function webArt(webs) {
  const m = new Uint8Array(RW * RH), put = (x, y, v) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < RW && y < RH && m[y * RW + x] !== 2) m[y * RW + x] = v; };
  for (const [ax, ay, len, dir] of webs) {
    const cx = ax * CELL + 1.5, cy = ay * CELL + 1.5, at = (k, r) => { const a = (k / 6) * Math.PI / 2; return [cx + Math.cos(a) * r * dir, cy + Math.sin(a) * r]; };
    for (let k = 0; k < 4; k++) for (let r = 0; r < (len - 1) * CELL; r += 0.5) put(...at(k * 2, r), 1);
    for (const rr of [9, 18, 27]) for (let k = 0; k < 6; k++) { const [x0, y0] = at(k, rr), [x1, y1] = at(k + 1, rr); for (let q = 0; q <= 1; q += 0.04) put(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, rr === 27 ? 3 : 1); }
    for (const rr of [9, 18]) for (let k = 0; k < 4; k++) put(...at(k * 2, rr), 2);
  }
  return m;
}
const hsh = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
function buildLayer() {
  W.layer = W.layer || document.createElement('canvas'); W.layer.width = RW; W.layer.height = RH;
  W.layer.getContext('2d').clearRect(0, 0, RW, RH);
  W.total = 0; W.left = 0;
  for (let i = 0; i < W.dirtHp.length; i++) if (W.dirtHp[i]) { W.left += W.dirtHp[i]; paintCell(i); }
  W.total = W.job.dirtTotal || W.left; W.job.dirtTotal = W.total;
}

// ---------- jobbet ----------
function placeItems(room, seed, quick, first) {
  // ett stökigt rum: saker på golvet och på möblerna (rummets spots), bakifrån och fram så att de ligger rätt i lager
  const r = rndf(seed + 99), list = quick || first ? [...room.items].sort(() => r() - 0.5).slice(0, Math.min(8, room.items.length)) : room.items, out = [];
  const spots = [...(room.spots || [])].sort(() => r() - 0.5);
  for (const [k, b] of list) {
    let x = 0, y = 0;
    if (spots.length && r() < 0.42) [x, y] = spots.pop();
    else for (let tries = 0; tries < 40; tries++) { x = 12 + r() * (RW - 24); y = 128 + r() * (RH - 140); if (out.every((o) => Math.hypot(o.x - x, o.y - y) > 15)) break; }
    out.push({ k, bin: b, x: Math.round(x), y: Math.round(y), f: r() < 0.5, done: false });
  }
  return out.sort((a, b) => a.y - b.y);
}
// laddar eller startar jobbet för det rum som står på tur (eller ett givet rum)
export function ensureJob(id, quick, o) {
  if (id) startJob(id, quick, o);
  else if (!curJob()) { const u = unfinished(); if (u) startJob(u.id, false); else { const m = messy()[0]; if (m) startJob(m.id, true); } }
  const j = curJob();
  if (!j) { W.job = null; return null; }
  if (W.job === j && W.dirtType) return j;
  W.job = j; const room = roomOf(j.room);
  // första städningen någonsin (hallen): 8 saker och halva smutsen, så att första rummet går fort
  const first = j.room === 'hall' && !j.quick && !j.restyle && !S.cleans;
  if (!j.items) j.items = placeItems(room, j.seed, j.quick, first);
  let d = j.dirt === '' ? { type: new Uint8Array(GW * GH), hp: new Uint8Array(GW * GH) } : dec(j.dirt);
  if (!d) { d = makeDirt(room, j.seed, j.quick, first); }
  W.dirtType = d.type; W.dirtHp = d.hp; W.web = webArt(d.webs || (j.dirt === '' ? [] : makeDirt(room, j.seed, j.quick, first).webs)); buildLayer();
  // Pips gömda leksak (s1): ligger någonstans i rummet tills spelaren trycker på den
  if (j.toy === undefined) { const r = rndf(j.seed + 5); j.toy = j.restyle || first ? null : { x: Math.round(20 + r() * (RW - 40)), y: Math.round(132 + r() * (RH - 150)), k: TOYS[Math.floor(r() * TOYS.length)], got: false }; }
  W.drag = null; W.fx = []; W.fly = []; W.combo = { n: 0, t: -9 }; W.preview = null; W.stageT = G.t; W.tool = 'cloth'; W.slot = 'wall'; W.idleT = G.t;
  W.before = j.restyle ? null : snapshot(j);
  if (j.restyle) { const w = wishOf(j.room); if (w && !w.ok) { const st = STYLES[w.slot].find((x) => x.id === w.style); W.slot = w.slot; setTimeout(() => say(L(['The guest wishes for: {0}. Look for the heart!', 'Gästen önskar sig: {0}. Leta efter hjärtat!'], L(st.name)), roomBox().x + W.cat.x + 7, roomBox().y + W.cat.y - 18, 3.5), 300); } }
  if (!j.quick && !S.rooms[j.room].decor) setDecor(j.room, 'wall', null);
  persist();
  return j;
}
export const _w = W;
// före-bilden till rutan när rummet är klart (a1): rummet som det såg ut när jobbet laddades, med smuts och saker
function snapshot(j) {
  const cv = document.createElement('canvas'); cv.width = RW; cv.height = RH; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  drawRoom(g, j.room, 0, 0, { decor: j.quick ? decorOf(j.room) : {}, broken: brokenSet(j), t: 0, w: RW });
  g.drawImage(W.layer, 0, 0);
  for (const it of j.items || []) if (!it.done) item(g, it.k, it.x, it.y, it.f);
  return { id: j.room, cv };
}
// Husboken (s5): rummet som det såg ut före första städningen, återskapat ur rummets frö (samma smuts och saker)
const BEFORE = new Map();
export function beforeImage(id) {
  if (BEFORE.has(id)) return BEFORE.get(id);
  const room = roomOf(id), seed = S.rooms[id].seed ?? (ROOM_IDX[id] * 977 + 31), d = makeDirt(room, seed, false, false);
  const save = [W.dirtType, W.dirtHp, W.layer, W.web]; W.web = webArt(d.webs);
  W.dirtType = d.type; W.dirtHp = d.hp; W.layer = document.createElement('canvas'); W.layer.width = RW; W.layer.height = RH;
  for (let i = 0; i < d.hp.length; i++) if (d.hp[i]) paintCell(i);
  const layer = W.layer; [W.dirtType, W.dirtHp, W.layer, W.web] = save;
  const cv = document.createElement('canvas'); cv.width = RW; cv.height = RH; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  drawRoom(g, id, 0, 0, { decor: {}, broken: new Set(room.fixes.map((_, i) => i)), t: 0, w: RW });
  g.drawImage(layer, 0, 0);
  for (const it of placeItems(room, seed, false, false)) item(g, it.k, it.x, it.y, it.f);
  BEFORE.set(id, cv); return cv;
}
export const beforeShot = (id) => (W.before && W.before.id === id ? W.before.cv : null);
const TOYS = ['yarn', 'duck', 'teddy'];
// litet hjärta, 7 × 6 bildpunkter (gästens önskemål)
export function heart(c, x, y, col = P.coral1) {
  x = Math.round(x); y = Math.round(y);
  for (const [dx, dy, w] of [[1, 0, 2], [4, 0, 2], [0, 1, 7], [0, 2, 7], [1, 3, 5], [2, 4, 3], [3, 5, 1]]) rect(c, x + dx, y + dy, w, 1, col);
  px(c, x + 1, y + 1, P.white);
}
export const TOY_GOAL = 5;
function grabToy(j, b) {
  const t = j.toy; if (!t || t.got) return;
  t.got = true; S.toys = (S.toys | 0) + 1; play('mjau'); G.st8('leksak');
  W.fly.push({ k: t.k, f: false, x0: b.x + t.x, y0: b.y + t.y, x1: b.x + W.cat.x, y1: b.y + W.cat.y - 6, t: G.t, d: 0.5, kind: 'in' });
  let msg;
  if (S.toys >= TOY_GOAL) { S.toys = 0; S.soap += 3; play('gava'); G.st8('leksak_lada'); msg = L(["Pip's box is full! Pip gives you 3 soap bombs.", 'Pips låda är full! Pip ger dig 3 lödderbomber.']); }
  else msg = L(['My toy! You found it. {0}/{1} in my box.', 'Min leksak! Du hittade den. {0}/{1} i min låda.'], S.toys, TOY_GOAL);
  persist(); say(msg, b.x + W.cat.x + 7, b.y + W.cat.y - 18);
}
// guiden går vidare när spelaren har gjort det rutan bad om
const guideTo = (n) => { if ((S.seen.guide | 0) < n) { S.seen.guide = n; persist(); } };
const saveDirt = () => { if (W.job && W.dirtType) { W.job.dirt = enc(W); persist(); } };
let saveTimer = 0;

// rummets ruta på skärmen
export function roomBox() { const top = V.top + 26 + 17, ox = V.cx + Math.floor((V.cw - RW) / 2); return { x: ox, y: top, w: RW, h: RH, fullX: V.cx, fullW: V.cw }; }
function trayBox() { const b = roomBox(), y = b.y + RH + 2, bot = V.H - V.bot - 33; return { x: V.cx + 4, y, w: V.cw - 8, h: bot - y - 2 }; }
const brokenSet = (j) => { const room = roomOf(j.room), s = new Set(); if (j.quick) return s; room.fixes.forEach((_, i) => { if (!j.fixed.includes(i)) s.add(i); }); return s; };
const STAGES = (j) => (j.quick ? ['tidy', 'scrub'] : ['tidy', 'scrub', 'fix', 'decor']);
const STAGE_NAME = { tidy: ['Tidy', 'Plocka'], scrub: ['Scrub', 'Skrubba'], fix: ['Fix', 'Laga'], decor: ['Style', 'Inred'] };
const stageLabel = (j, k) => `${STAGES(j).indexOf(k) + 1} ${L(STAGE_NAME[k])}`;

function nextStage() {
  const j = W.job, list = STAGES(j), i = list.indexOf(j.stage);
  if (i < list.length - 1) {
    j.stage = list[i + 1]; W.stageT = G.t; W.bannerT = G.t; W.idleT = G.t; persist();
    play('steg'); G.st8('steg_' + j.stage); if (!j.quick && !j.restyle) G.st8('steg_' + j.room + '_' + j.stage);
    const b = roomBox();
    const lines = { scrub: ['Now the grime! Pick a tool and rub.', 'Nu smutsen! Välj ett verktyg och gnugga.'], fix: ['A few things are broken. Tap them!', 'Några saker är trasiga. Tryck på dem!'], decor: ['Time to make it pretty!', 'Dags att göra fint!'] };
    if (lines[j.stage]) say(lines[j.stage], b.x + W.cat.x + 7, b.y + W.cat.y - 18);
    G.onStage?.(j.stage);
  } else complete();
}
function complete() {
  const j = W.job, i = ROOM_IDX[j.room], st = stars(j.mistakes);
  const pay = j.restyle ? 0 : j.quick ? (S.rooms[j.room].dagsgast ? DAY_PAY(i) : QUICK_PAY(i)) + stdTip(j.room) : ROOM_PAY(i, st);
  const res = finishJob(pay);
  const wish = j.restyle ? checkWish(j.room) : 0;
  const extra = res?.double ? pay : 0;
  if (extra) { S.coins += extra; persist(); }
  // händelsen (js/handelse.js): extra mynt och en städning närmare gåvan
  const evExtra = j.restyle ? 0 : EV.bonus(pay + extra), gava = j.restyle ? null : EV.raknaStadning();
  if (evExtra) { S.coins += evExtra; persist(); }
  G.lastBefore = W.before; W.job = null; W.dirtType = null; loopOff();
  play('rum_klart');
  G.onRoomDone?.(roomOf(j.room), { quick: j.quick, restyle: !!j.restyle, stars: res.stars, pay: pay + extra + evExtra + wish, double: !!extra, ev: evExtra, wish, std: j.quick ? stdTip(j.room) : 0 });
  if (gava) setTimeout(() => { play('mynt'); G.st8('handelse_klar'); say1(L(['Event complete! You got {0} coins and {1} soap bombs.', 'Händelsen klar! Du fick {0} mynt och {1} lödderbomber.'], gava.coins || 0, gava.soap || 0)); }, 1600);
}

// ---------- effekter ----------
const fx = (x, y, kind, o = {}) => W.fx.push({ x, y, kind, t: G.t, vx: o.vx || 0, vy: o.vy || 0, life: o.life || 0.8, col: o.col });
function drawFx(c, ox, oy, dt) {
  W.fx = W.fx.filter((f) => G.t - f.t < f.life);
  for (const f of W.fx) {
    f.x += f.vx * dt; f.y += f.vy * dt; const k = (G.t - f.t) / f.life;
    if (f.kind === 'bubble') bubble(c, ox + f.x, oy + f.y - k * 10, Math.max(1, Math.round(3 - k * 2)));
    else if (f.kind === 'spark') sparkle(c, ox + f.x, oy + f.y, k < 0.5 ? 2 : 1, f.col || P.white);
    else if (f.kind === 'text') text(c, f.col, ox + f.x, oy + f.y - k * 14, { align: 'c', color: P.butter0, outline: P.ink0 });
  }
}

// ---------- kattens promenad ----------
function stepCat(dt) {
  const k = W.cat; k.t += dt;
  if (Math.abs(k.tx - k.x) < 1) { k.sit += dt; if (k.sit > 3 + (k.x % 3)) { k.tx = 20 + Math.random() * (RW - 40); k.sit = 0; } }
  else { k.sit = 0; const d = Math.sign(k.tx - k.x); k.face = d; k.x += d * 18 * dt; }
}

// ---------- ritning + input ----------
export function drawClean(c, dt) {
  const j = ensureJob();
  const b = roomBox(), tb = trayBox(), top = V.top + 26;
  rect(c, 0, top, V.W, V.H - top, P.sea0);
  for (let yy = top; yy < V.H; yy += 6) rect(c, 0, yy, V.W, 1, P.sea1);
  if (!j) { drawIdle(c, b); return; }
  const room = roomOf(j.room), decor = decorOf(j.room);
  stepCat(dt);
  // rubrikraden: rummets namn och stegen
  rect(c, 0, top, V.W, 16, P.sea1); rect(c, 0, top + 16, V.W, 1, P.ink0);
  const st = STAGES(j); let sx = V.cx + V.cw - 4;
  // rummets namn får plats till vänster om stegen (långa språk kortas med …)
  { const chips = st.reduce((a, k) => a + textW(stageLabel(j, k)) + 8, 0), room0 = L(room.name) + (j.quick ? ' · ' + L(['quick clean', 'snabbstädning']) : ''), room1 = L(room.name), max = V.cw - 10 - chips;
    let nm = textW(room0) <= max ? room0 : room1; while (nm.length > 3 && textW(nm) > max) nm = nm.slice(0, -2) + '…';
    text(c, nm, V.cx + 5, top + 4, { color: P.paper }); }
  const bk = (G.t - W.bannerT) / 0.35, bounce = bk >= 0 && bk < 1 ? Math.round(Math.sin(bk * Math.PI) * 3) : 0;
  for (let i = st.length - 1; i >= 0; i--) { const nm = stageLabel(j, st[i]), w = textW(nm) + 6, on = st[i] === j.stage, done = st.indexOf(j.stage) > i, dy = on || st.indexOf(j.stage) === i + 1 ? -bounce : 0; sx -= w; rect(c, sx, top + 3 + dy, w - 1, 11, on ? P.coral1 : done ? P.mint2 : P.sea2); text(c, nm, sx + 2, top + 4 + dy, { color: on || done ? P.ink0 : P.sea4 }); sx -= 2; }
  // rummet
  const pv = j.stage === 'decor' && W.preview ? { ...decor, [W.preview.slot]: W.preview.id } : decor;
  drawRoom(c, j.room, b.fullX, b.y, { decor: pv, broken: brokenSet(j), t: G.t, w: b.fullW });
  if (j.stage === 'fix') hit(b.x, b.y, RW, RH, (tp) => tryFix(tp.x, tp.y, b), { quiet: true });
  c.save(); c.beginPath(); c.rect(b.x, b.y, RW, RH); c.clip();
  c.drawImage(W.layer, b.x, b.y);
  if (j.stage === 'fix') for (const i of brokenSet(j)) { const [x, y0, r] = fixSpot(j.room, i), y = Math.max(y0, r + 11), bob = Math.round(Math.sin(G.t * 5 + i) * 2); disc(c, b.x + x, b.y + y - r - 4 + bob, 5, P.ink0); disc(c, b.x + x, b.y + y - r - 4 + bob, 4, P.coral1); rect(c, b.x + x, b.y + y - r - 7 + bob, 1, 4, P.ink0); px(c, b.x + x, b.y + y - r - 2 + bob, P.ink0); }
  // sakerna på golvet
  // Pips leksak (gömd bland sakerna, glimtar till ibland)
  if (j.toy && !j.toy.got && (j.stage === 'tidy' || j.stage === 'scrub')) {
    item(c, j.toy.k, b.x + j.toy.x, b.y + j.toy.y, false);
    if ((G.t % 3.2) < 0.35) sparkle(c, b.x + j.toy.x + 5, b.y + j.toy.y - 6, 2, P.butter0);
    hit(b.x + j.toy.x - 11, b.y + j.toy.y - 11, 22, 22, () => grabToy(j, b), { quiet: true });
  }
  if (j.stage === 'tidy') for (const it of j.items) if (!it.done && it !== W.drag?.it && !(it.backT > G.t)) { rect(c, b.x + it.x - 6, b.y + it.y + 6, 12, 2, 'rgba(0,0,0,0.18)'); item(c, it.k, b.x + it.x, b.y + it.y, it.f); }
  cat(c, b.x + W.cat.x, b.y + W.cat.y, { t: W.cat.t, face: W.cat.face, sit: W.cat.sit > 0.3, happy: W.fx.length > 0 });
  hit(b.x + W.cat.x - 9, b.y + W.cat.y - 16, 22, 18, () => { play('mjau'); const lines = [['Mrrp! Keep going!', 'Mrrp! Fortsätt så!'], ['This house smells of sea and soap.', 'Huset luktar hav och såpa.'], ['I supervise. It is hard work.', 'Jag övervakar. Det är tungt arbete.'], ['Purr…', 'Spinn…']]; say(lines[Math.floor(G.t) % lines.length], b.x + W.cat.x + 7, b.y + W.cat.y - 18); }, { quiet: true });
  // glansfinnaren (Proffsverktyg) och ett tips när det mesta är borta
  if (j.stage === 'scrub') drawHints(c, b);
  drawFx(c, b.x, b.y, dt);
  drawBanner(c, b, j);
  c.restore();
  rect(c, b.fullX, b.y + RH, b.fullW, 1, P.ink0);
  drawBubble(c);
  // korgen/verktygen/inredningen under rummet
  panel(c, tb.x, tb.y, tb.w, tb.h, 'tile');
  if (j.stage !== 'decor') { rect(c, tb.x + 1, tb.y + 2, tb.w - 2, 13, '#d9f2ee'); rect(c, tb.x + 1, tb.y + 15, tb.w - 2, 1, P.sea3); rect(c, tb.x + 1, tb.y + 16, tb.w - 2, 1, '#e3f7f3'); }
  if (j.stage === 'tidy') trayTidy(c, tb, j, room);
  else if (j.stage === 'scrub') trayScrub(c, tb, j);
  else if (j.stage === 'fix') trayFix(c, tb, j, room);
  else if (j.stage === 'decor') trayDecor(c, tb, j);
  // det som dras ritas sist, ovanför allt
  if (W.drag && j.stage === 'tidy') { const d = W.drag; item(c, d.it.k, pointer.x, pointer.y - 12, d.it.f); }
  drawFly(c);
  if (!G.modal && !G.tipBlock) input(j, b, tb, dt);
  else { W.drag = null; W.lastP = null; loopOff(); }
  saveTimer += dt; if (saveTimer > 4 && j.stage === 'scrub') { saveTimer = 0; saveDirt(); }
}

// «5 min» eller «1 h 40 min», minst 1 min
export const tidKort = (sek) => { const m = Math.max(1, Math.ceil(sek / 60)); return m < 60 ? L(['{0} min', '{0} min'], m) : L(['{0} h {1} min', '{0} h {1} min'], Math.floor(m / 60), m % 60); };
function drawIdle(c, b) {
  // visa senast klara rummet (inte alltid hallen), med Pip som sitter och myser
  const done = doneRooms(), show = done.length ? done[(S.cleans | 0) % done.length].id : 'hall';
  drawRoom(c, show, b.fullX, b.y, { decor: decorOf(show), t: G.t, w: b.fullW, sparkle: true });
  cat(c, b.x + 108, b.y + 178, { t: G.t, sit: true, happy: true });
  const tb = trayBox();
  panel(c, tb.x, tb.y, tb.w, tb.h, 'card');
  const nr = nextRoom();
  let y = tb.y + 8;
  y += para(c, L(['Every open room sparkles!', 'Alla öppna rum glänser!']), tb.x + 8, y, tb.w - 16, { color: P.ink0, align: 'c' }) * LINE + 6;
  if (nr) {   // mätaren mot nästa rum
    const k = Math.min(1, S.coins / nr.cost), bw = tb.w - 24;
    text(c, L(['Next: {0}', 'Nästa: {0}'], L(nr.name)), tb.x + 12, y, { color: P.ink1 });
    text(c, `${Math.min(S.coins, nr.cost)}/${nr.cost}`, tb.x + tb.w - 12, y, { color: k >= 1 ? P.mint4 : P.ink1, align: 'r' });
    y += 12; rect(c, tb.x + 12, y, bw, 9, P.ink0); rect(c, tb.x + 13, y + 1, Math.round((bw - 2) * k), 7, k >= 1 ? P.mint2 : P.butter1); y += 16;
  }
  const vt = nastaGast();
  y += para(c, vt ? L(['The next guest checks out in {0}.', 'Nästa gäst checkar ut om {0}.'], tidKort(vt)) : L(['Guests check out tomorrow morning – then there is more to tidy.', 'Gästerna checkar ut i morgon bitti – då finns det mer att städa.']), tb.x + 8, y, tb.w - 16, { color: P.ink1, align: 'c' }) * LINE + 6;
  const bh = 22, gap = 6, by = Math.max(y, tb.y + tb.h - bh * 2 - gap - 8);
  button(c, tb.x + 14, by, tb.w - 28, bh, nr && S.coins >= nr.cost ? L(['Open the next room', 'Öppna nästa rum']) : L(['To the house', 'Till huset']), () => G.go('house'), { kind: 'coral', icon: 'house' });
  // har man råd med nästa standardnivå i något rum visas den här, annars «Inred om rummet» (som också finns på rummets kort)
  const lv = nextStd(), lc = lv ? stdCost(lv.id) : 0;
  if (lv && S.coins >= lc) button(c, tb.x + 14, by + bh + gap, tb.w - 28, bh, L(['{0}: level {1} for {2}', '{0}: nivå {1} för {2}'], L(lv.name), stdOf(lv.id) + 1, lc), () => G.raiseStd(lv.id), { kind: 'butter', icon: 'coin' });
  else if (done.length) button(c, tb.x + 14, by + bh + gap, tb.w - 28, bh, L(['Restyle the room', 'Inred om rummet']), () => G.startClean?.(show, false, { restyle: true }), { kind: 'card', icon: 'palette' });
}
// banderollen när ett nytt steg börjar (a5): glider in från vänster, står kvar en stund och glider ut åt höger
function drawBanner(c, b, j) {
  const k = G.t - W.bannerT; if (k < 0 || k > 1.5) return;
  const msg = stageLabel(j, j.stage) + '!', w = textW(msg) + 24, cx = b.x + RW / 2;
  const x = k < 0.25 ? cx - w / 2 - (1 - k / 0.25) * (RW / 2 + w) : k > 1.2 ? cx - w / 2 + ((k - 1.2) / 0.3) * (RW / 2 + w) : cx - w / 2;
  const y = b.y + 70;
  rect(c, b.x, y - 2, RW, 20, 'rgba(42,28,30,0.35)');
  panel(c, Math.round(x), y, w, 16, 'coral');
  text(c, msg, Math.round(x + w / 2), y + 4, { align: 'c', color: P.ink0 });
}
// saker som flyger: in i korgen (krymper) eller tillbaka till sin plats (studsar), a4
function drawFly(c) {
  W.fly = W.fly.filter((f) => G.t - f.t < f.d);
  for (const f of W.fly) {
    const k = (G.t - f.t) / f.d, e = k * k * (3 - 2 * k);
    const x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e - Math.sin(k * Math.PI) * (f.kind === 'back' ? 18 : 10);
    const sc = f.kind === 'in' ? 1 - 0.7 * k : 1;
    c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(sc, sc); item(c, f.k, 0, 0, f.f); c.restore();
  }
}
// tre stjärnor i plockraden (m1): en stjärna bleknar för varje fel och blir grå när den är förlorad
function drawStars(c, x, y, mistakes) {
  const fade = [mistakes <= 4 ? 1 - Math.max(0, mistakes - 1) * 0.2 : 0, 1, mistakes <= 0 ? 1 : mistakes <= 1 ? 0.55 : 0];
  const order = [fade[1], fade[0], fade[2]], flash = G.t - W.lostT < 0.6 && Math.sin(G.t * 30) > 0;
  for (let i = 0; i < 3; i++) {
    const a = order[i];
    text(c, '★', x + i * 9, y, { color: P.ink4 });
    if (a > 0) { c.globalAlpha = a; text(c, '★', x + i * 9, y, { color: flash && a < 1 ? P.coral1 : P.butter1, outline: P.ink0 }); c.globalAlpha = 1; }
  }
}

// ---------- Plocka ----------
// på höga telefoner växer korgar och verktyg och hamnar mitt i ytan
const fill = (tb, top, min, max) => { const h = Math.max(min, Math.min(max, tb.h - top - 8)); return { h, y: tb.y + top + Math.max(0, Math.floor((tb.h - top - 4 - h) / 2)) }; };
// rutan guiden pekar på: korgarna, verktygen eller inredningsflikarna
export function tipRect(stage) {
  const tb = trayBox();
  if (stage === 'tidy') { const f = fill(tb, 18, 40, 120); return { x: tb.x + 4, y: f.y - 1, w: tb.w - 8, h: f.h + 2 }; }
  if (stage === 'scrub') { const f = fill(tb, 17, 40, 56); return { x: tb.x + 4, y: f.y - 1, w: tb.w - 8, h: f.h + 2 }; }
  return { x: tb.x + 4, y: tb.y + 3, w: tb.w - 8, h: 20 };
}
function binRects(tb, room) { const w = Math.floor((tb.w - 16) / 3), f = fill(tb, 18, 40, 120); return room.bins.map((id, i) => ({ id, x: tb.x + 6 + i * (w + 2), y: f.y, w, h: f.h })); }
function trayTidy(c, tb, j, room) {
  const left = j.items.filter((i) => !i.done).length;
  const long = L(['Drag each thing to where it belongs · {0} left', 'Dra varje sak dit den hör · {0} kvar'], left), msg = textW(long) <= tb.w - 44 ? long : L(['{0} left', '{0} kvar'], left);
  text(c, msg, tb.x + 6, tb.y + 4, { color: P.ink1 });
  drawStars(c, tb.x + tb.w - 31, tb.y + 4, j.mistakes);
  if (G.t - W.lostT < 1.2) text(c, L(['wrong place', 'fel ställe']), tb.x + tb.w - 6, tb.y + 14 - Math.round((G.t - W.lostT) * 4), { align: 'r', color: P.coral3 });
  { const f = binRects(tb, room)[0], sy = f.y + f.h - 13; shelf(c, tb.x + 3, sy, tb.w - 6, 16); }
  for (const r of binRects(tb, room)) {
    const hot = W.drag && pointer.x >= r.x && pointer.x < r.x + r.w && pointer.y >= r.y - 10 && pointer.y < r.y + r.h + 20;
    const sh = W.shake[r.id] && G.t - W.shake[r.id] < 0.4 ? G.t - W.shake[r.id] : 0;
    const okT = W.box?.id === r.id && G.t - W.box.t < 0.6 ? (G.t - W.box.t) * 2 : 0;
    if (hot) { rect(c, r.x + 3, r.y - 4, r.w - 6, r.h - 8, 'rgba(255,224,138,0.45)'); rect(c, r.x + 2, r.y - 3, r.w - 4, r.h - 10, 'rgba(255,224,138,0.45)'); }
    bin(c, r.id, r.x, r.y + Math.max(0, r.h - 76), r.w, Math.min(r.h, 76) - 10, { hot, shake: sh, ok: okT });
    text(c, L(BINS[r.id].name), r.x + r.w / 2, r.y + r.h - 8, { align: 'c', color: P.paper, shadow: P.wood4 });
  }
}
// trähyllan som korgarna och verktygen står på: ovansida, framkant med plats för namnen och konsoler
function shelf(c, x, y, w, h) {
  rect(c, x + 1, y + h, w - 2, 2, 'rgba(24,58,74,0.28)'); rect(c, x, y, w, h, P.wood3);
  rect(c, x + 1, y + 1, w - 2, 2, P.wood0); rect(c, x + 1, y + 3, w - 2, 1, P.wood3); rect(c, x + 1, y + 4, w - 2, h - 6, P.wood2); rect(c, x + 1, y + 4, w - 2, 1, P.wood1); rect(c, x + 1, y + h - 2, w - 2, 1, P.wood3);
  for (const k of [0.33, 0.66]) { const sx = Math.round(x + w * k); rect(c, sx, y + 1, 1, h - 2, P.wood3); }
  for (let i = 8; i < w - 14; i += 23) rect(c, x + i, y + 7 + (i % 3) * 2, 7, 1, '#7d5334');
}
// ---------- Skrubba ----------
function trayScrub(c, tb, j) {
  const pct = W.total ? 1 - W.left / W.total : 1;
  text(c, L(['Clean: {0}%', 'Rent: {0}%'], Math.floor(pct * 100)), tb.x + 8, tb.y + 4, { color: P.ink1 });
  const bw = tb.w - 80; rect(c, tb.x + 70, tb.y + 5, bw, 7, P.ink0); rect(c, tb.x + 71, tb.y + 6, Math.round((bw - 2) * pct), 5, P.mint2);
  const n = TOOLS.length + 1, w = Math.floor((tb.w - 12 - (n - 1) * 3) / n), f = fill(tb, 17, 40, 56), h = f.h, ty = f.y;
  TOOLS.forEach((t, i) => {
    const x = tb.x + 6 + i * (w + 3), y = ty, on = W.tool === t.id;
    const leftType = dirtLeft(t.works);
    const need = leftType > 0 && !on && W.wrongT > G.t - 3 && W.wrongType === t.works;
    button(c, x, y, w, h, '', () => { W.tool = t.id; play('verktyg'); }, { kind: on ? 'coral' : 'card', dot: need });
    if (need && Math.sin(G.t * 10) > 0) { rect(c, x - 2, y - 3, w + 4, 2, P.butter0); rect(c, x - 2, y + h, w + 4, 2, P.butter0); rect(c, x - 2, y - 3, 2, h + 5, P.butter0); rect(c, x + w, y - 3, 2, h + 5, P.butter0); }
    icon(c, t.icon, x + w / 2 - 8, y + Math.floor((h - 30) / 2) + 2);
    dirtBadge(c, t.works, x + 4, y + 3);
    text(c, L(t.name), x + w / 2, y + h - 15, { align: 'c', color: P.ink0 });
    if (!leftType) icon(c, 'check', x + w - 16, y + 2);
  });
  // lödderbomb
  const x = tb.x + 6 + TOOLS.length * (w + 3), y = ty, by = y + Math.floor((h - 30) / 2);
  button(c, x, y, w, h, '', () => useSoap(), { kind: S.soap > 0 ? 'mint' : 'dark', disabled: false });
  icon(c, 'soap', x + w / 2 - 8, by + 2);
  text(c, L(['Soap ×{0}', 'Lödder ×{0}'], S.soap), x + w / 2, y + h - 15, { align: 'c', color: S.soap > 0 ? P.ink0 : P.ink4 });
}
// liten bild av smutsen verktyget tar (m2): damm = gråbruna korn, fläck = mörk klick, spindelnät = vita trådar
function dirtBadge(c, type, x, y) {
  rect(c, x, y, 11, 11, P.ink0); rect(c, x + 1, y + 1, 9, 9, P.cream);
  if (type === 1) for (const [dx, dy] of [[2, 3], [5, 2], [7, 5], [3, 6], [6, 7], [4, 4]]) px(c, x + dx, y + dy, dx % 2 ? '#857455' : '#62523a');
  else if (type === 2) { disc(c, x + 5, y + 5, 3, P.grime3); px(c, x + 4, y + 4, P.grime2); px(c, x + 8, y + 7, P.grime3); }
  else { for (let i = 1; i < 9; i++) { px(c, x + i, y + 1, P.ink3); px(c, x + 1, y + i, P.ink3); px(c, x + i, y + i, P.ink3); } for (let i = 1; i < 5; i++) { px(c, x + 5, y + i, P.ink3); px(c, x + i, y + 5, P.ink3); } }
}
function dirtLeft(type) { let n = 0; for (let i = 0; i < W.dirtHp.length; i++) if (W.dirtType[i] === type && W.dirtHp[i]) n++; return n; }
function useSoap() {
  if (S.soap <= 0) { play('fel'); G.go('shop', { mark: 'soap' }); say1(L(['Out of soap bombs. Get more in the shop.', 'Lödderbomberna är slut. Köp fler i butiken.'])); return; }
  S.soap--; persist(); play('lodder'); G.st8('lodder');
  const target = W.total * soapPart(); let removed = 0;
  const cells = []; for (let i = 0; i < W.dirtHp.length; i++) if (W.dirtHp[i]) cells.push(i);
  cells.sort((a, b) => W.dirtHp[b] - W.dirtHp[a]);
  for (const i of cells) { if (removed >= target) break; removed += W.dirtHp[i]; W.left -= W.dirtHp[i]; W.dirtHp[i] = 0; W.dirtType[i] = 0; paintCell(i); if (Math.random() < 0.08) fx((i % GW) * CELL, Math.floor(i / GW) * CELL, 'bubble', { life: 1 }); }
  saveDirt(); checkClean();
}
function drawHints(c, b) {
  const pct = W.total ? W.left / W.total : 0;
  if (pct > 0.15) return;
  const pro = hasPro(), idle = G.t - W.idleT > 5;
  if (!pro && !idle) return;
  let shown = 0;
  for (let i = 0; i < W.dirtHp.length && shown < (pro ? 12 : 1); i += 7) {
    if (!W.dirtHp[i]) continue;
    const x = b.x + (i % GW) * CELL + 1, y = b.y + Math.floor(i / GW) * CELL + 1;
    if (Math.sin(G.t * 6 + i) > 0) { rect(c, x - 5, y - 5, 11, 1, P.butter0); rect(c, x - 5, y + 5, 11, 1, P.butter0); rect(c, x - 5, y - 5, 1, 11, P.butter0); rect(c, x + 5, y - 5, 1, 11, P.butter0); }
    shown++;
  }
}
function checkClean() {
  if (W.total && W.left / W.total <= 0.02) {
    for (let i = 0; i < W.dirtHp.length; i++) if (W.dirtHp[i]) { W.dirtHp[i] = 0; W.dirtType[i] = 0; paintCell(i); }
    W.left = 0; loopOff();
    for (let k = 0; k < 18; k++) fx(Math.random() * RW, Math.random() * RH, 'spark', { life: 1.2, col: k % 2 ? P.white : P.butter0 });
    play('glans'); W.job.dirt = enc(W);
    setTimeout(() => { if (W.job?.stage === 'scrub') nextStage(); }, 700);
  }
}
// ---------- Laga ----------
function trayFix(c, tb, j, room) {
  const br = brokenSet(j);
  text(c, L(['Tap what is broken · {0} left', 'Tryck på det trasiga · {0} kvar'], br.size), tb.x + tb.w / 2, tb.y + 4, { align: 'c', color: P.ink1 });
  room.fixes.forEach(([k], i) => {
    const gap = Math.min(24, Math.floor((tb.h - 22) / Math.max(1, room.fixes.length))), y0 = tb.y + 18 + Math.max(0, Math.floor((tb.h - 22 - gap * room.fixes.length) / 2)), y = y0 + i * gap, ok = !br.has(i);
    if (gap > 19) panel(c, tb.x + 6, y - 5, tb.w - 12, 19, ok ? 'mint' : 'card');
    icon(c, ok ? 'check' : 'hand', tb.x + 10, y - 3);
    text(c, ok ? L(FIXES[k].done) : L(FIXES[k].name), tb.x + 30, y, { color: ok ? P.mint4 : P.ink1 });
  });
}
function tryFix(px2, py, b) {
  const j = W.job, br = brokenSet(j);
  for (const i of br) {
    const [x, y, r] = fixSpot(j.room, i);
    if (Math.hypot(px2 - (b.x + x), py - (b.y + y)) <= r + 6) {
      j.fixed.push(i); guideTo(3); persist(); play('laga');
      const k = roomOf(j.room).fixes[i][0];
      for (let n = 0; n < 8; n++) fx(x, y, 'spark', { vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, life: 0.7, col: P.butter0 });
      fx(x, y - 14, 'text', { col: L(FIXES[k].done), life: 1.1 });
      if (br.size === 1) setTimeout(() => { if (W.job?.stage === 'fix') nextStage(); }, 900);
      return true;
    }
  }
  return false;
}
// ---------- Inred ----------
function trayDecor(c, tb, j) {
  const d = decorOf(j.room);
  const tw = Math.floor((tb.w - 12) / SLOTS.length);
  const wish = j.restyle ? wishOf(j.room) : null, wishOpen = wish && !wish.ok && d[wish.slot] !== wish.style;
  SLOTS.forEach((s, i) => { const bx = tb.x + 6 + i * (tw + 1); button(c, bx, tb.y + 4, tw - 1, 18, L(s.name), () => { W.slot = s.id; W.preview = null; }, { kind: W.slot === s.id ? 'coral' : 'card', noShine: true, dot: !d[s.id] && !s.optional }); if (wishOpen && wish.slot === s.id) heart(c, bx + tw - 10, tb.y + 1); });
  // stilarna i ett rutnät med fyra i bredd; fler rader när platsen har fler stilar (s6, s3)
  const list = stylesFor(W.slot, j.room), cols = 4, rowsN = Math.ceil(list.length / cols), sw = Math.floor((tb.w - 12 - 9) / cols), avail = tb.h - 60 - (rowsN - 1) * 3;
  const sh = Math.max(28, Math.min(70, Math.floor(avail / rowsN))), y0 = tb.y + 26 + Math.max(0, Math.floor((avail - sh * rowsN) / 2));
  list.forEach((st, i) => {
    const x = tb.x + 6 + (i % cols) * (sw + 3), y = y0 + Math.floor(i / cols) * (sh + 3), own = styleOwned(W.slot, st.id), on = W.preview ? W.preview.id === st.id && W.preview.slot === W.slot : d[W.slot] === st.id;
    panel(c, x, y, sw, sh, on ? 'butter' : 'card');
    swatch(c, W.slot, st.id, x + 4, y + 4, sw - 8, sh - 18);
    hit(x, y, sw, sh, () => pickStyle(st, own));
    if (wishOpen && wish.slot === W.slot && wish.style === st.id && Math.sin(G.t * 5) > -0.3) heart(c, x + sw - 10, y + 2);
    if (!own) { rect(c, x + 3, y + 3, sw - 6, sh - 17, 'rgba(42,28,30,0.45)'); icon(c, 'lock', x + sw / 2 - 8, y + (sh - 18) / 2 - 4); }
    if (own && st.event && !on) { const fx2 = Math.round(x + sw / 2), fy2 = y + sh - 9; for (let k = -3; k <= 3; k++) { px(c, fx2 + k, fy2, P.sea3); px(c, fx2, fy2 + k, P.sea3); if (Math.abs(k) < 3) { px(c, fx2 + k, fy2 + k, P.sea4); px(c, fx2 + k, fy2 - k, P.sea4); } } }
    else text(c, own ? (on ? '✓' : '') : st.premium ? '★' : String(st.cost), x + sw / 2, y + sh - 12, { align: 'c', color: own ? P.mint4 : st.premium ? P.coral3 : P.butter4 });
  });
  const ready = SLOTS.every((s) => s.optional || d[s.id]);
  if (W.preview && W.preview.slot === W.slot) {   // förhandsvisning: köpet bredvid, och tillbaka
    const st = STYLES[W.slot].find((x) => x.id === W.preview.id), bw = Math.floor((tb.w - 16) * 0.62);
    button(c, tb.x + 6, tb.y + tb.h - 26, bw, 22, st.premium ? L(['★ Style Collection', '★ Stilsamlingen']) : L(['Buy for {0}', 'Köp för {0}'], st.cost), () => buyPreview(st), { kind: 'coral', icon: st.premium ? null : 'coin' });
    button(c, tb.x + 10 + bw, tb.y + tb.h - 26, tb.w - 16 - bw, 22, L(['Back', 'Tillbaka']), () => { W.preview = null; }, { kind: 'card' });
    return;
  }
  button(c, tb.x + 6, tb.y + tb.h - 26, tb.w - 12, 22, ready ? L(['Done – open the room!', 'Klart – öppna rummet!']) : L(['Pick a wallpaper, rug and lamp', 'Välj tapet, matta och lampa']), () => { if (ready) nextStage(); else { const miss = SLOTS.find((s) => !s.optional && !d[s.id]); W.slot = miss.id; play('fel'); } }, { kind: ready ? 'coral' : 'card', icon: ready ? 'sparkles' : null });
}
// förhandsvisning av en stil, målad med samma verktyg som rummen (tapeten, mattan på ett golv, lampan mot en vägg)
const SW = new Map();
export function swatch(c, slot, id, x, y, w, h) {
  w = Math.max(4, Math.round(w)); h = Math.max(4, Math.round(h));
  const key = slot + id + w + 'x' + h; let cv = SW.get(key);
  if (!cv) {
    let Px;
    if (slot === 'wall') { Px = new Pix(w, h); K.wall(Px, id, 3, h); }
    else if (slot === 'rug') { Px = new Pix(w, h, 0, K.WALL); K.floor(Px, 'planks'); K.rug(Px, id, w / 2, K.WALL + h / 2, Math.max(6, w / 2 - 3), Math.max(4, h / 2 - 4)); }
    else if (slot === 'plant') { Px = new Pix(w, h, 0, K.WALL - h + 10); K.wall(Px, 'cream', 3, K.WALL); K.floor(Px, 'planks'); K.potPlant(Px, id, Math.floor(w / 2), K.WALL + 7); }
    else { Px = new Pix(w, h); K.wall(Px, 'cream', 3, h); K.ceilingLamp(Px, id, Math.floor(w / 2), true); }
    Px.box(slot === 'x' ? 1 : 0, slot === 'rug' ? K.WALL : slot === 'plant' ? K.WALL - h + 10 : 0, w, h, 0x2a1c1e);
    cv = Px.flush(); SW.set(key, cv);
  }
  c.drawImage(cv, Math.round(x), Math.round(y));
}
function pickStyle(st, own) {
  const j = W.job;
  if (own) { W.preview = null; setDecor(j.room, W.slot, st.id); guideTo(4); play('stil'); if (st.event) G.st8('julstil_' + W.slot); const nxt = SLOTS.find((s) => !s.optional && !decorOf(j.room)[s.id]); if (nxt) setTimeout(() => { W.slot = nxt.id; }, 250); return; }
  // låst stil: visa den i rummet först, med köpet bredvid (u7)
  W.preview = { slot: W.slot, id: st.id }; play('stil'); G.st8(st.premium ? 'stil_provad' : 'stil_provad_mynt');
}
function buyPreview(st) {
  const j = W.job;
  if (st.premium) { G.st8('stil_last'); G.go('shop', { mark: 'stilar' }); return; }
  if (buyStyle(W.slot, st.id)) { W.preview = null; setDecor(j.room, W.slot, st.id); play('kop'); G.st8('stil_kopt'); }
  else { play('fel'); say1(L(['Not enough coins yet. Guests pay rent every day.', 'Inte tillräckligt med mynt än. Gästerna betalar hyra varje dag.']), 'bad'); }
}

// ---------- fingret ----------
function input(j, b, tb, dt) {
  const P2 = pointer, inRoom = (x, y) => x >= b.x && x < b.x + RW && y >= b.y && y < b.y + RH;
  const newPress = P2.pressN !== W.lastPress;
  if (newPress) W.lastPress = P2.pressN;
  if (P2.down) W.idleT = G.t;
  if (j.stage === 'tidy') {
    if (newPress && inRoom(P2.sx, P2.sy)) {
      let best = null, bd = 16;
      for (const it of j.items) { if (it.done) continue; const d = Math.hypot(b.x + it.x - P2.sx, b.y + it.y - P2.sy); if (d < bd) { bd = d; best = it; } }
      if (best) { W.drag = { it: best }; play('plocka'); }
    }
    if (W.drag && !P2.down) {
      const it = W.drag.it; W.drag = null;
      const tgt = binRects(tb, roomOf(j.room)).find((r) => P2.x >= r.x && P2.x < r.x + r.w && P2.y >= r.y - 10 && P2.y < r.y + r.h + 20);
      if (tgt) {
        if (tgt.id === it.bin) {
          it.done = true; S.sorted = (S.sorted | 0) + 1; guideTo(1); W.box = { id: tgt.id, t: G.t }; play(tgt.id === 'trash' ? 'soppase' : tgt.id === 'sink' ? 'plask' : 'ratt');
          W.fly.push({ k: it.k, f: it.f, x0: P2.x, y0: P2.y - 12, x1: tgt.x + tgt.w / 2, y1: tgt.y + Math.max(0, tgt.h - 76) + 10, t: G.t, d: 0.28, kind: 'in' });
          // kombo (s2): rätt tre gånger i rad med högst 2 s mellan ger extra dricks
          W.combo = G.t - W.combo.t < 2 ? { n: W.combo.n + 1, t: G.t } : { n: 1, t: G.t };
          if (W.combo.n % 3 === 0) { const tip = 5 * (W.combo.n / 3); S.coins += tip; flyCoins(tgt.x + tgt.w / 2, tgt.y, tip, false); fx(tgt.x + tgt.w / 2 - b.x, tgt.y - b.y - 6, 'text', { col: L(['Combo! +{0}', 'Kombo! +{0}'], tip), life: 1.1 }); play('mynt'); G.st8('kombo'); }
          persist();
          if (j.items.every((x) => x.done)) setTimeout(() => { if (W.job?.stage === 'tidy') nextStage(); }, 400);
        } else {
          j.mistakes++; W.shake[tgt.id] = G.t; W.lostT = G.t; W.combo = { n: 0, t: -9 }; play('fel'); persist();
          it.backT = G.t + 0.4; W.fly.push({ k: it.k, f: it.f, x0: P2.x, y0: P2.y - 12, x1: b.x + it.x, y1: b.y + it.y, t: G.t, d: 0.4, kind: 'back' });
          say1(L(['{0} does not go in {1}.', '{0} ska inte i {1}.'], L(ITEMS[it.k]), L(BINS[tgt.id].name).toLowerCase()), 'bad');
        }
      } else if (P2.moved && inRoom(P2.x, P2.y - 12)) { it.x = Math.round(Math.max(10, Math.min(RW - 10, P2.x - b.x))); it.y = Math.round(Math.max(20, Math.min(RH - 10, P2.y - 12 - b.y))); }
    }
  } else if (j.stage === 'scrub') {
    if (P2.down && inRoom(P2.x, P2.y)) {
      const cur = { x: P2.x - b.x, y: P2.y - b.y };
      const from = W.lastP && !newPress ? W.lastP : cur;
      const ch = scrubLine(from, cur);
      W.lastP = cur;
      W.scrubT += dt;
      if (ch && W.scrubT > 0.14) { W.scrubT = 0; play(W.tool === 'duster' ? 'damma' : W.tool === 'sponge' ? 'svamp' : 'skrubb', 0.6, 0.9 + Math.random() * 0.2); }
    } else { W.lastP = null; }
  }
}
function scrubLine(a, b2) {
  const tool = TOOLS.find((t) => t.id === W.tool), R0 = (W.tool === 'sponge' && hasPro() ? 9 : 6) + gearOf(W.tool), pw = hasSteam() ? 2 : 1;
  const dist = Math.hypot(b2.x - a.x, b2.y - a.y), steps = Math.max(1, Math.ceil(dist / 2));
  let changed = false, wrong = 0;
  for (let s = 0; s <= steps; s++) {
    const x = a.x + (b2.x - a.x) * s / steps, y = a.y + (b2.y - a.y) * s / steps;
    const gx0 = Math.max(0, Math.floor((x - R0) / CELL)), gx1 = Math.min(GW - 1, Math.floor((x + R0) / CELL)), gy0 = Math.max(0, Math.floor((y - R0) / CELL)), gy1 = Math.min(GH - 1, Math.floor((y + R0) / CELL));
    for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) {
      if (Math.hypot(gx * CELL + 1.5 - x, gy * CELL + 1.5 - y) > R0) continue;
      const i = gy * GW + gx; if (!W.dirtHp[i]) continue;
      if (W.dirtType[i] !== tool.works && !(W.tool === 'sponge' && W.dirtType[i] === 1)) { wrong = W.dirtType[i]; continue; }
      const d = Math.min(W.dirtHp[i], pw); W.dirtHp[i] -= d; W.left -= d; if (!W.dirtHp[i]) W.dirtType[i] = 0; paintCell(i); changed = true;
      if (Math.random() < 0.02) fx(gx * CELL, gy * CELL, W.tool === 'sponge' ? 'bubble' : 'spark', { life: 0.6, col: P.white });
    }
  }
  if (!changed && wrong && G.t - W.wrongT > 2.5) {
    W.wrongT = G.t; W.wrongType = wrong;
    const need = TOOLS.find((t) => t.works === wrong);
    say1(L(['That is {0} – use the {1}.', 'Det där är {0} – ta {1}.'], L(DIRT_NAME[wrong]), L(need.name).toLowerCase()));
  }
  if (changed) checkClean();
  return changed;
}
// för proven: rensa allt i ett steg
export function _cleanAll() { if (!W.dirtHp) return; for (let i = 0; i < W.dirtHp.length; i++) { W.dirtHp[i] = 0; W.dirtType[i] = 0; } W.left = 0; buildLayer(); W.left = 0; checkClean(); }
export function _tidyAll() { const j = curJob(); if (!j?.items) return; for (const it of j.items) it.done = true; persist(); nextStage(); }
export function _fixAll() { const j = curJob(); if (!j) return; j.fixed = roomOf(j.room).fixes.map((_, i) => i); persist(); nextStage(); }
export function _decorAll(d = { wall: 'stripe', rug: 'rag', lamp: 'shade' }) { const j = curJob(); if (!j) return; for (const k of Object.keys(d)) setDecor(j.room, k, d[k]); nextStage(); }
void ROOMS; void iconButton; void glow; void hasStyles;
