// Skärmarna och rutorna: överraden, flikraden (Städa, Huset, Butik, Mer), butiken, «Mer» och rutorna
// (dagens gåva, svit, belöning, rummet klart, startpaketet, notisfrågan, guiden, kompisar, fler spel, rummets kort).
// Allt ritas som kakel och tvättlappar på klädnypor.
import { V, PAL as P, waves, rect, disc, icon, panel, sparkle, bubble } from './gfx.js';
import { text, para, wrap, textW, LINE } from './font.js';
import { button, iconButton, hit, modal, scroll, endScroll, scrollTo } from './ui.js';
import { G, say1, flyCoins, holdCoins, shownCoins } from './app.js';
import { L, LANG, LANGS, setLang, langName } from './i18n.js';
import { play, setMusic, setSfx, musicOn, soundOn } from './sound.js';
import { ROOMS, STYLES, SLOTS, GIFTS, MORE, SOAP_COST, TOOLS, GEAR, SOAP_STEP, STD_MAX, STD_TIP, STD_RENT } from './data.js';
import { S, persist, streakNow, giftReady, takeGift, gavoBonus, nastaGast, owns, PRODUCTS, ORDER, nick, rollNick, today, buySoap, styleOwned, buyStyle, roomOf, decorOf, curJob, rentDue, collectRent, messy, doneRooms, nextRoom, wishOf, levelsOpen, stdOf, stdCost, buyStd, gearOf, gearCost, buyGear, soapPart, hasPro } from './state.js';
import { buy, restore, priceText, canBuy } from './shop.js';
import { askOnce, declineAsk, notisOn, setNotis } from './notify.js';
import { vanner } from './vanner.js';
import { VERSION, WEB, APP_STORE_ID } from './config.js';
import { drawClean, swatch, roomBox, tipRect, W, beforeShot, heart, beforeImage, tidKort } from './room.js';
import { lage as handelseLage } from './handelse.js';
import { drawHouse } from './house.js';
import { drawRoom, cat, small, RW, RH } from './scene.js';
import { gcState, gcShow } from './gamecenter.js';

const openUrl = (u) => { try { const B = window.Capacitor?.Plugins?.Browser; if (B?.open) B.open({ url: u }); else window.open(u, '_blank'); } catch { window.open(u, '_blank'); } };
export const productName = (k) => L({ allt: ['Whole House', 'Hela huset'], stilar: ['Style Collection', 'Stilsamlingen'], proffs: ['Pro Tools', 'Proffsverktyg'], startpaket: ['Starter Kit', 'Startpaket'], mynt: ['Coin Jar', 'Myntburk'] }[k] || ['?', '?']);
const productAbout = (k) => L({
  allt: ['Everything: Pro Tools, the Style Collection, 10,000 coins and every room open right now.', 'Allt: Proffsverktyg, Stilsamlingen, 10 000 mynt och alla rum öppna direkt.'],
  stilar: ['Every premium wallpaper, rug and lamp: golden damask, the shell carpet and the crystal chandelier.', 'Alla premiumstilar: gulddamast, snäckmattan och kristallkronan.'],
  proffs: ['Wide sponge, steam mop (twice as fast) and the shine finder that points out the last spots.', 'Bred svamp, ångmopp (dubbelt så snabb) och glansfinnaren som visar de sista fläckarna.'],
  startpaket: ['1,500 coins and the steam mop – scrub twice as fast from today.', '1 500 mynt och ångmoppen – skrubba dubbelt så fort redan i dag.'],
  mynt: ['800 coins for new rooms and styles.', '800 mynt till nya rum och stilar.'],
}[k] || ['', '']);

// ---------- överraden ----------
export function drawHud(c) {
  const y = V.top, x = V.cx, w = V.cw;
  rect(c, 0, 0, V.W, y + 25, P.sea1); waves(c, 0, 2, V.W, y - 2, '#285f74'); rect(c, 0, y + 24, V.W, 1, P.ink0); rect(c, 0, y + 23, V.W, 1, P.sea2);
  let cx = x + 5;
  const sc = String(shownCoins(S.coins));
  icon(c, 'coin', cx, y + 4); text(c, sc, cx + 17, y + 8, { color: P.butter1 }); cx += 22 + textW(sc) + 4;
  icon(c, 'bucket', cx, y + 4); text(c, String(S.soap), cx + 17, y + 8, { color: P.sea5 }); cx += 22 + textW(String(S.soap));
  const done = ROOMS.filter((r) => S.rooms[r.id].done).length;
  icon(c, 'house', cx + 4, y + 4); text(c, `${done}/${ROOMS.length}`, cx + 21, y + 8, { color: P.mint1 });
  const sn = streakNow();
  icon(c, 'flame', x + w - 58, y + 4, { alpha: sn ? 1 : 0.4 }); text(c, String(sn), x + w - 41, y + 8, { color: sn ? P.coral0 : P.ink4 });
  hit(x + w - 60, y, 30, 27, () => G.show('streak'));
  iconButton(c, x + w - 26, y + 2, 'gift', () => G.show('gift'), { size: 20, dot: giftReady(), on: giftReady() });
}
// ---------- flikraden ----------
const TABS = [['clean', 'broom', ['Clean', 'Städa']], ['house', 'house', ['House', 'Huset']], ['shop', 'shop', ['Shop', 'Butik']], ['more', 'menu', ['More', 'Mer']]];
export const tabRect = (i) => { const y = V.H - V.bot - 32, tw = V.cw / 4; return { x: Math.round(V.cx + i * tw + 2), y: y + 3, w: Math.round(tw) - 4, h: 28 }; };
export function drawTabs(c) {
  const y = V.H - V.bot - 32, tw = V.cw / 4;
  rect(c, 0, y - 1, V.W, V.H - y + 1, P.sea1); waves(c, 0, y + 34, V.W, V.H - y - 34, '#285f74'); rect(c, 0, y - 1, V.W, 1, P.ink0);
  TABS.forEach(([id, ic, name], i) => {
    const r = tabRect(i), on = G.screen === id;
    const d = id === 'house' ? (rentDue() > 0 || ROOMS.some((rm) => S.rooms[rm.id].mess) || (!!ROOMS.find((rm) => !S.rooms[rm.id].open) && S.coins >= (ROOMS.find((rm) => !S.rooms[rm.id].open)?.cost ?? 1e9))) : false;
    button(c, r.x, r.y, r.w, r.h, '', () => { if (G.screen !== id) G.go(id); }, { kind: on ? 'coral' : 'sea', dot: d, noShine: true });
    icon(c, ic, r.x + Math.round(tw / 2) - 10, y + 3);
    text(c, L(name), r.x + Math.round(tw / 2) - 2, y + 20, { align: 'c', color: on ? P.ink0 : P.sea5 });
  });
}

