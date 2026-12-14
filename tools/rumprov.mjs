// Provbilder av rummen i den nya stilen: node tools/rumprov.mjs <rum|sheet> [varianter]
// Sparar shots/rum-<rum>-<variant>.png. Varianter: smutsig (oinrett + trasigt + stökigt), fin (inrett, helt),
// bred (264 px bred, inrett), stilar (rosa/hamnrand/damast). Standard: smutsig,fin.
// Exempel: node tools/rumprov.mjs hall    ·   node tools/rumprov.mjs sheet [a|b]  (a/b = bara sprites-a.js/-b.js)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const id = process.argv[2] || 'hall', vars = (process.argv[3] || 'smutsig,fin').split(',');
const PORT = 9300 + Math.floor(Math.random() * 400), srv = await startServer(PORT), br = await chromium.launch();
fs.mkdirSync('shots', { recursive: true });
const V = {
  smutsig: 'broken=1&items=1', fin: 'decor=1', bred: 'decor=1&w=264&items=1',
  stilar: 'wall=rose&rug=patch&lamp=tulip', damast: 'wall=damask&rug=shell&lamp=chandelier', hamn: 'wall=stripe&rug=runner&lamp=lantern',
};
const pg = await br.newPage({ viewport: { width: 1400, height: 1000 } }), errs = [];
pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
for (const v of id === 'sheet' ? [process.argv[3] || 'alla'] : vars) {
  const qs = id === 'sheet' ? `sheet=${v === 'alla' ? 1 : v}&s=4` : `room=${id}&${V[v] || v}`;
  await pg.goto(`http://127.0.0.1:${PORT}/tools/rumprov.html?${qs}`);
  await pg.waitForFunction(() => window.KLAR, null, { timeout: 15000 }).catch(() => {});
  const ms = await pg.evaluate(() => window.MS);
  const f = `shots/rum-${id}-${v}.png`; await pg.locator('#ut').screenshot({ path: f });
  console.log(f, ms != null ? `(målat på ${ms} ms)` : '');
}
if (errs.length) console.log('FEL:', errs.join('\n'));
await br.close(); srv.close();
