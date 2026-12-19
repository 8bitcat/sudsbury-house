// Produktsidetestet (PPO, asc/asc-ppo.mjs): samma skärmbilder som originalet men i en annan ordning, så att testet
// mäter vilken bild som ska stå först. Inget ritas om: bilderna i app/store/skarmbilder/<språk>/ kopieras.
//   original = 1 före och efter (Husboken), 2 plocka, 3 skrubba, 4 inred, 5 huset, 6 biblioteket klart (1.1)
//   huset    = huset med fem glänsande rum först (hur stort det blir)
//   plocka   = 1.0-ordningen: plocka, skrubba, inred, huset, klart, och före och efter sist
//   node tools/ppo-bilder.mjs  →  app/store/ppo-<variant>/<språk>/<enhet>-N.png
import fs from 'node:fs';
import path from 'node:path';
export const ORDNING = { huset: [5, 1, 6, 2, 3, 4], plocka: [2, 3, 4, 5, 6, 1] };
const KALLA = 'app/store/skarmbilder';
let n = 0;
for (const [variant, ordning] of Object.entries(ORDNING)) for (const sprak of fs.readdirSync(KALLA)) {
  const ut = path.join('app/store', `ppo-${variant}`, sprak); fs.mkdirSync(ut, { recursive: true });
  for (const enhet of ['iphone69', 'iphone65', 'ipad']) ordning.forEach((fran, i) => {
    const f = path.join(KALLA, sprak, `${enhet}-${fran}.png`);
    if (fs.existsSync(f)) { fs.copyFileSync(f, path.join(ut, `${enhet}-${i + 1}.png`)); n++; }
  });
}
console.log(`${n} bilder i ${Object.keys(ORDNING).map((v) => `app/store/ppo-${v}/`).join(' och ')}`);
