// Katten Pip, målad per pixel i samma stil som rummen och sakerna (Cafe Tycoon): 3–5 toner per färg, ljuset uppifrån
// vänster, lite päls-brus och automatisk mörk sel-out-kontur (Pix.outline). Alla bilder målas en gång och sparas som
// canvas; drawPip() gör bara drawImage. (x, y) = mitten under tassarna. Ritad mot höger, speglad för face -1.
// Bilder: walk 0–5 (benen och svansen rör sig), sit 0–2 (svansen viftar), ögon: open | blink | happy (^^ + rosa kinder).
import { Pix, mix, mul, jit, hash, bayer, clamp } from './pix.js';

// ---------- toner: ljuset är varmt, skuggan drar mot lila (som sprites-a.js) ----------
const WARM = 0xfff4d8, COOL = 0x2c1d44;
const lt = (c, t = 0.3) => mix(c, WARM, t);
const dk = (c, t = 0.25) => mix(mul(c, 1 - t), COOL, t * 0.45);
const FUR = 0xec9343, STRIPE = 0xc2602a, CREAM = 0xfbe8c8, PINK = 0xf3a0ae, NOSE = 0xe7768c, EYE = 0x2a2133, IRIS = 0x86c45a, BLUSH = 0xf58a98;
const SW = 38, SH = 32, AX = 18, AY = 28; // bildens storlek; tassarnas mitt ligger i (AX, AY)

