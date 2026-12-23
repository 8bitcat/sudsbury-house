// Vinterträdgården: en glasvägg mot havet (spröjs, bågar i överljusen, fönsterbräda), två citronträd i
// Versailles-lådor, planteringsbänken med vattenkanna, såbricka och krukor, korgstolar med dynor kring ett
// mosaikbord med tekanna, blomtrappa, ampelväxter i makramé, fågelbur, vindspel, slangvinda och en låda med krukor.
// Oinrett: smutsigt glas, flagnande färg, vissna ampelväxter och döda löv. Inrett: sol, blommor och ljusstrimmor.
import * as K from './kit.js';
const { WHITE, mul, mix, jit, qmix, hash, woodPx, fabricPx, leaves, bayer } = K;
const W = K.WALL;

// saker att plocka: [sak, ställe]
export const items = [
  ['can', 'trash'], ['bottle', 'trash'], ['wrap', 'trash'], ['crisps', 'trash'], ['takeaway', 'trash'], ['can', 'trash'],
  ['leaf', 'compost'], ['leaf', 'compost'], ['leaf', 'compost'], ['core', 'compost'], ['banana', 'compost'], ['flower', 'compost'], ['flower', 'compost'],
  ['pot', 'shelf'], ['pot', 'shelf'], ['shell', 'shelf'], ['hat', 'shelf'], ['trowel', 'shelf'], ['seeds', 'shelf'], ['vase', 'shelf'],
];
// trasigt: [typ, x, y] (samma ordning som data.js: två törstiga citronträd och en spräckt ruta)
export const fixes = [['plant', 22, 84], ['plant', 196, 84], ['window', 108, 46]];
// ytor där saker kan ligga: bänken (skivan och hyllan under), stolsdynorna, bordet, fönsterbrädan, blomtrappan, lådan
// fönstret som solen faller in genom
export const sun = [70, 14, 70, 60];
export const spots = [[56, 88], [63, 104], [96, 103], [152, 103], [131, 100], [124, 80], [174, 90], [8, 164]];

// glasväggen
const GX0 = 12, GX1 = 204, GY0 = 15, GY1 = 86, HOR = 59, TR = 31;
const MULL = [12, 50, 89, 127, 166, 204];
const PANES = MULL.slice(0, -1).map((m, i) => [m + 3, MULL[i + 1] - 3]);

export function paint(P, k) {
  const nice = !!k.decor.wall, dry = k.broken.has('plant'), crack = k.broken.has('window');
  const fc = nice ? 0xf6f2e6 : 0xcac2ac;   // målade karmar
  K.wall(P, k.decor.wall, 8);
  view(P, nice);
  glassFx(P, nice, crack);
  frames(P, fc, nice);
  K.skirting(P, nice ? 0xfffaf0 : 0xc9bda4);
  K.floor(P, 'tiles', nice ? { a: 0xc26a46, b: 0xecd8b4, ts: 13, grout: 0xa88a6a } : { a: 0x9a6e58, b: 0xb8a68a, ts: 13, grout: 0x7a6a56 });
  if (!nice) floorGrime(P);
  K.rug(P, k.decor.rug, 108, 164, 50, 15);
  shafts(P, nice);
  extras(P, nice);

  // ---- i luften framför glaset ----
  windChime(P, 84);
  hanging(P, 62, nice, 3);
  hanging(P, 178, nice, 5);
  birdCage(P, 146, nice);

  // ---- fönsterbrädan: kryddkrukor ovanför såbrickan ----
  tpot(P, 70, GY1, 6, 5, 0xc8704a); herb(P, 70, GY1 - 5, nice, 31);
  tpot(P, 78, GY1, 6, 5, 0xe6dccb); herb(P, 78, GY1 - 5, nice, 32);
  if (!nice) for (let i = 0; i < 6; i++) deadLeaf(P, 100 + i * 7 + hash(i, 1, 40) * 4, GY1 - 1, i);

  pottingBench(P, nice);
  plantStand(P, 166, 120, nice);
  table(P, 124, 106, nice);
  wickerChair(P, 96, 128, nice ? 0xe0645a : 0xa8998a, nice, 11, nice ? 0xffe08a : 0);
  wickerChair(P, 152, 128, nice ? 0x4fa6b3 : 0x9aa09a, nice, 12, nice ? 0xfffaf0 : 0);
  lemonTree(P, 22, 134, dry, nice, 51);
  lemonTree(P, 196, 134, dry, nice, 61);
  // små krukor vid lådorna
  K.shadow(P, 43, 136, 6, 1.5, 0.3); tpot(P, 42, 136, 8, 7, 0xc8704a); herb(P, 42, 129, nice, 33);
  K.shadow(P, 177, 137, 5, 1.5, 0.3); tpot(P, 176, 137, 7, 6, 0xe6dccb); herb(P, 176, 131, nice, 34);

  // ---- på golvet längs kanterna ----
  crate(P, -4, 190, nice);
  hoseReel(P, 205, 190, nice);
}

