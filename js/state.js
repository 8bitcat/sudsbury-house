// Sparläget (sudsbury.save) och köpen (sudsbury.kop, för sig så att inget i spelet kan ta bort ett köp).
// Här bor spelets regler: rummen, det pågående städjobbet, gästernas stök, hyran, sviten, dagens gåva och köpen.
import { ROOMS, ROOM_IDX, STYLES, GIFTS, NICK_A, NICK_B, RENT, SOAP_COST, STAYS, DAY_MAX, LEVELS_FROM, STD_MAX, STD_TIP, STD_RENT, STD_COST, GEAR_MAX, GEAR_COST, SOAP_PART, SOAP_STEP } from './data.js';

const KEY = 'sudsbury.save', KOP_KEY = 'sudsbury.kop';
const freshRooms = () => Object.fromEntries(ROOMS.map((r, i) => [r.id, { open: i === 0, done: false, stars: 0, decor: null, mess: false, cleans: 0 }]));
const fresh = () => ({
  v: 1, coins: 40, soap: 1, rooms: freshRooms(), jobs: {}, cur: '', styles: {}, cleans: 0, quick: 0, firstQuick: '', toys: 0, wishes: {},
  rent: '', mistakes: 0, gift: { i: 0, last: '' }, streak: { n: 0, last: '', best: 0, freeze: '' }, days: [], sessions: 0,
  lastSeen: 0, nick: '', seen: {}, offer: 0, t0: Date.now(), messDay: '', sorted: 0, gast: null, std: {}, verk: {},
});
function read() {
  try {
    const sparat = JSON.parse(localStorage.getItem(KEY) || '{}'), s = { ...fresh(), ...sparat };
    const fr = freshRooms();
    for (const id of Object.keys(fr)) s.rooms[id] = { ...fr[id], ...(s.rooms[id] || {}) };
    return s;
  } catch { return fresh(); }
}
export const S = read();
// Hela huset: rum som kommit till efter köpet öppnas också
try { if (JSON.parse(localStorage.getItem(KOP_KEY) || '{}')?.own?.allt) for (const r of ROOMS) S.rooms[r.id].open = true; } catch { /* ok */ }
export const isNew = !localStorage.getItem(KEY);
// efter varje sparning (main.js: Game Center räknar fram prestationer och topplistor ur sparfilen, 1.1)
let persistHook = null;
export const setPersistHook = (f) => { persistHook = typeof f === 'function' ? f : null; };
export function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ingen lagring */ }
  if (persistHook) try { persistHook(S); } catch { /* får aldrig stoppa spelet */ }
}

const pad = (n) => String(n).padStart(2, '0');
export const dateStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
let fake = null;
try { const q = new URLSearchParams(location.search).get('dag'); if (/^\d{4}-\d\d-\d\d$/.test(q || '')) fake = q; } catch { /* ok */ }
export const today = () => fake || dateStr();
export const setFakeDay = (d) => { fake = d; };
export const addDays = (date, n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return dateStr(d); };
const dayNum = (date) => Math.round(new Date(date + 'T12:00:00').getTime() / 864e5);
export function weekOf(date) { const d = new Date(date + 'T12:00:00'); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + 3); const w1 = new Date(d.getFullYear(), 0, 4); return `${d.getFullYear()}-W${pad(1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7))}`; }
export function markDay() { const t = today(); if (!S.days.includes(t)) { S.days.push(t); if (S.days.length > 400) S.days.shift(); persist(); } guestsCheckOut(); }
// en ny session = appen öppnad efter minst 20 minuter borta (Startpaketet erbjuds från tredje sessionen)
export function markSession() { const now = Date.now(); if (now - (S.lastSeen || 0) > 20 * 60e3) S.sessions++; S.lastSeen = now; persist(); }
export function touch() { S.lastSeen = Date.now(); }

