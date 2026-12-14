// Sakerna att plocka (del B: disk, hyllan, badrumsskåpet, kistan och komposten), målade per pixel i Cafe Tycoons
// stil. Samma regler som sprites-a.js: 24 × 24, mitten (12, 12), ingen egen svart kontur (items.js lägger på den).
import { mix, mul, jit, WHITE } from './pix.js';

export const SPR_B = {
  // kaffekopp med fat
  cup(P) {
    P.area(7, 8, 9, 8, (X, Y, i, j) => { if (j === 7 && (i === 0 || i === 8)) return null; let c = 0xf4f1ea; if (i < 2) c = WHITE; if (i > 6) c = 0xc6bdac; if (j === 0) c = 0x5e3d25; if (j === 3) c = 0x4fa6b3; return jit(c, X, Y, 1, 0.03); });
    P.area(16, 9, 3, 5, (X, Y, i, j) => (i === 1 && j > 0 && j < 4 ? null : 0xdcd4c6));
    P.area(4, 16, 16, 3, (X, Y, i, j) => (j === 2 && (i === 0 || i === 15) ? null : j === 0 ? WHITE : j === 2 ? 0xaea493 : 0xeae4da));
    P.hl(8, 9, 7, mix(0x5e3d25, WHITE, 0.2));
    void mul;
  },
};