// ---------- utsikten ----------
function view(P, nice) {
  const w = GX1 - GX0 + 1;
  P.area(GX0, GY0, w, GY1 - GY0, (X, Y) => {
    let c;
    if (Y < HOR) {
      c = qmix(0x74bede, 0xd6f2ee, (Y - GY0) / (HOR - GY0), X, Y, 5);
      const d = Math.hypot(X - 160, Y - 25);
      if (d < 5) c = d < 3.6 ? 0xfff8d8 : 0xffe08a; else if (d < 14) c = mix(c, 0xfff4c9, ((14 - d) / 14) * 0.55);
    } else if (Y === HOR) c = 0x3f7f96;
    else if (Y < 75) {
      c = qmix(0x24627c, 0x4aa2b2, (Y - HOR) / (75 - HOR), X, Y, 4);
      if (hash(X >> 2, Y, 7) > 0.87) c = mix(c, 0xc8ecea, 0.5);
      if (Math.abs(X - 160) < 2 + (Y - HOR) * 0.45 && hash(X, Y, 8) > 0.55) c = mix(c, 0xfff4c9, 0.75);
    } else if (Y < 78) c = jit(Y === 75 ? 0xfaf4dc : 0xe6d2a0, X, Y, 9, 0.08);
    else c = jit(nice ? 0x5a9a4a : 0x7a8a50, X, Y, 10, 0.1);
    return c;
  });
  // moln
  for (const [cx, cy, rx, ry] of [[34, 27, 13, 3.5], [44, 24, 7, 3], [78, 22, 9, 2.6], [118, 38, 14, 3], [128, 35, 6, 2.6], [186, 32, 11, 3]]) {
    P.oval(cx, cy, rx, ry, (X, Y) => (Y > cy + 0.5 ? 0xd2e8f0 : X < cx - rx * 0.3 ? WHITE : 0xf2fafc));
  }
  // udden med fyren till vänster, en ö långt ute
  const hh = (X) => 13 - (X - GX0) * 0.24 + Math.sin(X * 0.4) * 0.8;
  P.area(GX0, HOR - 14, 66, 14, (X, Y) => {
    const top = HOR - hh(X); if (Y < top) return null;
    return Y < top + 1 ? 0x7cbf6a : jit(Y < top + 4 ? 0x4f8a5a : 0x3f6f52, X, Y, 12, 0.08);
  });
  P.rect(29, HOR - 22, 3, 13, 0xfffaf0); P.vl(31, HOR - 22, 13, 0xd8d0c0); P.hl(29, HOR - 18, 3, 0xe0645a); P.hl(29, HOR - 14, 3, 0xe0645a);
  P.rect(29, HOR - 24, 3, 2, 0xffe08a); P.hl(28, HOR - 25, 5, 0xa83f44); P.px(30, HOR - 26, 0xa83f44);
  P.area(112, HOR - 4, 34, 4, (X, Y, i, j) => (j * 4 + 3 > Math.abs(i - 14) * 0.9 ? jit(j === 0 ? 0x7aaab6 : 0x6a9aa8, X, Y, 13, 0.05) : null));
  // buskar och strandgräs nedanför
  for (let x = GX0 - 2, i = 0; x < GX1 + 6; x += 8, i++) {
    leaves(P, x, 81 + hash(i, 1, 14) * 2, 6 + hash(i, 2, 14) * 2, 4, 140 + i, nice ? 0x2f6a3a : 0x4a5a32, nice ? 0x4f8f4a : 0x6a7a42, nice ? 0x8ac86a : 0x9a9a5a, 0.6);
    if (nice && hash(i, 3, 14) > 0.4) for (let f = 0; f < 3; f++) P.px(x - 3 + hash(i, f, 15) * 7, 79 + hash(f, i, 15) * 5, f & 1 ? 0xf2a7b8 : 0xfffaf0);
  }
}
// smuts, glans och sprickan på rutorna
function glassFx(P, nice, crack) {
  for (const [a, b] of PANES) {
    for (let Y = GY0; Y < GY1; Y++) for (let X = a; X <= b; X++) {
      if (!nice) {
        const n = hash(X >> 3, Y >> 3, 21) * 0.55 + ((Y - GY0) / (GY1 - GY0)) * 0.5 + (bayer(X, Y) - 0.5) * 0.25;
        const streak = hash(X, 1, 23) > 0.9 && Y > GY0 + hash(X, 2, 23) * 50;
        if (n > 0.6) P.px(X, Y, 0x8a7a58, n > 0.8 ? 0.42 : 0.26);
        else if (streak) P.px(X, Y, 0x7a6a48, 0.3);
        if (X - a < 3 || b - X < 3) P.px(X, Y, 0x6a5a40, 0.3);
      }
      const s = ((((X + a) * 2 - Y * 3) % 70) + 70) % 70, al = s < 4 ? 0.22 : s === 9 || s === 10 ? 0.12 : 0;
      if (al) P.px(X, Y, WHITE, nice ? al : al * 0.6);
    }
  }
  if (crack) {
    const cx = 108, cy = 46;
    for (const [dx, dy, c] of [[-14, -13, WHITE], [15, -12, WHITE], [12, 16, WHITE], [-11, 14, 0xdff4f2], [17, 3, 0xdff4f2], [-16, 1, 0xdff4f2], [3, -15, 0xdff4f2]]) {
      const mx = cx + dx * 0.5 + (dy > 0 ? 2 : -1), my = cy + dy * 0.5 + (dx > 0 ? 1 : -2);
      P.line(cx, cy, mx, my, c); P.line(mx, my, cx + dx, cy + dy, c);
    }
    P.line(cx - 7, cy - 6, cx + 6, cy - 7, 0xdff4f2, 0.8); P.line(cx + 7, cy + 7, cx - 6, cy + 8, 0xdff4f2, 0.8);
    P.oval(cx, cy, 2.2, 2, (X, Y) => (X < cx ? WHITE : 0xa8d8e0)); P.px(cx, cy, 0x5a8a9a);
  }
}
// karmar, spröjs, överljusens bågar, bjälken och fönsterbrädan
function frames(P, fc, nice) {
  const peel = (X, Y, c) => (!nice && hash(X, Y, 31) > 0.9 ? mix(c, 0x8a8070, 0.6) : c);
  const bar = (bx, by, bw, bh) => P.area(bx, by, bw, bh, (X, Y, i, j) => peel(X, Y, i === 0 || j === 0 ? mix(fc, WHITE, 0.5) : i === bw - 1 || j === bh - 1 ? mul(fc, 0.7) : jit(fc, X, Y, 3, 0.03)));
  // bågarna i överljusen
  for (const [a, b] of PANES) {
    const mx = (a + b + 1) / 2, hw = (b - a + 1) / 2 + 0.6, hh = TR - GY0 + 1.5;
    P.area(a, GY0, b - a + 1, TR - GY0, (X, Y) => {
      const t = Math.hypot((X + 0.5 - mx) / hw, (Y + 0.5 - TR) / hh);
      if (t < 0.93) return null;
      return peel(X, Y, t < 1.0 ? mul(fc, 0.72) : t < 1.08 ? mix(fc, WHITE, 0.4) : jit(fc, X, Y, 4, 0.03));
    });
    bar(a, TR, b - a + 1, 3);
  }
  for (const m of MULL) bar(m - 2, GY0, 5, GY1 - GY0);
  // bjälken upptill
  P.area(P.x0, 10, P.x1 - P.x0, 5, (X, Y, i, j) => peel(X, Y, j === 0 ? mix(fc, WHITE, 0.5) : j === 4 ? mul(fc, 0.62) : j === 3 ? mul(fc, 0.85) : jit(fc, X, Y, 5, 0.03)));
  P.darken(P.x0, 15, P.x1 - P.x0, 1, 0.8);
  for (const m of MULL) { P.px(m, 12, mul(fc, 0.6)); P.px(m, 13, mul(fc, 0.75)); }
  // fönsterbrädan (djup, för krukor)
  P.area(P.x0, GY1, P.x1 - P.x0, 6, (X, Y, i, j) => peel(X, Y, j === 0 ? WHITE : j < 3 ? jit(mix(fc, WHITE, 0.15), X, Y, 6, 0.03) : j === 3 ? mix(fc, WHITE, 0.3) : j === 4 ? mul(fc, 0.86) : mul(fc, 0.6)));
  P.darken(P.x0, GY1 + 6, P.x1 - P.x0, 2, 0.78);
  // smala skuggor på väggpelarna intill karmen
  P.darken(GX1 + 3, GY0, 2, GY1 - GY0, 0.85);
}

