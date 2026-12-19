// Händelser i spelet (grundregel 11, och G4: styrs från servern utan bygge). Under en händelse ger varje städning extra
// mynt, och den som städar `mal` gånger får en gåva. Varje händelse har en In-App Event i App Store (asc/asc-event.mjs).
// Listan hämtas från sudsbury.8bitcat.io/styr vid start och sparas; utan nät gäller den senast hämtade eller den inbyggda.
//   aktiv()            händelsen som pågår nu, eller null
//   lage()             { ev, n, klar, dagar } för husvyn, eller null
//   bonus(pay)         extra mynt för en städning just nu (0 utan händelse)
//   raknaStadning()    en städning till under händelsen; ger gåvan när målet nås och returnerar den då, annars null
import { S, persist, setEvOn } from './state.js';
import { SERVER } from './config.js';

const KEY = 'sudsbury.styr';
// inbyggd lista (samma som servern skickar; servern vinner när den svarar)
const INBYGGD = [
  { id: 'vinter26', start: '2026-12-18', slut: '2027-01-10', bonus: 0.5, mal: 5, gava: { coins: 500, soap: 3 },
    namn: ['Winter Tidy-Up', 'Vinterstädningen'] },
];
let LISTA = INBYGGD;
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (Array.isArray(s?.handelser)) LISTA = s.handelser; } catch { /* ok */ }

export async function hamta() {
  try {
    const ctl = new AbortController(), tid = setTimeout(() => ctl.abort(), 5000);
    const r = await fetch(SERVER + '/styr', { signal: ctl.signal }); clearTimeout(tid);
    if (!r.ok) return;
    const j = await r.json();
    if (Array.isArray(j?.handelser)) { LISTA = j.handelser; try { localStorage.setItem(KEY, JSON.stringify(j)); } catch { /* ok */ } }
  } catch { /* utan nät: behåll listan */ }
}

const idag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// ?handelse=<id> tvingar en händelse (skärmbilder och prov)
const TVING = (() => { try { return new URLSearchParams(location.search).get('handelse') || ''; } catch { return ''; } })();
setTimeout(() => setEvOn(() => !!aktiv()), 0);
export function aktiv() {
  if (TVING) return LISTA.find((e) => e?.id === TVING) || null;
  const t = idag();
  return LISTA.find((e) => e && e.start <= t && t <= e.slut) || null;
}
const steg = (ev) => { S.ev ||= {}; if (S.ev.id !== ev.id) S.ev = { id: ev.id, n: 0, klar: false }; return S.ev; };
export function lage() {
  const ev = aktiv(); if (!ev) return null;
  const s = steg(ev);
  const slut = new Date(ev.slut + 'T23:59:59'), dagar = Math.max(0, Math.ceil((slut - Date.now()) / 864e5));
  return { ev, n: Math.min(s.n, ev.mal), klar: s.klar, dagar };
}
export const bonus = (pay) => { const ev = aktiv(); return ev && pay > 0 ? Math.round(pay * (Number(ev.bonus) || 0)) : 0; };
export function raknaStadning() {
  const ev = aktiv(); if (!ev) return null;
  const s = steg(ev); s.n++;
  let gava = null;
  if (!s.klar && s.n >= ev.mal) { s.klar = true; gava = ev.gava || {}; S.coins += gava.coins || 0; S.soap += gava.soap || 0; }
  persist();
  return gava;
}
