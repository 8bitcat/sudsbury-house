// Fyren: det runda rummet högst upp under lanternan. Den stora linsen av mässing och glas, det runda fönstret mot
// havet, spiraltrappan av järn, väggklockan, sjökortet och kistan med loggboken. Stengolv.
import * as K from './kit.js';
const { WHITE, mul, mix, jit, hash, BRASS } = K;

export const items = [
  ['can', 'trash'], ['paper', 'trash'], ['wrap', 'trash'], ['core', 'trash'], ['bottle', 'trash'], ['tissue', 'trash'],
  ['hat', 'chest'], ['scarf', 'chest'], ['blanket', 'chest'], ['mittens', 'chest'], ['sweater', 'chest'],
  ['map', 'box'], ['book', 'box'], ['lantern', 'box'], ['candle', 'box'], ['boat', 'box'], ['glasses', 'box'], ['keys', 'box'],
];
export const fixes = [['window', 108, 42], ['clock', 156, 40], ['bulb', 60, 6]];
export const spots = [[38, 104], [52, 104], [122, 112], [140, 112], [96, 112]];
export const lampX = 60;
export const plantX = 168;

export function paint(P, k) {
  const nice = !!k.decor.wall, x0 = P.x0, x1 = P.x1;
  K.wall(P, k.decor.wall, 31);
  // runt rum: väggen mörknar mot kanterna
  for (let i = 0; i < 22; i++) { const f = 0.62 + i * 0.017; P.darken(x0 + i, 6, 1, K.WALL - 6, f); P.darken(x1 - 1 - i, 6, 1, K.WALL - 6, f); }
  K.wainscot(P, 88, nice ? 0xfffaf0 : 0xb8b0a0, { pw: 18 });
  K.skirting(P, nice ? 0xfffaf0 : 0x9a9284);
  K.floor(P, 'tiles', { a: nice ? 0xc8c0b0 : 0xa8a090, b: nice ? 0xb0a898 : 0x908878 });
  K.rug(P, k.decor.rug, 104, 166, 50, 15);

  // ---- det runda fönstret ----
  const cx = 108, cy = 42, R = 19, crack = k.broken.has('window');
  P.area(cx - R - 1, cy - R - 1, 2 * R + 3, 2 * R + 3, (X, Y) => {
    const d = Math.hypot(X - cx, Y - cy); if (d > R + 0.5) return null;
    if (d > R - 3) return BRASS[Math.min(BRASS.length - 1, Math.max(0, Math.round((d - (R - 3)) + (Y < cy ? 0 : 1))))];
    if (Y < cy + 3) { let c = mix(0x8fd0e6, 0xd6f2f0, (Y - (cy - R)) / (R + 3)); if (Math.abs(X - cx - 6) + Math.abs(Y - cy + 8) < 3) c = 0xfff4c9; return jit(c, X, Y, 8, 0.03); }
    if (Y === cy + 3) return 0x4f8fa0;
    let c = mix(0x3a8ea0, 0x22556a, (Y - cy - 3) / (R - 3)); if (hash(X >> 1, Y, 9) > 0.88) c = mix(c, 0xc8ecea, 0.45); return c;
  });
  P.line(cx - 12, cy + 10, cx - 4, cy - 12, WHITE, 0.3);
  if (crack) { P.line(cx - 8, cy - 12, cx + 1, cy); P.line(cx + 1, cy, cx - 4, cy + 13, WHITE); P.line(cx + 1, cy, cx + 11, cy + 4, WHITE); P.line(cx - 8, cy - 12, cx + 1, cy, WHITE); }

  // ---- linsen på sin sockel till vänster ----
  K.shadow(P, 44, 150, 24, 3, 0.35);
  K.cabinet(P, 26, 112, 36, 38, 0x8a5d3b);
  P.oval(44, 74, 17, 30, (X, Y, t) => {
    const band = Math.floor((Y - 44) / 5);
    if (t > 0.9) return BRASS[3];
    let c = band % 2 ? 0x8fd0d3 : 0xc8ecea; if ((Y - 44) % 5 === 0) c = BRASS[1];
    if (t < 0.25) c = mix(c, 0xfff4c9, 0.7); else if (X < 40) c = mix(c, WHITE, 0.25);
    return c;
  });
  P.rect(30, 104, 29, 3, BRASS[2]); P.hl(30, 104, 29, BRASS[0]);

  // ---- väggklockan ----
  const ccx = 156, ccy = 40;
  P.oval(ccx + 0.5, ccy, 9, 9, (X, Y, t) => (t > 0.86 ? BRASS[3] : t > 0.74 ? BRASS[1] : X < ccx - 2 && Y < ccy - 2 ? WHITE : 0xfffaf0));
  for (let h = 0; h < 12; h++) { const a = h / 12 * Math.PI * 2; P.px(ccx + Math.round(Math.cos(a) * 6), ccy + Math.round(Math.sin(a) * 6), 0x79636c); }
  if (k.broken.has('clock')) { P.line(ccx, ccy, ccx - 3, ccy + 4, 0x412d36); P.line(ccx, ccy, ccx + 1, ccy - 5, 0x412d36); P.line(ccx - 6, ccy - 5, ccx + 4, ccy + 6, WHITE, 0.8); }
  else { P.line(ccx, ccy, ccx + 4, ccy - 2, 0x412d36); P.line(ccx, ccy, ccx, ccy - 6, 0x412d36); }

  // ---- sjökortet ----
  P.area(130, 58, 30, 20, (X, Y, i, j) => { if (i === 0 || j === 0 || i === 29 || j === 19) return 0x8a7350; let c = i < 10 ? 0x8fd0d3 : 0xf3e6cd; if (i >= 12 && i <= 18 && j >= 6 && j <= 12) c = 0x7cc49a; if ((i + j * 2) % 11 === 0 && i > 10) c = 0xd9c29a; return c; });
  P.line(142, 62, 154, 74, 0xe0645a, 0.8);

  // ---- spiraltrappan av järn till höger ----
  const px = 196;
  for (let i = 0; i < 9; i++) {
    const y = 140 - i * 15, left = i % 2 === 0, sx = left ? px - 26 : px, w = 26;
    P.area(sx, y, w, 4, (X, Y, ii, j) => (j === 0 ? 0x8a8aa0 : j === 3 ? 0x412d36 : 0x79636c));
    P.darken(sx + 1, y + 4, w - 1, 2, 0.8);
  }
  P.area(px - 2, 0, 4, 150, (X, Y, i) => (i === 0 ? 0x8a8aa0 : i === 3 ? 0x412d36 : 0x79636c));
  for (let y = 4; y < 146; y += 2) { const a = (y / 30) * Math.PI; P.px(px + Math.round(Math.cos(a) * 22), y, 0x412d36); }

  // ---- kistan med loggboken ----
  K.shadow(P, 118, 132, 26, 3, 0.3);
  K.cabinet(P, 92, 114, 52, 18, 0x6a4530);
  P.rect(92, 113, 52, 2, BRASS[1]); P.rect(116, 118, 4, 5, BRASS[0]);
  P.area(98, 108, 16, 6, (X, Y, i, j) => (j === 0 ? 0xfffaf0 : i === 0 || i === 15 ? 0x7a2f3a : j === 5 ? 0x7a2f3a : 0xa83f44));
}
export function anim(c, t, k) {
  // linsen blinkar till ibland
  if (k.on && (t % 4) < 0.25) { c.fillStyle = 'rgba(255,244,201,0.45)'; c.fillRect(30, 50, 28, 50); }
}
