// Ikonerna (16 × 16), målade pixel för pixel i samma stil som rummen och sakerna (js/pix.js, js/sprites-a.js):
// 3–4 toner per färg, ljuset uppe till vänster, lätt brus i ytorna och en mörk sel-out-kontur i stället för svarta lådor.
// Modulen importerar ingenting (pix.js importerar PAL från gfx.js, och gfx.js importerar den här), så färgerna kommer
// in som heltal 0xRRGGBB i K. paintIcon(namn, K) ger en canvas 18 × 18 som ritas på (x − 1, y − 1).

const WHITE = 0xffffff, BLACK = 0x000000, INK = 0x1d1b2a, WARM = 0xfff4d8, COOL = 0x2c1d44;
function mul(c, f) {
  const r = Math.min(255, ((c >> 16) & 255) * f) | 0, g = Math.min(255, ((c >> 8) & 255) * f) | 0, b = Math.min(255, (c & 255) * f) | 0;
  return (r << 16) | (g << 8) | b;
}
function mix(a, b, t) {
  t = Math.max(0, Math.min(1, t));
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  return (((ar + (((b >> 16) & 255) - ar) * t) | 0) << 16) | (((ag + (((b >> 8) & 255) - ag) * t) | 0) << 8) | ((ab + ((b & 255) - ab) * t) | 0);
}
function hash(x, y, s = 0) {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x, y) => (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const jit = (c, x, y, s = 0, amt = 0.05) => { const n = (hash(x, y, s) - 0.5) * amt + (bayer(x, y) - 0.5) * amt * 0.4; return n >= 0 ? mix(c, WHITE, n) : mix(c, BLACK, -n); };
// ljuset är varmt, skuggan drar mot lila (som sprites-a.js)
const lt = (c, t = 0.3) => mix(c, WARM, t);
const dk = (c, t = 0.25) => mix(mul(c, 1 - t), COOL, t * 0.45);
const inPoly = (pts, x, y) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const scalePts = (pts, ax, ay, s) => pts.map(([x, y]) => [ax + (x - ax) * s, ay + (y - ay) * s]);
// rund ton: ljus uppe till vänster, mörk nere till höger
const roundTone = (b, nx, ny, t, X, Y, dith = 0.14) => {
  const v = 0.5 - (nx * 0.55 + ny * 0.75) * 0.5 - t * t * 0.32 + (bayer(X, Y) - 0.5) * dith;
  return v > 0.6 ? lt(b, 0.42) : v > 0.4 ? lt(b, 0.15) : v > 0.18 ? b : v > -0.02 ? dk(b, 0.2) : dk(b, 0.38);
};

const N = 18, O = 1;   // canvas 18 × 18, ikonens (0,0) ligger på (1,1) så att konturen får plats
class IP {
  constructor() {
    this.canvas = document.createElement('canvas'); this.canvas.width = N; this.canvas.height = N;
    this.ctx = this.canvas.getContext('2d'); this.img = this.ctx.createImageData(N, N); this.d = this.img.data; this.seed = 1;
  }
  px(x, y, c, a = 1) {
    x = Math.floor(x) + O; y = Math.floor(y) + O;
    if (x < 0 || y < 0 || x >= N || y >= N || a <= 0 || c == null) return;
    const d = this.d, i = (y * N + x) * 4, r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
    if (a >= 1 || d[i + 3] === 0) { d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = a >= 1 ? 255 : a * 255; return; }
    const da = d[i + 3] / 255, oa = a + da * (1 - a), k = da * (1 - a);
    d[i] = (r * a + d[i] * k) / oa; d[i + 1] = (g * a + d[i + 1] * k) / oa; d[i + 2] = (b * a + d[i + 2] * k) / oa; d[i + 3] = oa * 255;
  }
  get(x, y) {
    x = Math.floor(x) + O; y = Math.floor(y) + O;
    if (x < 0 || y < 0 || x >= N || y >= N) return -1;
    const i = (y * N + x) * 4, d = this.d; if (!d[i + 3]) return -1;
    return (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
  }
  clear(x, y) { x = Math.floor(x) + O; y = Math.floor(y) + O; if (x < 0 || y < 0 || x >= N || y >= N) return; this.d[(y * N + x) * 4 + 3] = 0; }
  rect(x, y, w, h, c, a = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c, a); }
  oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const t = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry); if (t > 1) continue;
      const c = typeof fn === 'function' ? fn(x, y, t) : fn; if (c != null) this.px(x, y, c);
    }
  }
  line(x0, y0, x1, y1, c, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;) { if (w > 1) this.rect(x0 - (w >> 1), y0 - (w >> 1), w, w, c); else this.px(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  // En del: fn(X, Y, i, j) → grundfärg eller null. Kanterna tonas efter delens form (överkant ljus, vänster halvljus,
  // nederkant mörk, höger halvmörk) och ytan får lätt brus.
  shape(x, y, w, h, fn, o = {}) {
    const m = new Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = fn(x + i, y + j, i, j) ?? null;
    const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? null : m[j * w + i]);
    const e = o.edge ?? 1, amt = o.amt ?? 0.05;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      let c = m[j * w + i]; if (c == null) continue;
      if (e) {
        if (at(i, j + 1) == null) c = dk(c, 0.34 * e);
        else if (at(i + 1, j) == null) c = dk(c, 0.22 * e);
        else if (at(i, j - 1) == null) c = lt(c, 0.38 * e);
        else if (at(i - 1, j) == null) c = lt(c, 0.2 * e);
        else if (o.soft !== false && (at(i, j + 2) == null || at(i + 2, j) == null)) c = dk(c, 0.1 * e);
      }
      this.px(x + i, y + j, amt ? jit(c, x + i, y + j, this.seed, amt) : c);
    }
  }
  // rund del, ljus uppe till vänster. base: färg eller (X, Y, nx, ny, t) → färg
  orb(cx, cy, rx, ry, base, o = {}) {
    this.oval(cx, cy, rx, ry, (X, Y, t) => {
      const nx = (X + 0.5 - cx) / rx, ny = (Y + 0.5 - cy) / ry;
      const b = typeof base === 'function' ? base(X, Y, nx, ny, t) : base; if (b == null) return null;
      const c = o.flat ? b : roundTone(b, nx, ny, t, X, Y, o.dith ?? 0.14);
      return jit(c, X, Y, this.seed, o.amt ?? 0.04);
    });
  }
  // polygon som del (shape-toning). col: färg eller (X, Y) → färg
  poly(pts, col, o = {}) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    this.shape(x0, y0, x1 - x0 + 1, y1 - y0 + 1, (X, Y) => (inPoly(pts, X + 0.5, Y + 0.5) ? (typeof col === 'function' ? col(X, Y) : col) : null), o);
  }
  // pixelkarta som del: rader med tecken, pal { tecken: färg }
  map(x, y, rows, pal, o = {}) {
    const w = Math.max(...rows.map((r) => r.length));
    this.shape(x, y, w, rows.length, (X, Y, i, j) => pal[rows[j][i]] ?? null, o);
  }
  // tjock linje som del (handtag, skaft)
  stick(x0, y0, x1, y1, col, r = 1, o = {}) {
    const x = Math.floor(Math.min(x0, x1) - r - 1), y = Math.floor(Math.min(y0, y1) - r - 1), w = Math.ceil(Math.abs(x1 - x0) + r * 2 + 3), h = Math.ceil(Math.abs(y1 - y0) + r * 2 + 3);
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    this.shape(x, y, w, h, (X, Y) => {
      const px = X + 0.5, py = Y + 0.5, t = clamp(((px - x0) * dx + (py - y0) * dy) / l2, 0, 1);
      return Math.hypot(px - x0 - dx * t, py - y0 - dy * t) <= r ? (typeof col === 'function' ? col(X, Y, t) : col) : null;
    }, o);
  }
  // sel-out-kontur: tomma pixlar intill något målat blir en mörk ton av grannen
  outline(f = 0.38) {
    const { d } = this, src = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) src[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (src[y * N + x]) continue;
      for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= N || yy >= N || !src[yy * N + xx]) continue;
        const k = (yy * N + xx) * 4, c = mix(mul((d[k] << 16) | (d[k + 1] << 8) | d[k + 2], f), INK, 0.45), o = (y * N + x) * 4;
        d[o] = (c >> 16) & 255; d[o + 1] = (c >> 8) & 255; d[o + 2] = c & 255; d[o + 3] = 255; break;
      }
    }
  }
  flush() { this.ctx.putImageData(this.img, 0, 0); return this.canvas; }
}