// ---------- golvet ----------
function floorGrime(P) {
  for (let i = 0; i < 9; i++) P.ell(P.x0 + 12 + hash(i, 1, 70) * (P.x1 - P.x0 - 24), 128 + hash(i, 2, 70) * 60, 10 + hash(i, 3, 70) * 10, 4 + hash(i, 4, 70) * 3, 0x4a3a2a, 0.16);
  // en sprucken platta och mossa i fogarna
  P.line(150, 176, 156, 181, 0x5a3e2e); P.line(156, 181, 160, 180, 0x5a3e2e);
  P.line(40, 140, 44, 145, 0x5a3e2e);
  for (let i = 0; i < 40; i++) { const x = P.x0 + hash(i, 5, 71) * (P.x1 - P.x0), y = 122 + hash(i, 6, 71) * 70; P.px(x, y, 0x6a7a42, 0.7); }
  for (let i = 0; i < 14; i++) deadLeaf(P, 8 + hash(i, 7, 72) * 200, 124 + hash(i, 8, 72) * 66, i + 3);
}
// solens strimmor genom rutorna (ljuset uppifrån vänster faller framåt höger)
function shafts(P, nice) {
  const a = nice ? 0.26 : 0.07;
  for (let Y = W + 2; Y < 182; Y++) {
    const off = (Y - W) * 0.62, fade = 1 - (Y - W) / 70;
    for (const [pa, pb] of PANES) {
      for (let X = Math.floor(pa + off + 2); X <= pb + off - 2; X++) {
        const e = Math.min(X - (pa + off + 2), pb + off - 2 - X);
        if (e < 2 && bayer(X, Y) > 0.5) continue;
        P.px(X, Y, 0xfff0c0, a * fade);
      }
    }
  }
}

// ---------- små målare ----------
function deadLeaf(P, x, y, s) {
  const c = [0xa8743a, 0xc49a4a, 0x8a5a2a, 0xb88a3a][s & 3];
  x = Math.round(x); y = Math.round(y);
  P.px(x, y, c); P.px(x + 1, y, mix(c, WHITE, 0.2)); P.px(x + 2, y + (s & 1), mul(c, 0.75)); P.px(x + 1, y + 1, mul(c, 0.7));
}
// terrakottakruka (smalare nedåt; flip = upp och ner)
function tpot(P, cx, by, w, h, col = 0xc8704a, flip = false) {
  const x = Math.round(cx - w / 2), tap = (w * 0.2) / Math.max(1, h - 2);
  P.area(x, by - h, w, h, (X, Y, i, j) => {
    const jj = flip ? h - 1 - j : j, rim = jj < 2, ins = rim ? 0 : Math.round(0.6 + (jj - 2) * tap);
    if (i < ins || i >= w - ins) return null;
    if (rim) return jj === 0 ? mix(col, WHITE, 0.3) : i === w - 1 ? mul(col, 0.65) : mul(col, 0.88);
    if (i === ins) return mix(col, WHITE, 0.2); if (i === w - 1 - ins) return mul(col, 0.62);
    if (j === h - 1) return mul(col, 0.7);
    return jit(col, X, Y, 9, 0.06);
  });
}
function herb(P, cx, by, nice, seed) {
  if (nice) leaves(P, cx, by - 3, 4, 3.4, seed, 0x2f6a3a, 0x4f9a4a, 0x8ad07a, 0.7);
  else { P.line(cx, by, cx - 2, by - 4, 0x8a6a2a); P.line(cx, by, cx + 2, by - 3, 0x9a7a3a); P.px(cx - 2, by - 4, 0xc49a4a); }
}

// ---------- vindspel ----------
function windChime(P, cx) {
  P.vl(cx, 15, 5, 0x5e3d25);
  P.oval(cx + 0.5, 21, 6, 1.6, (X, Y) => (Y < 21 ? 0xd9ab79 : 0x8a5d3b));
  for (let i = 0; i < 5; i++) {
    const x = cx - 4 + i * 2, len = [7, 10, 13, 11, 8][i];
    P.vl(x, 23, len, i & 1 ? 0xb4bec8 : 0xdce4ea); P.px(x, 23, WHITE); P.px(x, 22 + len, 0x6a747e);
  }
  P.vl(cx + 1, 23, 14, 0xa89878, 0.8);
  P.oval(cx + 1, 38, 2, 2.4, (X, Y) => (X <= cx ? 0xffd8ca : 0xe8a890));
}

