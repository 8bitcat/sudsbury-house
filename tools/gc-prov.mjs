// Prov av Game Center (js/gamecenter.js): på webben ska allt vara no-op (ingen rad under Mer, inget skickas, inga sidfel);
// med en låtsasplugin (window.__gcTest) ska prestationerna och topplistorna räknas ur sparfilen och skickas.
//   node tools/gc-prov.mjs   → shots/gc-mer-webb.png, shots/gc-mer-app.png; exit 1 vid fel
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9300 + Math.floor(Math.random() * 300);
await startServer(PORT);
const br = await chromium.launch();
const kor = async (fejk) => {
  const pg = await br.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
  const errs = [], f404 = [];
  pg.on('pageerror', (e) => errs.push(e.message));
  pg.on('response', (r) => { if (r.status() >= 400) f404.push(r.status() + ' ' + r.url()); });
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/sudsbury.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
  if (fejk) await pg.addInitScript(() => {
    window.__gcLog = [];
    window.__gcTest = {
      login: async () => ({ available: true, authenticated: true, displayName: 'Prov' }),
      addListener: async () => ({}),
      submitScore: async (a) => { window.__gcLog.push(['lb', a.leaderboardId, a.value]); return { ok: true }; },
      reportAchievement: async (a) => { window.__gcLog.push(['ach', a.achievementId, a.percent]); return { ok: true }; },
      show: async (a) => { window.__gcLog.push(['show', a.kind]); return { shown: true }; },
    };
  });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1&dag=2026-12-14`);
  await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
  const st = await pg.evaluate(async () => (await import('/js/gamecenter.js')).gcState());
  // en sparfil en bit in i spelet, sedan Mer
  await pg.evaluate(() => { const s = window.__sh, S = s.S;
    S.rooms.hall.done = true; S.rooms.hall.stars = 3; S.rooms.kitchen.done = true; S.rooms.kitchen.stars = 2;
    S.cleans = 30; S.quick = 4; S.sorted = 120; S.streak.best = 8; S.gift.i = 7; S.styles = { rose: 1, patch: 1, tulip: 1 };
    S.rooms.kitchen.decor = { wall: 'rose', rug: 'patch', lamp: 'tulip' }; s.persist(); });
  await pg.waitForTimeout(1500);
  await pg.evaluate(() => { const s = window.__sh; s.G.close?.(); s.G.go('more'); });
  await pg.waitForTimeout(800);
  await pg.screenshot({ path: `shots/gc-mer-${fejk ? 'app' : 'webb'}.png` });
  const mal = await pg.evaluate(async () => (await import('/js/gamecenter.js')).gcMal(window.__sh.S));
  const sorted = await pg.evaluate(() => window.__sh.S.sorted);
  const log = await pg.evaluate(() => window.__gcLog || null);
  console.log(fejk ? 'APP (låtsasplugin)' : 'WEBB', JSON.stringify(st), 'sorterat', sorted);
  console.log('  mål', JSON.stringify(Object.fromEntries(Object.entries(mal).filter(([, v]) => v))));
  console.log('  skickat', JSON.stringify(log));
  console.log('  sidfel', errs.length ? errs : 'inga', '| fel-svar', f404.length ? f404 : 'inga');
  if (errs.length) fel++;
  if (!fejk && (st.available || log)) { console.log('  FEL: Game Center ska vara av på webben'); fel++; }
  if (fejk && !(log?.some((x) => x[1] === 'suds.stadningar' && x[2] === 30) && log?.some((x) => x[1] === 'suds.forsta_rummet' && x[2] === 100))) { console.log('  FEL: låtsaspluginen fick inte topplistan/prestationen'); fel++; }
  await pg.close();
};
let fel = 0;
await kor(false);
await kor(true);
await br.close(); console.log(fel ? `${fel} fel` : 'Game Center-provet: OK'); process.exit(fel ? 1 : 0);
