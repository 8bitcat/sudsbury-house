// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv|de,fr,…] [iphone69|iphone65|ipad]   (utan språk: alla 15)
//   → app/store/skarmbilder/<en|sv>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (butiken, 1242×2208)
// Bilderna: 1 före och efter (Husboken, p6 i 1.1), 2 plocka (en sak dras till korgen), 3 skrubba (halva rummet rent), 4 inred,
// 5 huset med fem glänsande rum, 6 biblioteket klart med tre stjärnor.
import { chromium } from './webb.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9100 + Math.floor(Math.random() * 300);
const IAP = process.argv[2] === 'iap';
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = IAP ? ['en'] : process.argv[2] ? process.argv[2].split(',') : ALLA;
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [414, 736], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'iphone65', 'ipad'];
const DAG = '2026-12-14';
const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch();
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/sudsbury.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
  // en spelare en bit in: fem rum klara och inredda, biblioteket öppet, dagens gåva tagen, sex dagar i rad
  await pg.addInitScript((DAG) => {
    localStorage.setItem('sudsbury.styr', '{"handelser":[]}');   // ingen tidsbegränsad händelse i butiksbilderna
    if (localStorage.getItem('sudsbury.save')) return;
    const r = (open, done, decor) => ({ open, done, stars: done ? 3 : 0, decor, mess: false, cleans: done ? 2 : 0 });
    const rooms = {
      hall: r(true, true, { wall: 'stripe', rug: 'runner', lamp: 'lantern' }), kitchen: r(true, true, { wall: 'cream', rug: 'rag', lamp: 'shade' }),
      bath: r(true, true, { wall: 'rose', rug: 'patch', lamp: 'tulip' }), guest: r(true, true, { wall: 'damask', rug: 'shell', lamp: 'chandelier' }),
      living: r(true, true, { wall: 'rose', rug: 'rag', lamp: 'lantern' }), library: r(true, false, null), attic: r(false, false, null), garden: r(false, false, null),
    };
    localStorage.setItem('sudsbury.save', JSON.stringify({ v: 1, coins: 640, soap: 3, rooms, jobs: {}, cur: '', styles: { wall: ['rose'], rug: ['patch'], lamp: ['tulip'] }, cleans: 9, quick: 3, rent: DAG, gift: { i: 3, last: DAG }, streak: { n: 6, last: DAG, best: 6, freeze: '' }, days: [DAG], sessions: 7, lastSeen: Date.now(), nick: 'Sudsy Otter', seen: { guide: 99, firstScrub: 1 }, offer: 1, messDay: DAG }));
  }, DAG);
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&dag=${DAG}${enh.startsWith('iphone') || IAP ? '&notch' : ''}`);
  await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
  await pg.waitForTimeout(600);
  const ev = (f, a) => pg.evaluate(f, a);
  const toPage = (lx, ly) => ev(([x, y]) => { const v = window.__sh.V, r = document.getElementById('game').getBoundingClientRect(); return [r.left + x * r.width / v.W, r.top + y * r.height / v.H]; }, [lx, ly]);
  const mapp = IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  if (IAP) {
    await ev(() => { const t = window.__sh; t.G.modal = null; t.G.go('shop'); });
    await pg.waitForTimeout(900); await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
  }
  let n = 0;
  const bild = async (vanta = 400) => { await pg.waitForTimeout(vanta); await pg.screenshot({ path: path.join(mapp, `${enh}-${++n}.png`) }); };
  const geo = await ev(() => { const V = window.__sh.V; return { ox: V.cx + Math.floor((V.cw - 216) / 2), oy: V.top + 26 + 17 }; });

  // 0. före och efter (p6, 1.1): Husboken med gästrummet, strecket mitt i bilden
  await ev(() => { const t = window.__sh; t.G.modal = null; t.G.go('house'); t.G.show('book', { i: 3 }); });
  await pg.waitForTimeout(700);
  await ev(() => { const t = window.__sh; t.G.mdata.t0 = t.G.t - 1.48; });
  await bild(30);
  await ev(() => { const t = window.__sh; t.G.close(); });
  // 1. biblioteket: en bok på väg till hyllan
  await ev(() => { const t = window.__sh; t.G.modal = null; t.G.startClean('library', false); });
  await pg.waitForTimeout(500);
  const it = await ev(() => window.__sh.curJob().items.find((i) => !i.done));
  const korg = await ev(() => window.__sh.tipRect('tidy'));
  const a = await toPage(geo.ox + it.x, geo.oy + it.y), b = await toPage(korg.x + korg.w / 2, korg.y - 10);
  await pg.mouse.move(a[0], a[1]); await pg.mouse.down();
  for (let i = 1; i <= 10; i++) { await pg.mouse.move(a[0] + (b[0] - a[0]) * i / 10, a[1] + (b[1] - a[1]) * i / 10); await pg.waitForTimeout(16); }
  await bild(300);
  await pg.mouse.up(); await pg.mouse.move(1, 1);
  // 2. skrubba: övre halvan av rummet blank
  await ev(() => window.__sh.tidyAll());
  await pg.waitForTimeout(400);
  for (let y = 4; y < 100; y += 7) { const p = await toPage(geo.ox + 2, geo.oy + y), q = await toPage(geo.ox + 214, geo.oy + y + 4); await pg.mouse.move(p[0], p[1]); await pg.mouse.down(); for (let i = 1; i <= 16; i++) { await pg.mouse.move(p[0] + (q[0] - p[0]) * i / 16, p[1] + (q[1] - p[1]) * i / 16); await pg.waitForTimeout(12); } await pg.mouse.up(); }
  await pg.mouse.move(1, 1);
  await bild(300);
  // 3. inred: rosa tapet och lapptäcket, lampan väljs
  await ev(() => { const t = window.__sh; t.cleanAll(); });
  await pg.waitForTimeout(1200);
  await ev(() => { const t = window.__sh; t.fixAll(); });
  await pg.waitForTimeout(1400);
  await ev(() => { const t = window.__sh, j = t.curJob(); t.S.rooms.library.decor = { wall: 'rose', rug: 'patch' }; t.W.slot = 'lamp'; t.persist(); void j; });
  await bild(500);
  // 4. huset
  await ev(() => { const t = window.__sh; t.G.go('house'); t.G.data = null; });
  await bild(900);
  // 5. biblioteket klart
  await ev(() => { const t = window.__sh; t.G.startClean('library', false); t.decorAll({ wall: 'rose', rug: 'patch', lamp: 'tulip' }); });
  await bild(5500);   // alla tre stjärnorna och mynten har landat
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
await br.close(); srv.close();
console.log(fel.length ? fel.join('\n') : 'inga fel');