// ---------- ampelväxt i makramé ----------
function hanging(P, cx, nice, seed) {
  const cord = 0xe8dcc0, cd = 0xb8a888, py = 38;
  P.px(cx, 15, 0x76746f); P.px(cx, 16, 0x4b4a4d);
  for (const dx of [-6, -2, 2, 6]) P.line(cx, 17, cx + dx, py, dx < 0 ? cord : cd);
  P.rect(cx - 1, 17, 3, 2, cord); P.px(cx + 1, 18, cd);
  // krukan med knutnät
  P.oval(cx, py + 2, 7, 6, (X, Y, t) => {
    if (Y < py) return null;
    let c = X < cx - 3 ? 0xd88060 : X > cx + 3 ? 0xa04e36 : 0xc8704a;
    if (Y === py) c = 0xe89a78;
    if ((X + Y) % 4 === 0 || (X - Y + 40) % 4 === 0) c = Y > py ? (X < cx ? cord : cd) : c;
    return t > 0.9 ? mul(c, 0.7) : c;
  });
  P.vl(cx, py + 8, 6, cord); P.vl(cx - 1, py + 9, 5, cd); P.vl(cx + 1, py + 9, 4, cd);
  if (nice) {
    leaves(P, cx, py - 3, 9, 5, seed, 0x265c47, 0x3f8f6e, 0x7cc05a, 0.6);
    for (let s = 0; s < 6; s++) {
      const sx = cx - 8 + s * 3.2, len = 10 + hash(s, 1, seed) * 14;
      for (let j = 0; j < len; j++) {
        const x = Math.round(sx + Math.sin(j * 0.4 + s) * 1.2), y = py + 1 + j;
        P.px(x, y, 0x2f6a3a);
        if (j % 3 === 1) P.px(x + ((j >> 1) & 1 ? 1 : -1), y, j % 6 === 1 ? 0x7cc05a : 0x3f8f6e);
      }
      if (s % 2 === 0) { const fy = py + 4 + hash(s, 2, seed) * len; P.px(sx + 1, fy, 0xf2a7b8); P.px(sx + 2, fy, 0xc96f87); }
    }
  } else {
    for (let s = 0; s < 5; s++) {
      const sx = cx - 6 + s * 3, len = 5 + hash(s, 1, seed) * 8;
      P.line(sx, py, sx + (s - 2), py + len, s & 1 ? 0x8a6a3a : 0x9a7a40);
      P.px(sx + (s - 2), py + len, 0xc49a4a);
    }
    P.line(cx - 4, py - 1, cx - 2, py - 5, 0x8a6a3a); P.line(cx + 3, py - 1, cx + 4, py - 4, 0x8a6a3a); P.px(cx + 4, py - 5, 0xb88a3a);
  }
}

// ---------- fågelburen ----------
function birdCage(P, cx, nice) {
  const br = nice ? K.BRASS : K.BRASS.map((c) => mix(c, 0x6a6a5a, 0.45));
  P.vl(cx, 15, 4, 0x4b4a4d); P.oval(cx + 0.5, 20, 2, 2, (X, Y, t) => (t > 0.5 ? br[2] : null));
  const top = 22, base = 48, hw = 9;
  for (let dx = -hw; dx <= hw; dx += 3) {
    const ty = Math.round(top + (dx / hw) * (dx / hw) * 9);
    P.vl(cx + dx, ty, base - ty, dx < 0 ? br[1] : dx > 0 ? br[3] : br[2]);
  }
  for (let dx = -hw; dx <= hw; dx++) { const ty = Math.round(top + (dx / hw) * (dx / hw) * 9); P.px(cx + dx, ty, br[dx < 0 ? 0 : 2]); }
  for (const ry of [33, 41]) P.hl(cx - hw, ry, hw * 2 + 1, br[2]);
  P.area(cx - hw - 1, base, hw * 2 + 3, 3, (X, Y, i, j) => br[j + 1 + (j === 2 ? 1 : 0)]);
  P.darken(cx - hw, base + 3, hw * 2 + 3, 1, 0.8);
  P.hl(cx - 6, 42, 12, 0x8a5d3b);
  if (nice) {
    // kanariefågeln
    P.map(cx - 3, 37, ['.yy.', 'yyyo', 'Yyy.', '.YY.'], { y: 0xffe08a, Y: 0xf2c14e, o: 0xf79a86 });
    P.px(cx - 1, 38, 0x2a1c1e); P.px(cx - 4, 40, 0xc48d2b);
    P.rect(cx + 3, 44, 3, 2, 0x8fd0d3);
  } else {
    // luckan står öppen, en fjäder kvar
    P.area(cx + hw + 1, 36, 4, 8, (X, Y, i) => (i === 0 || i === 3 ? br[3] : null)); P.hl(cx + hw + 1, 36, 4, br[3]); P.hl(cx + hw + 1, 43, 4, br[3]);
    P.line(cx - 3, 46, cx + 1, 45, 0xe6d6b8);
  }
}

