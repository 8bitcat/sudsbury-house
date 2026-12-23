// Ritar ut ALL grafik i spelet till bildark (png), för granskning och jämförelse med stilbilderna:
// node tools/rita-ark.mjs [skala=4] [mapp=shots/ark] [filter]
//   rum-<rum>-smutsig.png / rum-<rum>-fin.png  alla tio rum, stökiga och inredda
//   saker.png, sprites-a.png, sprites-b.png    alla saker som plockas upp
//   ikoner.png, pip.png                        alla ikoner och alla Pips poser
// Grafiken finns inte som bildfiler i appen: allt målas per bildpunkt i koden när spelet startar.
// Arken ritas av flera sidor samtidigt (4 i taget).
import { chromium } from './webb.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const ROOMS = [...fs.readFileSync('js/data.js', 'utf8').matchAll(/^\s+id: '(\w+)', name:/gm)].map((m) => ({ id: m[1] }));
const S = +(process.argv[2] || 4), UT = process.argv[3] || 'shots/ark', FILT = process.argv[4] || '';
fs.mkdirSync(UT, { recursive: true });
const PORT = 9300 + Math.floor(Math.random() * 400), srv = await startServer(PORT), br = await chromium.launch(), fel = [];
const ark = [
  ...ROOMS.flatMap((r) => [[`rum-${r.id}-smutsig`, `room=${r.id}&broken=1&items=1`], [`rum-${r.id}-fin`, `room=${r.id}&decor=1`]]),
  ['saker', 'sheet=1'], ['sprites-a', 'sheet=a'], ['sprites-b', 'sheet=b'], ['ikoner', 'sheet=ikoner'], ['pip', 'sheet=pip'],
].filter(([n]) => new RegExp(FILT).test(n));
const ko = [...ark], T0 = Date.now();
await Promise.all([1, 2, 3, 4].map(async () => {
  const pg = await br.newPage({ viewport: { width: 1600, height: 1200 } });
  pg.on('pageerror', (e) => fel.push(e.message));
  pg.on('console', (m) => { if (m.type() === 'error') fel.push(m.text()); });
  for (let a; (a = ko.shift());) {
    await pg.goto(`http://127.0.0.1:${PORT}/tools/rumprov.html?${a[1]}&s=${S}`);
    await pg.waitForFunction(() => window.KLAR, null, { timeout: 15000 });
    fs.writeFileSync(`${UT}/${a[0]}.png`, Buffer.from(await pg.evaluate(() => document.getElementById('ut').toDataURL('image/png').split(',')[1]), 'base64'));   // direkt ur canvasen: mycket snabbare än skärmbild
    if (process.env.TID) console.log(a[0], Date.now() - T0, 'ms');
  }
}));
await br.close(); srv.close();
if (fel.length) { console.log('FEL:\n' + fel.join('\n')); process.exit(1); }
console.log(`${ark.length} bildark klara i ${UT}`);
