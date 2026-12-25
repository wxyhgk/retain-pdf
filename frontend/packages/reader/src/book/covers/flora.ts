// 花木：折枝、盆景、园子里的。
import { beads, dot, petal, ribbon } from "../folio/stamping.js";
import {
  CLOTH, COPPER, PALE, PI, RED, TAU, above, at, below, blade, both, box, brush, cos, cover, dice, disc, fill, line, lotus, max, min,
  oval, plum, pol, range, rect, ring, sin, smooth, spin, taper, trace, within, type Pt, type X,
} from "./strokes.js";
import type { Cover } from "./types.js";

/** 松针一簇，像把打开的扇子。 */
const pineTuft = (x: X, r: number, w: number, from = PI, to = TAU) => range(17).forEach((i) => { const a = from + ((to - from) * i) / 16; ribbon(x, [pol(r * 0.08, a), pol(r * 0.6, a), pol(r, a)], (t: number) => w * (1 - 0.7 * t)); });
const chrys = (x: X, r: number, w: number, clear: (d: () => void) => void) => {
  for (const [n, a, b, wd] of [[26, 0.5, 1, 0.13], [20, 0.34, 0.76, 0.12], [14, 0.18, 0.52, 0.11], [8, 0.02, 0.28, 0.1]]) spin(x, n, () => { clear(() => { petal(x, 0, r * a, r * b, r * wd * 1.25); x.fill(); }); petal(x, 0, r * a, r * b, r * wd * 1.25); x.lineWidth = w; x.stroke(); line(x, [[r * (a + (b - a) * 0.35), 0], [r * (a + (b - a) * 0.8), 0]], w * 0.45); }, a * 3);
  disc(x, 0, 0, r * 0.045);
};
/** 荷叶，从上面看一个歪着的圆，叶脉往边上放射。 */
const lotusLeaf = (x: X, r: number, w: number, clear: (d: () => void) => void, squash = 0.42) => {
  const edge = range(48).map((i): Pt => { const a = (i / 48) * TAU; const q = r * (1 + 0.045 * sin(a * 9) + 0.03 * sin(a * 4 + 1)); return [q * cos(a), q * sin(a) * squash]; });
  clear(() => fill(x, edge));
  line(x, edge, w * 1.3, true);
  range(13).forEach((i) => { const a = (i / 13) * TAU + 0.2; ribbon(x, smooth([[0, 0], [r * 0.5 * cos(a), r * 0.46 * sin(a) * squash], [r * 0.9 * cos(a + 0.04), r * 0.9 * sin(a + 0.04) * squash]], 5), (t: number) => w * (0.9 - 0.6 * t)); });
  oval(x, 0, 0, r * 0.09, r * 0.09 * squash, w);
};
/** 芭蕉叶：一根主脉，两边斜着的细脉。 */
const banana = (x: X, l: number, wide: number, w: number, clear: (d: () => void) => void, bend = 0.25) => {
  const mid = (t: number): Pt => [l * t, -l * bend * sin(t * PI * 0.62)];
  const half = (t: number) => wide * sin(PI * min(1, t * 0.94 + 0.06)) ** 0.62 * (t < 0.12 ? t / 0.12 : 1);
  const side = (m: number) => range(41).map((i): Pt => { const t = i / 40; const [a, b] = mid(t); return [a, b + m * half(t)]; });
  clear(() => fill(x, [...side(-1), ...side(1).reverse()]));
  line(x, side(-1), w);
  line(x, side(1), w);
  ribbon(x, range(30).map((i) => mid(i / 29)), (t: number) => w * (2.4 - 1.8 * t));
  for (const m of [-1, 1]) range(26).forEach((i) => { const t = 0.08 + i * 0.034; const [a, b] = mid(t); const u = min(0.99, t + 0.07); const [c, d] = mid(u); line(x, [[a, b], [c, d + m * half(u) * 0.96]], w * 0.5); });
};