// ---------- planteringsbänken ----------
function pottingBench(P, nice) {
  const wc = nice ? 0x9a6a42 : 0x7a6656;
  K.shadow(P, 64, W, 30, 3);
  K.leg(P, 36, 99, 19, wc, 3); K.leg(P, 81, 99, 19, wc, 3);
  P.area(35, 110, 50, 3, (X, Y, i, j) => (j === 0 ? mix(wc, WHITE, 0.2) : j === 2 ? mul(wc, 0.5) : woodPx(X, Y, wc, 44, { h: true })));
  P.darken(36, 113, 48, 1, 0.75);
  // under skivan: krukor upp och ner i en trave och en säck jord
  K.shadow(P, 45, 110, 8, 1.5, 0.3);
  tpot(P, 44, 110, 11, 6, 0xc8704a, true); tpot(P, 44, 104, 10, 5, 0xb86040, true); tpot(P, 44, 99, 9, 4, 0xd08060, true);
  P.area(71, 99, 13, 11, (X, Y, i, j) => {
    if ((j === 0 && (i < 2 || i > 10)) || (j === 1 && (i < 1 || i > 11))) return null;
    let c = jit(nice ? 0x9a7a52 : 0x8a7a62, X, Y, 46, 0.08);
    if (j >= 4 && j <= 7 && i >= 2 && i <= 10) c = j === 4 || j === 7 ? 0x3f8f6e : 0x6dbf98;
    if ((j === 5 || j === 6) && (i === 5 || i === 6)) c = 0xfffaf0;
    if (i === 0 || j === 0) c = mix(c, WHITE, 0.2); if (i === 12 || j === 10) c = mul(c, 0.65);
    return c;
  });
  P.line(72, 99, 75, 97, nice ? 0xb08a5a : 0x9a8a72); P.line(82, 99, 79, 97, nice ? 0x8a6a42 : 0x7a6a52);
  // skivan och sargen
  K.tableTop(P, 34, 94, 52, 3, wc);
  P.area(35, 99, 50, 4, (X, Y, i, j) => (j === 3 ? mul(wc, 0.45) : j === 0 ? mul(wc, 0.6) : woodPx(X, Y, mul(wc, 0.88), 45, { h: true })));
  if (!nice) { P.px(50, 95, 0x4a3a2a); P.px(51, 96, 0x4a3a2a); P.px(70, 95, 0x5e4a36); }
  // vattenkannan (grön plåt)
  const cc = nice ? 0x3f8f6e : 0x7a8478;
  P.area(40, 86, 10, 8, (X, Y, i, j) => (j === 0 ? mix(cc, WHITE, 0.4) : i === 0 ? mix(cc, WHITE, 0.25) : i >= 8 ? mul(cc, 0.6) : j === 7 ? mul(cc, 0.55) : j === 3 ? mul(cc, 0.82) : jit(cc, X, Y, 47, 0.05)));
  P.line(42, 85, 44, 82, mul(cc, 0.8)); P.hl(44, 82, 3, mix(cc, WHITE, 0.2)); P.line(47, 82, 49, 85, mul(cc, 0.6));
  P.line(40, 90, 35, 84, mul(cc, 0.75)); P.line(40, 89, 35, 83, mix(cc, WHITE, 0.15));
  P.rect(33, 82, 3, 2, mix(cc, WHITE, 0.25)); P.px(35, 83, mul(cc, 0.6));
  if (!nice) { P.px(44, 91, 0x9a5a2a); P.px(45, 91, 0xa86a3a); P.px(47, 88, 0x9a5a2a); }
  K.shadow(P, 46, 94, 6, 1, 0.25);
  // såbrickan med plantor
  P.area(61, 90, 18, 4, (X, Y, i, j) => (j === 0 ? (i % 3 === 0 ? 0x3f3d5a : 0x79636c) : j === 3 ? 0x2a1c1e : i === 0 ? 0x79636c : i === 17 ? 0x412d36 : j === 1 ? jit(0x5e3d25, X, Y, 48, 0.1) : 0x412d36));
  for (let x = 62; x < 78; x += 2) {
    const h = hash(x, 1, 49);
    if (nice || h > 0.5) { P.px(x, 89, 0x3f8f6e); P.px(x, 88, 0x6dbf98); P.px(x + (h > 0.5 ? 1 : -1), 87, 0x8ad07a); }
    else { P.px(x, 89, 0x9a8a3a); P.px(x + 1, 89, 0xc4a85a); }
  }
  // liten kruka med ett skott
  tpot(P, 82, 94, 6, 5, 0xc8704a); herb(P, 82, 89, nice, 50);
}

// ---------- blomtrappan ----------
function plantStand(P, x, by, nice) {
  const ic = nice ? 0xf2efe6 : 0xa8a294, lo = mul(ic, 0.62);
  K.shadow(P, x + 9, by, 10, 2);
  P.line(x + 4, by - 26, x, by, lo); P.line(x + 5, by - 26, x + 1, by, ic);
  P.line(x + 12, by - 26, x + 16, by, lo); P.line(x + 13, by - 26, x + 17, by, mul(ic, 0.5));
  const shelf = (sx, sy, sw) => { P.hl(sx, sy, sw, mix(ic, WHITE, 0.4)); P.hl(sx, sy + 1, sw, lo); P.darken(sx + 1, sy + 2, sw, 1, 0.82); };
  shelf(x + 3, by - 24, 12); shelf(x + 1, by - 14, 16); shelf(x - 1, by - 4, 20);
  // krukor: pelargoner i mitten, ormbunke nertill, en liten suckulent överst
  for (const [px, s] of [[x + 4, 1], [x + 13, 2]]) {
    tpot(P, px, by - 14, 6, 5, s === 1 ? 0xc8704a : 0xe6dccb);
    if (nice) { leaves(P, px, by - 22, 4, 3, 80 + s, 0x2f6a3a, 0x4f9a4a, 0x7cc05a, 0.7); P.px(px - 1, by - 24, 0xe0645a); P.px(px + 1, by - 23, 0xf79a86); P.px(px, by - 25, 0xe0645a); }
    else { P.line(px, by - 19, px - 2, by - 22, 0x8a6a2a); P.line(px, by - 19, px + 2, by - 21, 0x9a7a3a); }
  }
  tpot(P, x + 9, by - 4, 9, 6, 0xb86040);
  if (nice) for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.36; P.line(x + 9, by - 10, x + 9 + Math.cos(a) * 9, by - 10 + Math.sin(a) * 6, i & 1 ? 0x3f8f6e : 0x6dbf98); }
  else for (let i = 0; i < 4; i++) P.line(x + 9, by - 10, x + 5 + i * 3, by - 14 + (i & 1) * 2, 0x8a6a2a);
  tpot(P, x + 13, by - 24, 4, 3, 0xe6dccb); P.rect(x + 12, by - 29, 3, 2, nice ? 0x6dbf98 : 0x9a9a5a); P.px(x + 13, by - 30, nice ? 0x8ad07a : 0xb8a85a);
}

