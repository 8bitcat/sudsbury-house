// Playwrights chromium med en close() som inte hänger. På den här datorn tar browser.close() ~55 s, fast sidorna är
// klara på någon sekund. Här stängs flikarna som vanligt, webbläsaren får 1 s på sig, och sedan avslutas processen
// strax efter att skriptet har kört klart (Playwright stänger då sin egen webbläsare, aldrig någon annans).
import { chromium as cr } from 'playwright';
export const chromium = {
  async launch(o = {}) {
    o = { args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'], ...o };   // grafikkortet: mycket lättare för processorn
    const b = await cr.launch(o), riktig = b.close.bind(b);
    b.close = async () => {
      await Promise.all(b.contexts().map((c) => c.close().catch(() => {})));
      await Promise.race([riktig().catch(() => {}), new Promise((r) => setTimeout(r, 1000))]);
      setTimeout(() => process.exit(process.exitCode || 0), 400);
    };
    return b;
  },
};
