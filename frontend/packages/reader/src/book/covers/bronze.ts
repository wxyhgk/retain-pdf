// 金石：青铜、玉、瓦当、铜镜。
import { circle, ribbon, swirl } from "../folio/stamping.js";
import {
  CLOTH, COPPER, PALE, PI, RED, TAU, above, at, below, bloom, both, box, brush, cover, curl, disc, fill, line, max, middle, min,
  pol, range, rect, ring, sin, smooth, spin, taper, thunder, trace, within, type Pt, type X,
} from "./strokes.js";
import type { Cover } from "./types.js";

/** 一条夔龙：方折的身子，卷鼻、单足、回钩的尾。占 0 … 2 × 0 … 1，头朝左。 */
const kui = (x: X, s: number, w: number) => {
  const p = (pts: number[][], lw = w, close = false) => { x.lineJoin = "miter"; line(x, pts.map(([a, b]) => [a * s, b * s] as Pt), lw, close); };
  p([[0.5, 0.86], [0.5, 0.62], [0.16, 0.62], [0.16, 0.86], [0.34, 0.86], [0.34, 0.74]]);
  p([[0.06, 0.48], [0.06, 0.1], [0.62, 0.1], [0.62, 0.3], [1.72, 0.3], [1.72, 0.06], [1.42, 0.06], [1.42, 0.18], [1.58, 0.18]]);
  p([[0.06, 0.48], [0.62, 0.48], [0.62, 0.62], [1.12, 0.62], [1.12, 0.92], [0.86, 0.92], [0.86, 0.78], [0.98, 0.78]]);
  p([[1.12, 0.62], [1.94, 0.62], [1.94, 0.06]]);
  p([[1.3, 0.76], [1.94, 0.76]], w * 0.6);
  p([[0.76, 0.46], [1.8, 0.46]], w * 0.6);
  p([[0.18, 0.2], [0.44, 0.2], [0.44, 0.38], [0.18, 0.38]], w * 0.9, true);
  x.fillRect(0.26 * s, 0.25 * s, 0.1 * s, 0.08 * s);
  p([[0.72, 0.18], [1.3, 0.18]], w * 0.6);
};
/** 饕餮：当中一道鼻梁，两边角、眉、目、口，全是方折的卷。占 -1 … 1 × -0.7 … 0.7。 */
const taotie = (x: X, s: number, w: number) => both(x, () => {
  const p = (pts: number[][], lw = w, close = false) => { x.lineJoin = "miter"; line(x, pts.map(([a, b]) => [a * s, b * s] as Pt), lw, close); };
  p([[0, -0.62], [0.07, -0.55], [0.07, 0.3], [0.17, 0.4], [0.17, 0.52], [0, 0.52]], w * 1.2);
  p([[0, -0.42], [0.035, -0.38], [0.035, 0.22]], w * 0.6);
  // 角
  p([[0.14, -0.24], [0.14, -0.56], [0.72, -0.56], [0.72, -0.2], [0.34, -0.2], [0.34, -0.4], [0.56, -0.4], [0.56, -0.31]], w * 1.5);
  p([[0.22, -0.28], [0.22, -0.48], [0.64, -0.48], [0.64, -0.28], [0.42, -0.28]], w * 0.6);
  // 目
  x.lineWidth = w * 1.4;
  x.beginPath();
  x.moveTo(0.16 * s, 0.12 * s);
  x.bezierCurveTo(0.24 * s, -0.12 * s, 0.46 * s, -0.12 * s, 0.6 * s, 0.02 * s);
  x.bezierCurveTo(0.48 * s, 0.1 * s, 0.32 * s, 0.16 * s, 0.16 * s, 0.12 * s);
  x.stroke();
  disc(x, 0.37 * s, 0.015 * s, 0.07 * s);
  // 耳、颊
  p([[0.8, -0.1], [0.8, -0.5], [0.96, -0.5], [0.96, 0.1], [0.72, 0.1], [0.72, -0.08]], w);
  p([[0.88, -0.4], [0.88, 0.02]], w * 0.6);
  // 口：往外翻，再卷回来
  p([[0.24, 0.52], [0.24, 0.3], [0.68, 0.3], [0.68, 0.56], [0.42, 0.56], [0.42, 0.42], [0.56, 0.42]], w * 1.5);
  p([[0.76, 0.22], [0.96, 0.22], [0.96, 0.6], [0.78, 0.6], [0.78, 0.34], [0.87, 0.34], [0.87, 0.5]], w);
  for (const a of [0.28, 0.35]) fill(x, [[a * s, 0.56 * s], [(a + 0.035) * s, 0.68 * s], [(a + 0.06) * s, 0.56 * s]]);
});
/** 汉画里的云气：一条主线高低起伏，浪尖上卷出去。 */
const vapour = (x: X, w: number, h: number, n: number, lw: number) => {
  const pts = smooth(range(n * 2 + 1).map((i): Pt => [(i / (n * 2)) * w, (i % 2 ? -0.5 : 0.5) * h]), 14);
  ribbon(x, pts, (t: number) => lw * (1.3 + 0.7 * sin(t * n * TAU)));
  // 上下各错开一道细的，像风拖出来的影子
  for (const d of [-0.13, 0.13]) ribbon(x, pts.map(([a, b]) => [a + d * h * 0.5, b + d * h] as Pt), (t: number) => lw * (0.3 + 0.35 * max(0, sin(t * n * TAU + (d > 0 ? 0 : PI)))));
  range(n * 2 - 1).forEach((i) => {
    const s = i % 2 ? 1 : -1;
    const [cx, cy] = [((i + 1) / (n * 2)) * w, s * h * 0.5];
    const go = (px: number, py: number, r: number, m: number, q: number) => ribbon(x, swirl(px, py + s * r, r, (-s * PI) / 2, 1.45, s * m, 0.12), (t: number) => q * (1.15 - 0.75 * t));
    go(cx, cy, h * 0.23, 1, lw * 1.5);
    go(cx - h * 0.24, cy - s * h * 0.05, h * 0.14, -1, lw);
    brush(x, [[cx + h * 0.3, cy - s * h * 0.1], [cx + h * 0.62, cy + s * h * 0.08], [cx + h * 0.95, cy + s * h * 0.02]], lw * 1.2, taper);
  });
};

