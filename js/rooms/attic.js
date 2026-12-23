// Vinden: sneda takbjälkar med nock och hanbjälke, stolpar, det runda fönstret mot havet och solstrimman genom
// dammet, sjömanskistan med mässingsband, kartonger i stapel, kofferten med resväskan, den lakansklädda fåtöljen,
// den gamla golvlampan med frans, den lutade spegeln, gunghästen och provdockan. Spindelnät i takvinklarna.
import * as K from './kit.js';
const { WHITE, mul, mix, jit, hash, woodPx, fabricPx, qmix, clamp, bayer, BRASS } = K;
const WL = K.WALL;

// saker att plocka: [sak, ställe]
export const items = [
  ['wrap', 'trash'], ['can', 'trash'], ['paper', 'trash'], ['bottle', 'trash'], ['crisps', 'trash'],
  ['shirt', 'chest'], ['scarf', 'chest'], ['hat', 'chest'], ['dress', 'chest'], ['blanket', 'chest'], ['sweater', 'chest'], ['mittens', 'chest'],
  ['teddy', 'box'], ['boat', 'box'], ['yarn', 'box'], ['blocks', 'box'], ['car', 'box'], ['ball', 'box'], ['lantern', 'box'],
];
// trasigt: [typ, x, y] — samma ordning som förr (sparade spel lagrar index)
const WX = 108, WY = 62, WR = 15;
export const fixes = [['window', WX, WY], ['bulb', 108, 6]];
// ytor där saker kan ligga: kartongen, resväskan, kistlocket (två), gunghästens sadel, fåtöljen under lakanet, sockeln
// fönstret som solen faller in genom
export const sun = [76, 44, 32, 30];
export const spots = [[19, 64], [21, 93], [97, 88], [122, 88], [185, 92], [56, 92], [148, 113]];

const DK = 0x3a2414, D = 0x5e3d25, M = 0x8a5d3b, L = 0xb5835a, HI = 0xd9ab79;
const SL = 0.95, BASE = 82;
const roofY = (x) => (x < 108 ? BASE - x * SL : BASE - (216 - x) * SL);   // takets underkant