// ---------- butiken ----------
export function drawShop(c) {
  const top = V.top + 26, bot = V.H - V.bot - 33, x = V.cx + 4, w = V.cw - 8;
  rect(c, 0, top, V.W, bot - top, P.sea0);
  for (let yy = top; yy < bot; yy += 12) for (let xx = (yy / 12) % 2 ? 6 : 0; xx < V.W; xx += 12) rect(c, xx, yy, 1, 1, P.sea1);
  const mark = G.data?.mark;
  const coinStyles = SLOTS.flatMap((s) => STYLES[s.id].filter((st) => st.cost).map((st) => ({ slot: s.id, st })));
  // köpens rader växer med beskrivningen (långa språk får fler rader)
  const iapH = (k) => Math.max(k === 'allt' ? 76 : 62, 19 + wrap(productAbout(k), w - 112).length * 9 + 10);
  const rowH = 44, gear = levelsOpen() ? GEAR : [], supH = rowH * (1 + gear.length), contentH = 18 + supH + 18 + coinStyles.length * rowH + 22 + ORDER.reduce((a, k) => a + iapH(k) + 4, 0) + 80;
  const off = scroll(c, 'shop', 0, top, V.W, bot - top, contentH);
  let y = top + 4 - off;
  heading(c, L(['Cleaning supplies', 'Städförråd']), x, y); y += 16;
  // lödderbomb för mynt
  panel(c, x, y, w, rowH - 4, mark === 'soap' && Math.sin(G.t * 6) > 0 ? 'butter' : 'card');
  icon(c, 'soap', x + 7, y + 6);
  text(c, L(['Soap bomb', 'Lödderbomb']) + `  (${S.soap})`, x + 28, y + 6, { color: P.ink1 });
  para(c, gearOf('soap') ? L(['Clears {0} % of the grime at once.', 'Tar {0} % av smutsen på en gång.'], Math.round(soapPart() * 100)) : L(['Clears a quarter of the grime at once.', 'Tar en fjärdedel av smutsen på en gång.']), x + 28, y + 17, w - 110, { color: P.ink3, lh: 9 });
  button(c, x + w - 74, y + 8, 68, 22, String(SOAP_COST), () => { if (buySoap()) { play('kop'); G.st8('lodder_kopt'); } else { play('fel'); say1(L(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), 'bad'); } }, { kind: S.coins >= SOAP_COST ? 'coral' : 'dark', icon: 'coin' });
  y += rowH;
  // städförrådets nivåer (state.js gearOf): bredare verktyg och starkare lödder
  for (const k of gear) {
    const n = gearOf(k), cost = gearCost(k), base = k === 'sponge' && hasPro() ? 9 : 6, bred = (q) => Math.round(q / base * 100), del = (q) => Math.round((soapPart() + (q - n) * SOAP_STEP) * 100);
    panel(c, x, y, w, rowH - 4, cost ? 'card' : 'mint');
    icon(c, k, x + 7, y + 6);
    text(c, (k === 'soap' ? L(['Soap bomb', 'Lödderbomb']) : L(TOOLS.find((q) => q.id === k).name)) + ' · ' + L(['Level {0}', 'Nivå {0}'], n), x + 28, y + 6, { color: P.ink1 });
    para(c, !cost ? L(['Highest level', 'Högsta nivån']) : k === 'soap' ? L(['Clears {0} % → {1} % of the grime', 'Tar {0} % → {1} % av smutsen'], del(n), del(n + 1)) : L(['Scrubs {0} % → {1} % wider', 'Gnuggar {0} % → {1} % bredare'], bred(n), bred(n + 1)), x + 28, y + 17, w - 110, { color: P.ink3, lh: 9 });
    if (cost) button(c, x + w - 74, y + 8, 68, 22, String(cost), () => { if (buyGear(k)) { play('kop'); G.st8('forrad_' + k); say1(L(['Better supplies! You will notice in the next room.', 'Bättre städförråd! Det märks i nästa rum.'])); } else { play('fel'); say1(L(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), 'bad'); } }, { kind: S.coins >= cost ? 'coral' : 'dark', icon: 'coin' });
    else icon(c, 'check', x + w - 24, y + 11);
    y += rowH;
  }
  y += 4;
  heading(c, L(['Styles for coins', 'Stilar för mynt']), x, y); y += 16;
  for (const { slot, st } of coinStyles) {
    const own = styleOwned(slot, st.id);
    panel(c, x, y, w, rowH - 4, own ? 'mint' : 'card');
    swatch(c, slot, st.id, x + 5, y + 5, 32, 30);
    text(c, L(st.name), x + 42, y + 8, { color: P.ink1 });
    text(c, L(SLOTS.find((s) => s.id === slot).name), x + 42, y + 21, { color: P.ink3 });
    if (own) text(c, '✓ ' + L(['Owned', 'Ägs']), x + w - 8, y + 14, { align: 'r', color: P.mint4 });
    else button(c, x + w - 74, y + 8, 68, 22, String(st.cost), () => { if (buyStyle(slot, st.id)) { play('kop'); G.st8('stil_kopt'); say1(L(['New style! Use it when you style a room.', 'Ny stil! Använd den när du inreder ett rum.'])); } else { play('fel'); say1(L(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), 'bad'); } }, { kind: S.coins >= st.cost ? 'coral' : 'dark', icon: 'coin' });
    y += rowH;
  }
  y += 6;
  heading(c, L(['For the house', 'Till huset']), x, y); y += 16;
  for (const k of ORDER) {
    const own = owns(k) && PRODUCTS[k].once, big = k === 'allt', hl = mark === k && Math.sin(G.t * 6) > 0;
    const h = iapH(k);
    panel(c, x, y, w, h - 4, big ? 'butter' : hl ? 'butter' : 'card');
    icon(c, PRODUCTS[k].icon, x + 6, y + 6);
    text(c, productName(k), x + 26, y + 7, { color: P.ink1 });
    if (big) { const b = L(['Best value', 'Bäst värde']); rect(c, x + w - textW(b) - 14, y - 4, textW(b) + 10, 12, P.ink0); rect(c, x + w - textW(b) - 13, y - 3, textW(b) + 8, 10, P.coral2); text(c, b, x + w - textW(b) - 9, y - 2, { color: P.paper }); }
    para(c, productAbout(k), x + 26, y + 19, w - 112, { color: P.ink3, lh: 9 });
    if (own) text(c, '✓ ' + L(['Unlocked', 'Upplåst']), x + w - 8, y + 20, { align: 'r', color: P.mint4 });
    else button(c, x + w - 80, y + (big ? 20 : 14), 74, 24, priceText(k), () => doBuy(k), { kind: 'coral' });
    y += h + 4;
  }
  button(c, x + 30, y + 2, w - 60, 22, L(['Restore purchases', 'Återställ köp']), doRestore, { kind: 'card', icon: 'restore' });
  para(c, L(['One-time purchases and a coin jar – no subscriptions. Purchases follow your Apple account. Every room can be opened without paying.', 'Engångsköp och en myntburk – inga prenumerationer. Köpen följer ditt Apple-konto. Alla rum går att öppna utan att betala.']), x + 6, y + 30, w - 12, { color: P.sea4, align: 'c' });
  endScroll(c);
  if (mark && !G.data.scrolled) { G.data.scrolled = 1; const i = ORDER.indexOf(mark); if (i >= 0) scrollTo('shop', 18 + supH + 18 + coinStyles.length * rowH + 22 + ORDER.slice(0, i).reduce((a, k) => a + iapH(k) + 4, 0) - 30); }
}
function heading(c, s, x, y) { text(c, s, x + 2, y + 3, { color: P.sea5, shadow: P.ink0 }); rect(c, x + textW(s) + 8, y + 7, V.cw - textW(s) - 20, 1, P.sea3); }
export async function doBuy(k) {
  if (!canBuy()) { say1(L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.'])); return; }
  G.st8('kop_start');
  const r = await buy(k);
  if (r === 'ok') { play('kop'); G.st8('kop:' + k + ':d' + Math.min(99, S.days.length)); G.onBought?.(k); }
  else if (r === 'pending') say1(L(['Waiting for approval …', 'Väntar på godkännande …']));
  else if (r === 'error') say1(L(['Could not reach the App Store.', 'Kunde inte nå App Store.']), 'bad');
}
async function doRestore() { const n = await restore(); say1(n === 'web' ? L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.']) : n === 'error' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : n > 0 ? L(['Purchases restored.', 'Köpen är återställda.']) : L(['Nothing to restore.', 'Inget att återställa.'])); }

// ---------- Mer ----------
function toggle(c, x, y, w, lab, on, fn, ic) {
  icon(c, ic, x, y + 2);
  text(c, lab, x + 20, y + 6, { color: P.ink1 });
  const bx = x + w - 30;
  hit(x, y - 3, w, 27, fn);
  rect(c, bx, y + 4, 30, 13, P.ink0); rect(c, bx + 1, y + 5, 28, 11, on ? P.mint2 : P.cream3);
  rect(c, bx + (on ? 17 : 1), y + 5, 12, 11, P.ink0); rect(c, bx + (on ? 18 : 2), y + 6, 10, 9, on ? P.paper : P.cream);
}
export function drawMore(c) {
  const top = V.top + 26, bot = V.H - V.bot - 33, x = V.cx + 6, w = V.cw - 12;
  rect(c, 0, top, V.W, bot - top, P.sea0);
  const gc = gcState().available;   // Game Center-raden bara i appen (1.1)
  const off = scroll(c, 'more', 0, top, V.W, bot - top, 500 + (gc ? 29 : 0));
  let y = top + 6 - off;
  const b = (lab, ic, fn, kind = 'card', o = {}) => { button(c, x, y, w, 24, lab, fn, { kind, icon: ic, ...o }); y += 29; };
  b(L(['Friends', 'Vänner']), 'friends', () => G.show('friends'), 'sea');
  if (gc) b(L(['Game Center', 'Game Center']), 'trophy', () => { G.st8('gamecenter'); gcShow('dashboard'); }, 'sea');
  b(L(['Daily gift', 'Dagens gåva']), 'gift', () => G.show('gift'), 'sea', { dot: giftReady() });
  if (doneRooms().length) b(L(['House book', 'Husboken']), 'house', () => { G.show('book', { i: 0 }); G.st8('husboken'); }, 'sea');
  b(L(['How to play', 'Så spelar du']), 'info', () => { G.guideStep = 0; G.show('guide'); }, 'coral');
  b(L(['More games from 8bitcat', 'Fler spel från 8bitcat']), 'more', () => { G.show('more'); G.st8('fler_spel'); }, 'mint');
  panel(c, x, y, w, 100, 'card'); y += 6;
  toggle(c, x + 6, y, w - 12, L(['Music', 'Musik']), musicOn(), () => setMusic(!musicOn()), musicOn() ? 'music' : 'music_off'); y += 23;
  toggle(c, x + 6, y, w - 12, L(['Sound', 'Ljud']), soundOn(), () => setSfx(!soundOn()), soundOn() ? 'sound' : 'sound_off'); y += 23;
  toggle(c, x + 6, y, w - 12, L(['Reminders', 'Påminnelser']), notisOn(), () => setNotis(!notisOn()), notisOn() ? 'bell' : 'bell_off'); y += 23;
  { const lx = x + 6, lw = Math.max(64, textW(langName()) + 16); icon(c, 'language', lx, y + 2); text(c, L(['Language', 'Språk']), lx + 20, y + 6, { color: P.ink1 }); button(c, x + w - 6 - lw, y + 1, lw, 18, langName(), () => G.show('lang'), { kind: 'card', noShine: true }); } y += 30;
  b(L(['Restore purchases', 'Återställ köp']), 'restore', doRestore);
  b(L(['Rate the game', 'Betygsätt spelet']), 'star', () => openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`));
  b(L(['Privacy', 'Integritet']), 'info', () => openUrl(WEB + 'privacy.html'));
  b(L(['Support', 'Support']), 'info', () => openUrl(WEB + 'support.html'));
  b(L(['Reset my friend code', 'Nollställ min kompiskod']), 'friends', async () => {
    if (G.resetAsk !== Math.floor(G.t / 8)) { G.resetAsk = Math.floor(G.t / 8); say1(L(['Tap again to erase your friend code and friends from the server.', 'Tryck igen för att radera din kompiskod och dina vänner från servern.'])); return; }
    const q = await vanner.nollstall(); G.resetAsk = null;
    say1(q.ok ? L(['Erased. You have a new code.', 'Raderat. Du har fått en ny kod.']) : L(['Could not reach the server. Try again later.', 'Kunde inte nå servern. Försök igen senare.']), q.ok ? 'good' : 'bad');
  });
  text(c, `Sudsbury House ${VERSION}${G.appinfo ? ' · ' + G.appinfo : ''}`, V.W / 2, y + 4, { align: 'c', color: P.sea3 });
  text(c, '8bitcat', V.W / 2, y + 15, { align: 'c', color: P.sea3 });
  endScroll(c);
}

// ---------- rutorna ----------
export const M = {};
// språkvalet (Mer → Språk): ett byte laddar om spelet på det nya språket
M.lang = (c) => {
  const r = modal(c, 224, 40 + Math.ceil(LANGS.length / 2) * 24, L(['Language', 'Språk']), G.close);
  const half = Math.floor((r.w - 4) / 2);
  LANGS.forEach(([id, name], k) => {
    const x = r.x + (k % 2) * (half + 4), y = r.y + Math.floor(k / 2) * 24;
    button(c, x, y, half, 20, name, () => { G.st8('sprak_' + id); setLang(id); }, { kind: id === LANG ? 'coral' : 'card', noShine: true });
  });
};
export function drawModal(c) { const f = M[G.modal]; if (f) f(c, G.mdata || {}); else G.close(); }

// dagens gåva: kortet vrids runt och visar gåvan (a6), sedan belöningsrutan där mynten flyger till räknaren (a2)
let flip = null;
export function openGift() {
  const i = S.gift.i % 7, got = takeGift(); if (!got) return;
  play('gava'); G.st8('gava');
  const coins = (got.coins || 0) + (got.bonus || 0); if (coins) holdCoins(coins);
  const parts = [got.coins && `${coins} ` + L(['coins', 'mynt']), got.soap && L(['{0} soap bombs', '{0} lödderbomber'], got.soap)].filter(Boolean);
  flip = { i, t: G.t, got: { r: { icon: got.soap && !got.coins ? 'bucket' : 'coin', title: L(['Day {0}', 'Dag {0}'], got.day), body: parts.join(', ') + (got.bonus ? L([' (bonus +{0})', ' (bonus +{0})'], got.bonus) : '') + '.', coins } } };
  if (G.modal !== 'gift') { G.close(); G.show('gift'); }
}
function drawFlip(c, x, y, w, h, g, k) {
  // 0–0,5 s: kortet vrids (bredden går mot noll och tillbaka), baksidan byts mot gåvan på halva vägen; sedan studsar det
  const q = Math.min(1, k / 0.5), sx = Math.abs(Math.cos(q * Math.PI)), front = q >= 0.5, lift = k > 0.5 ? Math.round(Math.sin(Math.min(1, (k - 0.5) / 0.3) * Math.PI) * 4) : Math.round(Math.sin(q * Math.PI) * 6);
  const ww = Math.max(2, Math.round(w * sx)), xx = Math.round(x + (w - ww) / 2), yy = y - lift;
  panel(c, xx, yy, ww, h, front ? 'butter' : 'coral');
  if (!front) { if (ww > 18) icon(c, 'gift', xx + ww / 2 - 8, yy + h / 2 - 8); return; }
  if (ww > 18) { icon(c, g.soap && !g.coins ? 'bucket' : 'coin', xx + ww / 2 - 8, yy + 12); text(c, g.coins ? String(g.coins) + (g.soap ? '+' : '') : '×' + g.soap, xx + ww / 2, yy + 32, { align: 'c', color: P.ink0 }); }
  if (k > 0.5) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, d = (k - 0.5) * 50; sparkle(c, x + w / 2 + Math.cos(a) * d, y + h / 2 + Math.sin(a) * d * 0.7, 1, P.butter0); }
}
M.gift = (c) => {
  const r = modal(c, 236, 226, L(['Daily gift', 'Dagens gåva']), G.close);
  para(c, L(['A gift for every day you come to the house. A missed day takes nothing away.', 'En gåva för varje dag du kommer till huset. En missad dag tar inte bort något.']), r.x + 2, r.y, r.w - 4, { color: P.ink3, align: 'c' });
  const cw = Math.floor((r.w - 12) / 4), ch = 52, cur = S.gift.i % 7, ready = giftReady();
  const fl = flip && G.t - flip.t < 1.1 ? flip : null;
  if (flip && !fl) { const got = flip.got; flip = null; G.close(); G.show('reward', got.r); return; }
  GIFTS.forEach((g, i) => {
    const col = i % 4, row = Math.floor(i / 4), gx = r.x + col * (cw + 4) + (row ? cw / 2 + 2 : 0), gy = r.y + 26 + row * (ch + 6);
    if (fl && fl.i === i) { drawFlip(c, gx, gy, cw, ch, g, G.t - fl.t); return; }
    const taken = i < cur || (i === cur && !ready) || (fl && i === fl.i), now = i === cur && ready && !fl;
    panel(c, gx, gy, cw, ch, now ? 'coral' : taken ? 'card' : 'tile');
    text(c, L(['Day {0}', 'Dag {0}'], i + 1), gx + cw / 2, gy + 4, { align: 'c', color: taken ? P.ink4 : P.ink0 });
    icon(c, g.soap && !g.coins ? 'bucket' : 'coin', gx + cw / 2 - 8, gy + 16, { alpha: taken ? 0.4 : 1 });
    text(c, g.coins ? String(g.coins) + (g.soap ? '+' : '') : '×' + g.soap, gx + cw / 2, gy + 36, { align: 'c', color: taken ? P.ink4 : P.ink0 });
    if (taken) icon(c, 'check', gx + cw - 16, gy + 2);
  });
  const sn = streakNow();
  text(c, L(['Streak: {0} days', 'Svit: {0} dagar'], sn) + (gavoBonus() ? ' · +20%' : ''), r.x + r.w / 2, r.y + r.h - 46, { align: 'c', color: P.coral3 });
  if (ready && !fl) button(c, r.x + 20, r.y + r.h - 32, r.w - 40, 26, L(['Open today\'s gift', 'Öppna dagens gåva']), () => openGift(), { kind: 'coral', icon: 'gift' });
  else if (!fl) text(c, L(['Come back tomorrow for the next card.', 'Kom tillbaka i morgon för nästa kort.']), r.x + r.w / 2, r.y + r.h - 24, { align: 'c', color: P.ink3 });
};
// höjden följer texten, så att rutan inte får tom yta på korta språk och får plats på långa
const rad = (t, w) => wrap(t, w).length * LINE;
M.streak = (c) => {
  const om = L(['The number shows how many days in a row you have cleaned. A missed day takes nothing away: from your third gift on, every daily gift gives 20 % more coins.', 'Siffran visar hur många dagar i rad du har städat. En missad dag tar inte bort något: från din tredje gåva ger varje dagens gåva 20 % mer mynt.']);
  const r = modal(c, 220, 64 + rad(om, Math.min(220, V.cw - 8) - 20), L(['Your streak', 'Din svit']), G.close);
  icon(c, 'flame', r.x + r.w / 2 - 8, r.y + 2);
  text(c, L(['{0} days in a row', '{0} dagar i rad'], streakNow()), r.x + r.w / 2, r.y + 22, { align: 'c', color: P.coral3 });
  para(c, om, r.x + 2, r.y + 36, r.w - 4, { color: P.ink1 });
};
// belöningsruta: ikon, rubrik, text, ett tryck stänger
M.reward = (c, d) => {
  const r = modal(c, 220, 100 + rad(d.body || '', Math.min(220, V.cw - 8) - 24), d.title || '', G.close);
  const k = Math.min(1, (G.t - (d.t0 ??= G.t)) * 3);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + G.t; bubble(c, r.x + r.w / 2 + Math.cos(a) * 34 * k, r.y + 20 + Math.sin(a) * 14 * k, 2); }
  icon(c, d.icon || 'star', r.x + r.w / 2 - 8, r.y + 12);
  if (d.coins && !d.flown && G.t - d.t0 > 0.35) { d.flown = 1; flyCoins(r.x + r.w / 2, r.y + 20, d.coins); }
  para(c, d.body || '', r.x + 4, r.y + 42, r.w - 8, { color: P.ink1, align: 'c' });
  button(c, r.x + 40, r.y + r.h - 28, r.w - 80, 22, L(['Lovely!', 'Härligt!']), G.close, { kind: 'coral' });
};
// rummet är klart: rummet i miniatyr, stjärnor och mynt
M.roomdone = (c, d) => {
  const room = roomOf(d.id), title = d.restyle ? L(['New look!', 'Ny stil!']) : d.quick ? L(['Spick and span!', 'Skinande rent!']) : L(['{0} sparkles!', '{0} glänser!'], L(room.name));
  const body = d.restyle ? L(['The guests will love it.', 'Gästerna kommer att älska det.']) : d.quick ? (d.double ? L(["First quick clean today – double tips!", 'Dagens första snabbstädning – dubbel dricks!']) : L(['Fresh for the next guests.', 'Fräscht för nästa gäster.'])) : L(['Guests can stay here now and pay rent every day. Open the next room in the house!', 'Nu kan gäster bo här och betala hyra varje dag. Öppna nästa rum i huset!']);
  const mw = Math.min(236, V.cw - 8), iw = Math.min(mw - 16, 160), ih = Math.round(iw * RH / RW), lines = wrap(body, mw - 24).length;
  const starsH = !d.quick && !d.restyle ? 22 : 0, payH = d.pay ? 12 : 0, evH = (d.ev ? 12 : 0) + (d.wish ? 12 : 0) + (d.std ? 12 : 0);
  const r = modal(c, 236, 20 + ih + 6 + starsH + payH + evH + lines * LINE + 8 + 30, title, G.close);
  const im = d.im || (d.im = (() => { const cv = document.createElement('canvas'); cv.width = RW; cv.height = RH; drawRoom(cv.getContext('2d'), d.id, 0, 0, { decor: decorOf(d.id), t: 1, sparkle: true }); return cv; })());
  if (d.before === undefined) d.before = G.lastBefore?.id === d.id ? G.lastBefore.cv : null;
  d.t0 ??= G.t;
  const ix = r.x + r.w / 2 - iw / 2, age = G.t - d.t0, sweep = d.before ? Math.max(0, Math.min(1, (age - 0.3) / 1)) : 1;
  rect(c, ix - 1, r.y - 1, iw + 2, ih + 2, P.ink0);
  c.save(); c.imageSmoothingEnabled = false;
  if (sweep < 1) { c.drawImage(small(d.before, iw, ih), Math.round(ix), r.y); c.beginPath(); c.rect(ix, r.y, Math.round(iw * sweep), ih); c.clip(); }
  c.drawImage(small(im, iw, ih), Math.round(ix), r.y); c.restore();
  if (sweep > 0 && sweep < 1) { const sx = Math.round(ix + iw * sweep); rect(c, sx - 1, r.y, 2, ih, P.white); rect(c, sx - 3, r.y, 1, ih, P.butter0); for (let i = 0; i < 4; i++) sparkle(c, sx, r.y + ((i * 37 + Math.floor(G.t * 20) * 13) % ih), 2, P.white); if (!d.swoosh) { d.swoosh = 1; play('glans'); } }
  if (sweep >= 1) for (let i = 0; i < 6; i++) { const kk = (G.t * 0.8 + i / 6) % 1; sparkle(c, ix + ((i * 47) % iw), r.y + ((i * 31) % ih), kk < 0.5 ? 2 : 1, P.white); }
  const after = d.before ? 1.35 : 0.1;   // stjärnorna och mynten kommer när svepet är klart
  let y = r.y + ih + 6;
  if (starsH) { for (let s2 = 0; s2 < 3; s2++) { const on = s2 < d.stars, a = Math.min(1, (age - after) * 2 - s2 * 0.4); if (a > 0) text(c, on ? '★' : '☆', r.x + r.w / 2 - 22 + s2 * 18, y, { scale: 2, color: on ? P.butter2 : P.cream3, outline: P.ink0 }); } y += 22; }
  if (d.pay) { icon(c, 'coin', r.x + r.w / 2 - textW('+' + d.pay) / 2 - 10, y - 4); text(c, '+' + d.pay, r.x + r.w / 2 + 8, y, { align: 'c', color: P.butter4 }); if (!d.flown && age > after + 1.1) { d.flown = 1; flyCoins(r.x + r.w / 2, y, d.pay); } y += 12; }
  if (d.std) { text(c, L(['Room standard +{0}', 'Rummets standard +{0}'], d.std), r.x + r.w / 2, y, { align: 'c', color: P.mint4 }); y += 12; }
  if (d.wish) { const tw2 = textW(L(['Wish granted! +{0}', 'Önskan uppfylld! +{0}'], d.wish)); heart(c, r.x + r.w / 2 - tw2 / 2 - 10, y); text(c, L(['Wish granted! +{0}', 'Önskan uppfylld! +{0}'], d.wish), r.x + r.w / 2, y, { align: 'c', color: P.coral3 }); y += 12; }
  if (d.ev) { text(c, L(['Winter Tidy-Up bonus +{0}', 'Vinterstädningen: +{0} extra'], d.ev), r.x + r.w / 2, y, { align: 'c', color: P.sea3 }); y += 12; }
  para(c, body, r.x + 4, y, r.w - 8, { color: P.ink1, align: 'c' });
  button(c, r.x + 30, r.y + r.h - 28, r.w - 60, 22, L(['Lovely!', 'Härligt!']), () => { if (d.pay && !d.flown) { d.flown = 1; flyCoins(r.x + r.w / 2, y, d.pay); } G.close(); G.afterRoom?.(d); }, { kind: 'coral', icon: 'sparkles' });
};
// Husboken (s5): varje klart rum före och efter, att bläddra i och dela som bild med kompiskoden
const afterImg = (id) => { const cv = document.createElement('canvas'); cv.width = RW; cv.height = RH; drawRoom(cv.getContext('2d'), id, 0, 0, { decor: decorOf(id), t: 1 }); return cv; };
M.book = (c, d) => {
  const list = doneRooms(); if (!list.length) { G.close(); return; }
  const i = ((d.i | 0) % list.length + list.length) % list.length, room = list[i];
  const mw = Math.min(240, V.cw - 8), iw = Math.min(mw - 16, 200), ih = Math.round(iw * RH / RW);
  const r = modal(c, 240, 20 + 12 + ih + 8 + 22 + 8 + 14, L(['House book', 'Husboken']), G.close);
  text(c, L(room.name), r.x + r.w / 2, r.y, { align: 'c', color: P.coral3 });
  text(c, `${i + 1}/${list.length}`, r.x + r.w, r.y, { align: 'r', color: P.ink4 });
  const key = room.id + JSON.stringify(decorOf(room.id));
  if (d.key !== key) { d.key = key; d.after = afterImg(room.id); d.before = beforeImage(room.id); d.t0 = G.t; }
  const ix = Math.round(r.x + r.w / 2 - iw / 2), iy = r.y + 12, k = 0.5 - 0.5 * Math.cos(Math.max(0, G.t - d.t0 - 0.5) * 1.6), sx = Math.round(iw * k);
  rect(c, ix - 1, iy - 1, iw + 2, ih + 2, P.ink0);
  c.save(); c.imageSmoothingEnabled = false; c.drawImage(small(d.before, iw, ih), ix, iy); c.beginPath(); c.rect(ix, iy, sx, ih); c.clip(); c.drawImage(small(d.after, iw, ih), ix, iy); c.restore();
  if (sx > 1 && sx < iw - 1) { rect(c, ix + sx - 1, iy, 2, ih, P.white); sparkle(c, ix + sx, iy + ((Math.floor(G.t * 12) * 17) % ih), 2, P.white); }
  text(c, L(['Before', 'Före']), ix + iw - 4, iy + ih - 11, { align: 'r', color: P.paper, outline: P.ink0 });
  text(c, L(['After', 'Efter']), ix + 4, iy + ih - 11, { color: P.paper, outline: P.ink0 });
  const by = iy + ih + 8, bw = 40;
  button(c, r.x, by, bw, 22, '<', () => { G.mdata = { i: i - 1 }; }, { kind: 'card' });
  button(c, r.x + r.w - bw, by, bw, 22, '>', () => { G.mdata = { i: i + 1 }; }, { kind: 'card' });
  button(c, r.x + bw + 6, by, r.w - 2 * bw - 12, 22, L(['Share', 'Dela']), () => shareBook(room, d.before, d.after), { kind: 'coral', icon: 'share' });
  text(c, L(['Show friends how far you have come.', 'Visa kompisarna hur långt du har kommit.']), r.x + r.w / 2, by + 30, { align: 'c', color: P.ink3 });
};
async function shareBook(room, before, after) {
  G.st8('husboken_dela');
  const S3 = 3, W2 = RW * 2 + 18, H2 = RH + 44, cv = document.createElement('canvas'); cv.width = W2 * S3; cv.height = H2 * S3;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.scale(S3, S3);
  rect(g, 0, 0, W2, H2, P.cream); rect(g, 0, 0, W2, 1, P.ink0); rect(g, 0, H2 - 1, W2, 1, P.ink0);
  text(g, 'Sudsbury House · ' + L(room.name), W2 / 2, 6, { align: 'c', color: P.coral3 });
  rect(g, 5, 19, RW + 2, RH + 2, P.ink0); g.drawImage(before, 6, 20); rect(g, RW + 11, 19, RW + 2, RH + 2, P.ink0); g.drawImage(after, RW + 12, 20);
  text(g, L(['Before', 'Före']), 10, RH + 8, { color: P.paper, outline: P.ink0 }); text(g, L(['After', 'Efter']), RW + 16, RH + 8, { color: P.paper, outline: P.ink0 });
  const kod = vanner.kod();
  text(g, kod ? L(['My friend code: {0}', 'Min kompiskod: {0}'], kod.slice(0, 3) + ' ' + kod.slice(3)) : 'Sudsbury House', W2 / 2, H2 - 18, { align: 'c', color: P.ink1 });
  try {
    const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
    const file = new File([blob], 'sudsbury-house.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text: L(['{0} in Sudsbury House – before and after!', '{0} i Sudsbury House – före och efter!'], L(room.name)) }); return; }
  } catch { /* avbrutet eller ingen bilddelning */ }
  G.invite?.();
}
// medan du var borta (u3): en ny dag – hyran, gåvan, stökiga rum och händelsen, med «Hämta allt»
M.away = (c, d) => {
  const rent = rentDue(), gift = giftReady(), mess = messy().length, hl = handelseLage();
  const rows = [];
  if (rent) rows.push(['guest', L(['Rent from {0} rooms: {1} coins', 'Hyra från {0} rum: {1} mynt'], doneRooms().length, rent)]);
  if (gift) rows.push(['gift', L(["Today's gift is waiting", 'Dagens gåva väntar']), true]);
  if (mess) rows.push(['broom', L(['{0} rooms need a quick clean', '{0} rum behöver snabbstädas'], mess)]);
  if (hl && !hl.klar) rows.push(['star', L(['Winter Tidy-Up: {0}/{1} cleans', 'Vinterstädningen: {0}/{1} städningar'], hl.n, hl.ev.mal)]);
  if (!rows.length) { G.close(); return; }
  const r = modal(c, 226, 20 + 18 + rows.length * 22 + 10 + 56, L(['While you were away', 'Medan du var borta']), G.close);
  cat(c, r.x + 12, r.y + 16, { t: G.t, sit: true, happy: true });
  text(c, L(['Pip kept an eye on the house.', 'Pip har hållit koll på huset.']), r.x + 26, r.y + 4, { color: P.ink3 });
  rows.forEach(([ic, t], i) => { const y = r.y + 22 + i * 22; panel(c, r.x, y, r.w, 20, 'tile'); icon(c, ic, r.x + 3, y + 2); text(c, t, r.x + 23, y + 6, { color: P.ink1 }); });
  const any = rent || gift;
  button(c, r.x + 10, r.y + r.h - 54, r.w - 20, 24, any ? L(['Collect everything', 'Hämta allt']) : L(['To the house', 'Till huset']), () => {
    G.st8('borta_hamta');
    const n = collectRent(); if (n) flyCoins(r.x + r.w / 2, r.y + 32, n, false);
    G.close();
    if (gift) openGift(); else if (mess) G.go('house');
  }, { kind: 'coral', icon: any ? 'coin' : 'house' });
  button(c, r.x + 40, r.y + r.h - 24, r.w - 80, 20, L(['Later', 'Senare']), G.close, { kind: 'card' });
};
// för lite mynt till nästa rum (p4): gratisvägen först, sedan Startpaketet och Myntburken (bara om passet inte redan visat ett köp). Högst en gång om dagen.
M.short = (c, d) => {
  const rent = rentDue(), mess = messy().length, kit = d.kop && !owns('startpaket') && !owns('allt'), vt = nastaGast();
  const r = modal(c, 230, 20 + 14 + 75 + (d.kop ? 6 + 12 + 32 + (kit ? 32 : 0) : 0) + 4, L(['{0} more coins', '{0} mynt till'], d.need), G.close);
  para(c, L(['Free ways to get there:', 'Gratis vägar dit:']), r.x + 2, r.y, r.w - 4, { color: P.ink3 });
  let y = r.y + 14;
  const free = [
    ['guest', rent ? L(['Collect rent: +{0}', 'Hämta hyran: +{0}'], rent) : L(['Rent comes every day', 'Hyran kommer varje dag']), rent ? () => { const n = collectRent(); if (n) flyCoins(r.x + r.w / 2, y, n, false); G.close(); G.st8('brist_hyra'); } : null],
    ['broom', mess ? L(['Quick clean a room ({0})', 'Snabbstäda ett rum ({0})'], mess) : vt ? L(['Next guest leaves in {0}', 'Nästa gäst åker om {0}'], tidKort(vt)) : L(['Guests check out tomorrow', 'Gäster checkar ut i morgon']), mess ? () => { G.close(); G.st8('brist_snabb'); G.startClean?.(messy()[0].id, true); } : null],
    ['gift', giftReady() ? L(["Open today's gift", 'Öppna dagens gåva']) : L(['Next gift tomorrow', 'Nästa gåva i morgon']), giftReady() ? () => { G.close(); openGift(); } : null],
  ];
  free.forEach(([ic, t, fn]) => { panel(c, r.x, y, r.w, 22, fn ? 'mint' : 'tile'); icon(c, ic, r.x + 3, y + 3); text(c, t, r.x + 23, y + 7, { color: fn ? P.ink0 : P.ink4 }); if (fn) hit(r.x, y - 2, r.w, 26, fn); y += 25; });
  if (!d.kop) return;   // högst ett köperbjudande per spelpass
  y += 6; text(c, L(['Or get there right away:', 'Eller kom dit direkt:']), r.x + 2, y, { color: P.ink3 }); y += 12;
  if (kit) button(c, r.x, y, r.w, 26, productName('startpaket') + ' · ' + priceText('startpaket'), () => { G.close(); G.st8('brist_startpaket'); doBuy('startpaket'); }, { kind: 'coral', icon: 'crate' });
  if (kit) y += 32;
  button(c, r.x, y, r.w, 26, productName('mynt') + ' · ' + priceText('mynt'), () => { G.close(); G.st8('brist_myntburk'); doBuy('mynt'); }, { kind: kit ? 'butter' : 'coral', icon: 'jar' });
};
// höj ett rums standard (kortet i husvyn och knappen på städskärmen)
export function raiseStd(id) {
  if (!buyStd(id)) { play('fel'); say1(L(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), 'bad'); return; }
  play('kop'); G.st8('standard_' + stdOf(id)); say1(L(['Standard {0}! The guests pay more now.', 'Standard {0}! Nu betalar gästerna mer.'], stdOf(id)));
}
G.raiseStd = raiseStd;
// rummets kort i husvyn
M.roominfo = (c, d) => {
  const room = roomOf(d.id), st = S.rooms[d.id], lv = levelsOpen() && st.done, n = stdOf(d.id), cost = stdCost(d.id), full = L(['+{0} coins per quick clean, +{1} rent a day', '+{0} mynt per snabbstädning, +{1} hyra om dagen'], STD_TIP * Math.max(1, n), STD_RENT * Math.max(1, n)), fh = rad(full, Math.min(230, V.cw - 8) - 20) - LINE, r = modal(c, 230, 278 + (lv ? 58 + fh : 0), L(room.name), G.close);
  const im = d.im && d.imKey === JSON.stringify(decorOf(d.id)) ? d.im : (() => { const cv = document.createElement('canvas'); cv.width = RW; cv.height = RH; drawRoom(cv.getContext('2d'), d.id, 0, 0, { decor: decorOf(d.id), t: 1 }); d.imKey = JSON.stringify(decorOf(d.id)); return (d.im = cv); })();
  const iw = Math.min(r.w, 150), ih = Math.round(iw * RH / RW);
  rect(c, r.x + r.w / 2 - iw / 2 - 1, r.y - 1, iw + 2, ih + 2, P.ink0); c.drawImage(small(im, iw, ih), Math.round(r.x + r.w / 2 - iw / 2), r.y);
  let y = r.y + ih + 5;
  for (let s = 0; s < 3; s++) text(c, s < st.stars ? '★' : '☆', r.x + r.w / 2 - 14 + s * 10, y, { color: P.butter2, outline: P.ink0 });
  y += 12;
  const w = wishOf(d.id);
  if (w) { const st2 = STYLES[w.slot].find((x) => x.id === w.style); panel(c, r.x, y, r.w, 20, w.ok ? 'mint' : 'butter'); heart(c, r.x + 5, y + 7, w.ok ? P.coral1 : P.coral2); text(c, w.ok ? L(['The guest is happy!', 'Gästen är nöjd!']) : L(['Guest wish: {0}', 'Gästen önskar: {0}'], L(st2.name)), r.x + 16, y + 6, { color: P.ink0 }); y += 24; }
  else para(c, L(room.about), r.x + 2, y, r.w - 4, { color: P.ink3, align: 'c' });
  // rummets standard: en ruta per nivå, vad nivån ger och nästa nivå för mynt
  if (lv) {
    const y0 = r.y + r.h - 116 - fh;
    text(c, L(['Room standard {0}/{1}', 'Rummets standard {0}/{1}'], n, STD_MAX), r.x + r.w / 2, y0, { align: 'c', color: P.coral3 });
    for (let k = 0; k < STD_MAX; k++) { const bx = Math.round(r.x + r.w / 2 - STD_MAX * 4.5 + k * 9); rect(c, bx, y0 + 11, 8, 5, P.ink0); rect(c, bx + 1, y0 + 12, 6, 3, k < n ? P.butter1 : P.cream3); }
    para(c, full, r.x + 2, y0 + 19, r.w - 4, { color: P.ink3, align: 'c' });
    if (cost) button(c, r.x + 14, y0 + 31 + fh, r.w - 28, 22, L(['Raise the standard: {0}', 'Höj standarden: {0}'], cost), () => raiseStd(d.id), { kind: S.coins >= cost ? 'butter' : 'dark', icon: 'coin' });
    else text(c, L(['Highest level', 'Högsta nivån']), r.x + r.w / 2, y0 + 37 + fh, { align: 'c', color: P.mint4 });
  }
  if (doneRooms().length) button(c, r.x + 14, r.y + r.h - 56, r.w - 28, 22, L(['House book: before & after', 'Husboken: före och efter']), () => { G.close(); G.show('book', { i: doneRooms().findIndex((x) => x.id === d.id) }); }, { kind: 'card', icon: 'info' });
  button(c, r.x + 14, r.y + r.h - 28, r.w - 28, 22, L(['Restyle the room', 'Inred om rummet']), () => { G.close(); G.startClean?.(d.id, false, { restyle: true }); }, { kind: 'coral', icon: 'palette' });
};
// startpaketet: en hink med presenter på trappan (ingen nedräkning, det finns alltid i butiken)
M.offer = (c) => {
  if (owns('startpaket')) { G.close(); return; }
  const om = L(['Someone left a parcel for the house. Inside: 1500 coins and a steam mop that scrubs twice as fast – enough to open the next rooms sooner.', 'Någon har lämnat ett paket till huset. I det: 1500 mynt och en ångmopp som skrubbar dubbelt så fort – nog för att öppna nästa rum tidigare.']), h1 = rad(om, Math.min(226, V.cw - 8) - 20), r = modal(c, 226, 20 + 22 + h1 + 6 + 18 + 6 + 66, L(['A parcel on the doorstep', 'Ett paket på trappan']), G.close);
  icon(c, 'crate', r.x + r.w / 2 - 8, r.y + 2);
  para(c, om, r.x + 2, r.y + 22, r.w - 4, { color: P.ink1, align: 'c' });
  const iy = r.y + 26 + h1, cx = r.x + r.w / 2; icon(c, 'coin', cx - 40, iy); text(c, '1500', cx - 22, iy + 4, { color: P.butter4 }); icon(c, 'mop', cx + 14, iy); text(c, '×2', cx + 32, iy + 4, { color: P.sea2 });
  button(c, r.x + 10, r.y + r.h - 64, r.w - 20, 26, productName('startpaket') + ' · ' + priceText('startpaket'), () => { G.close(); doBuy('startpaket'); }, { kind: 'coral', icon: 'crate' });
  button(c, r.x + 50, r.y + r.h - 30, r.w - 100, 20, L(['Not now', 'Inte nu']), G.close, { kind: 'card' });
};
// spelets egen ruta före Apples fråga om notiser (efter första rummet)
M.notis = (c) => {
  const mw = Math.min(222, V.cw - 8) - 16, t1 = L(['What a first room! Guests check out every day and leave a little mess behind. Shall I tell you when a room needs you?', 'Vilket första rum! Gäster checkar ut varje dag och lämnar lite stök efter sig. Ska jag säga till när ett rum behöver dig?']), t2 = L(['At most one reminder a day. Turn it off in More.', 'Högst en påminnelse om dagen. Stäng av under Mer.']);
  const h1 = Math.max(42, 2 + rad(t1, mw - 36)), h2 = rad(t2, mw - 4), r = modal(c, 222, 20 + h1 + 6 + h2 + 8 + 56, L(['A note from Pip', 'En lapp från Pip']), null);
  cat(c, r.x + 16, r.y + 34, { t: G.t, sit: true, happy: true });
  para(c, t1, r.x + 34, r.y + 2, r.w - 36, { color: P.ink1 });
  para(c, t2, r.x + 2, r.y + h1 + 6, r.w - 4, { color: P.ink3, align: 'c' });
  button(c, r.x, r.y + r.h - 54, r.w, 24, L(['Yes, remind me', 'Ja, påminn mig']), () => { G.close(); askOnce(); }, { kind: 'coral', icon: 'bell' });
  button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 20, L(['Not now', 'Inte nu']), () => { declineAsk(); G.close(); }, { kind: 'card' });
};
// så spelar du (guiden: öppnas från Mer, och visas som tips första gången)
export const GUIDE = [
  ['broom', ['Tidy up', 'Plocka'], ['Drag each thing on the floor to where it belongs: the rubbish bag, the laundry basket, the keep box, the sink …', 'Dra varje sak på golvet dit den hör: soppåsen, tvättkorgen, sparlådan, diskhon …']],
  ['sponge', ['Scrub', 'Skrubba'], ['Pick a tool and rub with your finger. The cloth takes dust, the sponge takes stains and the duster takes cobwebs. Soap bombs clear a quarter at once.', 'Välj ett verktyg och gnugga med fingret. Trasan tar damm, svampen fläckar och dammvippan spindelnät. Lödderbomben tar en fjärdedel på en gång.']],
  ['hand', ['Fix', 'Laga'], ['Tap the red bubbles to fix what is broken: a crooked painting, a dead bulb, a thirsty plant.', 'Tryck på de röda bubblorna och laga det trasiga: en sned tavla, en trasig glödlampa, en törstig växt.']],
  ['palette', ['Make it pretty', 'Gör fint'], ['Choose a wallpaper, a rug and a lamp. New styles are in the Shop.', 'Välj tapet, matta och lampa. Nya stilar finns i Butiken.']],
  ['house', ['The house', 'Huset'], ['Guests move into every finished room and pay rent. Open the next room under House. When guests check out, give the room a quick clean.', 'Gäster flyttar in i varje färdigt rum och betalar hyra. Öppna nästa rum under Huset. När gäster checkar ut, snabbstäda rummet.']],
  ['star', ['Raise the standard', 'Höj standarden'], ['After four rooms you can raise the standard of each room under House: the guests pay more. Better tools are in the Shop.', 'Efter fyra rum kan du höja standarden i varje rum under Huset: då betalar gästerna mer. Bättre verktyg finns i Butiken.']],
  ['gift', ['Every day', 'Varje dag'], ['Open the daily gift and keep your streak. The first quick clean of the day pays double tips.', 'Öppna dagens gåva och håll sviten. Dagens första snabbstädning ger dubbel dricks.']],
];
M.guide = (c) => {
  const n = GUIDE.length, i = Math.max(0, Math.min(n - 1, G.guideStep | 0)), [ic, t, body] = GUIDE[i];
  const r = modal(c, 222, 124 + Math.max(...GUIDE.map((g) => rad(L(g[2]), Math.min(222, V.cw - 8) - 24))), L(['How to play', 'Så spelar du']), G.close);
  panel(c, r.x + r.w / 2 - 20, r.y + 2, 40, 30, 'tile');
  icon(c, ic, r.x + r.w / 2 - 8, r.y + 9);
  text(c, L(t), r.x + r.w / 2, r.y + 40, { align: 'c', color: P.coral3 });
  para(c, L(body), r.x + 4, r.y + 56, r.w - 8, { color: P.ink1 });
  for (let k = 0; k < n; k++) { const dx = Math.round(r.x + r.w / 2 - (n - 1) * 5 + k * 10 - 3); rect(c, dx, r.y + r.h - 38, 6, 6, P.ink0); rect(c, dx + 1, r.y + r.h - 37, 4, 4, k === i ? P.coral2 : P.cream3); }
  const bw = (r.w - 8) / 2, by = r.y + r.h - 26;
  if (i > 0) button(c, r.x, by, bw, 22, L(['Back', 'Tillbaka']), () => { G.guideStep = i - 1; }, { kind: 'card' });
  else button(c, r.x, by, bw, 22, L(['Skip', 'Hoppa över']), G.close, { kind: 'card' });
  button(c, r.x + bw + 8, by, bw, 22, i < n - 1 ? L(['Next', 'Nästa']) : L(['Done', 'Klar']), () => { if (i < n - 1) G.guideStep = i + 1; else G.close(); }, { kind: 'coral' });
};
// kompisar: sexsiffrig kod, smeknamn ur en fast lista, ingen inloggning
const fr = { list: null, t: -99, code: '', busy: false, entering: false };
const roomsDone = () => ROOMS.filter((r) => S.rooms[r.id].done).length;
M.friends = (c) => {
  const r = modal(c, 240, 340, L(['Friends', 'Vänner']), () => { fr.entering = false; G.close(); });
  if (G.t - fr.t > 20 && !fr.busy) { fr.t = G.t; fr.busy = true; vanner.reg({ namn: nick(), sprak: LANG, rang: roomsDone(), streak: streakNow() }).then(() => vanner.lista(today())).then((l) => { fr.list = l?.vanner || vanner.cachad?.()?.vanner || fr.list || []; fr.busy = false; }).catch(() => { fr.busy = false; }); }
  const kod = vanner.kod();
  let y = r.y;
  panel(c, r.x, y, r.w, 54, 'sea');
  text(c, L(['Your friend code', 'Din kompiskod']), r.x + 8, y + 5, { color: P.sea5 });
  text(c, kod ? kod.slice(0, 3) + ' ' + kod.slice(3) : '· · ·', r.x + 8, y + 17, { scale: 2, color: P.butter1 });
  text(c, nick(), r.x + 8, y + 40, { color: P.paper });
  iconButton(c, r.x + r.w - 52, y + 28, 'restore', () => { rollNick(); fr.t = -99; }, { size: 20 });
  iconButton(c, r.x + r.w - 26, y + 28, 'share', () => G.invite?.(), { size: 20, on: true });
  y += 60;
  if (fr.entering) {
    text(c, L(["Enter a friend's code", 'Skriv en kompis kod']), r.x + r.w / 2, y + 2, { align: 'c', color: P.coral3 });
    const shown = (fr.code + '------').slice(0, 6);
    text(c, shown.slice(0, 3) + ' ' + shown.slice(3), r.x + r.w / 2, y + 14, { align: 'c', scale: 2, color: P.ink1 });
    const kw = Math.floor((r.w - 8) / 3), kh = 24;
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'OK'].forEach((k, i) => {
      const kx = r.x + (i % 3) * (kw + 4), ky = y + 40 + Math.floor(i / 3) * (kh + 4);
      button(c, kx, ky, kw, kh, k, async () => {
        if (k === '<') fr.code = fr.code.slice(0, -1);
        else if (k === 'OK') {
          if (fr.code.length !== 6) return;
          const res = await vanner.laggTill(fr.code);
          if (res?.ok) { fr.list = res.vanner || fr.list; fr.entering = false; fr.code = ''; play('gava'); say1(L(['Friend added!', 'Kompis tillagd!'])); G.st8('kompis'); } else { play('fel'); say1(res?.fel === 'kod' ? L(['No player has that code.', 'Ingen spelare har den koden.']) : res?.fel === 'egen' ? L(['That is your own code.', 'Det är din egen kod.']) : L(['Could not reach the server.', 'Kunde inte nå servern.']), 'bad'); }
        } else if (fr.code.length < 6) fr.code += k;
      }, { kind: k === 'OK' ? (fr.code.length === 6 ? 'coral' : 'dark') : 'card' });
    });
    button(c, r.x + 40, y + 40 + 4 * (kh + 4) + 2, r.w - 80, 20, L(['Cancel', 'Avbryt']), () => { fr.entering = false; fr.code = ''; }, { kind: 'butter' });
    return;
  }
  button(c, r.x, y, r.w, 22, L(['Add a friend with a code', 'Lägg till kompis med kod']), () => { fr.entering = true; fr.code = ''; }, { kind: 'mint', icon: 'friends' });
  y += 28;
  const list = fr.list || vanner.cachad?.()?.vanner || [];
  if (!list.length) { para(c, fr.busy && !fr.list ? L(['Looking for your friends …', 'Letar efter dina kompisar …']) : L(['No friends yet. Share your code, and you will see who is cleaning today and how many rooms sparkle in their house.', 'Inga kompisar än. Dela din kod, så ser ni vem som städar i dag och hur många rum som glänser i deras hus.']), r.x + 6, y + 8, r.w - 12, { color: P.ink3, align: 'c' }); return; }
  const rowH = 30, off = scroll(c, 'friends', r.x, y, r.w, r.y + r.h - y, list.length * rowH);
  list.forEach((f, i) => {
    const yy = y + i * rowH - off;
    panel(c, r.x, yy, r.w - 4, rowH - 3, 'card');
    rect(c, r.x + 6, yy + 10, 6, 6, P.ink0); rect(c, r.x + 7, yy + 11, 4, 4, f.inne ? P.mint2 : P.cream3);
    text(c, f.namn || '?', r.x + 18, yy + 5, { color: P.ink1 });
    text(c, L(['{0} rooms sparkle', '{0} rum glänser'], f.rang | 0) + (f.streak ? ` · ${f.streak} ` + L(['days', 'dagar']) : ''), r.x + 18, yy + 15, { color: P.ink3 });
    text(c, f.idag ? L(['{0} cleaned today', '{0} städade i dag'], f.idag.stjarnor | 0) : L(['not yet today', 'inte än i dag']), r.x + r.w - 10, yy + 10, { align: 'r', color: f.idag ? P.mint3 : P.ink4 });
  });
  endScroll(c);
};
// fler spel från 8bitcat
const moreIcons = {};
function moreIcon(id) { if (!(id in moreIcons)) { const i = new Image(); moreIcons[id] = null; i.onload = () => { moreIcons[id] = i; }; i.src = `img/more/${id}.jpg`; } return moreIcons[id]; }
M.more = (c) => {
  const r = modal(c, 236, 340, L(['More games', 'Fler spel']), G.close);
  const list = MORE.filter((g) => g.id !== APP_STORE_ID && (!g.bara || g.bara === LANG));
  const y0 = r.y + para(c, L(['Other games and apps from 8bitcat. A tap opens the App Store.', 'Andra spel och appar från 8bitcat. Ett tryck öppnar App Store.']), r.x + 2, r.y, r.w - 4, { color: P.ink3 }) * LINE + 4;
  const rowH = 38, off = scroll(c, 'moregames', r.x, y0, r.w, r.y + r.h - y0, list.length * rowH);
  list.forEach((g, i) => {
    const yy = y0 + i * rowH - off;
    if (yy < y0 - rowH || yy > r.y + r.h) return;
    panel(c, r.x, yy, r.w - 4, rowH - 4, 'card');
    const im = moreIcon(g.id);
    rect(c, r.x + 3, yy + 2, 30, 30, P.ink0);
    if (im) { c.save(); c.imageSmoothingEnabled = true; c.drawImage(im, r.x + 4, yy + 3, 28, 28); c.restore(); }
    para(c, g[LANG] || g.en || g.sv, r.x + 38, yy + 6, r.w - 64, { color: P.ink1 });
    icon(c, 'play', r.x + r.w - 24, yy + 9);
    hit(r.x, yy, r.w - 4, rowH - 4, () => { G.st8('fler_spel_tryck'); openUrl(`https://apps.apple.com/app/id${g.id}?pt=129555837&ct=sudsbury-flerspel&mt=8`); });
  });
  endScroll(c);
};

// ---------- tipsen första gången (guiden pekar på de riktiga knapparna och väntar på att spelaren gör det) ----------
// Grundregel 1c: resten av skärmen tonas ner, det utpekade lyser, och ett steg som pekar på en knapp går vidare först när
// spelaren trycker på just den knappen. Steg 0–3 går vidare när spelaren drar, gnuggar, lagar och väljer stil (room.js).
const TIP_VEIL = 'rgba(12,26,36,0.58)';
function veil(c, h) {   // tona ner allt utom hålet h
  rect(c, 0, 0, V.W, h.y, TIP_VEIL); rect(c, 0, h.y + h.h, V.W, V.H - h.y - h.h, TIP_VEIL);
  rect(c, 0, h.y, h.x, h.h, TIP_VEIL); rect(c, h.x + h.w, h.y, V.W - h.x - h.w, h.h, TIP_VEIL);
}
export function drawTips(c) {
  let g = S.seen.guide | 0;
  if (g === 5 && G.modal === 'gift') { S.seen.guide = g = 99; persist(); G.st8('guide_klar'); }
  if (g >= 99 || G.modal) { G.tipBlock = false; G.tipShown = false; return; }
  let tip = null;
  const j = curJob(), b = roomBox(), work = { x: 0, y: b.y - 17, w: V.W, h: V.H - V.bot - 33 - (b.y - 17) }, onRoom = { x: b.x + 6, y: b.y + 4 };
  if (G.screen === 'clean' && j) {
    if (g <= 0 && j.stage === 'tidy' && !W.drag) tip = { t: ['Drag each thing on the floor into the right basket below.', 'Dra varje sak på golvet till rätt korg här nedanför.'], at: tipRect('tidy'), step: 0, box: onRoom, hole: work };
    else if (g <= 1 && j.stage === 'scrub' && !(W.left < W.total * 0.97)) tip = { t: ['Pick a tool and rub the dirt with your finger. Stains need the sponge, cobwebs the duster.', 'Välj ett verktyg och gnugga bort smutsen med fingret. Fläckar kräver svampen, spindelnät dammvippan.'], at: tipRect('scrub'), step: 1, box: onRoom, hole: work };
    else if (g <= 2 && j.stage === 'fix') tip = { t: ['Tap the red bubbles to fix what is broken.', 'Tryck på de röda bubblorna och laga det som är trasigt.'], at: { x: b.x + 30, y: b.y + RH - 1, w: RW - 60, h: 0 }, step: 2, below: true, noFrame: true, box: { x: b.x + 6, y: b.y + RH + 16 }, hole: work };
    else if (g <= 3 && j.stage === 'decor') tip = { t: ['Choose a wallpaper, a rug and a lamp. Tap a style to try it!', 'Välj tapet, matta och lampa. Tryck på en stil och prova!'], at: tipRect('decor'), step: 3, box: onRoom, hole: work };
  }
  if (g === 4 && G.screen === 'clean' && !j) { const tr = tabRect(1); tip = { t: ['Guests are moving in! Tap House to see your home and open the next room.', 'Gäster flyttar in! Tryck på Huset och öppna nästa rum.'], at: tr, step: 4, block: true, hole: { x: tr.x - 3, y: tr.y - 3, w: tr.w + 6, h: tr.h + 6 }, go: () => G.go('house') }; }
  else if (g === 4 && G.screen === 'house') { S.seen.guide = g = 5; persist(); }
  if (g === 5 && G.screen === 'house') { const gr = { x: V.cx + V.cw - 28, y: V.top + 1, w: 24, h: 24 }; tip = { t: ['Come back every day for a gift, rent and rooms to tidy. Tap the gift and open your first one!', 'Kom tillbaka varje dag för en gåva, hyra och rum att städa. Tryck på gåvan och öppna din första!'], at: gr, step: 5, below: true, block: true, hole: { x: gr.x - 3, y: gr.y - 2, w: gr.w + 6, h: gr.h + 4 }, go: () => G.show('gift') }; }
  G.tipBlock = !!tip?.block; G.tipShown = !!tip;
  if (!tip) return;
  if ((S.seen.guide | 0) < tip.step) { S.seen.guide = tip.step; persist(); }
  veil(c, tip.hole);
  // steg som pekar på en knapp: bara den knappen (och «Hoppa över») går att trycka på
  if (tip.block) { hit(0, 0, V.W, V.H, null, { quiet: true }); hit(tip.hole.x, tip.hole.y, tip.hole.w, tip.hole.h, tip.go); }
  const a = tip.at, msg = L(tip.t), w = Math.min(V.cw - 16, 204), lines = wrap(msg, w - 12), h = lines.length * LINE + 32;
  const x = tip.box ? Math.max(V.cx + 4, Math.min(V.cx + V.cw - w - 4, tip.box.x)) : Math.max(V.cx + 4, Math.min(V.cx + V.cw - w - 4, a.x + a.w / 2 - w / 2));
  const y = tip.box ? tip.box.y : tip.below ? a.y + a.h + 8 : Math.max(V.top + 28, a.y - h - 10);
  const pulse = Math.sin(G.t * 6) > 0 ? 1 : 0;
  if (!tip.noFrame) {
    rect(c, a.x - 2 - pulse, a.y - 2 - pulse, a.w + 4 + pulse * 2, 1, P.butter0); rect(c, a.x - 2 - pulse, a.y + a.h + 1 + pulse, a.w + 4 + pulse * 2, 1, P.butter0);
    rect(c, a.x - 2 - pulse, a.y - 2 - pulse, 1, a.h + 4 + pulse * 2, P.butter0); rect(c, a.x + a.w + 1 + pulse, a.y - 2 - pulse, 1, a.h + 4 + pulse * 2, P.butter0);
  }
  panel(c, x, y, w, h, 'butter');
  lines.forEach((l, i) => text(c, l, x + 6, y + 5 + i * LINE, { color: P.ink0 }));
  const ax = Math.round(a.x + a.w / 2);
  if (!tip.box) { if (tip.below) for (let i = 0; i < 5; i++) rect(c, ax - i, y - 5 + i, i * 2 + 1, 1, P.butter4); else for (let i = 0; i < 5; i++) rect(c, ax - 4 + i, y + h + i, 9 - i * 2, 1, P.butter4); }
  if (tip.block) text(c, L(['Waiting for your tap', 'Väntar på ditt tryck']), x + 6, y + h - 16, { color: P.butter4 });
  const sw = Math.max(64, textW(L(['Skip guide', 'Hoppa över'])) + 12);
  button(c, x + w - sw - 4, y + h - 21, sw, 18, L(['Skip guide', 'Hoppa över']), () => { S.seen.guide = 99; persist(); G.st8('guide_hoppad'); }, { kind: 'card', noShine: true });
}

export function drawScreen(c, dt) {
  if (G.screen === 'house') drawHouse(c, dt);
  else if (G.screen === 'shop') drawShop(c);
  else if (G.screen === 'more') drawMore(c);
  else drawClean(c, dt);
  drawHud(c);
  drawTabs(c);
  drawTips(c);
}
void disc; void sparkle; void curJob;