// ---------- rummen ----------
export const roomOf = (id) => ROOMS[ROOM_IDX[id]];
export const R = (id) => S.rooms[id];
export const doneRooms = () => ROOMS.filter((r) => S.rooms[r.id].done);
// nästa rum att öppna (det första som inte är öppet), eller null när hela huset är öppet
export const nextRoom = () => ROOMS.find((r) => !S.rooms[r.id].open) || null;
export const canOpen = () => { const r = nextRoom(); return !!r && S.coins >= r.cost; };
export function openRoom() {
  const r = nextRoom();
  if (!r || S.coins < r.cost) return null;
  S.coins -= r.cost; S.rooms[r.id].open = true; persist();
  return r;
}
// ett öppet rum som inte städats klart (huvudspåret)
export const unfinished = () => ROOMS.find((r) => S.rooms[r.id].open && !S.rooms[r.id].done) || null;
export const messy = () => ROOMS.filter((r) => S.rooms[r.id].done && S.rooms[r.id].mess);
// gästerna checkar ut: varje ny dag blir upp till tre färdiga rum stökiga igen (turvis)
export function guestsCheckOut() {
  const t = today();
  if (S.messDay === t) return;
  const first = !S.messDay;
  S.messDay = t;
  const done = doneRooms();
  if (first || !done.length) { persist(); return; }
  const n = Math.min(3, done.length), off = dayNum(t) % done.length;
  for (let k = 0; k < n; k++) { const r = S.rooms[done[(off + k) % done.length].id]; r.mess = true; r.dagsgast = false; }
  persist();
}
// Gäster som checkar ut under dagen (data.js STAYS). S.gast = { dag, n, t }: n har kommit i dag, nästa kommer vid t.
// Klockan startar när alla rum är städade och nästa rum inte går att öppna än, och går vidare även när spelet är stängt. → antal rum som blev stökiga nu
export function dagensGaster(now = Date.now()) {
  const t = today(); let nya = 0;
  if (S.messDay !== t) return 0;
  if (S.gast?.dag !== t) { if (messy().length || unfinished() || canOpen() || !doneRooms().length) return 0; S.gast = { dag: t, n: 0, t: now + STAYS[0] * 1000 }; persist(); return 0; }
  const g = S.gast;
  while (g.n < STAYS.length && now >= g.t) {
    const done = doneRooms(), fria = done.filter((r) => !S.rooms[r.id].mess && !S.jobs[r.id]);
    if (messy().length >= DAY_MAX || !fria.length) break;
    const off = (dayNum(t) + 3 + g.n) % done.length, r = done.slice(off).concat(done.slice(0, off)).find((x) => fria.includes(x));
    S.rooms[r.id].mess = true; S.rooms[r.id].dagsgast = true; nya++; g.n++;
    if (g.n < STAYS.length) g.t += STAYS[g.n] * 1000;
  }
  if (nya) persist();
  return nya;
}
// sekunder till nästa gäst checkar ut i dag, eller 0 när det inte kommer fler förrän i morgon
export function nastaGast(now = Date.now()) {
  const g = S.gast; if (g?.dag !== today() || g.n >= STAYS.length || new Date(g.t).getDate() !== new Date(now).getDate()) return 0;
  return Math.max(1, Math.ceil((g.t - now) / 1000));
}

// ---------- städjobbet: ett rum i taget, fullt (plocka → skrubba → laga → inred) eller snabbt (plocka → skrubba) ----------
// job = { room, quick, stage: 'tidy'|'scrub'|'fix'|'decor'|'done', items: [{ k, bin, x, y, done }], fixed: [], dirt: sträng, seed, mistakes, t0 }
export function startJob(id, quick, o = {}) {
  let j = S.jobs[id];
  if (!j || !!j.quick !== !!quick || o.restyle) {
    j = { room: id, quick: !!quick, stage: 'tidy', items: null, fixed: [], dirt: null, seed: (Date.now() & 0xffff) ^ (ROOM_IDX[id] * 977), mistakes: 0, t0: Date.now() };
    if (o.restyle) { j.restyle = true; j.stage = 'decor'; j.items = []; j.fixed = ROOMS[ROOM_IDX[id]].fixes.map((_, i) => i); j.dirt = ''; }
    S.jobs[id] = j;
  }
  S.cur = id;
  persist();
  return j;
}
export const curJob = () => (S.cur && S.jobs[S.cur]) || null;
export const jobRoom = () => (curJob() ? roomOf(curJob().room) : null);
export function stars(mistakes) { return mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1; }
// jobbet klart: mynt, stjärnor, rummet klart
export function finishJob(pay) {
  const j = curJob(); if (!j) return null;
  const r = S.rooms[j.room], st = stars(j.mistakes);
  S.coins += pay;
  let double = false; const dagsgast = !!(j.quick && r.dagsgast);
  if (j.restyle) { /* bara ny stil, ingen lön */ }
  else if (j.quick) {
    S.quick++; S.cleans++; r.cleans++; r.mess = false;
    r.dagsgast = false;
    if (!dagsgast && S.firstQuick !== today()) { S.firstQuick = today(); double = true; }
  } else { S.cleans++; r.cleans++; r.done = true; r.stars = Math.max(r.stars, st); r.mess = false; if (r.seed == null) r.seed = j.seed; }
  if (!j.restyle && !dagsgast) newWish(j.room);
  j.stage = 'done';
  delete S.jobs[j.room]; S.cur = '';
  persist();
  return { stars: st, double };
}