// ---------- bordet med mosaikskiva och tekanna ----------
function table(P, cx, ty, nice) {
  const ic = nice ? 0xf2efe6 : 0xaaa392, by = 128;
  K.shadow(P, cx + 2, by, 13, 2.5);
  P.rect(cx - 1, ty + 5, 3, by - ty - 8, mul(ic, 0.8)); P.vl(cx - 1, ty + 5, by - ty - 8, mix(ic, WHITE, 0.3));
  P.line(cx, by - 4, cx - 9, by - 1, ic); P.line(cx, by - 3, cx - 9, by, mul(ic, 0.6));
  P.line(cx, by - 4, cx + 9, by - 1, mul(ic, 0.75)); P.line(cx, by - 3, cx + 9, by, mul(ic, 0.5));
  P.rect(cx - 10, by - 1, 2, 1, mul(ic, 0.6)); P.rect(cx + 9, by - 1, 2, 1, mul(ic, 0.45));
  if (!nice) for (let i = 0; i < 5; i++) P.px(cx - 1 + (i % 3), ty + 8 + i * 3, 0x9a5a2a);
  // kanten under skivan
  P.oval(cx, ty + 1.5, 13, 4.2, (X, Y) => (Y > ty + 1 ? mul(nice ? 0xd4b050 : 0x9a8a6a, 0.6) : null));
  P.oval(cx, ty, 13, 4.2, (X, Y, t) => {
    if (t > 0.86) return Y < ty ? (nice ? 0xf0d27a : 0xb0a080) : (nice ? 0xb08a34 : 0x8a7a5a);
    if (X % 3 === 0 || Y % 2 === 0 && (X + 1) % 3 === 0 && false) return 0xd6d0c0;
    const h = hash(Math.floor(X / 3), Y, 3);
    let c = h > 0.66 ? 0x4fa6b3 : h > 0.33 ? 0xfffaf0 : 0x8fd0d3;
    if (!nice) c = mix(c, 0x9a8a6a, 0.35);
    return X < cx - 4 && Y < ty ? mix(c, WHITE, 0.2) : c;
  });
  // tekannan och en kopp
  const body = 0xf4efe2, band = 0x2f7a8c, tx = cx - 6, tb = ty + 1;
  K.shadow(P, tx + 1, tb, 5, 1, 0.25);
  P.oval(tx, tb - 4, 4.5, 3.8, (X, Y, t) => { let c = Y === tb - 4 ? band : body; if (t > 0.82) c = mul(c, 0.72); else if (X < tx && Y < tb - 5) c = mix(c, WHITE, 0.5); return c; });
  P.rect(tx - 2, tb - 9, 5, 1, 0xfffaf0); P.px(tx + 2, tb - 9, 0xd8d0c0); P.px(tx, tb - 10, band);
  P.line(tx + 4, tb - 4, tx + 7, tb - 8, mul(body, 0.85)); P.px(tx + 7, tb - 9, body);
  P.px(tx - 5, tb - 6, mul(body, 0.8)); P.px(tx - 6, tb - 5, mul(body, 0.75)); P.px(tx - 6, tb - 4, mul(body, 0.7)); P.px(tx - 5, tb - 3, mul(body, 0.7));
  if (nice) { P.px(tx + 6, tb - 12, 0xfffaf0, 0.6); P.px(tx + 7, tb - 14, 0xfffaf0, 0.4); }
  P.hl(cx - 1, ty + 1, 6, 0xd8d0c0); P.rect(cx, ty - 2, 4, 3, body); P.hl(cx, ty - 2, 4, nice ? 0xa0683a : 0x6a5a4a); P.px(cx + 4, ty - 1, mul(body, 0.8)); P.vl(cx + 3, ty - 1, 2, mul(body, 0.8));
}

// ---------- korgstol med dyna ----------
function wickerChair(P, cx, by, cush, nice, seed, pillow) {
  const bc = nice ? 0xd6ad70 : 0xb39c74, bcy = by - 31;
  K.shadow(P, cx + 2, by, 15, 3, 0.35);
  // ryggen: en rund solfjäder med ekrar och varv
  P.oval(cx, bcy, 14, 17, (X, Y, t) => {
    const dx = X + 0.5 - cx, dy = Y + 0.5 - bcy;
    if (t > 0.84) return t > 0.95 ? mul(bc, 0.45) : dx + dy < 0 ? mix(bc, WHITE, 0.35) : mul(bc, 0.72);
    const ang = Math.atan2(dy, dx) / Math.PI * 9 + 20, sp = ang % 1 < 0.24;
    let c = sp ? mul(bc, 0.68) : ((Math.floor(t * 12) + Math.floor(ang)) & 1) ? bc : mix(bc, WHITE, 0.16);
    if (t < 0.22) c = mul(c, 0.9);
    c = dx + dy < 0 ? mix(c, WHITE, Math.min(0.18, -(dx + dy) / 70)) : mul(c, 1 - Math.min(0.2, (dx + dy) / 70));
    if (!nice && hash(X, Y, seed) > 0.94) c = mul(bc, 0.45);
    return jit(c, X, Y, seed, 0.05);
  });
  if (!nice) { P.line(cx + 9, bcy - 12, cx + 13, bcy - 16, mul(bc, 0.6)); P.line(cx - 12, bcy + 4, cx - 16, bcy + 6, mul(bc, 0.6)); }
  // en kudde mot ryggen
  if (pillow) P.area(cx - 7, by - 32, 14, 11, (X, Y, i, j) => {
    if ((i === 0 || i === 13) && (j === 0 || j === 10)) return null;
    let c = fabricPx(X, Y, pillow, seed + 3); if ((i + j) % 6 < 2) c = mix(c, cush, 0.5);
    return i === 0 || j === 0 ? mix(c, WHITE, 0.2) : i === 13 || j === 10 ? mul(c, 0.7) : c;
  });
  // sitsens kant och dynan
  P.area(cx - 13, by - 15, 27, 3, (X, Y, i, j) => (j === 0 ? mix(bc, WHITE, 0.25) : j === 2 ? mul(bc, 0.55) : (X & 1 ? bc : mul(bc, 0.85))));
  P.oval(cx, by - 17, 13, 4.6, (X, Y, t) => {
    let c = fabricPx(X, Y, cush, seed + 5);
    if (t > 0.86) c = mul(cush, 0.6); else if (Y < by - 18) c = mix(c, WHITE, 0.16); else if (Y > by - 16) c = mul(c, 0.86);
    if (!nice && hash(X >> 1, Y, seed + 6) > 0.86) c = mix(c, 0x6a5a40, 0.35);
    return c;
  });
  P.hl(cx - 4, by - 18, 2, mul(cush, 0.75)); P.hl(cx + 3, by - 18, 2, mul(cush, 0.75));
  // foten: flätad timglasform
  for (let j = 0; j < 12; j++) {
    const Y = by - 12 + j, hw = Math.round(10 - Math.sin((j / 11) * Math.PI) * 4);
    for (let X = cx - hw; X <= cx + hw; X++) {
      let c = Y % 3 === 0 ? mul(bc, 0.62) : (((X >> 1) + ((Y / 3) | 0)) & 1) ? bc : mix(bc, WHITE, 0.18);
      if (X === cx - hw) c = mix(bc, WHITE, 0.3); else if (X >= cx + hw - 1) c = mul(bc, 0.55);
      if (j === 11) c = mul(bc, 0.45);
      P.px(X, Y, jit(c, X, Y, seed + 7, 0.05));
    }
  }
}

