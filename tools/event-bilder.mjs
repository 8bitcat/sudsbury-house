// Bilderna till In-App Eventet «Vinterstädningen» (asc/asc-event.mjs bilder vinter26 app/store/event/vinter26):
// vardagsrummet med brasan, inrett och skinande, med Pip och snö som faller utanför. Ingen text i bilden (App Store
// skriver händelsens namn själv), samma på alla språk. Ritat ur spelets egen kod och förstorat med heltal utan utjämning.
//   kort.jpg 1920×1080 = 320×180 × 6   (rummet 216 brett i mitten, snönatt på sidorna)
//   sida.jpg 1080×1920 = 108×192 × 10  (rummets mitt runt brasan)
//   node tools/event-bilder.mjs  →  app/store/event/vinter26/
import { chromium } from './webb.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';

const UT = 'app/store/event/vinter26'; fs.mkdirSync(UT, { recursive: true });
const PORT = 9300 + Math.floor(Math.random() * 400), srv = await startServer(PORT), br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 800, height: 600 } }), fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.goto(`http://127.0.0.1:${PORT}/tools/rumprov.html?room=hall`);
await pg.waitForFunction(() => window.KLAR, null, { timeout: 15000 });
const bilder = await pg.evaluate(async () => {
  const { drawRoom, cat, RW, RH } = await import('/js/scene.js');
  const rum = document.createElement('canvas'); rum.width = RW; rum.height = RH;
  const rc = rum.getContext('2d'); rc.imageSmoothingEnabled = false;
  drawRoom(rc, 'living', 0, 0, { decor: { wall: 'rose', rug: 'rag', lamp: 'shade' }, t: 1.2, sparkle: true });
  cat(rc, 150, 168, { sit: true, face: -1, pose: { kind: 'sit', i: 1, eyes: 'happy' } });
  let s = 5; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const sno = (x, w, h, n) => { for (let i = 0; i < n; i++) { const big = r() < 0.18; x.fillStyle = big ? '#fff8ec' : '#cfe6ee'; x.fillRect(Math.floor(r() * w), Math.floor(r() * h), big ? 2 : 1, big ? 2 : 1); } };
  const lager = (W, H, rita) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; rita(x); return c; };
  // kortet: snönatt, rummet i mitten med en ram av fönsterkarm
  const kort = lager(320, 180, (x) => {
    x.fillStyle = '#183a4a'; x.fillRect(0, 0, 320, 180);
    x.fillStyle = '#22556a'; for (let y = 0; y < 180; y += 4) x.fillRect(0, y, 320, 2);   // mörka band, ingen gradient
    x.fillStyle = '#183a4a'; x.fillRect(0, 0, 320, 120);
    sno(x, 320, 180, 260);
    x.fillStyle = '#fff8ec'; x.fillRect(0, 168, 320, 12); x.fillStyle = '#cfe6ee'; for (let i = 0; i < 320; i += 7) x.fillRect(i, 166 + (i % 3), 5, 2);   // snödriva
    x.fillStyle = '#2a1c1e'; x.fillRect(49, 0, 222, 180); x.fillStyle = '#e8b878'; x.fillRect(50, 0, 220, 180);
    x.drawImage(rum, 0, 8, RW, 176, 52, 2, RW, 176);
  });
  // sidan: brasan och Pip, smalt utsnitt
  const sida = lager(108, 192, (x) => {
    x.fillStyle = '#2a1c1e'; x.fillRect(0, 0, 108, 192);
    x.drawImage(rum, 70, 4, 108, 192, 0, 0, 108, 192);
  });
  const upp = (c, k) => { const u = document.createElement('canvas'); u.width = c.width * k; u.height = c.height * k; const x = u.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, u.width, u.height); return u.toDataURL('image/jpeg', 0.92); };
  return { kort: upp(kort, 6), sida: upp(sida, 10) };
});
for (const [n, d] of Object.entries(bilder)) fs.writeFileSync(`${UT}/${n}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
await br.close(); srv.close();
console.log(fel.length ? 'FEL: ' + fel.join(' | ') : `${UT}/kort.jpg + sida.jpg`);