// röd snedstreck över en ikon (avstängt): mörk kant, korall med ljus överkant
function slash(P, K) {
  const S = new Set(), key = (x, y) => x + ',' + y;
  for (let i = 1; i <= 13; i++) { S.add(key(i, i)); S.add(key(i + 1, i)); }
  const dark = mix(mul(K.coral3, 0.5), INK, 0.45);
  for (const s of S) {
    const [x, y] = s.split(',').map(Number);
    for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0], [1, 1], [-1, -1]]) if (!S.has(key(x + dx, y + dy))) P.px(x + dx, y + dy, dark);
  }
  for (const s of S) { const [x, y] = s.split(',').map(Number); P.px(x, y, S.has(key(x - 1, y)) ? K.coral2 : K.coral1); }
}
// lödderbubbla
function bub(P, cx, cy, r, K) {
  P.oval(cx, cy, r, r, (X, Y, t) => {
    const nx = (X + 0.5 - cx) / r, ny = (Y + 0.5 - cy) / r;
    if (t > 0.72) return nx + ny > 0.3 ? K.sea3 : K.sea4;
    if (nx < -0.1 && ny < -0.1 && t > 0.3 && t < 0.72) return WHITE;
    return nx + ny > 0.4 ? K.sea4 : K.sea5;
  });
}
// hus (används av house och bighouse). Husets och flikradens ikoner slutar på rad 12, så att etiketten under får plats.
function house(P, K, big) {
  const roof = (X, Y) => ((Y & 1) ? K.coral2 : mix(K.coral2, K.coral1, 0.45));
  if (big) {
    P.shape(11, 1, 2, 3, () => K.wood2);
    P.poly([[0.6, 8.6], [3.6, 3], [12.4, 3], [15.4, 8.6]], roof);
    P.poly([[4.4, 8.6], [8, 1.1], [11.6, 8.6]], (X, Y) => ((Y & 1) ? K.coral1 : mix(K.coral1, K.coral0, 0.35)));
    P.orb(8, 5.8, 1.3, 1.3, K.butter1, { flat: true, amt: 0 });
    P.shape(1, 9, 14, 6, () => K.cream);
    P.shape(7, 11, 2, 4, () => K.sea2);
    for (const wx of [2, 4, 10, 12]) { P.shape(wx, 10, 2, 3, () => K.butter1, { edge: 0.5, amt: 0 }); P.px(wx, 10, K.butter0); }
    return;
  }
  P.shape(11, 1, 2, 4, () => K.wood2);
  P.poly([[8, 0.9], [15, 6.9], [1, 6.9]], roof);
  P.shape(2, 7, 12, 6, () => K.cream);
  P.shape(9, 9, 3, 4, () => K.sea2); P.px(11, 11, K.butter2);
  P.shape(4, 8, 3, 3, () => K.butter1, { edge: 0.6 }); P.px(4, 8, K.butter0);
}
const woodStick = (K) => (X, Y) => ((X + Y) & 1 ? K.wood1 : K.wood2);