// ---------- citronträd i Versailles-låda ----------
function lemonTree(P, cx, by, dry, nice, seed) {
  const w = 28, h = 22, x = cx - 14, y = by - h, col = nice ? 0x3f7a5e : 0x667766, cy = by - 58;
  K.shadow(P, cx + 3, by, 17, 3, 0.36);
  // stam och grenar
  const tc = dry ? 0x6a5a46 : 0x6a4a2a;
  for (let Y = cy + 4; Y < y + 2; Y++) { const ox = Math.round(Math.sin(Y * 0.18 + seed) * 1.2); P.px(cx - 1 + ox, Y, mix(tc, WHITE, 0.25)); P.px(cx + ox, Y, tc); P.px(cx + 1 + ox, Y, mul(tc, 0.7)); }
  for (const [dx, dy] of [[-9, -6], [8, -8], [-3, -14], [4, -12]]) P.line(cx, cy + 10, cx + dx, cy + dy + 6, tc);
  if (!dry) {
    leaves(P, cx, cy, 20, 18, seed, 0x1f5a3a, 0x2f7a4a, 0x5aa85a, 0.55);
    leaves(P, cx - 10, cy + 7, 11, 9, seed + 1, 0x1f5a3a, 0x2f7a4a, 0x6ab85a, 0.6);
    leaves(P, cx + 10, cy + 6, 11, 9, seed + 2, 0x1f5a3a, 0x2f7a4a, 0x5aa85a, 0.6);
    leaves(P, cx - 5, cy - 9, 12, 8, seed + 3, 0x2f7a4a, 0x4f9a4a, 0x8ad07a, 0.6);
    for (let i = 0; i < 12; i++) { const a = hash(i, 1, seed) * 6.283, r = Math.sqrt(hash(i, 2, seed)) * 0.85; lemon(P, cx + Math.cos(a) * 17 * r, cy + 2 + Math.sin(a) * 15 * r); }
    for (let i = 0; i < 6; i++) { const bx = cx - 14 + hash(i, 3, seed) * 28, byy = cy - 12 + hash(i, 4, seed) * 24; P.px(bx, byy, 0xfffaf0); P.px(bx + 1, byy, 0xf6ecd8); }
  } else {
    // torrt och hängigt: glesa gulbruna blad, kala kvistar
    leaves(P, cx, cy + 6, 17, 13, seed, 0x6a5a2a, 0x9a8236, 0xc8a85a, 0.32);
    leaves(P, cx - 10, cy + 12, 9, 7, seed + 1, 0x6a5a2a, 0x8a7232, 0xb8984a, 0.3);
    leaves(P, cx + 10, cy + 12, 9, 7, seed + 2, 0x6a5a2a, 0x9a8236, 0xc8a85a, 0.3);
    for (const [dx, dy] of [[-15, -6], [13, -9], [-4, -16], [6, -15], [-17, 4], [16, 3]]) { P.line(cx + dx * 0.4, cy + 2, cx + dx, cy + dy, 0x7a6a52); P.px(cx + dx, cy + dy + 1, 0x9a8236); }
    for (let i = 0; i < 9; i++) deadLeaf(P, cx - 18 + hash(i, 5, seed) * 36, by - 1 + hash(i, 6, seed) * 6, i);
    P.oval(cx + 6, y - 1, 2, 1.5, () => 0x9a7a2a);
  }
  // lådan: målade hörnstolpar med kulor, inramad panel och jord upptill
  const peel = (X, Y, c) => (!nice && hash(X, Y, seed + 9) > 0.9 ? 0x8a6a48 : c);
  P.area(x, y, w, h, (X, Y, i, j) => {
    const post = i < 4 || i >= w - 4;
    if (j === 0) return mix(col, WHITE, 0.4);
    if ((j === 1 || j === 2) && !post) return jit(j === 1 ? 0x3a2a1a : 0x5e3d25, X, Y, seed + 4, 0.12);
    let c = post ? mix(col, WHITE, 0.1) : col;
    if (j === 3 && !post) c = mix(col, WHITE, 0.3);
    if (i === 0 || i === 4) c = mix(c, WHITE, 0.3); if (i === 3 || i === w - 1) c = mul(c, 0.6); if (i === w - 4) c = mul(c, 0.7);
    if (!post && i >= 6 && i <= w - 7 && j >= 6 && j <= h - 4) { if (i === 6 || j === 6) c = mul(col, 0.65); else if (i === w - 7 || j === h - 4) c = mix(col, WHITE, 0.25); else c = mul(col, 0.94); }
    if (j === h - 1) c = mul(c, 0.55);
    return peel(X, Y, jit(c, X, Y, seed + 8, 0.04));
  });
  for (const px of [x + 2, x + w - 2]) P.oval(px, y - 1.5, 2.2, 2.2, (X, Y) => (X < px && Y < y - 1 ? mix(col, WHITE, 0.45) : X > px ? mul(col, 0.65) : col));
}
function lemon(P, x, y) {
  x = Math.round(x); y = Math.round(y);
  P.rect(x - 1, y - 1, 3, 3, 0xf5d03a); P.px(x - 2, y, 0xe8b82a); P.px(x + 2, y, 0xc89a1a);
  P.px(x - 1, y - 1, 0xfff3a0); P.px(x + 1, y + 1, 0xc89a1a); P.px(x, y + 1, 0xe0b028);
}