// ---------- inredning ----------
// julstilarna (s3) är gratis bara medan Vinterstädningen pågår; handelse.js säger till med setEvOn
let evFn = () => false;
export const setEvOn = (f) => { evFn = f; };
export const evOn = () => { try { return !!evFn(); } catch { return false; } };
export const styleOwned = (slot, id) => { const s = STYLES[slot].find((x) => x.id === id); if (!s) return false; if (s.event) return evOn(); return !s.cost && !s.premium || !!S.styles[id] || (s.premium && hasStyles()); };
// stilarna som visas i valet: julstilarna bara under händelsen (eller om rummet redan har den)
export const stylesFor = (slot, room) => STYLES[slot].filter((s) => !s.event || evOn() || (room && decorOf(room)[slot] === s.id));
export function buyStyle(slot, id) {
  const s = STYLES[slot].find((x) => x.id === id);
  if (!s || s.premium || styleOwned(slot, id) || S.coins < s.cost) return false;
  S.coins -= s.cost; S.styles[id] = 1; persist(); return true;
}
export const decorOf = (id) => S.rooms[id].decor || { wall: null, rug: null, lamp: null, plant: null };
export function setDecor(id, slot, style) { const r = S.rooms[id]; r.decor = { ...decorOf(id), [slot]: style }; persist(); }
export function buySoap() { if (S.coins < SOAP_COST) return false; S.coins -= SOAP_COST; S.soap++; persist(); return true; }

// ---------- rummets standard och städförrådet (data.js STD_*, GEAR_*). Går att köpa från det fjärde klara rummet, även för den som äger Hela huset ----------
export const levelsOpen = () => doneRooms().length >= LEVELS_FROM;
export const stdOf = (id) => Math.min(STD_MAX, S.std?.[id] | 0);
export const stdCost = (id) => (stdOf(id) < STD_MAX && S.rooms[id].done && levelsOpen() ? STD_COST(ROOM_IDX[id], stdOf(id)) : 0);
export const stdTip = (id) => STD_TIP * stdOf(id);
export function buyStd(id) { const c = stdCost(id); if (!c || S.coins < c) return false; S.coins -= c; S.std = { ...S.std, [id]: stdOf(id) + 1 }; persist(); return true; }
export const gearOf = (k) => Math.min(GEAR_MAX, S.verk?.[k] | 0);
export const gearCost = (k) => (gearOf(k) < GEAR_MAX && levelsOpen() ? GEAR_COST(gearOf(k)) : 0);
export function buyGear(k) { const c = gearCost(k); if (!c || S.coins < c) return false; S.coins -= c; S.verk = { ...S.verk, [k]: gearOf(k) + 1 }; persist(); return true; }
export const soapPart = () => SOAP_PART + SOAP_STEP * gearOf('soap');
// rummet vars nästa nivå är billigast (visas på städskärmen när allt är rent), eller null
export const nextStd = () => doneRooms().filter((r) => stdCost(r.id)).sort((a, b) => stdCost(a.id) - stdCost(b.id))[0] || null;

// ---------- gästernas önskemål (s4): varje ny gäst vill ha en viss stil i rummet. Uppfyllt = ett hjärta och en dags extra hyra ----------
export function newWish(id) {
  const d = decorOf(id), slots = ['wall', 'rug', 'lamp', 'plant'];
  const pool = [];
  for (const slot of slots) for (const s of STYLES[slot]) if (!s.premium && !s.event && d[slot] !== s.id && (s.cost || 0) <= 400) pool.push([slot, s.id]);
  if (!pool.length) return;
  const [slot, style] = pool[(Math.random() * pool.length) | 0];
  S.wishes ||= {}; S.wishes[id] = { slot, style, day: today(), ok: false }; persist();
}
export const wishOf = (id) => { const w = S.wishes?.[id]; return w && S.rooms[id].done ? w : null; };
// kollas när ett rum har inretts om: stämmer stilen ger gästen ett hjärta och en dags hyra för hela huset extra
export function checkWish(id) {
  const w = wishOf(id); if (!w || w.ok) return 0;
  if (decorOf(id)[w.slot] !== w.style) return 0;
  w.ok = true; const bonus = doneRooms().length * RENT; S.coins += bonus; S.hearts = (S.hearts | 0) + 1; persist(); return bonus;
}

// ---------- hyran: gästerna betalar per klart rum och dag, högst tre dagar sparas ----------
export const rentPerDay = () => doneRooms().reduce((a, r) => a + RENT + STD_RENT * stdOf(r.id), 0);
export function rentDue() {
  const n = doneRooms().length; if (!n) return 0;
  if (!S.rent) return 0;
  const days = Math.min(3, Math.max(0, dayNum(today()) - dayNum(S.rent)));
  return days * rentPerDay();
}
export function collectRent() { const due = rentDue(); if (!S.rent && doneRooms().length) S.rent = today(); if (!due) { persist(); return 0; } S.coins += due; S.rent = today(); persist(); return due; }
export const startRent = () => { if (!S.rent) { S.rent = today(); persist(); } };

