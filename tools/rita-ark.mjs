// Ritar ut ALL grafik i spelet till bildark (png), för granskning och jämförelse med stilbilderna:
// node tools/rita-ark.mjs [skala=4]  →  shots/ark/
//   rum-<rum>-smutsig.png / rum-<rum>-fin.png  alla åtta rum, stökiga och inredda
//   saker.png, sprites-a.png, sprites-b.png    alla saker som plockas upp
//   ikoner.png, pip.png                        alla ikoner och alla Pips poser
// Grafiken finns inte som bildfiler i appen: allt målas per bildpunkt i koden (js/pix.js, js/rooms/kit.js,
// js/sprites-*.js, js/icons-art.js, js/pip.js, js/house-art.js) när spelet startar. Det här skriptet visar den.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';

// rummen i js/data.js (filen kan inte importeras här: den drar in spelets canvas)
const ROOMS = [...fs.readFileSync('js/data.js', 'utf8').matchAll(/^\s+id: '(\w+)', name:/gm)].map((m) => ({ id: m[1] }));

const S = +(process.argv[2] || 4), UT = 'shots/ark';
fs.mkdirSync(UT, { recursive: true });
const PORT = 9300 + Math.floor(Math.random() * 400), srv = await startServer(PORT), br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 1600, height: 1200 } }), fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
pg.on('console', (m) => { if (m.type() === 'error') fel.push(m.text()); });

const ark = [
  ...ROOMS.flatMap((r) => [[`rum-${r.id}-smutsig`, `room=${r.id}&broken=1&items=1`], [`rum-${r.id}-fin`, `room=${r.id}&decor=1`]]),
  ['saker', 'sheet=1'], ['sprites-a', 'sheet=a'], ['sprites-b', 'sheet=b'], ['ikoner', 'sheet=ikoner'], ['pip', 'sheet=pip'],
];
for (const [namn, qs] of ark) {
  await pg.goto(`http://127.0.0.1:${PORT}/tools/rumprov.html?${qs}&s=${S}`);
  await pg.waitForFunction(() => window.KLAR, null, { timeout: 15000 });
  await pg.locator('#ut').screenshot({ path: `${UT}/${namn}.png` });
  console.log(`${UT}/${namn}.png`);
}
await br.close(); srv.close();
if (fel.length) { console.log('FEL:\n' + fel.join('\n')); process.exit(1); }
console.log(`${ark.length} bildark klara`);
