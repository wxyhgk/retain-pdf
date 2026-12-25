// 器物、文房、游艺。
import { beads, circle, petal, ribbon, swirl } from "../folio/stamping.js";
import { pearl } from "./fauna.js";
import {
  CLOTH, COPPER, PALE, PI, RED, TAU, above, at, below, bloom, both, box, brush, cloud, cos, cover, curl, disc, fill, line, lotus, max, middle, min, ngon,
  oval, plum, pol, range, ring, ruyi, sin, smooth, spin, taper, trace, within, type Pt, type X,
} from "./strokes.js";
import type { Cover } from "./types.js";

type Clear = (d: () => void) => void;
const by = (s: number, pts: number[][]) => pts.map(([a, b]) => [a * s, b * s] as Pt);
/** 左右对称的瓶：给右半边的轮廓（从口到足）。 */
const vase = (x: X, s: number, half: number[][], w: number, clear: Clear, inside?: () => void) => {
  const r = smooth(by(s, half), 8);
  const all = [...r, ...r.map(([a, b]) => [-a, b] as Pt).reverse()];
  clear(() => fill(x, all));
  if (inside) within(x, () => trace(x, all, true), inside);
  line(x, all, w, true);
};
const tassel = (x: X, l: number, w: number) => {
  disc(x, 0, 0, l * 0.1);
  x.fillRect(-l * 0.09, l * 0.13, l * 0.18, l * 0.05);
  range(9).forEach((i) => line(x, [[(i - 4) * l * 0.018, l * 0.18], [(i - 4) * l * 0.035, l * (1 - 0.02 * (i % 2))]], w));
};