export const BRONZE_COVERS: readonly Cover[] = [
  cover("taotie", "饕餮", "#24312f", below(2, 1.9, 0.28), ({ x, W, H, k, foil, blind, clear }) => {
    const s = min(W * 0.42, H * 0.32);
    const u = 0.92 * k;
    const [top, hh] = [H * 0.35 - s * 0.82, s * 1.64];
    blind();
    within(x, rect(x, 0, top, W, hh), () => { for (let j = 0; j * u < hh + u; j++) for (let i = -1; i * u < W; i++) at(x, i * u + (j % 2 ? u / 2 : 0), top + j * u, () => thunder(x, u * 0.74, 0.07 * u)); });
    foil();
    for (const y of [top, top + hh]) line(x, [[0, y], [W, y]], 0.07 * k);
    at(x, W / 2, H * 0.35, () => {
      clear(() => { for (const m of [-1, 1]) x.fillRect(m > 0 ? 0 : -s, -s * 0.62, s, s * 1.26); });
      foil();
      taotie(x, s, 0.085 * k);
    });
  }, { foil: COPPER }),

  cover("kui-dragons", "夔龙", CLOTH.iron, middle(0.7, 0.3), ({ x, W, H, k, foil, blind }) => {
    const n = max(1, Math.round((W / 2 - 1.2 * k) / (4.4 * k)));
    const s = (W / 2 - 1.2 * k) / (n * 2.1);
    foil();
    for (const m of [-1, 1]) at(x, W / 2, H / 2 + m * (H / 2 - 1.2 * k - s * 0.5), () => {
      both(x, () => range(n).forEach((i) => at(x, (0.06 + i * 2.1) * s, -s * 0.5, () => kui(x, s, 0.075 * k))));
      line(x, [[-W / 2 + 1.1 * k, m * -1 * s * 0.68], [W / 2 - 1.1 * k, m * -1 * s * 0.68]], 0.09 * k);
      line(x, [[-W / 2 + 1.1 * k, m * -1 * s * 0.8], [W / 2 - 1.1 * k, m * -1 * s * 0.8]], 0.03 * k);
    });
    blind();
    const u = 0.8 * k;
    const [a, b] = [1.2 * k + s * 1.35, H - 1.2 * k - s * 1.35];
    const rows = Math.floor((b - a) / u);
    for (const m of [0, 1]) for (let j = 0; j < rows; j++) at(x, m ? W - 1.2 * k - u * 0.72 : 1.2 * k, a + ((b - a) * (j + 0.14)) / rows, () => thunder(x, u * 0.72, 0.08 * u));
  }, { foil: COPPER }),

  cover("jade-disc", "玉璧", "#24423a", above(2.2, 1.9, 0.26), ({ x, W, H, k, foil, blind }) => {
    const r = min(W * 0.36, H * 0.27);
    x.translate(W / 2, H * 0.655);
    blind();
    circle(x, r * 1.07, 0.16 * k);
    foil();
    circle(x, r, 0.09 * k);
    circle(x, r * 0.95, 0.03 * k);
    circle(x, r * 0.36, 0.03 * k);
    circle(x, r * 0.31, 0.09 * k);
    // 谷纹：一粒一粒，带一个小芽
    const u = r * 0.103;
    range(5).forEach((j) => { const q = r * (0.445 + j * 0.105); const n = Math.round((TAU * q) / u); spin(x, n, () => at(x, q, 0, () => {
      disc(x, 0, 0, u * 0.23);
      brush(x, [[u * 0.2, 0], [u * 0.14, -u * 0.36], [-u * 0.2, -u * 0.4]], u * 0.13, taper, 4);
    }), j * 0.07); });
  }),

  cover("cloud-tile", "云纹瓦当", CLOTH.iron, below(2.2, 2, 0.25), ({ x, W, H, k, foil, blind }) => {
    const r = min(W * 0.36, H * 0.255);
    const w = 0.12 * k;
    x.translate(W / 2, H * 0.345);
    blind();
    disc(x, 0, 0, r * 1.05);
    foil();
    circle(x, r, w * 1.7);
    circle(x, r * 0.87, w * 0.4);
    circle(x, r * 0.3, w * 0.8);
    spin(x, 4, () => {
      for (const m of [-1, 1]) line(x, [[r * 0.3, m * r * 0.028], [r * 0.87, m * r * 0.028]], w * 0.5);
    }, 0);
    spin(x, 4, () => both(x, () => {
      // 一对蘑菇样的卷云，根在里圈
      ribbon(x, [...smooth([[0.012 * r, -r * 0.3], [0.03 * r, -r * 0.42], [0.09 * r, -r * 0.5]] as Pt[], 6), ...swirl(r * 0.235, -r * 0.56, r * 0.185, PI * 0.86, 1.62, -1, 0.14).slice(0, 0)], () => w);
      ribbon(x, swirl(r * 0.2, -r * 0.6, r * 0.165, PI * 0.72, 1.7, 1, 0.14), (t: number) => w * (1.1 - 0.4 * t));
    }), PI / 4);
    bloom(x, 4, r * 0.06, r * 0.25, r * 0.17, w * 0.6, PI / 4);
    disc(x, 0, 0, r * 0.07);
  }),

  cover("tlv-mirror", "博局镜", CLOTH.night, above(2.2, 1.8, 0.24), ({ x, W, H, k, foil, blind }) => {
    const r = min(W * 0.39, H * 0.295);
    const w = 0.06 * k;
    x.translate(W / 2, H * 0.645);
    foil();
    circle(x, r, w * 2);
    range(72).forEach((i) => at(x, 0, 0, () => fill(x, [[r * 0.965, -r * 0.03], [r * 0.9, 0], [r * 0.965, r * 0.03]]), (i / 72) * TAU));
    circle(x, r * 0.88, w * 0.6);
    range(120).forEach((i) => line(x, [pol(r * 0.78, (i / 120) * TAU), pol(r * 0.83, (i / 120) * TAU + 0.02)], w * 0.5));
    circle(x, r * 0.76, w);
    // 方框，和规矩：T 靠着方框，L 对着它，V 在四角
    const q = r * 0.34;
    box(x, -q, -q, 2 * q, 2 * q, w * 1.4);
    box(x, -q * 0.82, -q * 0.82, q * 1.64, q * 1.64, w * 0.5);
    spin(x, 4, () => {
      x.lineJoin = "miter";
      line(x, [[0, -q], [0, -q - r * 0.12]], w * 2.4);
      line(x, [[-r * 0.13, -q - r * 0.12], [r * 0.13, -q - r * 0.12]], w * 2.4);
      line(x, [[r * 0.1, -r * 0.62], [-r * 0.08, -r * 0.62], [-r * 0.08, -r * 0.735]], w * 2.4);
      at(x, 0, 0, () => line(x, [[-r * 0.1, -r * 0.74], [0, -r * 0.61], [r * 0.1, -r * 0.74]], w * 2.4), PI / 4);
      for (const m of [-1, 1]) at(x, m * r * 0.27, -r * 0.52, () => { circle(x, r * 0.045, w * 0.7); disc(x, 0, 0, r * 0.022); });
      for (const m of [-1, 1]) curl(x, m * r * 0.36, -r * 0.6, r * 0.05, m > 0 ? PI * 0.9 : PI * 0.1, 1.2, m, w * 0.9);
      range(3).forEach((i) => disc(x, (i - 1) * q * 0.55, -q * 0.66, r * 0.017));
    });
    bloom(x, 8, r * 0.1, r * 0.2, r * 0.08, w * 0.8);
    circle(x, r * 0.09, w);
    disc(x, 0, 0, r * 0.055);
    blind();
    circle(x, r * 1.06, 0.1 * k);
  }, { foil: PALE }),

  cover("han-vapour", "汉云气", CLOTH.soy, middle(0.74, 0.26, 0.5), ({ x, W, H, k, foil, blind }) => {
    const n = max(2, Math.round(W / (4.6 * k)));
    const h = min(2.7 * k, H * 0.13);
    foil();
    for (const [y, m] of [[H * 0.17, 1], [H * 0.83, -1]]) at(x, 0, y, () => vapour(x, W, h, n, 0.09 * k), 0, 1, m);
    blind();
    for (const y of [H * 0.3, H * 0.7]) line(x, [[0, y], [W, y]], 0.1 * k);
  }, { foil: RED }),

  cover("tripod", "鼎", CLOTH.tea, below(2.2, 1.9, 0.27), ({ x, W, H, k, foil, clear }) => {
    const s = min(W * 0.27, H * 0.19);
    const g = (d: () => void) => { clear(d); foil(); };
    x.translate(W / 2, H * 0.36);
    foil();
    // 耳、足、腹
    for (const m of [-1, 1]) { x.lineJoin = "miter"; line(x, [[m * 0.86, -0.78], [m * 0.92, -1.28], [m * 0.5, -1.28], [m * 0.5, -0.78]].map(([a, b]) => [a * s, b * s] as Pt), 0.09 * k); line(x, [[m * 0.76, -0.78], [m * 0.79, -1.15], [m * 0.63, -1.15], [m * 0.63, -0.78]].map(([a, b]) => [a * s, b * s] as Pt), 0.03 * k); }
    for (const m of [-0.66, 0, 0.66]) { const leg = smooth([[m - 0.15, 0.3], [m - 0.11, 0.8], [m - 0.13, 1.2], [m + 0.13, 1.2], [m + 0.11, 0.8], [m + 0.15, 0.3]].map(([a, b]) => [a * s, b * s] as Pt), 8); line(x, leg, 0.06 * k); for (const y of [0.98, 1.06]) line(x, [[(m - 0.115) * s, y * s], [(m + 0.115) * s, y * s]], 0.03 * k); }
    const bowl = [...smooth([[-1.06, -0.66], [-1.08, -0.1], [-0.8, 0.42], [0, 0.64], [0.8, 0.42], [1.08, -0.1], [1.06, -0.66]].map(([a, b]) => [a * s, b * s] as Pt), 10)];
    g(() => fill(x, bowl));
    line(x, bowl, 0.07 * k);
    g(() => x.fillRect(-1.16 * s, -0.8 * s, 2.32 * s, 0.15 * s));
    box(x, -1.16 * s, -0.8 * s, 2.32 * s, 0.15 * s, 0.07 * k);
    within(x, () => trace(x, bowl, true), () => {
      for (const y of [-0.5, 0.06]) { line(x, [[-1.2 * s, y * s], [1.2 * s, y * s]], 0.04 * k); }
      both(x, () => at(x, 0.02 * s, -0.49 * s, () => kui(x, 0.53 * s, 0.045 * k)));
      const n = 12;
      range(n).forEach((i) => { const c = -1.05 * s + ((i + 0.5) / n) * 2.1 * s; const u = 0.075 * s; line(x, [[c - u, 0.06 * s], [c - u * 0.8, 0.24 * s], [c, 0.4 * s], [c + u * 0.8, 0.24 * s], [c + u, 0.06 * s]], 0.035 * k); });
    });
  }, { foil: COPPER }),

  cover("chime-bells", "编钟", CLOTH.rosewood, ({ W, H, k }) => ({ x: 2 * k, y: H * 0.64, w: W - 4 * k, h: H * 0.36 - 1.6 * k }), ({ x, W, H, k, foil }) => {
    foil();
    const rack = (y0: number, n: number, s: number, big: number) => {
    const w0 = n * s;
    const left = (W - w0) / 2;
    line(x, [[left - 0.6 * k, y0], [left + w0 + 0.6 * k, y0]], 0.2 * k);
    line(x, [[left - 0.6 * k, y0 + 0.28 * k], [left + w0 + 0.6 * k, y0 + 0.28 * k]], 0.04 * k);
    for (const m of [0, 1]) at(x, m ? left + w0 + 0.6 * k : left - 0.6 * k, y0, () => { curl(x, 0, -0.28 * k, 0.28 * k, PI / 2, 1.3, m ? -1 : 1, 0.1 * k); });
    range(n).forEach((i) => {
      const q = s * big * (1 - (0.42 * i) / n);
      at(x, left + (i + 0.5) * s, y0 + 0.28 * k, () => {
        const l = q * 1.5;
        const t = 0.42 * q;
        line(x, [[0, 0], [0, t * 0.5]], 0.05 * k);
        ring(x, 0, t * 0.72, t * 0.24, 0.05 * k);
        const bell: Pt[] = [[-q * 0.26, t], [-q * 0.42, t + l], ...range(9).map((j): Pt => { const u = -1 + j / 4; return [u * q * 0.42, t + l - q * 0.2 * (1 - u * u)]; }), [q * 0.26, t]];
        line(x, bell, 0.065 * k, true);
        for (const v of [0.12, 0.56]) line(x, [[-q * (0.26 + 0.16 * v), t + l * v], [q * (0.26 + 0.16 * v), t + l * v]], 0.03 * k);
        for (const m of [-1, 1]) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) disc(x, m * q * (0.09 + 0.085 * a), t + l * (0.21 + 0.125 * b), q * 0.026);
        line(x, [[0, t + l * 0.12], [0, t + l * 0.56]], 0.03 * k);
        ring(x, 0, t + l * 0.7, q * 0.075, 0.035 * k);
      });
    });
    };
    const s0 = min((W - 2.8 * k) / 9, H * 0.075);
    rack(H * 0.085, 9, s0, 1.12);
    rack(H * 0.285, 6, s0 * 1.5, 1.12);
  }),

  cover("jade-cong", "玉琮", "#2b3a35", ({ W, H, k }) => ({ x: W * 0.43, y: 1.9 * k, w: W * 0.57 - 1.8 * k, h: H - 3.8 * k, left: true }), ({ x, W, H, k, foil, blind }) => {
    const [w, l] = [min(W * 0.21, 4 * k), W * 0.12];
    const [top, bot] = [1.5 * k, H - 1.5 * k];
    const n = max(5, Math.round((bot - top - 1.2 * k) / (2.3 * k)));
    const step = (bot - top - 1.2 * k) / n;
    blind();
    x.fillRect(l + 0.16 * k, top + 0.2 * k, w, bot - top);
    foil();
    box(x, l + w * 0.1, top, w * 0.8, bot - top, 0.06 * k);
    range(n).forEach((i) => at(x, l, top + 0.6 * k + i * step, () => {
      const h = step * 0.86;
      box(x, 0, 0, w, h, 0.075 * k);
      for (const m of [0.4, 0.6]) line(x, [[w * m, 0], [w * m, h]], 0.05 * k);
      // 神面跨在棱上：正面看，左右各是半张，当中一道直槽
      for (const m of [0, 0.6]) at(x, w * m, 0, () => {
        for (const y of [0.1, 0.17, 0.24]) line(x, [[0, h * y], [w * 0.4, h * y]], 0.028 * k);
        const o = m ? 1 : -1;
        at(x, w * (0.2 - o * 0.03), h * 0.5, () => { circle(x, h * 0.11, 0.045 * k); circle(x, h * 0.05, 0.03 * k); });
        const bx = m ? w * 0.22 : 0;
        box(x, bx, h * 0.72, w * 0.18, h * 0.13, 0.04 * k);
        for (const y of [0.755, 0.785, 0.815]) line(x, [[bx, h * y], [bx + w * 0.18, h * y]], 0.02 * k);
      });
    }));
  }, { foil: PALE }),
];
