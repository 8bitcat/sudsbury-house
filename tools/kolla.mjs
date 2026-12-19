// Snabbprov under bygget av rapportens förslag: startar spelet i iPhone-mått, kör en lista med steg och tar bilder.
//   node tools/kolla.mjs <utmapp> [steg…]   steg: ny | mitt | wait:<ms> | eval:<js> | shot:<namn> | tap:<x>,<y> (logiska px)
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const OUT = process.argv[2] || 'kolla-ut'; fs.mkdirSync(OUT, { recursive: true });
const steps = process.argv.slice(3);
const PORT = 9300 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const errs = []; let pg, c;
const MITT = { coins: 300, soap: 2, sessions: 4, seen: { guide: 99, intro: 1 }, cleans: 3, messDay: '2026-12-19', gift: { i: 1, last: '2026-12-19' }, rent: '2026-12-19', streak: { n: 2, last: '2026-12-19', best: 2, freeze: '' },
  rooms: { hall: { open: true, done: true, stars: 3, decor: { wall: 'stripe', rug: 'rag', lamp: 'shade' }, mess: false, cleans: 1 }, kitchen: { open: true, done: true, stars: 2, decor: { wall: 'cream', rug: 'rag', lamp: 'shade' }, mess: false, cleans: 1 }, bath: { open: true, done: false, stars: 0, decor: null, mess: false, cleans: 0 } } };
async function open(save, extra = '') {
  if (c) await c.close();
  c = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await c.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await c.route('**/8bitcat.github.io/**', (r) => r.fulfill({ status: 404, body: '' }));
  await c.route('**/sudsbury.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: process.env.JUL ? '{"handelser":[{"id":"vinter26","start":"2026-12-18","slut":"2027-01-10","bonus":0.5,"mal":5,"gava":{"coins":500,"soap":3},"namn":["Winter Tidy-Up","Vinterstädningen"]}]}' : '{"handelser":[]}' }));
  await c.addInitScript((s) => { window.__prov = 1; window.__tl = {}; if (s) localStorage.setItem('sudsbury.save', JSON.stringify(s)); }, save);
  pg = await c.newPage();
  pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && errs.push('console: ' + m.text()));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${process.env.SPRAK || "sv"}&notch=1&dag=2026-12-19${extra}`);
  try { await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 15000 }); } catch (e) { console.log('START MISSLYCKADES', errs.join('\n')); process.exit(1); }
  await pg.waitForTimeout(400);
}
const BORTA = JSON.parse(JSON.stringify(MITT)); Object.assign(BORTA, { days: ['2026-12-17'], messDay: '2026-12-17', rent: '2026-12-17', gift: { i: 1, last: '2026-12-17' } });
for (const s of steps) {
  const [k, ...rest] = s.split(':'); const v = rest.join(':');
  if (k === 'ny') await open(null, v);
  else if (k === 'mitt') await open(MITT, v);
  else if (k === 'borta') await open(BORTA, v);
  else if (k === 'wait') await pg.waitForTimeout(+v);
  else if (k === 'eval') console.log('eval', JSON.stringify(await pg.evaluate(v)));
  else if (k === 'shot') { await pg.waitForTimeout(300); await pg.screenshot({ path: `${OUT}/${v}.png`, scale: 'css' }); }
  else if (k === 'ctap') { const [x, y] = v.split(',').map(Number); await pg.mouse.click(x, y); await pg.waitForTimeout(40); }
  else if (k === 'tap') { const [x, y] = v.split(',').map(Number); const k2 = await pg.evaluate(() => document.getElementById('game').getBoundingClientRect().width / window.__sh.V.W); await pg.mouse.click(x * k2, y * k2); await pg.waitForTimeout(250); }
}
console.log(errs.length ? 'FEL:\n' + errs.join('\n') : 'inga fel');
await br.close(); srv.close?.(); process.exit(0);