export const ICON_ART = {
  coin(P, K) {
    P.orb(7.5, 7.5, 6.7, 6.7, (X, Y, nx, ny, t) => (t > 0.76 ? K.butter2 : K.butter1));
    // präglad ring och en inpressad springa
    P.oval(7.5, 7.5, 6.7, 6.7, (X, Y, t) => { if (t < 0.56 || t > 0.7) return null; const nx = X + 0.5 - 7.5, ny = Y + 0.5 - 7.5; return nx + ny < 0 ? K.butter3 : K.butter0; });
    P.rect(7, 5, 2, 5, K.butter3); P.rect(9, 5, 1, 5, K.butter0); P.rect(7, 10, 3, 1, K.butter0); P.px(7, 5, K.butter4);
    P.px(3, 4, WHITE); P.px(4, 3, WHITE); P.px(4, 4, K.butter0);
  },
  flame(P, K) {
    const out = [[8.6, 0.7], [10.4, 3.2], [12.8, 5.8], [13.6, 9.2], [12.6, 12.6], [9.8, 14.8], [6.2, 14.8], [3.3, 12.6], [2.4, 9.4], [3.6, 6.4], [5.2, 4.8], [5.6, 7.4], [7.4, 5.2]];
    P.poly(out, (X) => (X < 7 ? K.coral2 : dk(K.coral2, 0.12)));
    P.poly(scalePts(out, 8, 14.2, 0.66), (X, Y) => (Y < 9 ? K.coral1 : K.butter2), { edge: 0.6 });
    P.poly(scalePts(out, 8, 14.4, 0.36), K.butter0, { edge: 0.3 });
  },
  gift(P, K) {
    P.map(3, 1, ['.##...##.', '#..#.#..#', '.#######.'], { '#': K.butter2 }, { edge: 0.6 });
    P.shape(1, 4, 14, 3, (X) => (X >= 7 && X <= 8 ? K.butter2 : K.lav1));
    P.shape(2, 7, 12, 8, (X) => (X >= 7 && X <= 8 ? K.butter2 : K.lav2));
    P.rect(2, 7, 12, 1, dk(K.lav2, 0.3)); P.rect(7, 7, 2, 1, K.butter3);
    P.px(4, 2, K.butter0); P.px(11, 2, K.butter0);
  },
  broom(P, K) {
    P.stick(12.6, 1.6, 8.6, 7, woodStick(K), 1);
    P.poly([[3, 9], [12, 9], [14.6, 12.9], [0.4, 12.9]], (X, Y) => {
      if (Y >= 12 && (X & 1)) return null;
      const s = (X * 2 + (Y >> 1)) % 3; return s === 0 ? K.butter1 : s === 1 ? K.butter2 : mix(K.butter2, K.butter3, 0.5);
    }, { edge: 0.7 });
    P.shape(4, 7, 8, 2, () => K.coral2);
    P.px(5, 7, K.coral1); P.px(6, 7, K.coral1);
  },
  house(P, K) { house(P, K, false); },
  bighouse(P, K) { house(P, K, true); },
  shop(P, K) {
    P.shape(2, 6, 12, 7, () => K.mint1);
    P.shape(4, 8, 3, 3, () => K.sea4, { edge: 0.6 }); P.px(4, 8, WHITE);
    P.shape(9, 8, 3, 5, () => K.wood2); P.px(10, 10, K.butter2);
    P.shape(1, 1, 14, 5, (X, Y, i, j) => (j === 4 && (X & 1) ? null : (((X - 1) >> 1) & 1 ? K.paper : K.coral2)));
  },
  menu(P, K) { for (let i = 0; i < 3; i++) P.shape(2, 2 + i * 4, 12, 3, () => K.paper); },
  bell(P, K) {
    const hw = [0, 0, 1.6, 3, 3.8, 4.2, 4.5, 4.8, 5.2, 5.8, 6.4];
    P.shape(7, 1, 2, 1, () => K.butter3, { edge: 0 });
    P.shape(0, 2, 16, 9, (X, Y) => (Math.abs(X + 0.5 - 8) <= hw[Y] ? K.butter2 : null));
    P.shape(1, 11, 14, 2, () => K.butter1);
    P.orb(8, 13.8, 1.6, 1.3, K.butter3, { amt: 0 });
    P.px(5, 4, K.butter0); P.px(5, 5, K.butter0); P.px(4, 6, K.butter1); P.px(4, 7, K.butter1);
  },
  bell_off(P, K) { ICON_ART.bell(P, K); },
  music(P, K) {
    P.shape(5, 1, 9, 3, (X, Y, i, j) => (j === 0 && i < 3 ? null : j === 2 && i > 5 ? null : K.lav2));
    P.shape(5, 2, 2, 10, () => K.lav2); P.shape(12, 1, 2, 9, () => K.lav2);
    P.orb(4, 12, 2.9, 2.3, K.lav2); P.orb(11, 10, 2.9, 2.3, K.lav2);
  },
  music_off(P, K) { ICON_ART.music(P, K); },
  sound(P, K) {
    P.shape(1, 5, 3, 6, () => K.grey1);
    P.poly([[3.6, 5], [8.6, 0.8], [8.6, 15.2], [3.6, 11]], K.grey0);
    for (const r of [2.6, 5.4]) P.shape(9, 1, 7, 15, (X, Y) => { const d = Math.hypot(X + 0.5 - 7.6, Y + 0.5 - 8); return X >= 10 && d > r && d <= r + 1.6 && Math.abs(Y + 0.5 - 8) < r * 0.9 ? K.sea4 : null; }, { edge: 0.4 });
  },
  sound_off(P, K) { ICON_ART.sound(P, K); },
  language(P, K) {
    P.orb(7.5, 7.5, 6.8, 6.8, (X, Y, nx, ny) => {
      const land = [[-0.5, -0.4, 0.42], [0.35, 0.25, 0.4], [0.55, -0.55, 0.22], [-0.3, 0.6, 0.2]].some(([ax, ay, r]) => Math.hypot(nx - ax, (ny - ay) * 1.2) < r + (hash(X, Y, 7) - 0.5) * 0.12);
      return land ? K.mint2 : K.sea3;
    });
    P.oval(7.5, 7.5, 6.8, 6.8, (X, Y, t) => { const nx = (X + 0.5 - 7.5) / 6.8, ny = (Y + 0.5 - 7.5) / 6.8; return (Math.abs(ny) < 0.08 || Math.abs(Math.abs(nx) - 0.45 * Math.sqrt(Math.max(0, 1 - ny * ny))) < 0.08 || Math.abs(nx) < 0.07) && t < 0.92 ? mix(K.sea5, WHITE, 0.2) : null; });
  },
  friends(P, K) {
    P.orb(11, 12.6, 4, 4, (X, Y) => (Y > 14 ? null : K.mint2), { dith: 0.1 });
    P.orb(11, 4.2, 2.7, 2.7, K.mint1);
    P.orb(5.4, 13.4, 4.4, 4.2, (X, Y) => (Y > 14 ? null : K.coral2), { dith: 0.1 });
    P.orb(5.4, 5.8, 3, 3, K.coral1);
  },
  share(P, K) {
    P.shape(2, 7, 12, 8, (X, Y, i, j) => (i >= 2 && i <= 9 && j <= 5 ? null : K.paper));
    P.stick(7.5, 4, 7.5, 11, K.coral2, 1);
    P.poly([[7.5, 0.7], [12.4, 5.4], [2.6, 5.4]], K.coral2);
  },
  restore(P, K) {
    P.shape(0, 0, 16, 16, (X, Y) => {
      const dx = X + 0.5 - 8, dy = Y + 0.5 - 8.6, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      return d >= 3.7 && d <= 6.2 && !(a > -1.5 && a < -0.15) ? K.mint2 : null;
    });
    P.poly([[8.4, 0.7], [13.4, 4], [8.4, 7.4]], K.mint2);
  },
  star(P, K) {
    const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i & 1 ? 3.3 : 7.9; pts.push([8 + Math.cos(a) * r, 8.6 + Math.sin(a) * r]); }
    P.poly(pts, (X, Y) => (X + 0.5 < 8 && Y < 9 ? K.butter1 : X + 0.5 >= 8 && Y >= 9 ? dk(K.butter2, 0.1) : K.butter2));
    P.px(6, 6, K.butter0); P.px(7, 5, K.butter0);
  },
  info(P, K) {
    P.orb(7.5, 7.5, 6.8, 6.8, K.sea2);
    P.shape(7, 3, 2, 2, () => K.paper, { edge: 0.4, amt: 0 });
    P.shape(6, 6, 4, 7, (X, Y, i, j) => (j < 5 && (i === 0 || i === 3) && !(j === 0 && i === 0) ? null : K.paper), { edge: 0.4, amt: 0 });
  },
  more(P, K) {
    [K.coral1, K.mint2, K.sea3, K.butter2].forEach((col, i) => P.shape(1 + (i % 2) * 8, 1 + (i >> 1) * 8, 6, 6, (X, Y, ii, jj) => ((ii === 0 || ii === 5) && (jj === 0 || jj === 5) ? null : col)));
  },
  play(P, K) { P.poly([[3.6, 1.2], [14.2, 8], [3.6, 14.8]], K.coral2); },
  close(P, K) {
    P.shape(1, 1, 14, 14, (X, Y) => { const a = Math.abs((X + 0.5 - 8) - (Y + 0.5 - 8)), b = Math.abs((X + 0.5 - 8) + (Y + 0.5 - 8)); return a < 1.6 || b < 1.6 ? K.paper : null; }, { edge: 0.6 });
  },
  check(P, K) {
    P.stick(2.5, 8.5, 6, 12, K.mint2, 1.25);
    P.stick(6, 12, 13.2, 3.2, K.mint2, 1.25);
  },
  lock(P, K) {
    P.shape(2, 0, 12, 9, (X, Y) => { const d = Math.hypot(X + 0.5 - 8, Y + 0.5 - 5.6); return (d >= 2.4 && d <= 4.3 && Y < 7) || ((X === 4 || X === 3 || X === 11 || X === 12) && Y >= 5 && Y < 8) ? K.grey1 : null; });
    P.shape(2, 7, 12, 8, () => K.butter2);
    P.shape(7, 9, 2, 4, () => K.butter4, { edge: 0, amt: 0 }); P.px(6, 9, K.butter4); P.px(9, 9, K.butter4);
  },
  key(P, K) {
    P.shape(0, 4, 9, 9, (X, Y) => { const d = Math.hypot(X + 0.5 - 4.6, Y + 0.5 - 8); return d <= 3.7 && d > 1.4 ? K.butter2 : null; });
    P.shape(8, 7, 7, 2, () => K.butter2);
    P.shape(10, 9, 2, 2, () => K.butter2); P.shape(13, 9, 2, 3, () => K.butter2);
    P.px(3, 5, K.butter0); P.px(2, 6, K.butter0);
  },
  bucket(P, K) {
    // bygel, hink med fälg, lödder i öppningen
    P.shape(1, 0, 14, 7, (X, Y) => { const d = Math.hypot((X + 0.5 - 8) / 6.4, (Y + 0.5 - 6.4) / 5.6); return d > 0.81 && d <= 1 && Y < 6 ? K.grey1 : null; }, { edge: 0.5 });
    P.poly([[1.8, 7.4], [14.2, 7.4], [12.6, 15.4], [3.4, 15.4]], (X, Y) => { const f = (X - 2) / 12; let c = f < 0.12 ? K.sea3 : f < 0.36 ? K.sea4 : f < 0.62 ? K.sea3 : f < 0.85 ? K.sea2 : dk(K.sea2, 0.2); if (Y === 12) c = dk(c, 0.22); return c; }, { edge: 0.6 });
    P.shape(1, 6, 14, 2, (X, Y, i, j) => (j === 0 && (i === 0 || i === 13) ? null : K.sea4));
    P.shape(3, 4, 10, 2, (X, Y, i, j) => (j === 0 && (i === 0 || i === 9) ? null : hash(X, Y, 3) > 0.5 ? K.sea5 : WHITE), { edge: 0.4, amt: 0 });
    bub(P, 6.2, 3.4, 1.9, K); bub(P, 10.4, 3.8, 1.5, K);
  },
  soap(P, K) { bub(P, 5.6, 9.8, 4.6, K); bub(P, 11.6, 5.2, 3.4, K); bub(P, 12, 12.4, 2.4, K); },
  mop(P, K) {
    P.stick(12.8, 1.6, 8, 8.2, woodStick(K), 1);
    P.shape(3, 8, 10, 2, () => K.grey1);
    P.shape(2, 10, 12, 5, (X, Y, i, j) => { if (j === 4 && (i % 3 === 2)) return null; if (j >= 3 && (i % 3 === 1) && i > 9) return null; return i % 3 === 2 ? K.sea4 : (i % 3 === 0 ? K.paper : K.sea5); }, { edge: 0.6 });
  },
  sponge(P, K) {
    P.shape(1, 6, 13, 5, (X, Y, i, j) => (((X * 7 + Y * 3) % 5 === 0) && i > 0 && i < 12 && j > 0 ? K.butter2 : K.butter1));
    P.shape(1, 11, 13, 3, () => K.mint2);
    bub(P, 12.6, 3.4, 2.4, K);
  },
  cloth(P, K) {
    // mikrofiberduk med stickad kant och ett vikt hörn
    P.shape(1, 2, 14, 12, (X, Y, i, j) => {
      if (i + j >= 21) return null;
      const st = ((i === 2 || i === 11) && j >= 2 && j <= 9) || ((j === 2 || j === 9) && i >= 2 && i <= 11);
      return st && ((i + j) & 1) === 0 ? K.sea5 : (j & 1) ? K.sea3 : mix(K.sea3, K.sea4, 0.3);
    });
    P.shape(10, 9, 4, 4, (X, Y, i, j) => (i + j <= 3 ? K.sea4 : null), { edge: 0.8 });
  },
  duster(P, K) {
    P.stick(9.6, 9.4, 13.4, 14.2, (X, Y) => ((X + Y) & 1 ? K.wood2 : K.wood3), 1);
    const cols = [K.lav1, K.rose1, K.butter1, K.sea4, K.rose1, K.lav1];
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI * 0.95 + i * 0.36, ex = 8.5 + Math.cos(a) * 5.6, ey = 7.8 + Math.sin(a) * 5.6;
      P.stick(8.5 + Math.cos(a) * 1.4, 7.8 + Math.sin(a) * 1.4, ex, ey, cols[i], 1.35, { edge: 0.7 });
    }
    P.orb(9.2, 8.8, 1.8, 1.8, K.coral2, { amt: 0 });
  },
  hand(P, K) {
    P.map(1, 1, [
      '.....##.......',
      '....####......',
      '....####......',
      '....####.##...',
      '....#######.#.',
      '....#########.',
      '.##.#########.',
      '.#############',
      '..############',
      '..###########.',
      '...##########.',
      '....########..',
    ], { '#': K.coral0 });
    P.px(9, 5, dk(K.coral0, 0.3)); P.px(9, 6, dk(K.coral0, 0.25)); P.px(12, 5, dk(K.coral0, 0.3)); P.px(12, 6, dk(K.coral0, 0.25));
    P.px(4, 8, dk(K.coral0, 0.3)); P.px(5, 9, dk(K.coral0, 0.25));
    P.shape(5, 13, 8, 2, () => K.sea3);
  },
  paint(P, K) {
    P.shape(1, 1, 11, 6, () => K.coral1);
    P.shape(12, 3, 2, 6, () => K.grey1); P.shape(7, 7, 7, 2, () => K.grey1);
    P.shape(7, 9, 2, 6, () => K.wood2);
  },
  cat(P, K) {
    P.map(1, 2, [
      '.#..........#.',
      '.##........##.',
      '.###......###.',
      '##############',
      '##############',
      '##############',
      '##############',
      '##############',
      '.############.',
      '..##########..',
      '...########...',
    ], { '#': K.butter2 });
    P.px(2, 4, K.rose1); P.px(13, 4, K.rose1);
    P.px(6, 6, K.butter3); P.px(7, 6, K.butter3); P.px(8, 6, K.butter3); P.px(9, 6, K.butter3); P.px(7, 7, K.butter3);
    P.rect(4, 9, 2, 2, INK); P.rect(10, 9, 2, 2, INK); P.px(4, 9, WHITE); P.px(10, 9, WHITE);
    P.px(7, 11, K.rose2); P.px(8, 11, K.rose2); P.px(7, 12, K.ink2); P.px(8, 12, K.ink2);
    P.px(2, 11, K.butter0); P.px(13, 11, K.butter0);
  },
  guest(P, K) {
    P.orb(8, 15.2, 6, 5.6, (X, Y) => (Y > 14 ? null : K.sea3), { dith: 0.1 });
    P.orb(8, 6.4, 3.6, 3.8, K.coral0);
    P.shape(4, 1, 8, 4, (X, Y, i, j) => (j === 0 && (i === 0 || i === 7) ? null : j === 3 && i > 1 && i < 6 ? null : K.wood3));
  },
  sparkles(P, K) {
    P.map(1, 1, ['.....#.....', '.....#.....', '....#o#....', '....#o#....', '...#ooo#...', '##ooooWoo##', '...#ooo#...', '....#o#....', '....#o#....', '.....#.....', '.....#.....'], { '#': K.butter2, o: K.butter1, W: WHITE }, { edge: 0.5, amt: 0 });
    P.px(6, 5, K.butter0); P.px(5, 6, K.butter0); P.px(6, 7, K.butter0); P.px(7, 6, K.butter0);
    P.map(10, 9, ['..#..', '..#..', '##o##', '..#..', '..#..'], { '#': K.sea4, o: WHITE }, { edge: 0.4, amt: 0 });
    P.map(1, 12, ['.#.', '#o#', '.#.'], { '#': K.butter1, o: WHITE }, { edge: 0.3, amt: 0 });
  },
  jar(P, K) {
    P.shape(3, 1, 10, 2, () => K.coral2);
    P.shape(2, 3, 12, 12, (X, Y, i, j) => ((i === 0 || i === 11) && (j === 11) ? null : j < 1 ? K.sea4 : K.sea5), { edge: 0.6, amt: 0.03 });
    for (const [cx, cy] of [[5, 12.6], [8, 12.6], [11, 12.6], [6.5, 10.2], [9.5, 10.2], [8, 7.8]]) P.orb(cx, cy, 1.9, 1.9, (X, Y, nx, ny, t) => (t > 0.7 ? K.butter3 : K.butter1), { amt: 0, dith: 0 });
    P.rect(3, 4, 1, 5, WHITE); P.px(4, 4, WHITE);
  },
  crate(P, K) {
    P.stick(11.2, 1.6, 9.6, 7, woodStick(K), 0.9);
    P.shape(2, 4, 6, 4, (X, Y, i, j) => (j < 2 ? K.butter1 : K.mint2));
    P.shape(1, 7, 14, 8, (X, Y, i, j) => (j === 3 ? K.wood2 : i < 2 || i > 11 ? K.wood2 : K.wood1));
    P.px(1, 8, K.wood3); P.px(14, 8, K.wood3); P.px(1, 13, K.wood3); P.px(14, 13, K.wood3);
    P.shape(5, 9, 6, 4, () => K.paper, { edge: 0.5 }); P.orb(8, 11, 1.6, 1.6, K.butter2, { amt: 0 });
  },
  // pokal för Game Center-raden (1.1): skål i smörgult med handtag, fot och träsockel
  trophy(P, K) {
    P.shape(0, 2, 4, 6, (X, Y) => { const d = Math.hypot(X + 0.5 - 3.4, Y + 0.5 - 4.6); return d >= 1.5 && d <= 2.9 && X < 3 ? K.butter2 : null; }, { edge: 0.6 });
    P.shape(12, 2, 4, 6, (X, Y) => { const d = Math.hypot(X + 0.5 - 12.6, Y + 0.5 - 4.6); return d >= 1.5 && d <= 2.9 && X > 12 ? K.butter2 : null; }, { edge: 0.6 });
    P.poly([[2.6, 1], [13.4, 1], [12.8, 5.4], [10.6, 8.8], [5.4, 8.8], [3.2, 5.4]], (X) => (X < 6 ? K.butter1 : X > 10 ? dk(K.butter2, 0.1) : K.butter2));
    P.shape(3, 1, 10, 1, () => K.butter0, { edge: 0, amt: 0 });
    P.shape(7, 9, 2, 3, () => K.butter3, { edge: 0.4 });
    P.shape(5, 11, 6, 1, () => K.butter2, { edge: 0.4, amt: 0 });
    P.shape(3, 12, 10, 3, () => K.wood2);
    P.px(5, 3, WHITE); P.px(5, 4, K.butter0); P.px(6, 3, K.butter0);
  },
  palette(P, K) {
    P.orb(8, 8.4, 7.4, 6.4, (X, Y) => (Math.hypot(X + 0.5 - 11.2, Y + 0.5 - 11.6) < 1.6 || (X >= 14 && Y >= 9 && Y <= 10) ? null : K.wood0), { dith: 0.1 });
    for (const [x, y, c] of [[4.5, 7, K.coral2], [7.5, 4.5, K.sea3], [11.2, 5.4, K.mint2], [4.8, 10.8, K.butter2], [8, 12.4, K.lav2]]) P.orb(x, y, 1.6, 1.6, c, { amt: 0 });
  },
};

const OFF = new Set(['bell_off', 'music_off', 'sound_off']);
export function paintIcon(name, K) {
  const f = ICON_ART[name]; if (!f) return null;
  const P = new IP(); P.seed = (name.length * 7 + name.charCodeAt(0)) | 0;
  f(P, K);
  P.outline();
  if (OFF.has(name)) slash(P, K);
  return P.flush();
}
