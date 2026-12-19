// Game Center i iPhone-appen (1.1): topplistor, prestationer och Game Center-rutan (kopierad från Cafe Tycoon 1.2,
// 6142395, som kom från Burger Tycoon 1.1 och Frostline Angler 1.1).
// Den nativa delen är den lokala pluginen app/plugins/sudsbury-gamecenter (window.Capacitor.Plugins.GameCenter).
// Topplistorna och prestationerna skapas i App Store Connect med asc/asc-gamecenter.mjs ur app/gamecenter.json –
// samma id:n som i GC nedan.
//
//   gcLogin()               vid start, utan await: tyst inloggning. Apple visar själv sin banner; spelet väntar aldrig.
//   gcSync(save)            räknar fram alla prestationer och topplistor ur sparfilen och skickar det som ökat
//                           (state.js persist anropar den via setPersistHook, högst en gång per sekund)
//   gcScore(board, value)   board = nyckel i GC.lb ('stadningar') eller hela id:t ('suds.stadningar')
//   gcAchieve(id, pct=100)  id = nyckel i GC.ach eller hela id:t; procent 0–100 (delvis klar går bra)
//   gcShow(kind)            'dashboard' | 'leaderboards' | 'achievements' | en topplista (nyckel eller id)
//   gcState()               { available, authenticated, name } just nu (synkront)
// Alla är no-ops på webben, när Game Center är avstängt, utloggat eller utan nät. De kastar aldrig, och varje anrop
// har en tidsgräns. Resultat och prestationer som kommer före inloggningen ligger i en liten kö och skickas efteråt.
import { ROOMS, STYLES } from './data.js';

export const GC = {
  // topplistor (vendorIdentifier i App Store Connect = id:t här)
  lb: {
    stadningar: 'suds.stadningar',   // städningar totalt (fulla + snabba), S.cleans
    basta_svit: 'suds.basta_svit',   // längsta sviten, dagar i rad (S.streak.best)
  },
  // prestationer: lägg till  nyckel: 'suds.<nyckel>'  här, i gcMal OCH i app/gamecenter.json (achievements)
  ach: Object.fromEntries(['forsta_rummet', 'tre_rum', 'hela_huset', 'tre_stjarnor', 'alla_stjarnor',
    'sorterat_100', 'sorterat_1000', 'stadningar_25', 'stadningar_100', 'snabb_10', 'stilsamlare', 'manga_stilar',
    'svit_3', 'svit_7', 'svit_30', 'gavor_7'].map((k) => [k, 'suds.' + k])),
};
// stilarna som köps för mynt (inte gratis, inte Stilsamlingen) – prestationen stilsamlare kräver inget köp i appen
const MYNTSTILAR = Object.values(STYLES).flat().filter((s) => s.cost > 0 && !s.premium).map((s) => s.id);
const rumLista = (s) => (s?.rooms && typeof s.rooms === 'object' ? Object.values(s.rooms).filter((r) => r && typeof r === 'object') : []);
// olika stilar som används i huset just nu (tapet, matta och lampa i alla rum)
export const stilarIHuset = (s) => new Set(rumLista(s).flatMap((r) => (r.decor && typeof r.decor === 'object' ? Object.values(r.decor) : [])).filter(Boolean)).size;
// hur långt spelaren kommit mot varje prestation (0–100), ur sparfilen (state.js S).
// Fält som saknas (äldre sparfiler) räknas som 0 – inget här får kasta.
export function gcMal(s) {
  const p = (v, max) => Math.max(0, Math.min(100, Math.floor((100 * (Number(v) || 0)) / max)));
  const rum = rumLista(s), klara = rum.filter((r) => r.done).length, alla = ROOMS.length;
  const treStj = rum.filter((r) => (Number(r.stars) || 0) >= 3).length;
  const best = Number(s?.streak?.best) || 0;
  const egna = s?.styles && typeof s.styles === 'object' ? MYNTSTILAR.filter((id) => s.styles[id]).length : 0;
  return {
    forsta_rummet: p(klara, 1), tre_rum: p(klara, 3), hela_huset: p(klara, alla),
    tre_stjarnor: p(treStj ? 1 : 0, 1), alla_stjarnor: p(treStj, alla),
    sorterat_100: p(s?.sorted, 100), sorterat_1000: p(s?.sorted, 1000),
    stadningar_25: p(s?.cleans, 25), stadningar_100: p(s?.cleans, 100),
    snabb_10: p(s?.quick, 10),
    stilsamlare: p(egna, MYNTSTILAR.length || 1),
    manga_stilar: p(stilarIHuset(s), 9),
    svit_3: p(best, 3), svit_7: p(best, 7), svit_30: p(best, 30),
    gavor_7: p(s?.gift?.i, 7),
  };
}
// topplistor där senaste värdet gäller i kön, övriga: högsta värdet
const SENASTE = new Set();

const TID = { login: 8000, skicka: 6000, visa: 4000 };
const KEY = 'sudsbury.gc';
const plug = () => {
  try {
    if (window.__gcTest) return window.__gcTest;   // låtsaspluginen i proven
    const C = window.Capacitor;
    return C?.isNativePlatform?.() ? C.Plugins?.GameCenter || null : null;
  } catch { return null; }
};
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* ok */ } };
// ett löfte med tidsgräns som aldrig avvisas
const med = (fn, ms, reserv) => new Promise((res) => {
  let klar = false;
  const t = setTimeout(() => { if (!klar) { klar = true; res(reserv); } }, ms);
  try {
    Promise.resolve(fn()).then((v) => { if (!klar) { klar = true; clearTimeout(t); res(v); } },
      () => { if (!klar) { klar = true; clearTimeout(t); res(reserv); } });
  } catch { klar = true; clearTimeout(t); res(reserv); }
});
const lbId = (b) => (typeof b === 'string' ? GC.lb[b] || b : '');
const achId = (a) => (typeof a === 'string' ? GC.ach[a] || a : '');

