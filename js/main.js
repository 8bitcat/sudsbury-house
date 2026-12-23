// Sudsbury House – start, huvudloop och spelets flöde: rummet klart → belöning → (notisfrågan, startpaketet,
// betygsfrågan) i tur och ordning, aldrig mitt i en städning.
import { cv, ctx, resize, V } from './gfx.js';
import { initInput, begin, end } from './ui.js';
import { G, drawToast, say1, drawFly, holdCoins } from './app.js';
import { L } from './i18n.js';
import { S, isNew, persist, markDay, markSession, touch, bumpStreak, owns, farErbjuda, harErbjudit, dagensGaster, startRent, curJob, doneRooms, streakNow, today, rentDue, giftReady, messy, setPersistHook } from './state.js';
import { drawScreen, drawModal, productName } from './screens.js';
import { W, _w, ensureJob, tipRect, roomBox, _cleanAll, _tidyAll, _fixAll, _decorAll } from './room.js';
import { unlock, music, play } from './sound.js';
import { startShop } from './shop.js';
import { startNotify, canAsk } from './notify.js';
import { happyMoment } from './rate.js';
import { startaAppuppdatering, appinfo, vidAppinfo } from './appupdate.js';
import { shareInvite } from './share.js';
import { vanner } from './vanner.js';
import { hamta as hamtaHandelser } from './handelse.js';
import { VERSION, STATS_APP } from './config.js';
import { gcLogin, gcSync } from './gamecenter.js';

try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false }); } catch { /* ingen statistik */ }
startaAppuppdatering();
const visaInfo = () => appinfo().then((i) => { G.appinfo = [i.app && `app ${i.app}`, i.vantar && `→ ${i.vantar}`].filter(Boolean).join(' '); }).catch(() => {});
visaInfo(); vidAppinfo(visaInfo);

G.screen = 'clean';
G.invite = () => { const k = vanner.kod(); if (!k) { say1(L(['No connection to the server right now.', 'Ingen kontakt med servern just nu.']), 'bad'); return; } shareInvite(vanner.delaLank(), k); G.st8('bjud_in'); };
let cleanedToday = { d: '', n: 0 };

// starta städning av ett rum (från husvyn): fullt, snabbt eller bara ny stil
G.startClean = (id, quick, o) => { ensureJob(id, quick, o); G.go('clean'); G.st8(o?.restyle ? 'inred_om' : quick ? 'snabb_start' : 'rum_start'); };
G.onStage = (st) => { if (st === 'scrub' && !S.seen.firstScrub) { S.seen.firstScrub = 1; persist(); G.st8('forsta_skrubb'); } };
// ett rum är klart
G.onRoomDone = (room, res) => {
  const st = res.restyle ? { n: streakNow() } : bumpStreak();
  markDay(); startRent(); hamtaHandelser(); if (!res.quick && !res.restyle) window.balans8?.niva(doneRooms().length);
  const first = !res.quick && !res.restyle && doneRooms().length === 1;
  if (first) { G.st8('intro_klar'); G.st8('forsta_vinst'); }
  G.st8(res.restyle ? 'inred_klar' : res.quick ? 'snabb_klar' : 'rum_' + room.id);
  if (res.pay) holdCoins(res.pay);
  G.show('roomdone', { id: room.id, quick: res.quick, restyle: res.restyle, stars: res.stars, pay: res.pay, double: res.double, std: res.std, ev: res.ev, wish: res.wish });
  if (res.wish) G.st8('onskan_uppfylld');
  if (st.milestone) { play('streak'); G.show('reward', { icon: 'flame', title: L(['{0} days in a row!', '{0} dagar i rad!'], st.milestone), body: L(['Sudsbury House has never been this clean. Keep it up!', 'Sudsbury House har aldrig varit så rent. Fortsätt så!']) }); }
  if (cleanedToday.d !== today()) cleanedToday = { d: today(), n: 0 };
  if (!res.restyle) cleanedToday.n++;
  vanner.rapportera({ dag: today(), stjarnor: Math.min(9, cleanedToday.n), tips: 0, ledtradar: S.cleans, streak: st.n, rang: doneRooms().length });
};
// efter rummets belöningsruta: guiden, notisfrågan, startpaketet, betygsfrågan
G.afterRoom = (d) => {
  if (!d.quick && !d.restyle && doneRooms().length === 1) { if ((S.seen.guide | 0) < 4) { S.seen.guide = 4; persist(); } if (canAsk()) { G.show('notis'); return; } }
  if (doneRooms().length >= 2 && !d.quick && !d.restyle && !owns('startpaket') && !owns('allt') && !S.offer && farErbjuda()) { harErbjudit(); S.offer = Date.now(); persist(); G.show('offer'); G.st8('startpaket_visad'); G.st8('erbjudande_visat'); G.st8('erbjudande_visat_efter_rum'); return; }
  if (!d.quick && !d.restyle && d.stars === 3) happyMoment('rum', S.days.length);
  else if (d.quick && S.quick >= 5) happyMoment('snabb', S.days.length);
};
G.onRoomOpened = (r) => { G.startClean(r.id, false); say1(L(['{0} is open. Let us get to work!', '{0} är öppet. Nu sätter vi igång!'], L(r.name))); };
G.onBought = (k) => {
  G.show('reward', { icon: { allt: 'bighouse', stilar: 'palette', proffs: 'mop', startpaket: 'crate', mynt: 'jar' }[k] || 'star', title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) + (k === 'allt' ? ' ' + L(['Every room is open now.', 'Nu är alla rum öppna.']) : k === 'stilar' ? ' ' + L(['The new styles are waiting when you style a room.', 'De nya stilarna väntar när du inreder ett rum.']) : '') });
};
G.onScreen = (s) => { music(s === 'house' ? 'huset' : 'stada'); if (s === 'shop') { G.st8('butik_oppnad'); G.st8('butik_fran_' + (G.data?.mark || G.prevScreen || 'okand')); } G.prevScreen = s; };

