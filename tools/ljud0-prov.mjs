// Ljudprov för iPhone-felet (LJUDFIX 16 dec): Capacitors filserver svarar ljudfiler med status 0 (ok = false) fast
// filen kom. Provet låtsas vara den filservern: varje audio/*.m4a svarar status 0 med en riktig liten wav-fil.
// Spelets ljudladdning ska då avkoda filen och spela den (createBufferSource), inte falla tillbaka på synttoner.
// Kontrollen kör samma prov med sound.js före rättningen (git show b097edb~1) och ska då misslyckas.
//   node tools/ljud0-prov.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import { execFileSync } from 'child_process';

const srv = await startServer(8987);
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const gammal = execFileSync('git', ['show', 'b097edb~1:js/sound.js'], { encoding: 'utf8' });

async function prov(soundJs) {
  const pg = await b.newPage();
  if (soundJs) await pg.route('**/js/sound.js', (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: soundJs }));
  await pg.addInitScript(() => {
    // en riktig wav (0,1 s tystnad, 8 kHz mono 16 bit)
    const wav = () => {
      const n = 800, buf = new ArrayBuffer(44 + n * 2), d = new DataView(buf), s = (o, t) => [...t].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)));
      s(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); s(8, 'WAVE'); s(12, 'fmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true);
      d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 16000, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true);
      s(36, 'data'); d.setUint32(40, n * 2, true); return buf;
    };
    const ursprunglig = window.fetch.bind(window);
    window.__ljud = { hamtade: 0, avkodade: 0, buffert: 0, synt: 0 };
    // som WKWebView + Capacitor: status 0, ok = false, men kroppen finns
    window.fetch = (u, o) => {
      if (/audio\/.*\.m4a/.test(String(u))) { window.__ljud.hamtade++; const kropp = wav(); return Promise.resolve({ ok: false, status: 0, arrayBuffer: async () => kropp }); }
      return ursprunglig(u, o);
    };
    const AC = window.AudioContext;
    const dec = AC.prototype.decodeAudioData, bs = AC.prototype.createBufferSource, osc = AC.prototype.createOscillator;
    AC.prototype.decodeAudioData = function (...a) { return dec.apply(this, a).then((x) => { window.__ljud.avkodade++; return x; }); };
    AC.prototype.createBufferSource = function () { window.__ljud.buffert++; return bs.call(this); };
    AC.prototype.createOscillator = function () { window.__ljud.synt++; return osc.call(this); };
  });
  await pg.goto('http://127.0.0.1:8987/?lang=sv');
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    const s = await import('/js/sound.js');
    s.unlock();
    await new Promise((ok) => setTimeout(ok, 600));
    const fore = window.__ljud.buffert;
    s.play('klick');
    s.music('stada');
    await new Promise((ok) => setTimeout(ok, 600));
    return { ...window.__ljud, spelade: window.__ljud.buffert - fore };
  });
  await pg.close();
  return r;
}

const ny = await prov(null), fore = await prov(gammal);
console.log('rättad  :', JSON.stringify(ny));
console.log('före fix:', JSON.stringify(fore));
const okNy = ny.hamtade > 0 && ny.avkodade >= ny.hamtade && ny.spelade >= 2;
const kontroll = fore.avkodade === 0 && fore.spelade === 0;
console.log(okNy ? '✓ status 0 godtas: filerna avkodas och spelas' : '✗ rättade sound.js spelar inte filer med status 0');
console.log(kontroll ? '✓ kontrollen: gamla sound.js kastade bort filerna (provet fångar felet)' : '✗ kontrollen fångade inte felet');
await b.close(); srv.close();
process.exit(okNy && kontroll ? 0 : 1);