let inne = false, namn = '', loginLofte = null, lyssnar = false;
const ko = { lb: new Map(), ach: new Map() };   // id → värde/procent som väntar på inloggning

function lage(s) {
  inne = !!s?.authenticated;
  namn = inne ? String(s.displayName || '') : '';
  if (inne) toma().catch(() => {});
}

export function gcState() { return { available: !!plug(), authenticated: inne, name: namn }; }

export function gcLogin() {
  const P = plug();
  if (!P?.login) return Promise.resolve({ available: false, authenticated: false });
  if (!lyssnar && P.addListener) {
    lyssnar = true;
    try { Promise.resolve(P.addListener('authChanged', (s) => lage(s))).catch(() => {}); } catch { /* ok */ }
  }
  if (!loginLofte) {
    loginLofte = med(() => P.login(), TID.login, null).then((s) => {
      if (!s) { loginLofte = null; return { available: true, authenticated: false, error: 'timeout' }; }  // försök igen nästa gång
      lage(s);
      return s;
    });
  }
  return loginLofte;
}

// kön: skicka allt som väntar när spelaren är inloggad
let tommer = false;
async function toma() {
  const P = plug();
  if (tommer || !P || !inne) return;
  tommer = true;
  try {
    for (const [id, v] of [...ko.lb]) {
      ko.lb.delete(id);
      const r = await med(() => P.submitScore({ leaderboardId: id, value: v }), TID.skicka, null);
      if (!r?.ok) { lagg(ko.lb, id, v, SENASTE.has(id)); break; }   // nät borta: försök vid nästa tillfälle
    }
    for (const [id, p] of [...ko.ach]) {
      ko.ach.delete(id);
      if (!(await skickaAch(P, id, p))) { lagg(ko.ach, id, p, false); break; }
    }
  } finally { tommer = false; }
}
function lagg(m, id, v, senaste) {
  if (m.size >= 40 && !m.has(id)) return;   // liten kö, aldrig obegränsad
  m.set(id, senaste || !m.has(id) ? v : Math.max(m.get(id), v));
}

export async function gcScore(board, value) {
  try {
    const P = plug(), id = lbId(board), v = Math.round(Number(value));
    if (!P?.submitScore || !id || !Number.isFinite(v) || v < 0) return false;
    if (!inne) { lagg(ko.lb, id, v, SENASTE.has(id)); return false; }
    const r = await med(() => P.submitScore({ leaderboardId: id, value: v }), TID.skicka, null);
    if (r?.ok) return true;
    lagg(ko.lb, id, v, SENASTE.has(id));
    return false;
  } catch { return false; }
}

// prestationer som redan är skickade (per Game Center-spelare), så att 100 % inte skickas om och om igen
async function skickaAch(P, id, p) {
  const s = read(), nyckel = (namn || '?').toLowerCase();
  const sant = s.ach?.[nyckel]?.[id] || 0;
  if (p <= sant) return true;
  const r = await med(() => P.reportAchievement({ achievementId: id, percent: p }), TID.skicka, null);
  if (!r?.ok) return false;
  const n = read();
  n.ach ||= {}; n.ach[nyckel] ||= {}; n.ach[nyckel][id] = Math.max(p, n.ach[nyckel][id] || 0);
  write(n);
  return true;
}

export async function gcAchieve(ach, percent = 100) {
  try {
    const P = plug(), id = achId(ach), p = Math.max(0, Math.min(100, Number(percent)));
    if (!P?.reportAchievement || !id || !Number.isFinite(p)) return false;
    if (!inne) { lagg(ko.ach, id, p, false); return false; }
    if (await skickaAch(P, id, p)) return true;
    lagg(ko.ach, id, p, false);
    return false;
  } catch { return false; }
}

export async function gcShow(kind = 'dashboard') {
  try {
    const P = plug();
    if (!P?.show) return false;
    if (!inne) await med(() => gcLogin(), 2500, null);   // visar Apples inloggningsruta om spelaren inte är inloggad
    const arg = ['dashboard', 'leaderboards', 'achievements'].includes(kind) ? { kind } : { kind: 'leaderboards', leaderboardId: lbId(kind) };
    const r = await med(() => P.show(arg), TID.visa, null);
    return !!r?.shown;
  } catch { return false; }
}

// ---------- synk ur sparfilen ----------
let senastSync = 0, synkTimer = null;
// kastar aldrig: anropas också från en timer (utan try/catch runt sig)
export function gcSync(s) {
  try { synka(s); } catch { /* Game Center får aldrig stoppa spelet */ }
}
function synka(s) {
  if (!s || typeof s !== 'object' || !plug()) return;
  const nu = Date.now();
  if (nu - senastSync < 1000) { clearTimeout(synkTimer); synkTimer = setTimeout(() => gcSync(s), 1100); return; }
  senastSync = nu;
  // utloggad: allt läggs i kön (som skickas vid inloggningen) men räknas inte som skickat
  const forra = inne ? read().sync || {} : {};
  const mal = gcMal(s);
  for (const [k, v] of Object.entries(mal)) if (v > (forra[k] || 0)) { gcAchieve(k, v); forra[k] = v; }
  const stad = Number(s.cleans) || 0;
  if (stad > (forra.lb_stad || 0)) { gcScore('stadningar', stad); forra.lb_stad = stad; }
  const svit = Number(s.streak?.best) || 0;
  if (svit > (forra.lb_svit || 0)) { gcScore('basta_svit', svit); forra.lb_svit = svit; }
  if (inne) { const n = read(); n.sync = forra; write(n); }
}