// ---------- taket ----------
function roof(P) {
  const x0 = P.x0, w = P.x1 - P.x0;
  // nockbjälken överst i mitten
  P.area(x0, 0, w, 9, (X, Y, i, j) => (j === 0 ? 0x2a1a10 : j === 1 ? mix(M, WHITE, 0.25) : j === 8 ? DK : j === 7 ? mul(M, 0.6) : woodPx(X, Y, M, 61, { h: true })));
  P.area(x0, 0, w, 112, (X, Y) => {
    const e = roofY(X); if (Y >= e) return null;
    const d = (e - Y) * 0.72;
    let c;
    if (d < 6 || (d >= 24 && d < 29)) {   // takbjälkar: ljus ovankant, mörk underkant
      const dd = d < 6 ? d : d - 24;
      c = dd < 1 ? 0x24160c : dd < 2 ? mix(M, WHITE, 0.2) : dd >= 4.6 ? mul(M, 0.55) : woodPx(X, Y, M, 62, { amt: 0.08 });
    } else {                              // brädorna i snedtaket
      const b = Math.floor(d / 6), bd = d - b * 6;
      c = hash(b, X < 108 ? 1 : 2, 63) > 0.5 ? 0x6a4428 : 0x5a3820;
      c = woodPx(X, Y, c, 64 + b, { amt: 0.07 });
      if (bd < 0.8) c = mul(c, 0.6);
      if (hash((X + Math.round(Y / SL)) >> 4, b, 65) > 0.9) c = mul(c, 0.8);
      c = mul(c, 0.86);
    }
    return mix(c, 0x2a1c1e, clamp((40 - Y) / 60, 0, 0.35));
  });
  // takets skugga på väggen under kanten
  for (let X = x0; X < P.x1; X++) { const e = Math.ceil(roofY(X)); if (e > 0 && e < WL) { P.px(X, e, 0x2a1c1e, 0.35); P.px(X, e + 1, 0x2a1c1e, 0.2); P.px(X, e + 2, 0x2a1c1e, 0.1); } }
  // hanbjälken tvärs över, stolparna och snedstöden
  const cy = 30;
  P.area(44, cy, 129, 6, (X, Y, i, j) => (j === 0 ? mix(M, WHITE, 0.3) : j === 5 ? 0x2a1a10 : j === 4 ? mul(M, 0.6) : woodPx(X, Y, M, 66, { h: true })));
  P.darken(46, cy + 6, 125, 2, 0.75);
  for (const bx of [48, 168]) { P.rect(bx, cy + 2, 2, 2, 0x4b4a4d); P.px(bx, cy + 2, 0xa9a6a1); }
  for (const px0 of [58, 154]) {
    P.area(px0, cy + 6, 6, WL - cy - 4, (X, Y, i, j) => (i === 0 ? mix(M, WHITE, 0.3) : i === 5 ? 0x2a1a10 : i === 4 ? mul(M, 0.6) : woodPx(X, Y, M, 67 + px0)));
    P.darken(px0 + 6, cy + 6, 2, WL - cy - 6, 0.8);
    K.shadow(P, px0 + 3, WL + 1, 6, 1.5);
    const dir = px0 < 108 ? 1 : -1, sx = px0 < 108 ? px0 + 6 : px0 - 1;
    for (let t = 0; t < 11; t++) { const x = sx + dir * t, y = cy + 17 - t; P.rect(x, y, 1, 4, t === 0 ? M : woodPx(x, y, mul(M, 0.92), 68)); P.px(x, y, mix(M, WHITE, 0.25)); P.px(x, y + 4, 0x2a1a10); }
  }
}
// spindelnät: fäste i hörnet (x, y), öppnar sig åt (dx, dy)
function web(P, x, y, dx, dy, s) {
  const c = 0xeef0f6;
  for (let a = 0; a < 5; a++) { const t = (a / 4) * Math.PI / 2; P.line(x, y, x + dx * Math.cos(t) * s, y + dy * Math.sin(t) * s, c, 0.55); }
  for (let r = 1; r <= 3; r++) { const rr = (r / 3.4) * s; let px0 = x + dx * rr, py0 = y; for (let a = 1; a <= 4; a++) { const t = (a / 4) * Math.PI / 2, rx = x + dx * Math.cos(t) * rr * (a % 2 ? 0.86 : 1), ry = y + dy * Math.sin(t) * rr * (a % 2 ? 0.86 : 1); P.line(px0, py0, rx, ry, c, 0.45); px0 = rx; py0 = ry; } }
}

// ---------- det runda fönstret ----------
function roundWindow(P, crack) {
  const R = WR + 4, sx = WX - R, sy = WY - R, n = R * 2 + 1, save = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) save.push(P.get(sx + i, sy + j));
  // nischen i den tjocka väggen
  P.oval(WX + 0.5, WY + 0.5, WR + 3, WR + 3, (X, Y) => jit(mul(0xc9bda4, 0.7 + ((X - WX) - (Y - WY)) * 0.006), X, Y, 70, 0.05));
  K.seaWindow(P, WX - WR, WY - WR + 2, WR * 2, WR * 2, { crack, noBars: true, noFrame: true });
  // allt utanför glaset tillbaka
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const X = sx + i, Y = sy + j, d = Math.hypot(X + 0.5 - WX - 0.5, Y + 0.5 - WY - 0.5);
    if (d > WR + 0.2) { const c = save[j * n + i]; if (c >= 0) P.px(X, Y, c); }
  }
  // karmen i trä, ljus uppe till vänster
  P.oval(WX + 0.5, WY + 0.5, WR + 4, WR + 4, (X, Y, t) => {
    const d = t * (WR + 4); if (d < WR + 0.3) return null;
    const a = Math.atan2(Y - WY, X - WX), lit = -Math.cos(a + Math.PI / 4);
    if (d > WR + 3.3) return 0x2a1a10;
    let c = woodPx(X, Y, 0xa06c42, 71); c = lit > 0.3 ? mix(c, WHITE, 0.25) : lit < -0.3 ? mul(c, 0.7) : c;
    if (d < WR + 1.2) c = mul(c, 0.6);
    return c;
  });
  // spröjsar i kors
  P.rect(WX - WR, WY, WR * 2 + 1, 2, 0xa06c42); P.hl(WX - WR, WY, WR * 2 + 1, 0xd9ab79); P.hl(WX - WR, WY + 2, WR * 2 + 1, 0x2a1c1e, 0.3);
  P.rect(WX, WY - WR, 2, WR * 2 + 1, 0xa06c42); P.vl(WX, WY - WR, WR * 2 + 1, 0xd9ab79); P.vl(WX + 2, WY - WR, WR * 2 + 1, 0x2a1c1e, 0.3);
  if (crack) {   // spräckt: fler sprickor och en bit som fattas
    P.line(WX - 11, WY - 7, WX - 5, WY - 3, WHITE); P.line(WX - 5, WY - 3, WX - 8, WY + 4, 0xdff4f2); P.line(WX + 5, WY + 5, WX + 11, WY + 9, WHITE); P.line(WX + 5, WY + 5, WX + 8, WY + 12, 0xdff4f2);
    P.area(WX + 4, WY - 9, 5, 5, (X, Y, i, j) => (i + j > 5 ? null : i + j === 5 ? WHITE : 0x183a4a));
  }
}