// rund form: ljus uppe till vänster, fem toner med bayer-dither i övergångarna
// egna ramper för pälsen (varma skuggor: krämvitt ska bli beige, inte grått), annars lt/dk
const RAMP = {
  [FUR]: [0xffd294, 0xf8ab5a, FUR, 0xd2702e, 0xa44d24],
  [STRIPE]: [0xe48a46, 0xd27338, STRIPE, 0xa64c22, 0x7e3a1e],
  [CREAM]: [0xfffaf0, 0xfff2de, CREAM, 0xf0cc9c, 0xd4a679],
};
function shade(b, nx, ny, t, X, Y, dith = 0.14) {
  const v = 0.5 - (nx * 0.55 + ny * 0.75) * 0.5 - t * t * 0.3 + (bayer(X, Y) - 0.5) * dith;
  const k = v > 0.62 ? 0 : v > 0.4 ? 1 : v > 0.16 ? 2 : v > -0.04 ? 3 : 4, r = RAMP[b];
  if (r) return r[k];
  return [lt(b, 0.4), lt(b, 0.14), b, dk(b, 0.2), dk(b, 0.36)][k];
}
// mörkare ton av en grundfärg (bortre ben): flytta ett steg ner i rampen
const back = (c) => (c === CREAM ? 0xe6bf90 : c === FUR ? 0xcc6c30 : dk(c, 0.28));
// päls: lätt brus + korta ljusa/mörka strån (två pixlar höga) så att ytan inte blir platt
function fur(c, X, Y, seed = 1) {
  const h = hash(X, Y >> 1, seed + 40);
  if (h > 0.9) c = mix(c, WARM, 0.1); else if (h < 0.07) c = dk(c, 0.08);
  return jit(c, X, Y, seed, 0.05);
}
function blob(P, cx, cy, rx, ry, base, o = {}) {
  P.oval(cx, cy, rx, ry, (X, Y, t) => {
    const nx = (X + 0.5 - cx) / rx, ny = (Y + 0.5 - cy) / ry;
    const b = typeof base === 'function' ? base(X, Y, nx, ny, t) : base; if (b == null) return null;
    return fur(shade(b, nx, ny, t, X, Y, o.dith), X, Y, o.seed);
  });
}
// närmaste punkt på en bruten linje: { d, s, x, y } (s = sträckan längs linjen; vid lika vinner senare bit = överst)
function near(pts, x, y) {
  let best = null, s0 = 0;
  for (let k = 0; k < pts.length - 1; k++) {
    const [ax, ay] = pts[k], [bx, by] = pts[k + 1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, L = Math.sqrt(l2);
    const t = clamp(l2 ? ((x - ax) * dx + (y - ay) * dy) / l2 : 0, 0, 1), qx = ax + dx * t, qy = ay + dy * t, d = Math.hypot(x - qx, y - qy);
    if (!best || d <= best.d + 0.05) best = { d, s: s0 + t * L, x: qx, y: qy };
    s0 += L;
  }
  return best;
}
const plen = (pts) => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
// rund slang längs en linje (svans, ben). base(s, X, Y) → färg; r kan vara en funktion av s (smalare spets)
function tube(P, pts, r, base, o = {}) {
  const R = typeof r === 'function' ? r : () => r, rm = Math.max(...pts.map((_, i) => R(i)), 2) + 1;
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  for (let Y = Math.floor(Math.min(...ys) - rm); Y <= Math.max(...ys) + rm; Y++) for (let X = Math.floor(Math.min(...xs) - rm); X <= Math.max(...xs) + rm; X++) {
    const q = near(pts, X + 0.5, Y + 0.5), rr = R(q.s); if (q.d > rr) continue;
    const b = base(q.s, X, Y); if (b == null) continue;
    const nx = (X + 0.5 - q.x) / rr, ny = (Y + 0.5 - q.y) / rr;
    P.px(X, Y, fur(shade(b, nx, ny, q.d / rr * 0.6, X, Y, 0.1), X, Y, o.seed ?? 3));
  }
}
const inPoly = (pts, x, y) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

// ---------- huvudet (lite snett framifrån, mot höger) ----------
// (hx, hy) = huvudets mittpixel. eyes: 'open' | 'blink' | 'happy'
function head(P, hx, hy, eyes) {
  // öronen bakom huvudet: rosa insida, ljus vänsterkant
  const ear = (pts, inner, far) => {
    for (let Y = hy - 8; Y <= hy - 1; Y++) for (let X = hx - 6; X <= hx + 7; X++) {
      if (!inPoly(pts, X + 0.5, Y + 0.5)) continue;
      let c = inner.some(([a, b]) => a === X && b === Y) ? PINK : FUR;
      if (!inPoly(pts, X - 0.5, Y + 0.5)) c = lt(c, 0.3); else if (!inPoly(pts, X + 1.5, Y + 0.5)) c = dk(c, 0.22);
      if (far) c = dk(c, 0.12);
      P.px(X, Y, jit(c, X, Y, 5, 0.04));
    }
  };
  ear([[hx - 4.6, hy - 1.5], [hx - 3.6, hy - 7.2], [hx - 0.4, hy - 3.2]], [[hx - 3, hy - 4], [hx - 3, hy - 5], [hx - 2, hy - 4]], true);
  ear([[hx + 1.6, hy - 3.2], [hx + 4.8, hy - 7.2], [hx + 5.8, hy - 1.5]], [[hx + 4, hy - 4], [hx + 4, hy - 5], [hx + 3, hy - 4]], false);
  const mx = hx + 1, my = hy + 2.3;
  blob(P, hx + 0.6, hy + 0.3, 5.3, 4.5, (X, Y, nx, ny) => {
    const m = ((X + 0.5 - mx - 0.5) / 2.9) ** 2 + ((Y + 0.5 - my) / 1.9) ** 2;
    if (m < 1) return CREAM;                                                              // nosparti
    if (ny > 0.62 && Math.abs(nx) < 0.75) return CREAM;                                  // haka/kinder
    if (Y <= hy - 2 && (X === hx - 1 || X === hx + 2 || (X === hx && Y <= hy - 3) || (X === hx + 1 && Y <= hy - 3))) return Y === hy - 2 && (X === hx || X === hx + 1) ? FUR : STRIPE; // M-et i pannan
    if (Math.abs(nx) > 0.8 && (Y === hy || Y === hy + 1) && X < hx) return STRIPE;     // kindränder
    return FUR;
  }, { seed: 7 });
  // ögon (2 × 3): ljuspunkt uppe till vänster, grön iris nertill
  const eye = (ex) => {
    if (eyes === 'open') {
      P.px(ex, hy - 1, EYE); P.px(ex + 1, hy - 1, EYE);
      P.px(ex, hy, 0xffffff); P.px(ex + 1, hy, EYE);
      P.px(ex, hy + 1, IRIS); P.px(ex + 1, hy + 1, mix(IRIS, EYE, 0.35));
    } else if (eyes === 'blink') {
      P.px(ex, hy + 1, EYE); P.px(ex + 1, hy + 1, EYE); P.px(ex - 1, hy, dk(FUR, 0.35));
    } else { // ^^
      P.px(ex - 1, hy + 1, EYE); P.px(ex, hy, EYE); P.px(ex + 1, hy, EYE); P.px(ex + 2, hy + 1, EYE);
    }
  };
  eye(hx - 2); eye(hx + 3);
  // nos och mun
  P.px(hx + 1, hy + 1, 0xf7a0b2); P.px(hx + 2, hy + 1, NOSE);
  P.px(hx + 1, hy + 2, 0xa8566a); P.px(hx + 2, hy + 2, 0xc06a7a);
  if (eyes === 'happy') { P.px(hx - 3, hy + 2, BLUSH); P.px(hx - 2, hy + 2, mix(BLUSH, CREAM, 0.3)); P.px(hx + 5, hy + 2, BLUSH); }
}

// svans: randig, avsmalnande spets
function tail(P, pts) {
  const L = plen(pts);
  tube(P, pts, (s) => (s > L - 2.5 ? 1.05 : 1.45), (s) => (s > L - 2 ? STRIPE : Math.floor(s / 2.4) % 2 ? STRIPE : FUR), { seed: 9 });
}

// ---------- gång (6 bilder) ----------
function paintWalk(P, i, eyes) {
  const ph = (i / 6) * Math.PI * 2 + Math.PI / 6, by = i % 3 === 1 ? 1 : 0;
  const leg = (hx, pha, near) => {
    const s = Math.sin(pha), lift = Math.cos(pha) > 0.2 ? 1 : 0, fx = hx + Math.round(s * 2), top = near ? -4 + by : -6 + by;
    tube(P, [[hx + 0.5, top], [fx + 0.5, -1.6 - lift]], 1.05, (s2, X, Y) => {
      const c = Y >= -2 - lift ? CREAM : FUR; return near ? c : back(c);
    }, { seed: near ? 11 : 12 });
    // tass
    const pc = near ? CREAM : back(CREAM);
    P.px(fx, -1 - lift, jit(pc, fx, -1, 3, 0.04)); P.px(fx + 1, -1 - lift, near ? 0xf0cc9c : dk(pc, 0.12)); if (near) P.px(fx + 2, -1 - lift, 0xd4a679);
  };
  // bortre benen
  leg(5, ph + Math.PI, false); leg(-5, ph, false);
  // svansen: upprest med krokig spets som gungar
  const sw = Math.sin(ph) * 1.2;
  tail(P, [[-7, -8 + by], [-10, -10 + by], [-11.5, -13 + by + 0.2 * sw], [-11.5 + sw * 0.5, -16 + by], [-10.2 + sw, -18.5 + by], [-8 + sw, -19.2 + by], [-6.8 + sw, -18 + by]]);
  // kroppen: ränder på ryggen, ljus mage och bröst
  blob(P, -0.5, -7 + by, 8.6, 3.9, (X, Y, nx, ny) => {
    if (ny > 0.42 && nx > -0.55) return CREAM;
    if (nx > 0.6 && ny > -0.2) return CREAM;
    if (ny < 0.4 && nx < 0.62 && (X + Math.round(ny * 1.6) + 64) % 4 === 0) return STRIPE;
    return FUR;
  }, { seed: 4 });
  // närmre benen
  leg(-5, ph + Math.PI, true); leg(4, ph, true);
  head(P, 7, -12 + by, eyes);
}

// ---------- sittande (3 svansbilder) ----------
function paintSit(P, i, eyes) {
  const tip = [[-10.5, -9.5], [-12.5, -9.2], [-13.2, -7]][i];
  tail(P, [[-4, -1.5], [-8, -1.5], [-11, -2.5], [-12.2, -5], tip]);
  // bakdelen
  blob(P, -1.5, -4.6, 6.2, 4.6, (X, Y, nx, ny) => {
    if (nx > 0.45 && ny > -0.3) return CREAM;
    if (ny < 0.5 && nx < 0.4 && (X + Math.round(ny * 2) + 64) % 4 === 1) return STRIPE;
    return FUR;
  }, { seed: 4 });
  // bakre tass
  blob(P, -3.5, -1.2, 2.4, 1.3, CREAM, { seed: 6 });
  // bröstet
  blob(P, 2.5, -7, 3.4, 4.2, (X, Y, nx) => (nx < -0.55 ? FUR : CREAM), { seed: 8 });
  // framben med vita tassar (bortre lite mörkare)
  tube(P, [[1.5, -6], [1.5, -1.6]], 1.05, (s, X, Y) => back(Y >= -2 ? CREAM : FUR), { seed: 12 });
  tube(P, [[4.5, -6], [4.5, -1.6]], 1.05, (s, X, Y) => (Y >= -3 ? CREAM : FUR), { seed: 11 });
  P.px(1, -1, 0xe6bf90); P.px(2, -1, 0xd4a679); P.px(4, -1, 0xfff2de); P.px(5, -1, CREAM); P.px(6, -1, 0xd4a679);
  head(P, 2, -12, eyes);
}

// mjuk skugga under katten (bara där inget är målat, och efter konturen)
function groundShadow(P, rx) {
  for (let Y = -1; Y <= 1; Y++) for (let X = -rx - 1; X <= rx; X++) {
    const t = Math.hypot((X + 0.5) / (rx + 0.5), (Y - 0.2) / 1.6); if (t >= 1 || P.get(X, Y) !== -1) continue;
    if (bayer(X, Y) < 1 - t * 0.6) P.px(X, Y, 0x2c1d44, 0.22);
  }
}

// ---------- hjärtat ovanför huvudet när Pip är glad ----------
function paintHeart() {
  const P = new Pix(11, 10, -2, -2);
  P.map(0, 0, ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], { '#': 1 });
  for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) {
    if (P.get(x, y) === -1) continue;
    const v = 0.5 - ((x - 3) / 3.5) * 0.4 - ((y - 2.5) / 3) * 0.6;
    P.px(x, y, v > 0.75 ? 0xffd2dc : v > 0.5 ? 0xf6788f : v > 0.2 ? 0xe2506e : 0xb8385a);
  }
  P.px(1, 1, 0xffffff);
  P.outline(0.4);
  return P.flush();
}

