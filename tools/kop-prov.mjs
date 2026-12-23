// Prov: låtsasköp (?testkop=1) av spelets alla varor ger det de lovar, och statistiken (?stats8=1) skickar händelser.
import { chromium } from './webb.mjs';
import { startServer } from './serve.mjs';
const PORT = 9700 + Math.floor(Math.random() * 200), srv = await startServer(PORT), br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 393, height: 852 } });
const sant = [], errs = [];
pg.on('pageerror', (e) => errs.push(e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => { sant.push(r.request().postData() || r.request().url()); r.fulfill({ status: 204, body: '' }); });
await pg.route('**/sudsbury.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"123456","vanner":[]}' }));
await pg.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en&testkop=1&stats8=1`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
const r = await pg.evaluate(async () => {
  const S = window.__sh.S, st = await import('./js/state.js'), shop = await import('./js/shop.js'), out = {};
  for (const k of st.ORDER) { const m = S.coins; await shop.buy(k); out[k] = { ager: k === 'mynt' ? null : st.owns(k), mynt: S.coins - m, rum: Object.values(S.rooms).filter((x) => x.open).length, angmopp: !!st.hasSteam(), proffs: !!st.hasPro(), stilar: !!st.hasStyles() }; }
  window.stats8?.h('intro_klar'); return out;
});
await pg.waitForTimeout(3500);
for (const [k, v] of Object.entries(r)) console.log(k, JSON.stringify(v));
console.log('statistikanrop:', sant.length);
const ok = !errs.length && sant.length && Object.values(r).every((v) => v.ager !== false && (v.ager || v.mynt > 0));
console.log(ok ? 'Köpprovet: OK' : 'FEL: ' + errs.join(' | ')); if (!ok) process.exitCode = 1;
await br.close(); srv.close();