// ---------- möblerna ----------
function carton(P, x, y, w, h, seed, o = {}) {
  const base = o.col ?? 0xc8955a, lo = mul(base, 0.62), hi = mix(base, WHITE, 0.25);
  P.area(x, y, w, h, (X, Y, i, j) => {
    if (i === 0 || j === 0 || i === w - 1 || j === h - 1) return mix(lo, 0x2a1c1e, 0.3);
    if (j <= 3) return j === 1 ? hi : jit(mix(base, WHITE, 0.12), X, Y, seed, 0.05);   // locket med flikar
    if (j === 4) return lo;
    let c = jit(base, X, Y, seed, 0.06); if (i === 1) c = hi; if (i >= w - 3) c = mul(c, 0.8);
    if ((X * 3 + Y) % 11 === 0 && hash(X, Y, seed) > 0.6) c = mul(c, 0.9);              // wellpappens strimmor
    return c;
  });
  const tx = x + (w >> 1) - 2;   // tejpen
  P.area(tx, y + 1, 4, Math.min(h - 2, 9), (X, Y, i, j) => (i === 0 ? 0xf3e0b0 : i === 3 ? 0xb88a50 : 0xe6c890));
  if (!o.noLabel) { P.rect(x + 3, y + 7, Math.min(10, w - 8), 6, 0xf6f0e0); P.hl(x + 4, y + 9, Math.min(7, w - 10), 0x79636c); P.hl(x + 4, y + 11, Math.min(5, w - 10), 0x8a87a8); }
  if (o.arrow) { const ax = x + w - 8, ay = y + 8; P.vl(ax, ay, 6, 0xa83f44); P.px(ax - 1, ay + 1, 0xa83f44); P.px(ax + 1, ay + 1, 0xa83f44); }
  if (o.open) { P.line(x + 1, y, x - 3, y - 5, mix(base, WHITE, 0.2), 1, 2); P.line(x + w - 2, y, x + w + 2, y - 4, mul(base, 0.85), 1, 2); }
}
function trunk(P, x, y, w, h) {   // koffert med välvt lock, läderremmar och mässingshörn
  const col = 0x6e3a2a, lid = 7;
  K.shadow(P, x + w / 2, y + h, w / 2 + 2, 2.5);
  P.area(x, y, w, h, (X, Y, i, j) => {
    const top = Math.round(Math.pow((i - w / 2) / (w / 2), 2) * 3); if (j < top) return null;
    if (j === top) return mix(col, WHITE, 0.3); if (i === 0 || i === w - 1 || j === h - 1) return mul(col, 0.5);
    if (j === lid || j === lid + 1) return j === lid ? mul(col, 0.5) : BRASS[3];
    let c = woodPx(X, Y, col, 72, { h: true }); if (j < lid) c = mix(c, WHITE, 0.06); if (i > w - 4) c = mul(c, 0.82);
    return c;
  });
  for (const sx of [x + 6, x + w - 10]) { P.area(sx, y + 1, 4, h - 2, (X, Y, i) => (i === 0 ? 0xb5835a : i === 3 ? 0x3a2414 : jit(0x8a5d3b, X, Y, 73, 0.05))); P.rect(sx, y + lid + 3, 4, 2, BRASS[2]); P.px(sx + 1, y + lid + 3, BRASS[0]); }
  P.rect(x + (w >> 1) - 2, y + lid - 1, 5, 5, BRASS[2]); P.hl(x + (w >> 1) - 2, y + lid - 1, 5, BRASS[0]); P.px(x + (w >> 1), y + lid + 1, 0x2a1c1e);
  for (const [cx, cy] of [[x, y + 3], [x + w - 3, y + 3], [x, y + h - 3], [x + w - 3, y + h - 3]]) { P.rect(cx, cy, 3, 3, BRASS[3]); P.px(cx, cy, BRASS[1]); }
}
function suitcase(P, x, y, w, h, col) {
  P.area(x, y, w, h, (X, Y, i, j) => {
    if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) return null;
    if (i === 0 || j === 0) return mix(col, WHITE, 0.3); if (i === w - 1 || j === h - 1) return mul(col, 0.5);
    if (j === 2) return mul(col, 0.7);
    return jit(col, X, Y, 74, 0.06);
  });
  P.rect(x + (w >> 1) - 4, y - 2, 8, 2, 0x3a2414); P.hl(x + (w >> 1) - 3, y - 2, 6, 0x5e3d25);
  for (const lx of [x + 3, x + w - 6]) { P.rect(lx, y + 1, 3, 2, BRASS[2]); P.px(lx, y + 1, BRASS[0]); }
  P.rect(x + 5, y + 4, 6, 3, 0xf6f0e0); P.px(x + 6, y + 5, 0xe0645a); P.rect(x + w - 12, y + 3, 4, 4, 0x4fa6b3);   // resemärken
}
function sheetChair(P) {   // fåtölj under ett lakan
  K.shadow(P, 56, 124, 19, 2.5);
  P.area(36, 82, 42, 42, (X, Y, i, j) => {
    const u = (X - 57) / 19, top = Math.abs(u) < 0.62 ? 84 + u * u * 10 : 90 + (Math.abs(u) - 0.62) * 22 + Math.sin(Math.abs(u) * 14) * 2;
    const bot = 122 + Math.sin(X * 0.9) * 1.2; if (Y < top || Y > bot || Math.abs(u) > 1) return null;
    let c = 0xe9e3d3; const fold = Math.sin(X * 0.55 + Y * 0.06) + Math.sin(X * 0.21 - 1);
    if (fold > 1.2) c = mul(c, 0.86); else if (fold < -1.3) c = mix(c, WHITE, 0.4);
    c = mul(c, 1 - clamp(u, 0, 1) * 0.18 - (Y > 104 ? 0.06 : 0));
    if (Y < top + 1.2) c = mix(c, WHITE, 0.5); if (Y > bot - 1.2) c = mul(c, 0.7);
    if (Y > 102 && Y < 104 && Math.abs(u) < 0.6) c = mul(c, 0.82);   // sitsens kant under tyget
    return jit(c, X, Y, 75, 0.04);
  });
  P.rect(40, 121, 3, 3, DK); P.rect(72, 121, 3, 3, DK);   // benen som sticker ut
}
function floorLamp(P, on) {   // gammal golvlampa med sned skärm och frans
  K.shadow(P, 82, 123, 7, 1.6);
  P.oval(82.5, 122, 6, 1.6, (X, Y, t) => (t > 0.7 ? BRASS[4] : Y < 122 ? BRASS[2] : BRASS[3]));
  P.vl(82, 80, 42, BRASS[3]); P.vl(83, 80, 42, BRASS[4]); P.px(82, 100, BRASS[1]); P.px(82, 101, BRASS[1]);
  const col = on ? 0xf2c890 : 0xd9b48a;
  P.area(71, 69, 24, 12, (X, Y, i, j) => {
    const half = 5 + j * 0.62, tilt = (i - 12) * 0.08; if (Math.abs(i - 11.5) > half) return null;
    if (j === 0) return mix(col, WHITE, 0.3); if (j === 11) return 0xa83f44;
    let c = fabricPx(X, Y, col, 76); if (i - 11.5 > half - 3) c = mul(c, 0.8); if (11.5 - i > half - 2) c = mix(c, WHITE, 0.15);
    if ((i + 2) % 6 === 0) c = mul(c, 0.9); void tilt;
    return c;
  });
  for (let i = 0; i < 24; i += 2) P.vl(71 + i, 81, 2 + (i % 4 === 0 ? 1 : 0), i % 4 ? 0xc84a4a : 0xa83f44);
  if (on) { P.ell(83, 86, 16, 8, 0xffe08a, 0.28); P.hl(75, 81, 16, 0xfff4c9); }
}
function seaChest(P) {
  const x = 84, y = 94, w = 50, h = 31, col = 0x2f6a6a, lid = 11;
  K.shadow(P, x + w / 2, y + h, w / 2 + 3, 3, 0.38);
  P.area(x, y, w, h, (X, Y, i, j) => {
    const top = Math.round(Math.pow((i - w / 2 + 0.5) / (w / 2), 2) * 4); if (j < top) return null;
    if (j === top) return mix(col, WHITE, 0.35); if (j === top + 1) return mix(col, WHITE, 0.15);
    if (i === 0 || i === w - 1 || j === h - 1) return mix(mul(col, 0.45), 0x2a1c1e, 0.3);
    if (j === lid) return 0x2a1c1e; if (j === lid + 1) return mul(col, 0.55);
    let c = woodPx(X, Y, col, 77, { h: true, amt: 0.08 });
    if (hash(X >> 2, Y >> 1, 78) > 0.9) c = mix(c, 0x8a7a60, 0.35);   // flagnad färg
    if (i === 1) c = mix(c, WHITE, 0.15); if (i >= w - 3) c = mul(c, 0.78);
    if (j === h - 2) c = mul(c, 0.7);
    return c;
  });
  // mässingsband
  const band = (bx) => { for (let j = 0; j < h; j++) { const top = Math.round(Math.pow((bx - x - w / 2 + 2) / (w / 2), 2) * 4); if (j < top) continue; P.rect(bx, y + j, 3, 1, j === top ? BRASS[0] : j === lid ? BRASS[4] : BRASS[2]); P.px(bx + 2, y + j, BRASS[3]); } for (let j = 3; j < h - 2; j += 6) P.px(bx + 1, y + j, BRASS[0]); };
  band(x + 4); band(x + w - 7); band(x + 17); band(x + w - 20);
  P.rect(x + 1, y + h - 4, w - 2, 2, BRASS[3]); P.hl(x + 1, y + h - 4, w - 2, BRASS[1]);
  // låset
  P.area(x + (w >> 1) - 3, y + lid - 2, 7, 8, (X, Y, i, j) => (i === 0 || j === 0 ? BRASS[0] : i === 6 || j === 7 ? BRASS[4] : BRASS[2]));
  P.rect(x + (w >> 1), y + lid + 2, 1, 3, 0x2a1c1e); P.px(x + (w >> 1), y + lid + 1, 0x2a1c1e);
  // ankare målat på fronten
  const ax = x + (w >> 1), ay = y + lid + 8;
  P.vl(ax, ay, 8, 0xf3e6cd); P.hl(ax - 2, ay + 1, 5, 0xf3e6cd); P.px(ax, ay - 1, 0xf3e6cd);
  P.hl(ax - 3, ay + 7, 7, 0xf3e6cd); P.px(ax - 4, ay + 6, 0xf3e6cd); P.px(ax + 4, ay + 6, 0xf3e6cd);
  // repöglor på sidorna
  for (const [rx, d] of [[x - 3, -1], [x + w, 1]]) { for (let j = 0; j < 7; j++) { const o = Math.round(Math.sin((j / 6) * Math.PI) * 2.5); P.px(rx + 1 + d * o, y + lid + 4 + j, j % 2 ? 0xd9c29a : 0xb89a6a); } P.rect(d < 0 ? rx + 2 : rx, y + lid + 3, 2, 2, BRASS[3]); P.rect(d < 0 ? rx + 2 : rx, y + lid + 10, 2, 2, BRASS[3]); }
}
function mirror(P) {   // gammal spegel lutad mot väggen
  const x = 136, y = 64, w = 18, h = 56;
  P.darken(x + 4, y + 4, w, h - 4, 0.78);
  K.shadow(P, x + w / 2, WL + 2, 10, 2);
  for (let j = 0; j < h; j++) {
    const sh = Math.round((1 - j / h) * 3);
    for (let i = 0; i < w; i++) {
      const r = j < 9 ? Math.hypot(i - (w - 1) / 2, (j - 9) * 1.1) : 0; if (r > w / 2) continue;
      const X = x + i + sh, Y = y + j, edge = i < 2 || i >= w - 2 || j >= h - 2 || r > w / 2 - 2;
      let c;
      if (edge) c = i === 0 || (r > w / 2 - 1 && i < w / 2) ? BRASS[0] : i === w - 1 || j === h - 1 ? BRASS[4] : (i + j) % 3 ? BRASS[2] : BRASS[1];
      else {
        c = qmix(0xb8d4d8, 0x5a7480, (i + j * 0.4) / (w + h * 0.4), X, Y, 4);
        const s = (i * 1.4 - j * 0.6 + 40) % 22; if (s < 2) c = mix(c, WHITE, 0.6); else if (s < 3) c = mix(c, WHITE, 0.3);
        if (hash(X >> 1, Y >> 1, 79) > 0.88) c = mix(c, 0x8a7a60, 0.35);   // silvret har släppt
      }
      P.px(X, Y, c);
    }
  }
}
function dressForm(P) {   // provdocka på stativ
  const cx = 206;
  K.shadow(P, cx, 123, 9, 1.6);
  P.line(cx, 118, cx - 7, 122, D, 1, 2); P.line(cx, 118, cx + 7, 122, DK, 1, 2); P.rect(cx - 1, 100, 2, 20, D); P.vl(cx - 1, 100, 20, L);
  P.rect(cx - 1, 60, 3, 4, D); P.oval(cx + 0.5, 59, 2, 1.5, L);
  const half = (j) => (j < 4 ? 6 + j * 1.6 : j < 18 ? 11 - (j - 4) * 0.36 : j < 30 ? 6 + (j - 18) * 0.38 : 10.5 - (j - 30) * 0.9);
  P.area(cx - 12, 64, 25, 38, (X, Y, i, j) => {
    const hw = half(j), dx = X + 0.5 - cx - 0.5; if (Math.abs(dx) > hw) return null;
    let c = fabricPx(X, Y, 0xd9c29a, 80); const s = dx / hw;
    if (s < -0.55) c = mix(c, WHITE, 0.18); else if (s > 0.5) c = mul(c, 0.78);
    if (Math.abs(dx) < 0.6 || Math.abs(Math.abs(dx) - hw * 0.5) < 0.5) c = mul(c, 0.86);   // sömmarna
    if (j === 37) c = mul(c, 0.6);
    return c;
  });
  P.vl(cx - 3, 76, 6, 0xa83f44); P.px(cx - 4, 77, 0xd9d0bf); P.px(cx + 3, 82, 0xd9d0bf);   // måttband och nålar
  P.line(cx - 8, 67, cx - 3, 90, 0xf2c14e); P.line(cx - 7, 67, cx - 2, 90, 0xe0645a, 0.5);
}
function rockingHorse(P) {
  const ry = (X) => 134 - Math.pow((X - 184) / 27, 2) * 7;
  K.shadow(P, 184, 135, 28, 2.5, 0.36);
  // benen (bakre paret mörkare)
  for (const [x0, x1, c] of [[171, 167, mul(M, 0.75)], [197, 201, mul(M, 0.75)], [174, 172, M], [194, 197, M]]) P.line(x0, 106, x1, Math.round(ry(x1)) - 2, c, 1, 2);
  // medarna
  for (let X = 157; X <= 211; X++) { const y = Math.round(ry(X)); P.px(X, y - 2, 0xd06a4a); P.px(X, y - 1, 0xa83f44); P.px(X, y, 0x6e2a2e); }
  P.px(157, Math.round(ry(157)) - 3, 0xd06a4a); P.px(211, Math.round(ry(211)) - 3, 0xd06a4a);
  // svansen
  for (let i = 0; i < 4; i++) P.line(199, 99 + i, 203 + i, 112 + i, i % 2 ? 0x5e3d25 : 0x8a5d3b);
  // kroppen: apelgrå
  const body = 0xece6dc;
  P.oval(185.5, 101.5, 15, 7, (X, Y, t) => {
    const nx = (X - 185) / 15, ny = (Y - 101) / 7; let c = body;
    if (hash(X >> 1, Y >> 1, 81) > 0.78 && t < 0.85) c = 0xc9c0b2;
    c = mul(c, 1 - clamp(nx * 0.2 + ny * 0.25, -0.1, 0.4));
    if (t > 0.88) c = mul(c, 0.72); if (ny < -0.65 && nx < 0.2) c = mix(c, WHITE, 0.5);
    return c;
  });
  // halsen och huvudet åt vänster
  P.area(166, 82, 12, 18, (X, Y, i, j) => {
    const lx = 172 - j * 0.35 - 3, rx = 178 - j * 0.1; if (X < lx || X > rx + (j > 12 ? 2 : 0)) return null;
    let c = body; if (X > rx - 2) c = mul(c, 0.78); if (hash(X >> 1, Y >> 1, 82) > 0.8) c = 0xc9c0b2; return c;
  });
  P.oval(166, 85.5, 7, 4.2, (X, Y, t) => { let c = body; if (t > 0.85) c = mul(c, 0.72); if (Y < 84 && X < 166) c = mix(c, WHITE, 0.4); if (X < 161 && Y > 85) c = 0x76746f; return c; });
  P.px(160, 85, 0x412d36); P.px(165, 83, 0x2a1c1e); P.px(165, 82, WHITE);
  P.rect(168, 78, 2, 3, body); P.px(168, 78, 0xc9c0b2); P.rect(171, 79, 2, 3, mul(body, 0.8));   // öronen
  for (let j = 0; j < 20; j++) { const x = 173 + Math.round(j * 0.3), y = 80 + j; P.rect(x, y, 3, 1, j % 3 ? 0x8a5d3b : 0x5e3d25); if (j % 4 === 0) P.px(x + 3, y, 0x5e3d25); }   // manen
  P.line(160, 86, 168, 88, 0xa83f44); P.line(168, 88, 172, 84, 0xa83f44); P.px(168, 88, BRASS[1]);   // träns
  // sadeln
  P.area(179, 93, 14, 6, (X, Y, i, j) => ((i === 0 || i === 13) && j === 0 ? null : j === 0 ? 0xe0645a : j >= 4 ? 0x6e2a2e : jit(0xa83f44, X, Y, 83, 0.06)));
  P.hl(178, 99, 16, 0xf2c14e); P.vl(186, 99, 6, 0x3a2414); P.rect(185, 105, 3, 2, BRASS[2]);
}
function lantern(P, x, y, on) {   // stormlykta som hänger på en spik i stolpen
  P.px(x, y, 0x76746f); P.line(x, y + 1, x - 3, y + 4, 0x4b4a4d); P.line(x, y + 1, x + 3, y + 4, 0x4b4a4d);
  P.rect(x - 3, y + 4, 7, 2, 0x4b4a4d); P.hl(x - 3, y + 4, 7, 0x76746f);
  P.oval(x + 0.5, y + 10, 3, 4.5, (X, Y, t) => (t > 0.8 ? 0x76746f : on ? (t < 0.4 ? 0xfff4c9 : 0xffd27a) : X < x ? 0xdff4f2 : 0xa9b8bc));
  P.rect(x - 3, y + 14, 7, 2, 0xa83f44); P.hl(x - 3, y + 14, 7, 0xe0645a);
  if (on) P.ell(x, y + 10, 12, 10, 0xffe08a, 0.25);
}

