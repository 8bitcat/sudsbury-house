// Före- och efter-bilder till omritningen: spelets alla skärmar och rum i 390×844.
//   node tools/omritning.mjs fore|efter [filter]   → tools/out/omritning/<scen>-<fore|efter>.png
// «fore» läser spelet ur tools/out/fore (git archive master), «efter» ur arbetsmappen. Sex sidor samtidigt.
import { chromium } from './webb.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs'; import path from 'node:path';
const [lage = 'efter', filt = ''] = process.argv.slice(2), UT = 'tools/out/omritning', DAG = '2026-12-19';
fs.mkdirSync(UT, { recursive: true });
const PORT = 9300 + Math.floor(Math.random() * 500), srv = await startServer(PORT, path.resolve(lage === 'fore' ? 'tools/out/fore' : '.'));
const ID = ['hall', 'kitchen', 'bath', 'guest', 'living', 'library', 'attic', 'garden', 'beach', 'lighthouse'];
const D = { hall: ['stripe', 'runner', 'lantern', 'fern'], kitchen: ['cream', 'rag', 'shade', 'cactus'], bath: ['rose', 'patch', 'tulip', 'palm'], guest: ['damask', 'shell', 'chandelier', 'lemon'], living: ['rose', 'braid', 'globe', 'fern'], library: ['checks', 'sea', 'pearl', 'palm'], attic: ['stars', 'rag', 'lantern', 'cactus'], garden: ['cream', 'patch', 'shade', 'lemon'], beach: ['stripe', 'sea', 'pearl', 'palm'], lighthouse: ['cream', 'shell', 'globe', 'fern'] };
const dek = (id) => { const [wall, rug, lamp, plant] = D[id]; return { wall, rug, lamp, plant }; };
const spar = (klara, o = {}) => ({ v: 1, coins: 2640, soap: 3, jobs: {}, cur: '', cleans: 9, quick: 3, sessions: 7, days: ['2026-12-18', DAG], messDay: DAG, seen: { guide: 99, firstScrub: 1, intro: 1 }, gift: { i: 3, last: o.gava ? '2026-12-18' : DAG }, streak: { n: 6, last: DAG, best: 6, freeze: '' }, rent: o.hyra ? '2026-12-17' : DAG, nick: 'Sudsy Otter', offer: 1, styles: { wall: ['rose'], rug: ['patch'], lamp: ['tulip'] },
  rooms: Object.fromEntries(ID.map((id, i) => [id, { open: i <= klara, done: i < klara, stars: i < klara ? 3 : 0, decor: i < klara ? dek(id) : null, mess: !!o.stok?.includes(id), cleans: i < klara ? 2 : 0 }])) });
const S = [];
const scen = (namn, save, js, o = {}) => S.push({ namn, save, js, ...o });
scen('start', null, '');
for (const id of ID) {
  scen(`rum-${id}-stokigt`, spar(ID.indexOf(id)), `t.G.startClean('${id}', false)`);
  scen(`rum-${id}-klart`, spar(10), `t.G.startClean('${id}', false, { restyle: true }); t.S.rooms['${id}'].decor = ${JSON.stringify(dek(id))}`);
}
scen('skrubba', spar(4), `t.G.startClean('living', false); t.tidyAll()`);
scen('laga', spar(4), `t.G.startClean('living', false); t.tidyAll(); await new Promise(r=>setTimeout(r,900)); t.cleanAll()`, { vanta: 1500 });
for (const [n, off] of [['tak', 0], ['mitten', 190], ['nere', 420], ['havet', 900]]) { scen('huset-' + n, spar(10, { hyra: 1, stok: ['living'] }), `t.G.go('house'); t.G.data = { scrolled: 1 }; ui.scrollTo('house', ${off})`); }
scen('huset-last', spar(2), `t.G.go('house')`);
scen('butik', spar(4), `t.G.go('shop')`); scen('butik-kop', spar(4), `t.G.go('shop'); ui.scrollTo('shop', 9999)`); scen('mer', spar(4), `t.G.go('more')`);
for (const m of ['gift', 'streak', 'friends', 'more', 'notis', 'offer', 'guide', 'away', 'lang']) scen('ruta-' + m, spar(4, { gava: 1, hyra: 1, stok: ['kitchen'] }), `t.G.go('house'); t.G.queue = []; t.G.modal = '${m}'; t.G.mdata = {}; t.G.guideStep = 0`);
scen('ruta-husboken', spar(6), `t.G.go('house'); t.G.show('book', { i: 3 }); await new Promise(r=>setTimeout(r,400)); t.G.mdata.t0 = t.G.t - 1.48`, { vanta: 40 });
scen('ruta-rumsinfo', spar(6), `t.G.go('house'); t.G.modal = 'roominfo'; t.G.mdata = { id: 'kitchen' }`);
scen('ruta-belöning'.replace('ö', 'o'), spar(6), `t.G.go('house'); t.G.modal = 'reward'; t.G.mdata = { icon: 'crate', title: 'Startpaket', body: 'Tack! Ditt köp är klart.' }`);
scen('ruta-rumklart', spar(5), `t.G.startClean('library', false); t.curJob().stage = 'decor'; t.cleanAll(); t.decorAll({ wall: 'rose', rug: 'patch', lamp: 'tulip' })`, { vanta: 3600 });
const ko = S.filter((s) => new RegExp(filt).test(s.namn)), fel = [], T0 = Date.now(), n = ko.length;
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
await Promise.all([...Array(6)].map(async () => {
  for (let s; (s = ko.shift());) {
    const c = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    await c.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
    await c.route('**/8bitcat.github.io/**', (r) => r.fulfill({ status: 404, body: '' }));
    await c.route('**/sudsbury.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","handelser":[],"vanner":[{"kod":"222333","namn":"Sudsy Otter","rang":3,"streak":4,"inne":true,"idag":{"stjarnor":2,"tips":0,"ledtradar":5}},{"kod":"444555","namn":"Tidy Puffin","rang":1,"streak":0,"inne":false,"idag":null}]}' }));
    if (s.save) await c.addInitScript((x) => { localStorage.setItem('sudsbury.save', JSON.stringify(x)); }, s.save);
    // samma slump varje gång, så att sakerna ligger likadant före och efter
    await c.addInitScript(() => { let q = 12345; Math.random = () => ((q = (q * 16807) % 2147483647) / 2147483647); });
    const pg = await c.newPage(); pg.on('pageerror', (e) => fel.push(`${s.namn}: ${e.message}`));
    try {
      await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1&dag=${DAG}`);
      await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 15000 });
      if (s.js) await pg.evaluate(`(async () => { const t = window.__sh, ui = await import('/js/ui.js'); t.G.modal = null; t.G.queue = []; ${s.js}; })()`);
      await pg.waitForTimeout(s.vanta ?? 600);
      await pg.screenshot({ path: `${UT}/${s.namn}-${lage}.png` });
    } catch (e) { fel.push(`${s.namn}: ${e.message.split('\n')[0]}`); }
    await c.close();
  }
}));
console.log(`${n} scener (${lage}) på ${Math.round((Date.now() - T0) / 1000)} s · ${fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel'}`);
if (fel.length) process.exitCode = 1;
await br.close(); srv.close();