// ---------- cache ----------
const MOODS = ['open', 'blink', 'happy'];
let SPR = null, HEART = null;
function mirror(cv) {
  const m = document.createElement('canvas'); m.width = cv.width; m.height = cv.height;
  const g = m.getContext('2d'); g.translate(cv.width, 0); g.scale(-1, 1); g.drawImage(cv, 0, 0); return m;
}
function build() {
  SPR = {};
  const make = (fn, i, eyes, rx) => { const P = new Pix(SW, SH, -AX, -AY); fn(P, i, eyes); P.outline(0.4); groundShadow(P, rx); const cv = P.flush(); return [cv, mirror(cv)]; };
  for (const e of MOODS) {
    for (let i = 0; i < 6; i++) SPR[`walk${i}${e}`] = make(paintWalk, i, e, 10);
    for (let i = 0; i < 3; i++) SPR[`sit${i}${e}`] = make(paintSit, i, e, 8);
  }
  HEART = paintHeart();
}
// vilken bild visas: { kind, i, eyes }
export function pipPose(o = {}) {
  const t = Math.abs(o.t) || 0, eyes = o.happy ? 'happy' : (t % 3.3) < 0.14 ? 'blink' : 'open';
  if (o.sit) return { kind: 'sit', i: [0, 1, 2, 1][Math.floor(t * 2.6) % 4], eyes };
  return { kind: 'walk', i: Math.floor(t * 11) % 6, eyes };
}
export function drawPip(c, x, y, o = {}) {
  if (!SPR) build();
  x = Math.round(x); y = Math.round(y);
  const f = o.face === -1 ? -1 : 1, p = o.pose || pipPose(o), [r, l] = SPR[`${p.kind}${p.i}${p.eyes}`] || SPR.sit0open;
  c.drawImage(f > 0 ? r : l, f > 0 ? x - AX : x - (SW - 1 - AX), y - AY);
  if (o.happy) {
    const t = o.t || 0, hx = p.kind === 'sit' ? 2 : 7, bob = Math.round(Math.sin(t * 4) * 1.2);
    c.drawImage(HEART, x + (hx + 4) * f - 5, y - 25 + bob);
  }
}