// ---------- start ----------
let ready = false;
resize(); initInput(cv);
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200));
const firstTouch = () => { unlock(); if (ready) music(G.screen === 'house' ? 'huset' : 'stada'); window.removeEventListener('pointerdown', firstTouch); };
window.addEventListener('pointerdown', firstTouch);
// en ny dag sedan förra gången (inte första dagen): rutan «Medan du var borta» (u3)
const newDay = () => S.days.length > 0 && !S.days.includes(today());
function awayCheck(was) { if (!was || curJob()?.stage === 'scrub') return; if (rentDue() || giftReady() || messy().length) { G.show('away'); G.st8('borta_visad'); } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) { const was = newDay(); markSession(); markDay(); dagensGaster(); awayCheck(was); } else { touch(); persist(); } });

function boot() {
  ready = true;
  const was = newDay(); markSession(); markDay(); dagensGaster(); awayCheck(was);
  startShop((k) => { if (k) G.onBought(k); });
  startNotify((djup) => { if (djup === 'huset') G.go('house'); else if (!curJob()) G.go('house'); });
  if (isNew) G.st8('intro_start');
  // djuplänk sudsbury://v/<kod> lägger till en kompis
  try {
    const App = window.Capacitor?.Plugins?.App;
    App?.addListener?.('appUrlOpen', async (e) => { if (/^sudsbury:\/\/handelse/.test(e?.url || '')) { G.modal = null; G.go('house'); return; } const k = vanner.kodUrLank?.(e?.url || ''); if (!k) return; const res = await vanner.laggTill(k); if (res?.ok) { say1(L(['Friend added!', 'Kompis tillagd!'])); G.show('friends'); } });
  } catch { /* ok */ }
  // Game Center (1.1): varje sparning räknar fram prestationer och topplistor; tyst inloggning utan await.
  // På webben gör båda ingenting.
  setPersistHook((s) => gcSync(s));
  gcLogin().then((r) => { if (r?.authenticated) gcSync(S); }).catch(() => {});
}
boot();

// en gäst checkar ut medan spelet är öppet (kollas en gång i sekunden, aldrig mitt i en städning)
let gastT = 0;
function kollaGaster() { if (G.t - gastT < 1) return; gastT = G.t; if (curJob() || G.modal || (S.seen.guide | 0) < 99) return; if (dagensGaster()) { play('dorr'); say1(L(['Guests left!', 'Gäster åkte!'])); } }
let last = performance.now();
const FART = (() => { try { const f = Number(new URLSearchParams(location.search).get('fart')); return f > 0 && f <= 10 ? f : 1; } catch { return 1; } })();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000) * (window.__fart || FART); last = now; G.t += dt;
  window.balans8?.tick(dt); kollaGaster();
  ctx.imageSmoothingEnabled = false;
  begin();
  drawScreen(ctx, G.modal ? 0 : dt);
  if (G.modal) drawModal(ctx);
  drawFly(ctx);
  drawToast(ctx);
  end();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// för proven (tools/*.mjs)
window.__sh = { G, S, V, W, _w, roomBox, persist, cleanAll: _cleanAll, tidyAll: _tidyAll, fixAll: _fixAll, decorAll: _decorAll, tipRect, curJob, get ready() { return ready; } };