export const FLORA_COVERS: readonly Cover[] = [
  cover("ice-plum", "冰裂梅", CLOTH.azurite, ({ W, H, k }) => ({ x: 1.6 * k, y: 1.8 * k, w: W * 0.5, h: H - 3.6 * k, left: true }), ({ x, W, H, k, foil, clear }) => {
    // 冰裂：一条带子不停地对半裂开
    const [bx, bw] = [W * 0.64, W * 0.36];
    const rnd = dice(21);
    foil();
    const spots: Pt[] = [];
    within(x, rect(x, bx, 0, bw, H), () => {
      const crack = (poly: Pt[], depth: number) => {
        const area = Math.abs(poly.reduce((s, [a, b], i) => { const [c, d] = poly[(i + 1) % poly.length]; return s + a * d - b * c; }, 0)) / 2;
        if (depth > 8 || area < 2.6 * k * k * (0.6 + rnd())) { if (area > 1.6 * k * k && rnd() < 0.34) spots.push([poly.reduce((s, p) => s + p[0], 0) / poly.length, poly.reduce((s, p) => s + p[1], 0) / poly.length]); return; }
        const len = poly.map((p, i) => Math.hypot(p[0] - poly[(i + 1) % poly.length][0], p[1] - poly[(i + 1) % poly.length][1]));
        const i = len.indexOf(max(...len));
        const rest = range(poly.length).filter((q) => q !== i).sort((q, r) => len[r] - len[q]);
        const j = rest[0];
        const mid = (q: number, t: number): Pt => { const [a, b] = [poly[q], poly[(q + 1) % poly.length]]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
        const [p, q] = [mid(i, 0.36 + 0.28 * rnd()), mid(j, 0.36 + 0.28 * rnd())];
        line(x, [p, q], k * (0.035 + 0.05 * max(0, 1 - depth / 6)));
        const [lo, hi, a, b] = i < j ? [i, j, p, q] : [j, i, q, p];
        crack([a, ...poly.slice(lo + 1, hi + 1), b], depth + 1);
        crack([b, ...poly.slice(hi + 1), ...poly.slice(0, lo + 1), a], depth + 1);
      };
      crack([[bx, 0], [W, 0], [W, H], [bx, H]], 0);
      for (const [a, b] of spots) at(x, a, b, () => { const r = k * (0.5 + 0.35 * rnd()); clear(() => spin(x, 5, () => disc(x, 0, -r * 0.56, r * 0.5))); foil(); plum(x, r, 0.05 * k, rnd() * 3); });
    });
    line(x, [[bx, 0], [bx, H]], 0.11 * k);
    line(x, [[bx - 0.24 * k, 0], [bx - 0.24 * k, H]], 0.03 * k);
  }, { foil: PALE }),

  cover("ink-plum", "墨梅", CLOTH.ink, above(2, 1.9, 0.29, { left: true, top: true }), ({ x, W, H, foil, clear }) => {
    const s = min(W / 15.5, H / 24);
    foil();
    x.translate(W, H);
    const bough = (pts: Pt[], w: number) => brush(x, pts.map(([a, b]) => [a * s, b * s]), w * s, (t) => 1 - 0.8 * t, 8);
    bough([[0.4, -1.6], [-1.8, -2.9], [-3.2, -5.2], [-5.6, -6.2], [-7.4, -8.4], [-10.2, -9.5], [-12.6, -11.6]], 0.42);
    bough([[-3.2, -5.2], [-3.3, -7.8], [-2.2, -10.2], [-2.6, -12.4]], 0.2);
    bough([[-5.6, -6.2], [-8.4, -5.6], [-10.6, -4.2], [-12.4, -4]], 0.18);
    bough([[-7.4, -8.4], [-7.2, -10.4], [-6.2, -12]], 0.13);
    bough([[-1.8, -2.9], [-4.2, -2.7], [-6.4, -1.4]], 0.15);
    for (const [a, b, r, t] of [[-3.3, -7.4, 0.95, 0.3], [-6.3, -6.7, 1.1, 1], [-9.4, -9.2, 0.85, 2], [-2.4, -10.6, 0.7, 0.2], [-9.2, -5.1, 0.8, 1.4], [-4.7, -2.5, 0.72, 0.9], [-6.9, -10.9, 0.56, 0.1]]) at(x, a * s, b * s, () => {
      clear(() => spin(x, 5, () => disc(x, 0, -r * s * 0.56, r * s * 0.46), t));
      foil();
      plum(x, r * s, 0.055 * s, t);
    });
    for (const [a, b] of [[-12.5, -11.7], [-11.4, -10.6], [-2.7, -12.5], [-6.1, -12.2], [-12.5, -4.1], [-11.2, -4.3], [-6.5, -1.3], [-2, -9]]) { disc(x, a * s, b * s, 0.2 * s); disc(x, (a + 0.24) * s, (b + 0.2) * s, 0.11 * s); }
  }),

  cover("orchid", "幽兰", CLOTH.moss, ({ W, H, k }) => ({ x: W * 0.43, y: 1.9 * k, w: W * 0.57 - 1.6 * k, h: H * 0.29, top: true, left: true }), ({ x, W, H, k, foil, clear }) => {
    const s = min(W / 15.5, H / 22);
    foil();
    x.translate(W * 0.3, H - 1.6 * k);
    const blades: Pt[][] = [
      [[0, 0], [-0.6, -5], [-2.2, -9.5], [-5.2, -12.6]], [[0.2, 0], [1.2, -5.2], [3.6, -8.6], [7.6, -9.4], [9.8, -8]], [[-0.1, 0], [0.3, -6], [-0.3, -10.2], [0.5, -13.4]],
      [[0.3, 0], [2.6, -3.2], [6, -4.6], [9.2, -3.4]], [[-0.3, 0], [-1.8, -3.4], [-4.2, -5], [-6.2, -4]], [[0.1, 0], [1.8, -4.4], [3.2, -5.6], [5.6, -6.6]],
    ];
    blades.forEach((b, i) => { const pts = b.map(([p, q]) => [p * s, q * s] as Pt); const w = [0.34, 0.36, 0.3, 0.3, 0.26, 0.2][i] * s; const f = (t: number) => 0.25 + 0.75 * sin(PI * min(1, t * 0.9 + 0.05)) ** 0.8 * (0.72 + 0.28 * sin(t * 9 + i)); clear(() => brush(x, pts, w * 1.7, f)); foil(); brush(x, pts, w, f); });
    const flower = (px: number, py: number, r: number, t: number) => at(x, px * s, py * s, () => {
      for (const [a, l] of [[-1.55, 1], [-0.35, 1.05], [-2.8, 1.05], [0.75, 0.8], [2.4, 0.8]]) at(x, 0, 0, () => { petal(x, 0, 0.05 * r * s, r * l * s, r * 0.34 * s); x.lineWidth = 0.05 * s; x.stroke(); line(x, [[r * 0.2 * s, 0], [r * 0.7 * l * s, 0]], 0.025 * s); }, a);
      for (const a of [1.2, 1.57, 1.95]) dot(x, 0.16 * r * s * cos(a), 0.2 * r * s * sin(a), 0.05 * s);
    }, t);
    brush(x, [[0.1, 0], [1.2, -3.5], [2, -6.6], [4.3, -10]].map(([a, b]) => [a * s, b * s]), 0.09 * s, taper);
    flower(4.5, -10.2, 1.2, 0.2);
    flower(2.5, -7.9, 0.9, -0.7);
    for (let i = 0; i < 9; i++) line(x, [[(-3.4 + i * 0.9) * s, (0.35 + 0.12 * sin(i * 2)) * s], [(-2.2 + i * 0.9) * s, (0.35 + 0.12 * sin(i * 2 + 1)) * s]], 0.04 * s);
  }, { foil: PALE }),

  cover("bamboo", "竹影", CLOTH.pine, ({ W, H, k }) => ({ x: 1.7 * k, y: 1.8 * k, w: W * 0.5, h: H * 0.36, left: true, top: true }), ({ x, W, H, foil, blind, clear }) => {
    const s = min(W / 15.5, H / 20);
    const stalk = (px: number, w: number, first: number, step: number) => {
      let y = H + first * s;
      for (let i = 0; y > -step * s; i++) {
        const l = step * s * (1 + 0.06 * i);
        x.beginPath();
        x.moveTo(px - w / 2, y - 0.1 * s);
        x.quadraticCurveTo(px - w * 0.42, y - l / 2, px - w / 2, y - l + 0.1 * s);
        x.lineTo(px + w / 2, y - l + 0.1 * s);
        x.quadraticCurveTo(px + w * 0.42, y - l / 2, px + w / 2, y - 0.1 * s);
        x.closePath();
        x.fill();
        y -= l;
      }
    };
    blind();
    stalk(W * 0.93, 0.95 * s, 1.5, 4.2);
    stalk(W * 0.63, 0.5 * s, 2.4, 3.6);
    foil();
    stalk(W * 0.79, 0.62 * s, 0.4, 3.9);
    const tuft = (px: number, py: number, t: number, l: number) => at(x, px, py, () => { for (const [a, q] of [[0, 1], [0.34, 0.86], [-0.36, 0.9], [0.72, 0.62]]) at(x, 0, 0, () => { clear(() => blade(x, l * q * s, 0.42 * s)); foil(); blade(x, l * q * s, 0.3 * s); }, a); }, t);
    brush(x, [[W * 0.79, H * 0.44], [W * 0.68, H * 0.485], [W * 0.56, H * 0.5]], 0.09 * s, taper);
    brush(x, [[W * 0.79, H * 0.71], [W * 0.62, H * 0.66], [W * 0.46, H * 0.68]], 0.09 * s, taper);
    brush(x, [[W * 0.79, H * 0.25], [W * 0.88, H * 0.21], [W * 0.95, H * 0.21]], 0.08 * s, taper);
    tuft(W * 0.56, H * 0.5, 2.2, 3); tuft(W * 0.64, H * 0.49, 1.5, 2.8); tuft(W * 0.46, H * 0.68, 2.5, 3.3); tuft(W * 0.58, H * 0.667, 1.75, 3.2); tuft(W * 0.95, H * 0.21, 1.1, 2.4); tuft(W * 0.87, H * 0.215, 1.9, 2.4);
  }),

  cover("chrysanthemum", "东篱菊", CLOTH.ochre, above(1.9, 1.9, 0.3, { left: true, top: true }), ({ x, W, H, k, foil, blind, clear }) => {
    const r = min(W * 0.52, H * 0.4);
    foil();
    at(x, W - r * 0.5, H - r * 0.52, () => chrys(x, r, 0.055 * k, (d) => { clear(d); foil(); }));
    at(x, W * 0.2, H - r * 0.4, () => chrys(x, r * 0.34, 0.04 * k, (d) => { clear(d); foil(); }));
    blind();
    range(5).forEach((i) => line(x, [[0, H - (0.5 + i * 0.42) * k], [W, H - (0.5 + i * 0.42) * k]], 0.05 * k));
  }, { foil: RED }),

  cover("lotus-pond", "荷塘", CLOTH.night, above(2.1, 1.9, 0.27), ({ x, W, H, k, foil, blind, clear }) => {
    const s = min(W / 15.5, H / 22);
    blind();
    range(7).forEach((i) => line(x, [[W * (0.06 + 0.07 * (i % 3)), H * (0.8 + i * 0.026)], [W * (0.95 - 0.09 * ((i + 1) % 3)), H * (0.8 + i * 0.026)]], 0.07 * k));
    foil();
    const stem = (a: number, b: number, c: number, d: number, bend = 0.3) => brush(x, [[a, b], [(a + c) / 2 + bend * s, (b + d) / 2], [c, d]], 0.1 * s, () => 1);
    const [ax, ay] = [W * 0.6, H * 0.66];
    stem(W * 0.6, ay, W * 0.55, H * 0.92);
    stem(W * 0.27, H * 0.74, W * 0.32, H * 0.93, -0.4);
    stem(W * 0.83, H * 0.55, W * 0.78, H * 0.92, 0.5);
    at(x, W * 0.27, H * 0.74, () => lotusLeaf(x, 2.9 * s, 0.05 * s, clear, 0.38), -0.08);
    at(x, W * 0.79, H * 0.85, () => lotusLeaf(x, 2.6 * s, 0.045 * s, clear, 0.3), 0.05);
    at(x, W * 0.36, H * 0.92, () => lotusLeaf(x, 1.6 * s, 0.04 * s, clear, 0.26));
    at(x, ax, ay, () => lotus(x, 2.35 * s, 0.06 * s, (d) => { clear(d); foil(); }));
    at(x, W * 0.83, H * 0.55, () => { for (const a of [-0.26, 0.26, 0]) at(x, 0, 0, () => { clear(() => { petal(x, -PI / 2, 0, 1.75 * s, 0.75 * s); x.fill(); }); foil(); petal(x, -PI / 2, 0, 1.75 * s, 0.75 * s); x.lineWidth = 0.055 * s; x.stroke(); }, a); });
  }, { foil: PALE }),

  cover("pine-moon", "松月", CLOTH.raven, below(2, 1.8, 0.25), ({ x, W, H, k, foil, blind, clear }) => {
    const s = min(W / 15.5, H / 22);
    const [mx, my, r] = [W * 0.6, H * 0.31, 4.3 * s];
    foil();
    ring(x, mx, my, r, 0.06 * k);
    blind();
    disc(x, mx, my, r * 0.95);
    foil();
    const b = (pts: Pt[], w: number) => { const q = pts.map(([a, c]) => [mx + a * s, my + c * s] as Pt); clear(() => brush(x, q, (w + 0.16) * s, (t) => 1 - 0.7 * t)); foil(); brush(x, q, w * s, (t) => 1 - 0.75 * t); };
    b([[-mx / s, 4.6], [-6, 3.2], [-4.2, 3.4], [-2, 1.6], [0.6, 1.4], [2.8, -0.4]], 0.5);
    b([[-4.2, 3.4], [-3.4, 0.6], [-4.4, -1.6]], 0.24);
    b([[-2, 1.6], [0.4, 3], [2.4, 2.9]], 0.2);
    for (const [a, c, q] of [[-4.6, -1.7, 1.7], [-3.1, 0, 1.4], [-6.4, 2.7, 1.6], [2.9, -0.4, 1.7], [0.9, 1.2, 1.6], [2.6, 2.9, 1.5], [-1, 1.5, 1.3], [-5.4, -0.3, 1.2]]) at(x, mx + a * s, my + c * s, () => {
      clear(() => { x.beginPath(); x.arc(0, 0.05 * s, q * s, PI, TAU); x.fill(); });
      foil();
      pineTuft(x, q * s, 0.055 * s);
    });
  }),

  cover("pomegranate", "石榴", CLOTH.cinnabar, above(2.2, 2, 0.28), ({ x, W, H, foil, clear }) => {
    const s = min(W / 15.5, (H * 0.56) / 12);
    const r = 3.1 * s;
    foil();
    x.translate(W / 2, H * 0.71);
    both(x, () => {
      brush(x, [[0, r * 0.98], [-1.6 * s, r + 1.1 * s], [-4.6 * s, r + 0.7 * s], [-6 * s, -0.4 * s]], 0.14 * s, taper);
      for (const [a, b, t, l] of [[-2.4, 4.2, 2.6, 2.4], [-4.4, 3.8, 3.7, 2.3], [-5.5, 2.2, 2.3, 2], [-5.6, 1.6, 4.6, 2.1], [-6, -0.3, 4.2, 2.1], [-3.3, 4.3, 1.4, 1.6]]) at(x, a * s, b * s, () => { petal(x, 0, 0, l * s, 0.85 * s); x.lineWidth = 0.055 * s; x.stroke(); line(x, [[0, 0], [l * 0.82 * s, 0]], 0.03 * s); }, t);
    });
    // 果：裂开一道口，里面是籽
    const body = smooth([[0, -r * 0.92], [r * 0.4, -r * 0.93], [r * 0.92, -r * 0.42], [r * 0.95, r * 0.25], [r * 0.5, r * 0.86], [0, r], [-r * 0.5, r * 0.86], [-r * 0.95, r * 0.25], [-r * 0.92, -r * 0.42], [-r * 0.4, -r * 0.93]], 10, true);
    clear(() => fill(x, body));
    foil();
    line(x, body, 0.09 * s, true);
    for (const a of [-0.5, -0.25, 0, 0.25, 0.5]) at(x, 0, -r * 0.88, () => { petal(x, -PI / 2, 0, r * 0.42, r * 0.17); x.lineWidth = 0.06 * s; x.stroke(); }, a);
    const slit = smooth([[0, -r * 0.62], [r * 0.4, -r * 0.2], [r * 0.34, r * 0.4], [0, r * 0.7], [-r * 0.34, r * 0.4], [-r * 0.4, -r * 0.2]], 10, true);
    line(x, slit, 0.06 * s, true);
    within(x, () => trace(x, slit, true), () => { const q = r * 0.115; for (let j = -7; j < 8; j++) for (let i = -4; i < 5; i++) oval(x, (i + (j % 2 ? 0.5 : 0)) * q * 1.75, j * q * 1.55, q * 0.62, q * 0.78, 0); });
    for (const m of [-1, 1]) brush(x, [[m * r * 0.55, -r * 0.6], [m * r * 0.76, 0], [m * r * 0.55, r * 0.58]], 0.045 * s);
  }),

  cover("peony", "国色", CLOTH.plum, ({ W, H, k }) => ({ x: 2 * k, y: H * 0.64, w: W - 4 * k, h: H * 0.28 }), ({ x, W, H, k, foil, clear }) => {
    const r = min(W * 0.3, H * 0.205);
    const w = 0.055 * k;
    x.translate(W / 2, H * 0.335);
    foil();
    // 衬在后面的叶子，三裂的
    for (const a of [0.35, 1.2, 1.95, 2.8, 3.75, 4.71, 5.65]) at(x, 0, 0, () => { x.translate(r * 0.86, 0); for (const [t, l] of [[0, 0.62], [0.62, 0.42], [-0.62, 0.42]]) at(x, 0, 0, () => { petal(x, 0, 0, r * l, r * 0.2); x.lineWidth = w; x.stroke(); line(x, [[0, 0], [r * l * 0.8, 0]], w * 0.5); }, t); }, a);
    // 花瓣一层压一层，边上起皱
    const rnd = dice(5);
    for (const [n, d, q] of [[8, 0.56, 0.46], [7, 0.42, 0.4], [6, 0.27, 0.34], [4, 0.13, 0.26]]) spin(x, n, () => {
      const wob = rnd() * 6;
      const e = range(25).map((i): Pt => { const a = -PI * 0.62 + (PI * 1.24 * i) / 24; const f = r * q * (1 + 0.055 * sin(i * 1.55 + wob) + 0.05 * sin(i * 0.7)); return [r * d + f * cos(a), f * sin(a) * 0.94]; });
      const shapeOf = [[0, 0] as Pt, ...e];
      clear(() => fill(x, shapeOf));
      foil();
      line(x, e, w);
      for (const a of [-0.34, -0.12, 0.12, 0.34]) line(x, [[r * (d + q * 0.45) * cos(a * 0.6), r * (d + q * 0.45) * sin(a * 0.6)], [r * (d + q * 0.8) * cos(a * 0.8), r * (d + q * 0.8) * sin(a * 0.8)]], w * 0.45);
    }, n * 0.31);
    clear(() => disc(x, 0, 0, r * 0.13));
    foil();
    beads(x, 11, r * 0.1, r * 0.02);
    beads(x, 5, r * 0.045, r * 0.02);
  }, { foil: PALE }),

  cover("lingzhi", "灵芝", CLOTH.sandal, ({ W, H, k }) => ({ x: 1.6 * k, y: 1.8 * k, w: W * 0.47, h: H - 3.6 * k, left: true }), ({ x, W, H, foil, clear }) => {
    const s = min(W / 17.5, H / 20);
    foil();
    x.translate(W * 0.82, H);
    const cap = (px: number, py: number, r: number, t: number) => at(x, px * s, py * s, () => {
      const rim = (q: number): Pt[] => smooth([[0, -0.62], [0.55, -0.74], [1, -0.4], [0.94, 0.02], [0.5, 0.12], [0.16, -0.06], [0, 0.1], [-0.16, -0.06], [-0.5, 0.12], [-0.94, 0.02], [-1, -0.4], [-0.55, -0.74]].map(([a, b]) => [a * r * q * s, (b * q - (1 - q) * 0.28) * r * s] as Pt), 8, true);
      clear(() => fill(x, rim(1)));
      foil();
      [1, 0.86, 0.68, 0.48, 0.28].forEach((q, i) => line(x, rim(q), (i ? 0.045 : 0.1) * s, true));
    }, t);
    const stem = (p: Pt[], w: number) => { const q = p.map(([a, b]) => [a * s, b * s] as Pt); brush(x, q, w * s, (t) => 1 - 0.45 * t); };
    stem([[0.4, 0.2], [0.2, -4], [-0.6, -7.6], [0.2, -11.6]], 0.42);
    stem([[0.2, -4], [-1.7, -5.4], [-2.3, -7.2]], 0.24);
    stem([[-0.4, -7], [1, -7.8], [1.5, -9]], 0.2);
    stem([[0.4, -1.6], [1.2, -3], [1.3, -4.2]], 0.2);
    cap(0.2, -11.6, 2.5, 0.05);
    cap(-2.3, -7.1, 1.45, -0.2);
    cap(1.5, -8.8, 1.05, 0.25);
    cap(1.3, -4.1, 1.15, 0.2);
    for (const [a, b] of [[-0.5, 1], [-0.25, 1.6], [0.35, 1.3], [0.62, 0.9]]) at(x, 0, 0, () => blade(x, 2.6 * b * s, 0.14 * s), -PI / 2 + a);
  }, { foil: COPPER }),

  cover("banana-leaf", "蕉窗", CLOTH.forest, below(1.8, 1.7, 0.255, { left: true }), ({ x, W, H, k, foil, blind, clear }) => {
    const l = Math.hypot(W, H) * 0.56;
    blind();
    range(3).forEach((i) => box(x, 0.9 * k + i * 0.22 * k, 0.9 * k + i * 0.22 * k, W - (1.8 + i * 0.44) * k, H * 0.6 - i * 0.44 * k, 0.05 * k));
    foil();
    within(x, rect(x, 0, 0, W, H * 0.62), () => {
      const g = (d: () => void) => { clear(d); foil(); };
      at(x, W * 1.02, H * 0.72, () => banana(x, l * 1.02, l * 0.13, 0.05 * k, g, 0.12), PI * 1.34);
      at(x, W * 1.02, H * 0.72, () => banana(x, l * 0.92, l * 0.12, 0.05 * k, g, -0.2), PI * 1.13);
      at(x, W * 1.0, H * 0.72, () => banana(x, l * 0.7, l * 0.12, 0.05 * k, g, 0.16), PI * 1.5);
    });
  }),

  cover("willow", "柳燕", CLOTH.slate, ({ W, H, k }) => ({ x: 1.8 * k, y: H * 0.52, w: W * 0.5, h: H * 0.48 - 1.8 * k, left: true }), ({ x, W, H, foil, clear }) => {
    const rnd = dice(12);
    const s = min(W / 15.5, H / 22);
    foil();
    range(9).forEach((i) => {
      const px = W * (0.34 + 0.082 * i);
      const l = H * (0.2 + 0.66 * (i / 9) ** 1.8 + 0.08 * rnd());
      const sway = (t: number): Pt => [px - 1.1 * s * t * t + 0.35 * s * sin(t * 5 + i), l * t];
      line(x, range(40).map((j) => sway(j / 39)), 0.035 * s);
      for (let j = 3; j * 0.62 * s < l; j++) { const [a, b] = sway((j * 0.62 * s) / l); at(x, a, b, () => blade(x, (0.95 + 0.4 * rnd()) * s, 0.17 * s), PI / 2 + (j % 2 ? 0.55 : -0.5)); }
    });
    // 燕子：剪尾、长翼
    const swallow = (px: number, py: number, q: number, t: number) => at(x, px, py, () => {
      const d = "M0-.1C.5-.16.8-.06 1.02.1 .86.14.72.2.5.24L.1.22C-.3.24-.8.4-1.5.36-1.1.24-.75.12-.5.04-.9-.06-1.3-.2-1.7-.5-1.1-.36-.6-.24-.2-.12-.1-.7.1-1.5.75-2.1.5-1.4.46-.7.42-.1Z M.1.2C0 .7-.1 1.2-.5 1.7-.5 1.1-.4.6-.16.2Z";
      const p = new Path2D(d);
      clear(() => at(x, 0, 0, () => { x.fill(p); x.lineWidth = 0.2; x.strokeStyle = "#000"; x.stroke(p); }, 0, q));
      foil();
      at(x, 0, 0, () => x.fill(p), 0, q);
    }, t);
    swallow(W * 0.24, H * 0.24, 0.95 * s, -0.25);
    swallow(W * 0.42, H * 0.38, 0.62 * s, 0.3);
  }, { foil: PALE }),
];
