// Sakerna att plocka (del A: skräp, tvätt och saker att spara), målade per pixel i Cafe Tycoons stil.
// Varje funktion målar i en Pix på 24 × 24 med sakens mitt i (12, 12) och botten runt y 18. items.js lägger på en
// mörk sel-out-kontur efteråt, så rita INGEN svart kontur själv: använd mörkare toner av sakens egen färg i kanten.
// Ljuset kommer uppifrån vänster. Mål: 10–16 px stora, tydliga på en telefon, 3–4 toner per färg, lite brus (jit).
import { mix, mul, jit, hash, fabricPx, WHITE } from './pix.js';

export const SPR_A = {
  // ihopskrynklad tidning
  paper(P) {
    P.area(5, 8, 14, 10, (X, Y, i, j) => {
      if ((i === 0 && j < 2) || (i === 13 && j > 7)) return null;
      let c = j < 2 ? 0xf4f1ea : 0xe2ddd2; if (i > 7) c = mul(c, 0.94);
      if (j >= 3 && j <= 7 && i >= 2 && i <= 5) c = j === 3 ? 0x5d5a7d : 0xa9a6a1;   // bilden
      if (i >= 7 && i <= 11 && j % 2 === 1 && j > 2) c = 0x8a87a8;                     // spalterna
      if (i === 6 && j > 1) c = 0xc6bdac;                                              // vecket
      return jit(c, X, Y, 1, 0.05);
    });
    P.area(15, 5, 5, 4, (X, Y, i, j) => (i + j < 2 ? null : jit(j === 3 ? 0xc6bdac : 0xece8de, X, Y, 2, 0.05)));
  },
  // bananskal
  banana(P) {
    for (let i = -6; i <= 6; i++) {
      const y = 13 + Math.round((i * i) / 10);
      P.rect(12 + i, y - 2, 1, 4, i < -3 ? 0xf2c14e : 0xffe08a);
      P.px(12 + i, y - 2, 0xfff4c9); P.px(12 + i, y + 1, 0xc48d2b);
      if (hash(i, 1, 3) > 0.7) P.px(12 + i, y, 0x7d5514);
    }
    P.rect(5, 14, 2, 3, 0x5e3d25);
    for (const [dx, dy] of [[-3, 4], [2, 5], [5, 3]]) { P.line(12 + dx * 0.4, 15, 12 + dx, 15 + dy, 0xf2c14e); P.px(12 + dx, 15 + dy, 0xc48d2b); }
  },
  // strumpa (randig, med häl och tå)
  sock(P) {
    P.area(9, 4, 6, 10, (X, Y, i, j) => { let c = (j >> 1) % 2 ? 0xc4b6e6 : 0x9580c4; if (j < 2) c = 0xf79a86; if (i === 0) c = mix(c, WHITE, 0.25); if (i === 5) c = mul(c, 0.72); return fabricPx(X, Y, c, 4); });
    P.area(9, 14, 11, 5, (X, Y, i, j) => { if ((i === 10 && j === 0) || (i === 10 && j === 4)) return null; let c = 0xc4b6e6; if (i >= 8) c = 0xf79a86; if (j === 4) c = mul(c, 0.72); if (j === 0 && i > 5) c = mix(c, WHITE, 0.25); return fabricPx(X, Y, c, 5); });
    P.px(9, 18, 0xe0645a); P.px(10, 18, 0xe0645a);
  },
};