export const CRAFT_COVERS: readonly Cover[] = [
  cover("folding-fan", "折扇", CLOTH.ink, below(2.1, 1.8, 0.27), ({ x, W, H, k, foil, blind, clear }) => {
    const r = min(W * 0.43, H * 0.37);
    x.translate(W / 2, H * 0.08 + r * 1.02);
    const [a0, a1] = [PI + 0.24, TAU - 0.24];
    const [r0, n] = [r * 0.44, 16];
    foil();
    ring(x, 0, 0, r, 0.08 * k, a0, a1);
    ring(x, 0, 0, r * 0.97, 0.025 * k, a0, a1);
    ring(x, 0, 0, r0, 0.08 * k, a0, a1);
    // 扇面上一脉远山、一轮月
    within(x, () => { x.beginPath(); x.arc(0, 0, r * 0.97, a0, a1); x.arc(0, 0, r0, a1, a0, true); x.closePath(); }, () => {
      const hill = (q: number, h: number, f: number, o: number) => {
        const p = (d: number) => range(61).map((i): Pt => { const t = i / 60; return pol(r * (q + h * (0.5 + 0.32 * sin(t * f + o) + 0.18 * sin(t * f * 2.3 + o * 2)) - d), a0 + (a1 - a0) * t); });
        clear(() => fill(x, [...p(0), pol(r0, a1), pol(r0, (a0 + a1) / 2), pol(r0, a0)]));
        foil();
        line(x, p(0), 0.06 * k);
        for (const d of [0.025, 0.055, 0.09]) line(x, p(d), 0.022 * k);
      };
      hill(0.6, 0.3, 9, 0.6); hill(0.52, 0.26, 7, 2.4); hill(0.46, 0.18, 11, 4.4);
      const [mx, my] = pol(r * 0.84, PI * 1.7);
      ring(x, mx, my, r * 0.062, 0.05 * k);
    });
    blind();
    range(n + 1).forEach((i) => { const a = a0 + ((a1 - a0) * i) / n; line(x, [pol(r0, a), pol(r * 0.97, a)], 0.05 * k); });
    foil();
    range(n + 1).forEach((i) => { const a = a0 + ((a1 - a0) * i) / n; const e = i === 0 || i === n; ribbon(x, [pol(r * -0.06, a), pol(r * 0.2, a), pol(r0, a)], () => (e ? 0.2 : 0.075) * k); });
    for (const a of [a0, a1]) line(x, [pol(r0, a), pol(r, a)], 0.11 * k);
    circle(x, r * 0.03, 0.05 * k);
    line(x, smooth([[0, 0], [0.2 * k, r * 0.1], [-0.05 * k, r * 0.17]], 6), 0.04 * k);
    at(x, -0.05 * k, r * 0.19, () => tassel(x, min(1.9 * k, H * 0.1), 0.025 * k));
  }, { foil: PALE }),

  cover("round-fan", "团扇", CLOTH.wine, ({ W, H, k }) => { const r = min(W * 0.4, H * 0.34); return { x: W / 2 - r * 0.7, y: H * 0.38 - r * 0.62, w: r * 1.4, h: r * 0.92, most: 1.2 * k }; }, ({ x, W, H, k, foil }) => {
    const r = min(W * 0.4, H * 0.34);
    x.translate(W / 2, H * 0.38);
    foil();
    oval(x, 0, 0, r, r * 0.97, 0.15 * k);
    oval(x, 0, 0, r * 0.95, r * 0.92, 0.03 * k);
    // 柄
    const l = H * 0.62 - r - 1.3 * k;
    x.fillRect(-0.05 * k, r * 0.97, 0.1 * k, l);
    line(x, smooth(by(1, [[-0.16 * k, r * 0.98], [-0.2 * k, r * 0.98 + l * 0.3], [-0.12 * k, r * 0.98 + l * 0.6], [-0.2 * k, r * 0.98 + l * 0.94], [0, r * 0.98 + l]]), 8), 0.05 * k);
    line(x, smooth(by(1, [[0.16 * k, r * 0.98], [0.2 * k, r * 0.98 + l * 0.3], [0.12 * k, r * 0.98 + l * 0.6], [0.2 * k, r * 0.98 + l * 0.94], [0, r * 0.98 + l]]), 8), 0.05 * k);
    at(x, 0, r * 0.985, () => ruyi(x, r * 0.16, 0.055 * k), 0);
    // 下半边一丛兰草，跟着圆边弯
    within(x, () => { x.beginPath(); x.ellipse(0, 0, r * 0.95, r * 0.92, 0, 0, TAU); }, () => {
      for (const [a, b, c, d, w] of [[-0.35, 0.55, -0.72, 0.5, 0.1], [-0.36, 0.52, -0.9, 0.36, 0.09], [-0.12, 0.62, 0.2, 0.56, 0.1], [-0.05, 0.66, 0.5, 0.62, 0.08], [-0.45, 0.7, -0.85, 0.7, 0.07]]) brush(x, by(r, [[-0.24, 0.93], [a, b], [c, d]]), w * k * 1.2);
      at(x, r * 0.5, r * 0.61, () => { bloom(x, 5, 0.03 * r, r * 0.09, r * 0.05, 0); });
      at(x, -r * 0.7, r * 0.42, () => { bloom(x, 5, 0.03 * r, r * 0.075, r * 0.04, 0); });
    });
  }, { foil: RED }),

  cover("gourd", "葫芦", CLOTH.forest, ({ W, H, k }) => ({ x: 1.8 * k, y: 1.8 * k, w: W * 0.445, h: H - 3.6 * k, left: true }), ({ x, W, H, foil, clear }) => {
    const s = min(W / 15.5, H / 19);
    const g: Clear = (d) => { clear(d); foil(); };
    x.translate(W * 0.78, 2.4 * s);
    foil();
    const twig = by(s, [[-3.4, -0.3], [-1.6, 1], [0.4, 0.9], [2.6, 2.2], [4.4, 1.6]]);
    brush(x, twig, 0.16 * s, () => 1);
    const gourd = (px: number, py: number, q: number, t: number) => at(x, px * s, py * s, () => {
      vase(x, q * s, [[0.04, 0], [0.1, 0.35], [0.62, 0.85], [0.72, 1.4], [0.4, 1.95], [0.52, 2.35], [1.2, 3], [1.28, 3.8], [0.8, 4.5], [0, 4.72]], 0.07 * s, g, () => {
        for (const m of [0.3, 0.62]) for (const n of [-1, 1]) line(x, smooth(by(q * s, [[n * 0.02, 0.2], [n * 0.72 * m, 1.35], [n * 0.4 * m, 1.98], [n * 1.28 * m, 3.5], [0, 4.72]]), 8), 0.03 * s);
        line(x, by(q * s, [[0, 0.2], [0, 4.7]]), 0.03 * s);
      });
      brush(x, by(q * s, [[-0.44, 1.9], [0, 2.1], [0.44, 1.9]]), 0.16 * s);
      brush(x, by(q * s, [[-0.44, 2.08], [0, 2.28], [0.44, 2.08]]), 0.1 * s);
    }, t);
    brush(x, by(s, [[0.4, 0.9], [0.35, 2.2], [0.1, 3.4]]), 0.09 * s, () => 1);
    brush(x, by(s, [[-1.9, 0.9], [-2.2, 1.9], [-2, 2.8]]), 0.08 * s, () => 1);
    gourd(0.1, 3.3, 1.75, 0.03);
    gourd(-2, 2.7, 0.72, -0.08);
    const lf = (a: number, b: number, r: number, t: number) => at(x, a * s, b * s, () => { const p = smooth(by(r * s, [[0, 0], [0.5, -0.7], [1.1, -0.62], [1.5, 0], [1.1, 0.62], [0.5, 0.7]]), 8, true); g(() => fill(x, p)); line(x, p, 0.06 * s, true); for (const v of [-0.55, 0, 0.55]) line(x, by(r * s, [[0, 0], [1.25 * cos(v), 0.8 * sin(v)]]), 0.03 * s); }, t);
    lf(1.4, 1.4, 1.15, 1.2); lf(-0.7, 0.9, 1.05, -1.9); lf(3, 2.1, 0.9, 1.9);
    curl(x, 2.4 * s, 3.4 * s, 0.6 * s, -PI / 2, 2, 1, 0.06 * s);
  }),

  cover("antiques-shelf", "博古", CLOTH.sandal, below(2, 1.7, 0.27), ({ x, W, H, k, foil, clear }) => {
    // 多宝格，每格一样东西
    const g: Clear = (d) => { clear(d); foil(); };
    const [a, b, w, h] = [1.4 * k, 1.4 * k, W - 2.8 * k, H * 0.56];
    foil();
    box(x, a, b, w, h, 0.13 * k);
    const wall = (p: number[], lw = 0.09) => line(x, [[a + p[0] * w, b + p[1] * h], [a + p[2] * w, b + p[3] * h]], lw * k);
    wall([0.36, 0, 0.36, 0.62]); wall([0, 0.4, 0.36, 0.4]); wall([0.36, 0.3, 0.74, 0.3]); wall([0.74, 0, 0.74, 0.72]); wall([0, 0.62, 0.55, 0.62]); wall([0.55, 0.62, 0.55, 1]); wall([0.55, 0.72, 1, 0.72]); wall([0.74, 0.36, 1, 0.36]);
    const q = min(w * 0.19, h * 0.17);
    const put = (px: number, py: number, d: () => void) => at(x, a + px * w, b + py * h - 0.07 * k, d);
    const lw = 0.055 * k;
    put(0.18, 0.4, () => vase(x, q, [[0.2, -1.85], [0.26, -1.75], [0.12, -1.55], [0.13, -1.15], [0.56, -0.75], [0.6, -0.4], [0.3, 0], [0, 0]], lw, g, () => { for (const y of [-1.2, -0.72, -0.2]) line(x, by(q, [[-1, y], [1, y]]), lw * 0.6); }));
    put(0.18, 0.62, () => { for (const [y, l] of [[-0.12, 1], [-0.36, 0.92], [-0.6, 0.98], [-0.84, 0.8]]) box(x, -l * q * 0.7, (y - 0.12) * q, l * q * 1.4, 0.24 * q, lw * 0.8); });
    put(0.55, 0.3, () => { vase(x, q, [[0.7, -0.62], [0.62, -0.3], [0.28, -0.08], [0.24, 0], [0, 0]], lw, g); for (const [m, r] of [[-0.3, 0.2], [0, 0.24], [0.3, 0.2]]) ring(x, m * q, -0.76 * q, r * q, lw * 0.8, PI, TAU); });
    put(0.55, 0.62, () => { vase(x, q * 1.05, [[0.32, -1.2], [0.36, -1.12], [0.3, -0.96], [0.68, -0.62], [0.5, -0.12], [0.36, 0], [0, 0]], lw, g); brush(x, by(q, [[0.05, -1.2], [-0.05, -1.65], [0.3, -2]]), lw * 1.8, taper); brush(x, by(q, [[0, -1.5], [-0.3, -1.75]]), lw * 1.4, taper); for (const [m, n] of [[0.3, -2], [-0.32, -1.78], [0.08, -1.74]]) at(x, m * q, n * q, () => plum(x, 0.16 * q, lw * 0.5)); });
    put(0.87, 0.36, () => { ring(x, 0, -0.98 * q, 0.62 * q, lw * 1.2); ring(x, 0, -0.98 * q, 0.2 * q, lw); beads(x, 1, 0, 0); x.save(); x.translate(0, -0.98 * q); beads(x, 14, 0.41 * q, 0.04 * q); x.restore(); line(x, by(q, [[-0.5, 0], [-0.32, -0.42], [0.32, -0.42], [0.5, 0]]), lw * 1.2, true); });
    put(0.87, 0.72, () => { // 香炉
      vase(x, q, [[0.5, -0.8], [0.52, -0.7], [0.42, -0.62], [0.68, -0.4], [0.5, -0.16], [0, -0.12]], lw, g); for (const m of [-1, 1]) line(x, by(q, [[m * 0.42, -0.18], [m * 0.46, 0]]), lw * 1.6); ribbon(x, smooth(by(q, [[0, -0.85], [0.14, -1.1], [-0.1, -1.4], [0.08, -1.75]]), 8), (t: number) => lw * (1.2 - t)); });
    put(0.27, 1, () => { at(x, 0, 0, () => { line(x, by(q, [[-1.05, 0], [-0.9, -0.2], [0.9, -0.2], [1.05, 0]]), lw, true); const p = smooth(by(q, [[-0.7, -0.2], [-0.75, -0.7], [-0.4, -0.75], [-0.25, -1.2], [0.05, -1.35], [0.2, -0.95], [0.5, -0.9], [0.62, -0.5], [0.75, -0.2]]), 5); line(x, p, lw * 1.2); for (const [c, d, r] of [[-0.35, -0.5, 0.1], [0.05, -0.85, 0.09], [0.3, -0.5, 0.12]]) oval(x, c * q, d * q, r * q, r * q * 1.3, lw * 0.8, 0.3); }); });
    put(0.77, 1, () => { for (const [m, r] of [[-0.42, 0.16], [0, 0.2], [0.42, 0.16]]) { ring(x, m * q, -0.24 * q - r * q * 0.5, r * q, lw); } line(x, by(q, [[-0.8, -0.14], [-0.6, 0], [0.6, 0], [0.8, -0.14]]), lw * 1.2, true); });
  }, { foil: COPPER }),

  cover("guqin", "古琴", CLOTH.rosewood, ({ W, H, k }) => ({ x: 1.8 * k, y: 1.8 * k, w: W * 0.5, h: H - 3.6 * k, left: true }), ({ x, W, H, k, foil, blind }) => {
    const l = H - 2.6 * k;
    const w = min(W * 0.17, l * 0.17);
    x.translate(W * 0.79, 1.3 * k);
    const half: number[][] = [[0.36, 0], [0.42, 0.012], [0.43, 0.06], [0.5, 0.11], [0.5, 0.24], [0.44, 0.275], [0.42, 0.33], [0.47, 0.37], [0.44, 0.6], [0.39, 0.72], [0.34, 0.745], [0.34, 0.8], [0.38, 0.825], [0.35, 0.985], [0.3, 1]];
    const side = (m: number, q = 1) => smooth(half.map(([a, b]) => [m * a * w * q, (0.5 + (b - 0.5) * q) * l] as Pt), 6);
    blind();
    fill(x, [...side(1, 1.03), ...side(-1, 1.03).reverse()]);
    foil();
    line(x, [...side(1), ...side(-1).reverse()], 0.09 * k, true);
    range(7).forEach((i) => line(x, [[(i - 3) * w * 0.1, l * 0.075], [(i - 3) * w * 0.082, l * 0.97]], (0.05 - i * 0.004) * k));
    line(x, [[-w * 0.4, l * 0.075], [w * 0.4, l * 0.075]], 0.12 * k);
    line(x, [[-w * 0.36, l * 0.965], [w * 0.36, l * 0.965]], 0.1 * k);
    // 十三徽，当中一颗最大
    [1 / 8, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 2 / 5, 1 / 2, 3 / 5, 2 / 3, 3 / 4, 4 / 5, 5 / 6, 7 / 8].forEach((t, i) => disc(x, w * 0.375 - (t > 0.7 ? w * 0.05 : 0), l * (0.075 + 0.89 * t), (i === 6 ? 0.13 : 0.085) * k));
  }),

  cover("lanterns", "灯笼", CLOTH.crimson, ({ W, H, k }) => ({ x: 2 * k, y: H * 0.61, w: W - 4 * k, h: H * 0.39 - 1.8 * k }), ({ x, W, H, foil, clear }) => {
    const g: Clear = (d) => { clear(d); foil(); };
    const s = min(W / 15.5, H / 22);
    foil();
    const lamp = (px: number, py: number, r: number) => {
      line(x, [[px, 0], [px, py - r * 0.95]], 0.05 * s);
      at(x, px, py, () => {
        g(() => oval(x, 0, 0, r, r * 0.8, 0));
        for (const q of [1, 0.78, 0.5, 0.2]) oval(x, 0, 0, r * q, r * 0.8, (q === 1 ? 0.08 : 0.04) * s);
        for (const m of [-1, 1]) { g(() => x.fillRect(-r * 0.44, m * r * 0.79 - r * 0.08, r * 0.88, r * 0.16)); x.fillRect(-r * 0.44, m * r * 0.79 - r * 0.08, r * 0.88, r * 0.16); }
        line(x, [[0, r * 0.87], [0, r * 1.15]], 0.05 * s);
        at(x, 0, r * 1.2, () => tassel(x, r * 0.95, 0.03 * s));
      });
    };
    lamp(W * 0.5, H * 0.29, 2.35 * s);
    lamp(W * 0.2, H * 0.17, 1.45 * s);
    lamp(W * 0.8, H * 0.21, 1.6 * s);
  }, { foil: RED }),

  cover("incense", "香篆", CLOTH.night, ({ W, H, k }) => ({ x: 1.8 * k, y: 1.9 * k, w: W * 0.47, h: H * 0.55, left: true, top: true }), ({ x, W, H, k, foil, clear }) => {
    const g: Clear = (d) => { clear(d); foil(); };
    const s = min(W / 15.5, H / 21);
    x.translate(W * 0.73, H - 1.9 * k);
    foil();
    // 一缕烟：几根并着的线，越往上散得越开
    const l = H * 0.68;
    range(9).forEach((i) => ribbon(x, range(70).map((j): Pt => { const t = (j / 69) * (0.86 + 0.14 * sin(i * 2.4)); const u = (i - 4) / 4; return [s * (1.1 * sin(t * 7.2 + 0.4) * t ** 0.8 * (1 + 0.25 * u) + u * (0.05 + 1.5 * t * t) * (0.35 + 0.65 * sin(t * 5.6 + 0.8) ** 2)), -3.3 * s - l * t * (0.92 + 0.02 * u)]; }), (t: number) => 0.055 * s * (1 - 0.72 * t)));
    vase(x, 1.7 * s, [[0.92, -1.42], [0.98, -1.3], [0.78, -1.18], [1.12, -0.86], [0.86, -0.4], [0.3, -0.26], [0, -0.26]], 0.075 * s, g, () => { for (const y of [-1.0, -0.62]) line(x, by(1.7 * s, [[-1.3, y], [1.3, y]]), 0.035 * s); range(9).forEach((i) => ring(x, (i - 4) * 0.27 * 1.7 * s, -0.81 * 1.7 * s, 0.1 * 1.7 * s, 0.035 * s)); });
    for (const m of [-1, 1]) { brush(x, by(1.7 * s, [[m * 0.62, -0.36], [m * 0.76, -0.16], [m * 0.7, 0]]), 0.26 * s, (t) => 1 - 0.4 * t); line(x, smooth(by(1.7 * s, [[m * 0.95, -1.35], [m * 1.32, -1.6], [m * 1.4, -1.2], [m * 1.1, -0.95]]), 6), 0.09 * s); }
    line(x, [[-2.9 * s, 0.05 * s], [2.9 * s, 0.05 * s]], 0.09 * s);
    line(x, [[-2.4 * s, 0.3 * s], [2.4 * s, 0.3 * s]], 0.035 * s);
  }, { foil: PALE }),

  cover("tangram", "七巧板", CLOTH.azurite, below(2, 1.8, 0.28), ({ x, W, H, k, foil }) => {
    // 七块拼成的一只鹤似的鸟，边上留缝
    const s = min(W * 0.105, H * 0.072);
    const r2 = Math.SQRT2;
    x.translate(W * 0.5, H * 0.345);
    foil();
    const piece = (pts: number[][], full: number) => {
      const c = [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
      const q = pts.map(([a, b]) => { const d = Math.hypot(a - c[0], b - c[1]); const m = 1 - 0.09 / d; return [(c[0] + (a - c[0]) * m) * s, (c[1] + (b - c[1]) * m) * s] as Pt; });
      x.lineJoin = "miter";
      if (full === 1) fill(x, q); else { line(x, q, 0.065 * k, true); if (full === 2) within(x, () => trace(x, q, true), () => range(40).forEach((i) => line(x, [[(i - 20) * 0.26 * s - 6 * s, -6 * s], [(i - 20) * 0.26 * s + 6 * s, 6 * s]], 0.03 * k))); }
    };
    // 原来的正方形：4 × 4，斜着放
    at(x, 0, 0, () => {
      piece([[-2, -2], [2, -2], [0, 0]], 2);
      piece([[-2, -2], [0, 0], [-2, 2]], 0);
      piece([[2, -2], [2, 0], [1, -1]], 1);
      piece([[1, -1], [2, 0], [1, 1], [0, 0]], 0);
      piece([[0, 0], [1, 1], [-1, 1]], 1);
      piece([[-2, 2], [-1, 1], [1, 1], [0, 2]], 2);
      piece([[2, 0], [2, 2], [0, 2]], 0);
    }, PI / 4, 1.15);
    void r2;
    ring(x, 0, 0, s * 3.85, 0.035 * k);
  }, { foil: PALE }),

  cover("go-board", "弈", CLOTH.tea, ({ W, H, k }) => ({ x: 1.8 * k, y: 1.8 * k, w: W * 0.6, h: H * 0.32, left: true, top: true }), ({ x, W, H, k, foil, clear }) => {
    const s = min(W, H) / 11.5;
    // 棋盘只露右下一角
    const [ox, oy] = [W - 1.5 * k, H - 1.5 * k];
    const [nx, ny] = [Math.floor((ox + 0.2 * k) / s), Math.floor((H * 0.5) / s)];
    foil();
    range(nx + 1).forEach((i) => line(x, [[ox - i * s, oy], [ox - i * s, oy - ny * s - s * 0.4]], (i ? 0.04 : 0.1) * k));
    range(ny + 1).forEach((j) => line(x, [[ox, oy - j * s], [-0.1, oy - j * s]], (j ? 0.04 : 0.1) * k));
    for (const [i, j] of [[3, 3], [9, 3]]) if (i <= nx) disc(x, ox - i * s, oy - j * s, 0.11 * k);
    const stones = [[3, 3, 1], [2, 5, 0], [4, 2, 0], [5, 3, 1], [4, 4, 0], [3, 5, 1], [6, 2, 1], [5, 5, 0], [2, 2, 1], [7, 4, 0], [8, 2, 0], [3, 6, 0], [1, 4, 1]];
    for (const [i, j, b] of stones) if (i <= nx && j < ny) at(x, ox - i * s, oy - j * s, () => { clear(() => disc(x, 0, 0, s * 0.5)); foil(); if (b) disc(x, 0, 0, s * 0.45); else { circle(x, s * 0.44, 0.06 * k); ring(x, 0, 0, s * 0.31, 0.03 * k, PI * 1.05, PI * 1.5); } });
  }),

  cover("paper-cut", "窗花", CLOTH.cinnabar, above(2.2, 1.9, 0.25), ({ x, W, H, foil, clear }) => {
    // 六折剪出来的团花：满的金，镂空的缝
    const r = min(W * 0.38, H * 0.285);
    x.translate(W / 2, H * 0.65);
    foil();
    fill(x, range(180).map((i) => { const a = (i / 180) * TAU; return pol(r * (0.9 + 0.1 * cos(a * 18) * (0.4 + 0.6 * cos(a * 6) ** 2)), a); }));
    clear(() => {
      spin(x, 6, () => {
        both(x, () => {
          // 每一瓣：一对鸟似的弯月、一排月牙、一片叶
          petal(x, -PI / 2 + 0.3, r * 0.42, r * 0.8, r * 0.13); x.fill();
          petal(x, -PI / 2 + 0.13, r * 0.58, r * 0.86, r * 0.07); x.fill();
          at(x, r * 0.13, -r * 0.42, () => { x.beginPath(); x.arc(0, 0, r * 0.095, -0.4, PI + 0.4); x.arc(0, -r * 0.05, r * 0.085, PI + 0.2, -0.2, true); x.fill(); }, 0.35);
          for (let i = 0; i < 4; i++) at(x, 0, 0, () => { x.beginPath(); x.ellipse(0, -r * (0.915 - 0.012 * i), r * 0.02, r * 0.034, 0, 0, TAU); x.fill(); }, 0.06 + i * 0.105);
        });
        at(x, 0, -r * 0.62, () => ruyi(x, r * 0.09));
        petal(x, -PI / 2, r * 0.18, r * 0.38, r * 0.085); x.fill();
        petal(x, -PI / 2 + PI / 6, r * 0.24, r * 0.4, r * 0.05); x.fill();
      });
      circle(x, r * 0.155, r * 0.018);
      spin(x, 6, () => { petal(x, 0, r * 0.03, r * 0.13, r * 0.05); x.fill(); });
    });
  }, { foil: RED }),

  cover("apsara-ribbons", "飞天", CLOTH.ochre, ({ W, H, k }) => ({ x: 1.8 * k, y: H * 0.64, w: W - 3.6 * k, h: H * 0.36 - 1.7 * k, left: true }), ({ x, W, H, foil, blind }) => {
    // 不画人，只画那几条飘带：双钩，转折处翻过来
    const s = min(W / 15.5, H / 21);
    const scarf = (p: number[][], w: number, turns: number) => {
      const c = smooth(p.map(([a, b]) => [a * W, b * H] as Pt), 18);
      const n = c.length - 1;
      const e = (m: number) => c.map(([a, b], i): Pt => { const [q, r] = [c[max(0, i - 1)], c[min(n, i + 1)]]; const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; const f = m * w * s * sin((i / n) * PI * turns + 0.5) * min(1, (1 - i / n) * 5 + 0.15); return [a - ((r[1] - q[1]) / l) * f, b + ((r[0] - q[0]) / l) * f]; });
      const [a, b] = [e(-1), e(1)];
      line(x, a, 0.055 * s);
      line(x, b, 0.055 * s);
      for (let i = 2; i < n; i += 3) if (sin((i / n) * PI * turns + 0.5) < 0) line(x, [a[i], b[i]], 0.03 * s);
      line(x, e(0.4), 0.022 * s);
    };
    blind();
    for (const [a, b, q] of [[0.12, 0.2, 0.9], [0.62, 0.52, 1.1], [0.2, 0.55, 0.7]]) at(x, a * W, b * H, () => cloud(x, q * s, 0.12 * s));
    foil();
    scarf([[1.05, 0.05], [0.8, 0.16], [0.56, 0.08], [0.36, 0.2], [0.52, 0.32], [0.76, 0.26], [0.86, 0.4], [0.6, 0.47], [0.3, 0.4], [0.08, 0.5]], 0.5, 9);
    scarf([[1.05, 0.13], [0.84, 0.25], [0.6, 0.2], [0.42, 0.29], [0.2, 0.25], [0.05, 0.33]], 0.34, 7);
    scarf([[1.05, 0.33], [0.93, 0.5], [0.72, 0.57], [0.5, 0.53]], 0.3, 5);
    for (const [a, b, q] of [[0.2, 0.1, 0.42], [0.1, 0.42, 0.3], [0.66, 0.37, 0.36], [0.44, 0.58, 0.28]]) at(x, a * W, b * H, () => { bloom(x, 6, q * 0.2 * s, q * s, q * 0.6 * s, 0.035 * s, a * 9); disc(x, 0, 0, 0.05 * s); });
  }, { foil: PALE }),

  cover("flaming-pearl", "祥云火珠", CLOTH.indigo, below(2.2, 1.9, 0.27), ({ x, W, H, foil }) => {
    const s = min(W / 15.5, H / 22);
    foil();
    x.translate(W / 2, H * 0.31);
    circle(x, 1.5 * s, 0.1 * s);
    circle(x, 1.3 * s, 0.03 * s);
    ribbon(x, swirl(0, 0, 1.02 * s, PI * 0.2, 2.1, 1, 0.06), (t: number) => 0.09 * s * (1 - 0.6 * t));
    // 火焰：左右对着往上窜
    both(x, () => { for (const [a, b, c, w] of [[0.1, 4.4, 0.05, 0.62], [0.55, 3.6, 0.36, 0.5], [1.05, 2.9, 0.62, 0.42], [1.6, 2.3, 0.8, 0.34]]) { const o = pol(1.72 * s, -PI / 2 + a); const d = -PI / 2 + a * 0.55; brush(x, [o, [o[0] + cos(d + 0.35) * b * 0.3 * s, o[1] + sin(d + 0.35) * b * 0.3 * s], [o[0] + cos(d - 0.15) * b * 0.6 * s, o[1] + sin(d - 0.15) * b * 0.6 * s], [o[0] + cos(d + c * 0.3) * b * 0.85 * s, o[1] + sin(d + c * 0.3) * b * 0.85 * s]], w * s, (t) => 0.3 + 0.7 * sin(PI * min(1, t + 0.18)) - 0.25 * t, 8); } });
    // 托着它的云，两边对称
    both(x, () => {
      at(x, 1.9 * s, 2.6 * s, () => cloud(x, 1.15 * s, 0.09 * s));
      at(x, 1.1 * s, 3.9 * s, () => cloud(x, 0.8 * s, 0.07 * s));
    });
    at(x, 0, 3.3 * s, () => ruyi(x, 1.05 * s, 0.09 * s));
    void pearl;
  }, { foil: RED }),

  cover("eight-treasures", "八吉祥", CLOTH.plum, middle(0.74, 0.34), ({ x, W, H, k, foil, blind }) => {
    // 八样法物围着书名一圈
    const r = min(W * 0.092, H * 0.1);
    const w = 0.05 * k;
    const draw: (() => void)[] = [
      () => { spin(x, 8, () => line(x, [[r * 0.14, 0], [r * 0.6, 0]], w)); circle(x, r * 0.62, w * 1.3); circle(x, r * 0.5, w * 0.6); spin(x, 8, () => disc(x, r * 0.72, 0, r * 0.06)); circle(x, r * 0.14, w); },
      () => { ribbon(x, swirl(0, -r * 0.05, r * 0.6, PI * 0.35, 1.9, -1, 0.08), (t: number) => w * (1.6 - t)); brush(x, by(r, [[0.32, 0.48], [0.1, 0.72], [-0.3, 0.78]]), w * 1.6, taper); brush(x, by(r, [[0.56, 0.1], [0.42, 0.56], [-0.3, 0.78]]), w * 1.3, taper); },
      () => { line(x, smooth(by(r, [[-0.75, -0.1], [-0.45, -0.52], [0, -0.68], [0.45, -0.52], [0.75, -0.1]]), 6), w * 1.4); range(6).forEach((i) => ring(x, (i - 2.5) * r * 0.25, -r * 0.1, r * 0.125, w, 0, PI)); line(x, by(r, [[0, -0.85], [0, 0.8]]), w * 1.4); for (const m of [-1, 1]) brush(x, by(r, [[m * 0.75, -0.1], [m * 0.6, 0.2], [m * 0.78, 0.5]]), w * 1.2, taper); },
      () => { for (const [y, q] of [[-0.62, 0.36], [-0.24, 0.46], [0.14, 0.56]]) { line(x, by(r, [[-q * 0.8, y], [q * 0.8, y], [q, y + 0.3], [-q, y + 0.3]]), w, true); range(3).forEach((i) => line(x, by(r, [[(i - 1) * q * 0.4, y], [(i - 1) * q * 0.5, y + 0.3]]), w * 0.5)); } line(x, by(r, [[0, -0.85], [0, -0.62]]), w * 1.4); line(x, by(r, [[0, 0.44], [0, 0.85]]), w * 1.4); },
      () => at(x, 0, r * 0.42, () => lotus(x, r * 0.82, w * 0.9)),
      () => { const v = smooth(by(r, [[0.24, -0.62], [0.12, -0.42], [0.5, -0.05], [0.44, 0.36], [0.2, 0.7]]), 6); line(x, [...v, ...v.map(([a, b]) => [-a, b] as Pt).reverse()], w * 1.2, true); for (const y of [-0.1, 0.36]) line(x, by(r, [[-0.47, y], [0.47, y]]), w * 0.7); at(x, 0, -r * 0.62, () => bloom(x, 3, 0, r * 0.26, r * 0.14, 0, -PI / 2 - 0)); },
      () => both(x, () => { const f = smooth(by(r, [[0.12, 0.72], [0.5, 0.3], [0.42, -0.3], [0.14, -0.62], [0.06, -0.2], [0.12, 0.3]]), 6, true); line(x, f, w * 1.1, true); for (let i = 0; i < 3; i++) ring(x, r * (0.28 + 0.03 * i), r * (0.18 - 0.24 * i), r * 0.11, w * 0.6, 0.2, PI - 0.2); disc(x, r * 0.2, -r * 0.42, r * 0.04); line(x, by(r, [[0.12, 0.72], [0.02, 0.86]]), w * 1.4); line(x, by(r, [[0.12, 0.72], [0.34, 0.86]]), w * 1.4); }),
      () => at(x, 0, 0, () => { const u = r * 0.3; for (const q of [-u, 0, u]) { line(x, [[-u * 1.5, q], [u * 1.5, q]], w * 1.4); line(x, [[q, -u * 1.5], [q, u * 1.5]], w * 1.4); } for (let t = 0; t < 4; t++) at(x, 0, 0, () => { ring(x, u * 1.5, u * 0.5 - u, u * 0.5, w * 1.4, -PI / 2, PI / 2); }, (t * PI) / 2); }, PI / 4),
    ];
    const step = (W - 2 * k) / 4;
    const y = 1.5 * k + r * 1.08;
    draw.forEach((go, i) => at(x, k + ((i % 4) + 0.5) * step, i < 4 ? y : H - y, () => { blind(); circle(x, r * 1.04, 0.07 * k); foil(); go(); }));
    foil();
    for (const m of [y + r * 1.16 + 0.75 * k, H - y - r * 1.16 - 0.75 * k]) {
      line(x, [[1.2 * k, m], [W - 1.2 * k, m]], 0.035 * k);
      at(x, W / 2, m, () => { fill(x, ngon(4, 0.17 * k)); });
      for (const q of [1.2 * k, W - 1.2 * k]) disc(x, q, m, 0.07 * k);
    }
  }, { foil: PALE }),
];
