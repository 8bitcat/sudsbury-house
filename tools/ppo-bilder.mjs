// Produktsidetestet (PPO, asc/asc-ppo.mjs): samma skärmbilder som originalet men i en annan ordning, så att testet
// mäter vilken bild som ska stå först. Inget ritas om: bilderna i app/store/skarmbilder/<språk>/ kopieras.
//   original = 1 plocka, 2 skrubba, 3 inred, 4 huset, 5 biblioteket klart
//   huset    = huset med fem glänsande rum först (hur stort det blir)
//   fint     = det färdiga biblioteket och inredningen först (före/efter-känslan)
//   node tools/ppo-bilder.mjs  →  app/store/ppo-<variant>/<språk>/<enhet>-N.png
import fs from 'node:fs';
import path from 'node:path';
export const ORDNING = { huset: [4, 5, 1, 2, 3], fint: [5, 3, 1, 2, 4] };
const KALLA = 'app/store/skarmbilder';
let n = 0;
for (const [variant, ordning] of Object.entries(ORDNING)) for (const sprak of fs.readdirSync(KALLA)) {
  const ut = path.join('app/store', `ppo-${variant}`, sprak); fs.mkdirSync(ut, { recursive: true });
  for (const enhet of ['iphone69', 'iphone65', 'ipad']) ordning.forEach((fran, i) => {
    const f = path.join(KALLA, sprak, `${enhet}-${fran}.png`);
    if (fs.existsSync(f)) { fs.copyFileSync(f, path.join(ut, `${enhet}-${i + 1}.png`)); n++; }
  });
}
console.log(`${n} bilder i app/store/ppo-huset/ och app/store/ppo-fint/`);