export function paint(P, k) {
  const fin = !!k.decor.wall;
  K.wall(P, k.decor.wall, 23);
  K.skirting(P, fin ? 0xe6d6b8 : 0x9a8a70, 5);
  K.floor(P, 'dark');
  roof(P);
  roundWindow(P, k.broken.has('window'));
  // spindelnät i vinklarna (fler när vinden inte är inredd)
  web(P, 64, 36, 1, 1, 8); web(P, 153, 36, -1, 1, 7);
  if (!fin) { web(P, 87, 9, 1, 1, 9); web(P, 129, 9, -1, 1, 10); web(P, 58, 60, -1, -1, 7); web(P, 160, 58, 1, -1, 8); }
  K.rug(P, k.decor.rug, 108, 162, 52, 16);

  // ---- vänster: kartonger, kofferten med resväska, fåtöljen under lakanet, golvlampan ----
  carton(P, -24, 84, 26, 34, 90, { arrow: true });
  carton(P, 2, 90, 32, 28, 91, { arrow: true });
  carton(P, 6, 70, 26, 20, 92, { col: 0xd4a46a, open: !fin });
  K.shadow(P, 18, 118, 18, 2);
  lantern(P, 61, 50, fin);
  sheetChair(P);
  floorLamp(P, fin && k.on);
  trunk(P, 2, 106, 38, 22);
  suitcase(P, 7, 98, 28, 8, 0x4f8fa0);

  // ---- mitten: sjömanskistan under fönstret ----
  seaChest(P);
  // ---- höger: spegeln, provdockan, gunghästen; på breda skärmar fler kartonger ----
  mirror(P);
  P.area(140, 119, 18, 4, (X, Y, i, j) => (j === 0 ? 0xd9ab79 : j === 3 ? 0x3a2414 : woodPx(X, Y, 0x8a5d3b, 84, { h: true })));   // låg pall (sockel)
  P.rect(141, 123, 2, 3, DK); P.rect(155, 123, 2, 3, DK); K.shadow(P, 149, 126, 10, 1.5);
  carton(P, 214, 82, 28, 36, 93, { col: 0xb8855a });
  carton(P, 218, 66, 22, 16, 94, { noLabel: true });
  dressForm(P);
  rockingHorse(P);

  // ---- solstrimman genom det runda fönstret, med en ljuspöl på golvet ----
  for (let Y = WY + WR + 2; Y < 172; Y++) {
    const f = (Y - WY) / 110, cx = WX + 2 + (Y - WY) * 0.42, hw = 9 + (Y - WY) * 0.16, a = (fin ? 0.12 : 0.1) * (1 - f * 0.55);
    for (let X = Math.floor(cx - hw); X <= cx + hw; X++) { const e = 1 - Math.abs(X - cx) / hw, q = Math.min(3, Math.floor(e * 4 + bayer(X, Y) * 0.6)) / 3; if (q > 0) P.px(X, Y, 0xfff4c9, a * (0.4 + q * 0.6)); }
  }
  K.lightPool(P, WX + 2 + 98 * 0.42, 164, 30, 9, 0.16, 0xfff4c9);
  // ---- ljusslinga längs hanbjälken (inrett) ----
  if (fin) {
    const cols = [0xe0645a, 0xf2c14e, 0x6dbf98, 0x4fa6b3, 0xf2a7b8];
    for (const [a, b] of [[50, 90], [90, 126], [126, 166]]) for (let X = a; X <= b; X++) {
      const t = (X - a) / (b - a), y = 37 + Math.round(Math.sin(t * Math.PI) * 6);
      P.px(X, y, 0x412d36);
      if ((X - a) % 6 === 3) { const c = cols[((X >> 1) + a) % cols.length]; P.px(X, y + 1, k.on ? mix(c, WHITE, 0.35) : mul(c, 0.6)); P.px(X, y + 2, k.on ? c : mul(c, 0.5)); if (k.on) P.ell(X + 0.5, y + 2, 3, 3, c, 0.3, 3); }
    }
  }
}

// dammkorn som svävar i solstrimman
export function anim(c, t) {
  c.fillStyle = 'rgba(255,244,201,0.85)';
  for (let i = 0; i < 9; i++) {
    const q = (t * 0.035 + i * 0.113) % 1, Y = WY + 22 + q * 80, cx = WX + 2 + (Y - WY) * 0.42, hw = 8 + (Y - WY) * 0.14;
    const X = cx + Math.sin(i * 2.3 + t * 0.6) * hw * 0.8;
    c.fillRect(Math.round(X), Math.round(Y), 1, 1);
  }
}