// ---------- sviten (dagar i rad med minst en städning). Förlåtande: ett frysskydd i veckan ----------
export function streakNow() {
  const t = today(), s = S.streak;
  if (!s.last) return 0;
  if (s.last === t || s.last === addDays(t, -1)) return s.n;
  if (s.last === addDays(t, -2) && s.freeze !== weekOf(t)) return s.n;
  return 0;
}
export const playedToday = () => S.streak.last === today();
export function bumpStreak() {
  const t = today(), s = S.streak;
  if (s.last === t) return { n: s.n };
  let froze = false;
  if (s.last === addDays(t, -1)) s.n++;
  else if (s.last === addDays(t, -2) && s.freeze !== weekOf(t)) { s.n++; s.freeze = weekOf(t); froze = true; } else s.n = 1;
  s.last = t; s.best = Math.max(s.best, s.n); persist();
  return { n: s.n, froze, milestone: [3, 7, 14, 30, 50, 100].includes(s.n) ? s.n : 0 };
}
// 20 % extra mynt i dagens gåva från den tredje gåvan. Hänger inte på sviten: en missad dag tar inte bort något.
export const gavoBonus = () => S.gift.i >= 2 || streakNow() >= 3;

// ---------- dagens gåva: sju kort, ett per dag man spelar ----------
export const giftReady = () => S.gift.last !== today();
export function takeGift() {
  if (!giftReady()) return null;
  const g = GIFTS[S.gift.i % 7], day = (S.gift.i % 7) + 1;
  const bonus = gavoBonus() && g.coins ? Math.round(g.coins * 0.2) : 0;
  S.coins += (g.coins || 0) + bonus; S.soap += g.soap || 0;
  S.gift.i++; S.gift.last = today();
  persist();
  return { ...g, day, bonus };
}

// ---------- smeknamn ----------
export function nick() { if (!S.nick) rollNick(); return S.nick; }
export function rollNick() { S.nick = NICK_A[Math.floor(Math.random() * NICK_A.length)] + ' ' + NICK_B[Math.floor(Math.random() * NICK_B.length)]; persist(); return S.nick; }

// ---------- köpen ----------
// usd = reservpriset som visas tills StoreKit har svarat (StoreKit visar spelarens egen valuta)
export const PRODUCTS = {
  allt: { once: true, usd: '$19.99', icon: 'bighouse' },
  stilar: { once: true, usd: '$4.99', icon: 'palette' },
  proffs: { once: true, usd: '$2.99', icon: 'mop' },
  startpaket: { once: true, usd: '$1.99', icon: 'crate' },
  mynt: { once: false, usd: '$0.99', icon: 'jar' },
};
export const ORDER = ['startpaket', 'allt', 'stilar', 'proffs', 'mynt'];
function readKop() { try { const k = JSON.parse(localStorage.getItem(KOP_KEY) || '{}'); return { own: k.own || {}, tx: k.tx || [] }; } catch { return { own: {}, tx: [] }; } }
export const kop = readKop();
export function persistKop() { try { localStorage.setItem(KOP_KEY, JSON.stringify(kop)); } catch { /* ok */ } }
let unlockAll = false;
try { unlockAll = !window.Capacitor?.isNativePlatform?.() && new URLSearchParams(location.search).has('allt'); } catch { /* ok */ }
if (unlockAll) { kop.own.proffs = true; kop.own.stilar = true; }
export const owns = (k) => !!kop.own[k];
export const hasPro = () => owns('proffs') || owns('allt');
export const hasStyles = () => owns('stilar') || owns('allt');
export const hasSteam = () => hasPro() || owns('startpaket');
export function grantProduct(k) {
  const p = PRODUCTS[k];
  if (!p) return false;
  if (p.once && kop.own[k]) return false;
  if (p.once) kop.own[k] = true;
  if (k === 'mynt') S.coins += 800;
  if (k === 'startpaket') S.coins += 1500;
  if (k === 'allt') { S.coins += 10000; for (const r of ROOMS) S.rooms[r.id].open = true; }
  persist(); persistKop();
  return true;
}
// Högst ett självvisat köperbjudande per spelpass (main.js afterRoom, house.js shortOffer). Startpaketet har ingen nedräkning,
// eftersom det alltid finns i butiken för samma pris.
let erbjudet = -1;
export const farErbjuda = () => erbjudet !== S.sessions;
export const harErbjudit = () => { erbjudet = S.sessions; };
