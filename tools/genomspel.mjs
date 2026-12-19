// Genomspel som en ny spelare med riktiga drag och tryck: guiden steg 0–5, första rummet (plocka, skrubba, laga,
// inred), Huset-fliken och gåvan. Kollar att guiden blir klar (99) och att inga fel kommer. Bilder i <utmapp>.
//   node tools/genomspel.mjs <utmapp> [lang]
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const OUT = process.argv[2] || 'genomspel-ut', LANG = process.argv[3] || 'sv'; fs.mkdirSync(OUT, { recursive: true });
const PORT = 9300 + Math.floor(Math.random() * 300), srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const c = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
await c.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await c.route('**/8bitcat.github.io/**', (r) => r.fulfill({ status: 404, body: '' }));
await c.route('**/sudsbury.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"handelser":[]}' }));
await c.addInitScript(() => { window.__prov = 1; window.__tl = {}; });
const pg = await c.newPage(); const errs = [];
pg.on('pageerror', (e) => errs.push(e.message));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${LANG}&notch=1&dag=2026-12-19`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 15000 });
const k = await pg.evaluate(() => document.getElementById('game').getBoundingClientRect().width / window.__sh.V.W);
const ev = (f, a) => pg.evaluate(f, a);
const shot = async (n) => { await pg.waitForTimeout(250); await pg.screenshot({ path: `${OUT}/${n}.png`, scale: 'css' }); };
const tap = async (x, y) => { await pg.mouse.click(x * k, y * k); await pg.waitForTimeout(180); };
async function drag(x0, y0, x1, y1, steps = 10) { await pg.mouse.move(x0 * k, y0 * k); await pg.mouse.down(); await pg.waitForTimeout(40); for (let s = 1; s <= steps; s++) { await pg.mouse.move((x0 + (x1 - x0) * s / steps) * k, (y0 + (y1 - y0) * s / steps) * k); await pg.waitForTimeout(12); } await pg.mouse.up(); await pg.waitForTimeout(120); }
const log = (...a) => console.log(...a);
await pg.waitForTimeout(600); await shot('01-start');
// Plocka: dra varje sak till rätt korg
let st = await ev(() => { const j = __sh.curJob(), b = __sh.roomBox(), t = __sh.tipRect('tidy'); return { items: j.items.map((i) => ({ x: b.x + i.x, y: b.y + i.y, bin: i.bin })), bins: __sh.S && window.__sh.curJob() && null, b, t, binsIds: window.__binIds }; });
const binsOrder = await ev(() => { const id = __sh.curJob().room; return (window.__rooms || null); });
void binsOrder;
const bins = await ev(() => { const r = __sh.curJob().room; return { hall: ['trash', 'laundry', 'box'] }[r]; });
const bw = (st.t.w) / 3;
let i0 = 0;
for (const it of st.items) { const bi = bins.indexOf(it.bin); await drag(it.x, it.y, st.t.x + bw * bi + bw / 2, st.t.y + st.t.h / 2); if (i0++ === 0) await shot('02-plockat-ett'); }
await pg.waitForTimeout(800); log('efter plock:', await ev(() => [__sh.curJob()?.stage, __sh.S.seen.guide, __sh.curJob()?.mistakes]));
await shot('03-skrubba');
// Skrubba: varje verktyg över hela rummet
const tools = await ev(() => __sh.tipRect('scrub')), b = st.b;
for (let ti = 0; ti < 3; ti++) {
  await tap(tools.x + (tools.w / 4) * ti + tools.w / 8, tools.y + tools.h / 2);
  for (let y = b.y + 4; y < b.y + 196; y += 8) await drag(b.x + 2, y, b.x + 214, y, 14);
  if ((await ev(() => __sh.curJob()?.stage)) !== 'scrub') break;
}
for (let n = 0; n < 6 && (await ev(() => __sh.curJob()?.stage)) === 'scrub'; n++) { for (let ti = 0; ti < 3; ti++) { await tap(tools.x + (tools.w / 4) * ti + tools.w / 8, tools.y + tools.h / 2); for (let y = b.y + 2; y < b.y + 196; y += 5) await drag(b.x + 1, y, b.x + 215, y, 20); } }
await pg.waitForTimeout(1000); log('efter skrubb:', await ev(() => [__sh.curJob()?.stage, __sh.S.seen.guide, Math.round(100 - __sh._w.left / __sh._w.total * 100)]));
await shot('04-laga');
// Laga: tryck på varje trasig sak
const fx = await ev(() => { const j = __sh.curJob(); return j ? window.__fixSpots?.() : null; });
void fx;
const spots = await ev(() => { const id = __sh.curJob().room; return { hall: [[64, 46], [108, 16]] }[id]; });
for (const [x, y] of spots) await tap(b.x + x, b.y + y);
await pg.waitForTimeout(1200); log('efter laga:', await ev(() => [__sh.curJob()?.stage, __sh.S.seen.guide]));
await shot('05-inred');
// Inred: första gratisstilen på varje plats och Klart
for (let s = 0; s < 3; s++) {
  const tr = await ev(() => __sh.tipRect('decor'));
  await tap(tr.x + (tr.w / 4) * s + 10, tr.y + 8);
  const r2 = await ev(() => { const tb = __sh.tipRect('decor'); return tb; });
  await tap(r2.x + 20, r2.y + 40);
}
await shot('06-inrett');
const done = await ev(() => { const tb = __sh.tipRect('decor'); return tb; });
await tap(done.x + done.w / 2, await ev(() => { const V = __sh.V; return V.H - V.bot - 33 - 2 - 14; }));
await pg.waitForTimeout(2500); await shot('07-rummet-klart');
log('rutan:', await ev(() => [__sh.G.modal, __sh.S.seen.guide, __sh.S.coins, __sh.G.hold]));
// Härligt!
const hits = async () => ev(() => window.__tl.hits);
let h = (await hits()).filter((x) => x.w > 120 && x.h >= 27 && x.h < 40).pop(); if (h) await tap(h.x + h.w / 2, h.y + h.h / 2);
await pg.waitForTimeout(500); await shot('08-efter-harligt');
log('efter härligt:', await ev(() => [__sh.G.modal, __sh.S.seen.guide, __sh.G.screen]));
// notisfrågan kan komma: tryck «Inte nu»
if ((await ev(() => __sh.G.modal)) === 'notis') { h = (await hits()).filter((x) => x.h >= 27 && x.w < 200).pop(); await tap(h.x + h.w / 2, h.y + h.h / 2); }
await pg.waitForTimeout(400); await shot('09-guide-huset');
// guiden steg 4: tryck någon annanstans först (ska inte gå), sedan på Huset-fliken
await tap(40, 200); log('tryck bredvid:', await ev(() => [__sh.G.screen, __sh.S.seen.guide]));
const tabY = await ev(() => __sh.V.H - __sh.V.bot - 16), tabX = await ev(() => __sh.V.cx + __sh.V.cw / 4 * 1.5);
await tap(tabX, tabY); await pg.waitForTimeout(500); await shot('10-guide-gavan');
log('efter Huset:', await ev(() => [__sh.G.screen, __sh.S.seen.guide]));
// steg 5: tryck på gåvan uppe till höger
const gx = await ev(() => __sh.V.cx + __sh.V.cw - 16), gy = await ev(() => __sh.V.top + 13);
await tap(gx, gy); await pg.waitForTimeout(400); await shot('11-gavan');
log('efter gåvan:', await ev(() => [__sh.G.modal, __sh.S.seen.guide]));
log(errs.length ? 'FEL:\n' + errs.join('\n') : 'inga fel');
await br.close(); srv.close?.(); process.exit(0);
