// Bilderna till Game Center-prestationerna (app/gamecenter.json → app/gc/<id>.png, 512×512 utan genomskinlighet).
// Kopia av Cafe Tycoons tools/gc-bilder.mjs (6142395), anpassad: ritas i webbläsaren med spelets egna ikoner
// (js/icons-art.js, samma pixelstil som rummen) på en medalj i pensionatets formspråk – havsblått kakel med fogar,
// 64×64 spelpixlar förstorade 8× utan utjämning. Ringens färg visar nivån (brons, silver, guld). Inga köpta bilder.
//   node tools/gc-bilder.mjs   →  app/gc/*.png och shots/gc-bilder.png (alla på ett ark)
import { chromium } from './webb.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UT = path.join(ROOT, 'app', 'gc'); fs.mkdirSync(UT, { recursive: true });
const GCJ = JSON.parse(fs.readFileSync(path.join(ROOT, 'app', 'gamecenter.json'), 'utf8'));
const PORT = +(process.env.PP_PORT || 8966);
await startServer(PORT);
const b = await chromium.launch();
const page = await b.newPage();
await page.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await page.route('**/sudsbury.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
await page.goto(`http://127.0.0.1:${PORT}/index.html?lang=en`);
await page.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
const ids = GCJ.achievements.map((a) => a.id);
const bilder = await page.evaluate(async (ids) => {
  const { paintIcon } = await import('/js/icons-art.js');
  const { PAL } = await import('/js/gfx.js');
  const K = Object.fromEntries(Object.entries(PAL).map(([n, v]) => [n, parseInt(v.slice(1), 16)]));
  const ik = (n) => paintIcon(n, K);   // 18×18 med kontur
  
  // ringen i tre toner (ljus uppe till vänster) + mörk kant
  const NIVA = { brons: [0xf0b080, 0xc47a48, 0x8a4c2a], silver: [0xf2f4f8, 0xb8c0cc, 0x6e7686], guld: [0xfff4c9, 0xf2c14e, 0xc48d2b] };
  // vad varje prestation visar: [nivå, [ikon, skala, dx, dy]…]
  const MOTIV = {
    forsta_rummet: ['brons', ['broom', 0, 0]],
    tre_rum: ['silver', ['house', -11, 6], ['house', 11, 6], ['house', 0, -9]],
    hela_huset: ['guld', ['bighouse', 0, 0]],
    tre_stjarnor: ['silver', ['star', -12, 5], ['star', 12, 5], ['star', 0, -7]],
    alla_stjarnor: ['guld', ['bighouse', 0, 9], ['star', -12, -7], ['star', 0, -11], ['star', 12, -7]],
    sorterat_100: ['brons', ['crate', 0, 0]],
    sorterat_1000: ['guld', ['crate', -10, 7], ['crate', 10, 7], ['crate', 0, -7]],
    stadningar_25: ['brons', ['sponge', 0, 0]],
    stadningar_100: ['guld', ['mop', -9, -4], ['bucket', 9, 4], ['sparkles', 7, -12]],
    snabb_10: ['silver', ['duster', 0, 0]],
    stilsamlare: ['silver', ['palette', 0, 0]],
    manga_stilar: ['guld', ['palette', -10, 6], ['paint', 10, 6], ['sparkles', 0, -10]],
    svit_3: ['brons', ['flame', 0, 0]],
    svit_7: ['silver', ['flame', -9, 1], ['flame', 9, 1]],
    svit_30: ['guld', ['flame', -13, 4], ['flame', 13, 4], ['flame', 0, -4]],
    gavor_7: ['silver', ['gift', 0, 0]],
  };
  const hex = (v) => '#' + v.toString(16).padStart(6, '0');
  const ut = {};
  for (const id of ids) {
    const [niva, ...lager] = MOTIV[id] || ['brons', ['star', 0, 0]];
    const R = NIVA[niva], N = lager.length > 1 ? 64 : 32, S = 512 / N, m = N / 64;   // en sak: 32 pixlar, flera: 64. Aldrig två pixelstorlekar i samma bild
    const c = document.createElement('canvas'); c.width = N; c.height = N;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    // bakgrund: havsblått kakel med ljusa fogar, som badrummets kakel
    for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) {
      const fog = xx % 8 === 7 || yy % 8 === 7, alt = ((xx >> 3) + (yy >> 3)) % 2;
      x.fillStyle = fog ? PAL.sea3 : alt ? PAL.sea1 : PAL.sea2; x.fillRect(xx, yy, 1, 1);
    }
    // medaljen: kant, ring i tre toner, kant, krämvit insida med svag skugga nere till höger
    const cx = (N - 1) / 2, cy = cx, ut0 = N / 2 - (m < 1 ? 0.6 : 2.2), ring = m < 1 ? 2.6 : 4.4;
    for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) {
      const d = Math.hypot(xx - cx, yy - cy), l = (xx - cx + yy - cy) / ut0;
      if (d > ut0) { if (Math.hypot(xx - cx - 1, yy - cy - 1) <= ut0) { x.fillStyle = 'rgba(24,58,74,0.5)'; x.fillRect(xx, yy, 1, 1); } continue; }
      let f;
      if (d > ut0 - 1) f = K.ink1;
      else if (d > ut0 - 1 - ring) f = l < -0.5 ? R[0] : l < 0.55 ? R[1] : R[2];
      else if (d > ut0 - 2 - ring) f = l < 0 ? R[2] : R[0];
      else f = l > 0.75 ? K.cream2 : l < -0.7 ? K.paper : K.cream;
      x.fillStyle = hex(f); x.fillRect(xx, yy, 1, 1);
    }
    for (const [namn, dx, dy] of lager) {
      const img = ik(namn); if (!img) continue;
      const w = img.width, h = img.height;
      x.drawImage(img, Math.round(N / 2 - w / 2 + dx), Math.round(N / 2 - h / 2 + dy), w, h);
    }
    const big = document.createElement('canvas'); big.width = N * S; big.height = N * S;
    const bx = big.getContext('2d'); bx.imageSmoothingEnabled = false; bx.drawImage(c, 0, 0, N * S, N * S);
    ut[id] = big.toDataURL('image/png');
  }
  return ut;
}, ids);
for (const [id, url] of Object.entries(bilder)) fs.writeFileSync(path.join(UT, id + '.png'), Buffer.from(url.split(',')[1], 'base64'));
// ett ark med alla, för att titta
await page.setContent(`<body style="margin:0;background:#222;display:flex;flex-wrap:wrap;width:832px">${ids.map((id) => `<img src="data:image/png;base64,${bilder[id].split(',')[1]}" style="width:200px;height:200px;margin:4px">`).join('')}</body>`);
fs.mkdirSync(path.join(ROOT, 'shots'), { recursive: true });
await page.setViewportSize({ width: 832, height: 832 });
await page.screenshot({ path: path.join(ROOT, 'shots', 'gc-bilder.png'), fullPage: true });
await b.close();
console.log(`${ids.length} bilder i app/gc/`); process.exit(0);