// ---------- lådan med krukor (vänstra hörnet) och slangvindan (högra) ----------
function crate(P, x, by, nice) {
  const wc = nice ? 0xc49a64 : 0x9a8a72, w = 24, h = 18, y = by - h;
  K.shadow(P, x + w / 2 + 2, by, 14, 3);
  P.area(x, y, w, 4, (X, Y, i, j) => (j === 0 ? mix(wc, WHITE, 0.3) : j === 3 ? mul(wc, 0.6) : woodPx(X, Y, mix(wc, WHITE, 0.08), 90, { h: true })));
  P.area(x, y + 4, w, h - 4, (X, Y, i, j) => {
    if (j % 5 === 4) return mul(wc, 0.45);
    if (i < 2 || i >= w - 2) return i === 0 ? mix(wc, WHITE, 0.2) : mul(wc, 0.7);
    return woodPx(X, Y, j % 5 === 0 ? mix(wc, WHITE, 0.12) : wc, 91, { h: true });
  });
  P.rect(x + 8, y + 8, 9, 4, nice ? 0xfffaf0 : 0xd8ccb4); P.hl(x + 9, y + 9, 7, 0xe0645a); P.hl(x + 9, y + 10, 5, 0x9a8a72);
  // krukor bredvid
  tpot(P, x + w + 6, by, 9, 8, 0xc8704a); tpot(P, x + w + 6, by - 8, 8, 5, 0xb86040, true);
  K.shadow(P, x + w + 7, by, 6, 1.5, 0.28);
}
function hoseReel(P, cx, by, nice) {
  const fr = nice ? 0xe0645a : 0x9a6a5a, hose = nice ? 0x3f8f6e : 0x5a7a5a, cy = by - 12;
  K.shadow(P, cx + 2, by, 14, 3);
  // slangen ut på golvet med munstycket
  P.line(cx - 8, by - 2, cx - 20, by - 3, hose, 1, 2); P.line(cx - 20, by - 3, cx - 26, by - 6, hose, 1, 2);
  P.rect(cx - 30, by - 8, 4, 3, 0xf2c14e); P.px(cx - 30, by - 8, 0xfff0a8);
  P.line(cx - 9, by, cx - 6, cy - 9, mul(fr, 0.7), 1, 2); P.line(cx + 9, by, cx + 6, cy - 9, mul(fr, 0.55), 1, 2);
  P.oval(cx, cy, 10, 10, (X, Y, t) => {
    if (t > 0.9) return X + Y < cx + cy ? mix(fr, WHITE, 0.3) : mul(fr, 0.6);
    if (t < 0.28) return t < 0.14 ? 0xfff0a8 : 0xb08a34;
    const ring = Math.floor(t * 9) & 1;
    let c = ring ? hose : mix(hose, WHITE, 0.25);
    return X + Y < cx + cy ? mix(c, WHITE, 0.12) : mul(c, 0.85);
  });
  P.line(cx, cy, cx + 6, cy - 5, 0xd4b050); P.rect(cx + 6, cy - 7, 2, 4, 0x412d36);
  P.line(cx - 6, cy - 12, cx + 6, cy - 12, fr, 1, 2); P.hl(cx - 6, cy - 13, 13, mix(fr, WHITE, 0.3));
}

// ---------- bredare skärmar: mer vägg och golv på sidorna ----------
function extras(P, nice) {
  if (P.x0 < -6) {
    K.painting(P, -13, 50, 14, 18, 'flowers', 0, nice ? 0xc49a3a : 0x8a7a5a);
    P.line(-21, 128, -9, 62, 0x8a5d3b); P.line(-20, 128, -8, 62, 0xb5835a);
    P.rect(-12, 58, 9, 2, 0x76746f); for (let i = 0; i < 4; i++) P.vl(-12 + i * 2.6, 60, 3, 0x4b4a4d);
    tpot(P, -14, 132, 10, 8, 0xc8704a); tpot(P, -14, 124, 9, 6, 0xb86040, true);
  }
  if (P.x1 > 222) {
    K.painting(P, 229, 50, 14, 18, 'sea', 0, nice ? 0xc49a3a : 0x8a7a5a);
    K.plant(P, 229, 132, 1.4, 77, nice ? { flowers: 0xf2a7b8 } : { dry: true });
  }
}

// ---------- det som rör sig: glitter på havet, en segelbåt och en mås ----------
export function anim(c, t) {
  c.save();
  c.beginPath(); for (const [a, b] of PANES.slice(1, 4)) c.rect(a, 33, b - a + 1, 42); c.clip();
  // segelbåten glider långsamt längs horisonten
  const bx = Math.round(46 + ((t * 1.6) % 130)), hy = HOR;
  c.fillStyle = '#fffaf0'; c.fillRect(bx - 3, hy - 2, 7, 1); c.fillStyle = '#a83f44'; c.fillRect(bx - 2, hy - 1, 5, 1);
  c.fillStyle = '#fffaf0'; c.fillRect(bx, hy - 8, 1, 6); c.fillRect(bx + 1, hy - 7, 1, 5); c.fillRect(bx + 2, hy - 5, 1, 3);
  c.fillStyle = '#e6d6b8'; c.fillRect(bx - 1, hy - 5, 1, 3);
  // glitter
  c.fillStyle = '#e8fbff';
  for (let i = 0; i < 8; i++) {
    const ph = (t * 0.45 + i * 0.37) % 1; if (ph > 0.55) continue;
    c.globalAlpha = 1 - ph / 0.55;
    c.fillRect(Math.round(54 + ((i * 41) % 108) + Math.sin(t * 0.7 + i) * 3), 62 + ((i * 5) % 11), 2 + (i & 1), 1);
  }
  c.globalAlpha = 1;
  // måsen
  const gx = Math.round(40 + ((t * 7) % 150)), gy = Math.round(40 + Math.sin(t * 0.9) * 3), up = Math.floor(t * 4) & 1;
  c.fillStyle = '#fffaf0'; c.fillRect(gx - 1, gy, 3, 1);
  c.fillRect(gx - 3, gy - up, 2, 1); c.fillRect(gx + 2, gy - up, 2, 1);
  c.fillStyle = '#3f3d5a'; c.fillRect(gx - 4, gy - up * 2 + (up ? 1 : 0) - (up ? 0 : 0), 1, 1); c.fillRect(gx + 4, gy - up * 2 + (up ? 1 : 0), 1, 1);
  c.restore();
}
