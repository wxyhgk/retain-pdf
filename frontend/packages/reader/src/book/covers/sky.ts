// 天文、算学，和线装书的样子。
import { circle, ribbon } from "../folio/stamping.js";
import {
  CLOTH, COPPER, PALE, PI, RED, TAU, above, at, below, bloom, box, brush, cloud, cos, cover, dice, disc, fill, line, max, min, ngon,
  oval, pol, range, rect, ring, sin, smooth, spin, within, type Pt, type X,
} from "./strokes.js";
import type { Cover } from "./types.js";

/** 二十八宿的样子：[连线的点…]，"/" 隔开几条，坐标 0 … 9。按星图简化。 */
const MANSIONS = [
  "42 57", "26 43 65 68", "24 45 66 73 45", "35 44 55 57", "26 44 63", "18 27 37 48 58 67 76 65 74", "25 43 65 57 25", "17 28 46 44 53 62",
  "15 34 45 56 34/45 63 74", "26 44 65 47", "43 57", "27 44 67", "42 47", "43 48", "14 23 42 53 64 75 67 58 47 36 25 14", "35 44 64", "26 45 63",
  "35 43 54 56 45 47 66", "12 23 34 45 56 67/45 63 82", "35 44 55", "12 24 45 36 18/45 54 66 88/54 72", "22 25 28/52 55 58/22 52/25 55/28 58", "35 53 65 47 35", "13 22 33 44 55 66 57 48",
  "18 37 55 44 34 43 62", "15 34 64 85 66 36 15", "12 34 55 76 88/18 36 55 74 92/34 74/36 76", "33 37 67 63 33",
];
const rod = (x: X, n: number, lying: boolean, s: number, w: number) => {
  // 算筹：一到五并排放，六到九上头横一根当五
  const bar = (a: number, b: number, c: number, d: number) => line(x, lying ? [[b * s, a * s], [d * s, c * s]] : [[a * s, b * s], [c * s, d * s]], w);
  const five = n > 5;
  const m = five ? n - 5 : n;
  const y0 = five ? -0.18 : -0.42;
  range(m).forEach((i) => { const a = (i - (m - 1) / 2) * 0.17; bar(a, y0, a, 0.42); });
  if (five) bar(-0.36, -0.36, 0.36, -0.36);
};

export const SKY_COVERS: readonly Cover[] = [
  cover("big-dipper", "北斗", CLOTH.night, below(1.9, 1.9, 0.3, { left: true }), ({ x, W, H, k, foil, blind }) => {
    const s = min(W / 15.5, H / 22);
    const rnd = dice(33);
    foil();
    range(120).forEach(() => { const [a, b, q] = [rnd() * W, rnd() * H * 0.62, rnd()]; disc(x, a, b, (0.015 + 0.03 * q ** 5) * k); });
    const [ox, oy] = [W * 0.76, H * 0.19];
    blind();
    range(6).forEach((i) => ring(x, ox, oy, (2 + i * 2.1) * s, 0.06 * k));
    foil();
    const stars: Pt[] = [[4.3, 5.4], [6.9, 6.6], [8.2, 9.1], [5.3, 9.2], [3.3, 11.1], [1.1, 11.2], [-1.2, 9.4]].map(([a, b]) => [W * 0.29 + a * s * 0.86, H * 0.04 + b * s * 0.98]);
    line(x, [...stars.slice(0, 4), stars[0]], 0.035 * s);
    line(x, stars.slice(3), 0.035 * s);
    x.setLineDash([0.14 * s, 0.22 * s]);
    line(x, [stars[2], stars[1], [ox, oy]].slice(1) as Pt[], 0.03 * s);
    x.setLineDash([]);
    const star = (a: number, b: number, r: number) => at(x, a, b, () => { fill(x, range(16).map((i) => pol(r * (i % 2 ? 0.2 : i % 4 ? 0.52 : 1), (i / 16) * TAU - PI / 2))); });
    stars.forEach(([a, b], i) => { star(a, b, (i === 3 ? 0.4 : 0.58) * s); ring(x, a, b, 0.72 * s, 0.022 * s); });
    star(ox, oy, 0.95 * s);
  }, { foil: PALE }),

  cover("lunar-mansions", "二十八宿", CLOTH.indigo, above(2.1, 1.7, 0.23), ({ x, W, H, k, foil, blind }) => {
    const r = min(W * 0.435, H * 0.315);
    x.translate(W / 2, H * 0.645);
    foil();
    circle(x, r, 0.09 * k);
    circle(x, r * 0.97, 0.025 * k);
    circle(x, r * 0.68, 0.05 * k);
    range(28).forEach((i) => at(x, 0, 0, () => {
      line(x, [[0, -r * 0.68], [0, -r * 0.97]], 0.022 * k);
      at(x, 0, 0, () => at(x, 0, -r * 0.825, () => {
        const u = r * 0.021;
        for (const part of MANSIONS[i].split("/")) { const p = part.split(" ").map(([a, b]): Pt => [(+a - 4.5) * u, (+b - 4.8) * u * 1.25]); line(x, p, 0.02 * k); for (const [a, b] of p) disc(x, a, b, 0.055 * k); }
      }), TAU / 56);
    }, (i / 28) * TAU));
    // 里圈三百六十五度又四分之一的刻度，当中一轮日、一弯月
    range(120).forEach((i) => line(x, [pol(r * 0.68, (i / 120) * TAU), pol(r * (i % 10 ? 0.655 : 0.63), (i / 120) * TAU)], 0.02 * k));
    circle(x, r * 0.6, 0.025 * k);
    spin(x, 24, (i) => ribbon(x, [[r * 0.34, 0], [r * (i % 2 ? 0.43 : 0.52), 0]], (t: number) => 0.13 * k * (1 - t)));
    circle(x, r * 0.3, 0.06 * k);
    fill(x, [...range(30).map((i) => pol(r * 0.24, PI * 0.55 + (i / 29) * PI * 0.9)), ...range(30).map((i): Pt => { const [a, b] = pol(r * 0.24, PI * 1.45 - (i / 29) * PI * 0.9); return [a * 0.45 - r * 0.02, b]; })]);
    blind();
    circle(x, r * 1.06, 0.12 * k);
  }, { foil: PALE }),

  cover("luopan", "罗盘", CLOTH.cinnabar, ({ W, H, k }) => ({ x: 1.8 * k, y: 1.8 * k, w: W - 3.6 * k, h: H * 0.27, left: true, top: true }), ({ x, W, H, k, foil }) => {
    // 只露左上大半，圆心在右下
    const r = min(W * 0.8, H * 0.52);
    x.translate(W * 0.8, H * 0.9);
    foil();
    const band = (a: number, b: number, n: number, w: number) => { circle(x, r * b, w * k); range(n).forEach((i) => { const t = ((i + 0.5) / n) * TAU; line(x, [pol(r * a, t), pol(r * b, t)], 0.022 * k); }); };
    band(0.97, 1, 180, 0.09); band(0.9, 0.97, 60, 0.03); band(0.78, 0.9, 24, 0.06); band(0.7, 0.78, 72, 0.03); band(0.54, 0.7, 8, 0.05); band(0.45, 0.54, 24, 0.03); band(0.32, 0.45, 12, 0.05);
    range(24).forEach((i) => at(x, ...pol(r * 0.84, (i / 24) * TAU), () => { if (i % 3 === 0) disc(x, 0, 0, 0.13 * k); else if (i % 3 === 1) circle(x, 0.13 * k, 0.03 * k); else line(x, ngon(4, 0.17 * k), 0.03 * k, true); }, (i / 24) * TAU));
    // 八卦一圈
    [7, 3, 5, 1, 0, 4, 2, 6].forEach((g, i) => at(x, 0, 0, () => range(3).forEach((j) => { const y = -r * (0.585 + j * 0.035); const h = r * 0.075; if ((g >> j) & 1) line(x, [[-h, y], [h, y]], 0.13 * k); else for (const m of [-1, 1]) line(x, [[m * h * 0.2, y], [m * h, y]], 0.13 * k); }), (i / 8) * TAU));
    range(24).forEach((i) => disc(x, ...pol(r * 0.495, (i / 24) * TAU), (i % 2 ? 0.045 : 0.09) * k));
    range(12).forEach((i) => at(x, ...pol(r * 0.385, (i / 12) * TAU), () => { bloom(x, 4, 0, r * 0.034, r * 0.02, 0); }));
    circle(x, r * 0.3, 0.1 * k);
    // 针
    at(x, 0, 0, () => { fill(x, [[0, -r * 0.27], [r * 0.03, 0], [-r * 0.03, 0]]); line(x, [[0, r * 0.27], [r * 0.03, 0], [-r * 0.03, 0]], 0.045 * k, true); }, -0.35);
    circle(x, r * 0.06, 0.05 * k);
  }, { foil: RED }),

  cover("armillary", "浑仪", CLOTH.azurite, below(2.2, 1.8, 0.24), ({ x, W, H, k, foil, clear }) => {
    const r = min(W * 0.33, H * 0.205);
    const cy = 1.7 * k + r;
    x.translate(W / 2, cy);
    foil();
    const hoop = (ry: number, turn: number, q: number, w = 0.05) => { for (const d of [0, 0.075]) oval(x, 0, 0, r * (q - d), max(0.01, r * (q - d) * ry), w * k, turn); };
    hoop(1, 0, 1, 0.075);
    hoop(0.24, 0, 0.99);
    hoop(0.3, -0.62, 0.9);
    hoop(0.3, -1.02, 0.9, 0.035);
    hoop(0.42, 0.95, 0.88, 0.035);
    range(60).forEach((i) => line(x, [pol(r * 0.925, (i / 60) * TAU), pol(r * 1, (i / 60) * TAU)], 0.02 * k));
    // 窥管，斜着穿过中心
    at(x, 0, 0, () => { clear(() => x.fillRect(-r * 0.8, -r * 0.05, r * 1.6, r * 0.1)); foil(); box(x, -r * 0.8, -r * 0.045, r * 1.6, r * 0.09, 0.05 * k); for (const m of [-0.8, 0.72]) x.fillRect(m * r, -r * 0.075, r * 0.08, r * 0.15); }, -0.86);
    clear(() => disc(x, 0, 0, r * 0.13));
    foil();
    disc(x, 0, 0, r * 0.1);
    // 座：两根云柱、一个十字趺
    for (const m of [-1, 1]) { brush(x, [[m * r * 0.72, r * 0.72], [m * r * 0.98, r * 1.0], [m * r * 0.8, r * 1.3], [m * r * 1.05, r * 1.5]], 0.2 * k, () => 1); }
    line(x, [[0, r * 1], [0, r * 1.5]], 0.17 * k);
    for (const [y, q] of [[1.5, 1.25], [1.6, 1.32]]) line(x, [[-q * r, y * r], [q * r, y * r]], (y === 1.5 ? 0.11 : 0.04) * k);
  }),

  cover("luoshu", "洛书", CLOTH.ink, below(2, 1.8, 0.27), ({ x, W, H, k, foil, blind }) => {
    const s = min(W * 0.235, H * 0.165);
    const u = s * 0.155;
    x.translate(W / 2, H * 0.345);
    const node = (a: number, b: number, odd: boolean) => { if (odd) { ring(x, a, b, u * 0.34, 0.055 * k); } else disc(x, a, b, u * 0.38); };
    const chain = (pts: Pt[], odd: boolean) => { for (let i = 1; i < pts.length; i++) { const [[a, b], [c, d]] = [pts[i - 1], pts[i]]; const l = Math.hypot(c - a, d - b); const [e, f] = [((c - a) / l) * u * 0.34, ((d - b) / l) * u * 0.34]; line(x, [[a + e, b + f], [c - e, d - f]], 0.03 * k); } for (const [a, b] of pts) node(a, b, odd); };
    const row = (n: number, turn: number, off = 0, gap = 1.05): Pt[] => range(n).map((i) => { const [a, b] = [(i - (n - 1) / 2) * u * gap, off * u]; return [a * cos(turn) - b * sin(turn), a * sin(turn) + b * cos(turn)] as Pt; });
    foil();
    at(x, 0, -s, () => chain(row(9, 0), true));
    at(x, 0, s, () => chain(row(1, 0), true));
    at(x, -s * 1.05, 0, () => chain(row(3, PI / 2), true));
    at(x, s * 1.05, 0, () => chain(row(7, PI / 2), true));
    chain([[-1.1 * u, 0], [0, 0], [1.1 * u, 0]], true);
    chain([[0, -1.1 * u], [0, 0], [0, 1.1 * u]], true);
    for (const [a, b, n, t] of [[-1, -1, 4, -PI / 4], [1, -1, 2, PI / 4], [-1, 1, 8, PI / 4], [1, 1, 6, -PI / 4]]) at(x, a * s, b * s, () => { for (const m of [-0.5, 0.5]) chain(row(n / 2, t, m * 1.15), false); });
    blind();
    for (const m of [-0.5, 0.5]) { line(x, [[m * s * 1.02, -s * 1.5], [m * s * 1.02, s * 1.5]], 0.08 * k); line(x, [[-s * 1.5, m * s], [s * 1.5, m * s]], 0.08 * k); }
    foil();
    circle(x, s * 1.68, 0.04 * k);
  }),

  cover("counting-rods", "算筹", CLOTH.moss, ({ W, H, k }) => ({ x: W * 0.42, y: 1.9 * k, w: W * 0.58 - 1.7 * k, h: H - 3.8 * k, left: true }), ({ x, W, H, k, foil, blind }) => {
    // 圆周率一位一位往下摆，纵横相间
    const digits = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9, 3, 2, 3];
    const cols = 2;
    const rows = 6;
    const [w, h] = [W * 0.33, H - 2.8 * k];
    const [cw, ch] = [w / cols, h / rows];
    const s = min(cw, ch) * 0.86;
    range(rows * cols).forEach((i) => { const [c, r] = [i % cols, Math.floor(i / cols)]; at(x, 0.9 * k + (c + 0.5) * cw, 1.4 * k + (r + 0.5) * ch, () => { foil(); rod(x, digits[i], (c + r) % 2 === 1, s, 0.12 * k); }); });
    blind();
    range(rows + 1).forEach((i) => line(x, [[0.9 * k, 1.4 * k + i * ch], [0.9 * k + w, 1.4 * k + i * ch]], 0.06 * k));
    range(cols + 1).forEach((i) => line(x, [[0.9 * k + i * cw, 1.4 * k], [0.9 * k + i * cw, 1.4 * k + h]], 0.06 * k));
  }, { foil: PALE }),

  cover("thread-bound", "线装", "#22304a", ({ W, H, k }) => { const u = min(W, H) / 15.5; return { x: W - 1.9 * k - 3 * u, y: 1.55 * k, w: 2.7 * u, h: H * 0.66, upright: true, most: 1.25 * k }; }, ({ x, W, H, k, foil, label, blind }) => {
    // 蓝布面、左边（书脊）一道线、右上一条题签
    label();
    const u = min(W, H) / 15.5;
    x.fillRect(W - 1.9 * k - 3.3 * u, 1.1 * k, 3.3 * u, H * 0.66 + 0.9 * k);
    foil();
    box(x, W - 1.9 * k - 3.15 * u, 1.25 * k, 3 * u, H * 0.66 + 0.6 * k, 0.07 * k);
    box(x, W - 1.9 * k - 3.15 * u + 0.12 * k, 1.37 * k, 3 * u - 0.24 * k, H * 0.66 + 0.36 * k, 0.022 * k);
    const m = 1.35 * k;
    line(x, [[m, 0], [m, H]], 0.055 * k);
    const holes = [0.09, 0.36, 0.64, 0.91];
    for (const t of holes) { line(x, [[0, H * t], [m, H * t]], 0.055 * k); disc(x, m, H * t, 0.085 * k); }
    for (const [t, e] of [[0.09, 0], [0.91, H]]) line(x, [[m, H * t], [0, e]], 0.055 * k);
    blind();
    // 布面上压一层大团云纹，隔行错开
    within(x, rect(x, m + 0.3 * k, 0, W - m, H), () => { for (let j = 0; j * 2.6 * k < H + k; j++) for (let i = 0; i * 4.4 * k < W; i++) { const [a, b] = [m + (0.9 + i * 4.4 + (j % 2 ? 2.2 : 0)) * k, (1.3 + j * 2.6) * k]; if (a < W - 3.9 * k - 3.3 * u || b > H * 0.66 + 3.4 * k) at(x, a, b, () => cloud(x, 0.8 * k, 0.07 * k)); } });
  }, { label: "#6e2320", foil: PALE }),

  cover("book-wrapper", "函套", CLOTH.crimson, ({ W, H, k }) => ({ x: W * 0.385, y: H * 0.2, w: W * 0.615 - 1.6 * k, h: H * 0.6, left: true }), ({ x, W, H, k, foil, blind }) => {
    // 函套的开口走一条如意边，两枚骨签别住
    const X0 = W * 0.235;
    const s = min(1.25 * k, H * 0.055);
    const edge = (d: number): Pt[] => { const lobe = (cy: number): Pt[] => smooth([[X0 + d, cy - 2.1 * s], [X0 + 0.25 * s + d, cy - 1.5 * s], [X0 + 1.15 * s + d, cy - 1.15 * s], [X0 + 1.1 * s + d, cy - 0.5 * s], [X0 + 1.75 * s + d, cy], [X0 + 1.1 * s + d, cy + 0.5 * s], [X0 + 1.15 * s + d, cy + 1.15 * s], [X0 + 0.25 * s + d, cy + 1.5 * s], [X0 + d, cy + 2.1 * s]], 8); return [[X0 + d, -0.1], ...lobe(H * 0.25), ...lobe(H * 0.75), [X0 + d, H + 0.1]]; };
    blind();
    within(x, () => { x.beginPath(); x.moveTo(0, 0); for (const [a, b] of edge(0)) x.lineTo(a, b); x.lineTo(0, H); x.closePath(); }, () => { const u = 1.15 * k; for (let j = -1; j * u * 0.5 < H + u; j++) for (let i = -1; i * u < W * 0.5; i++) { const [a, b] = [(i + (j % 2 ? 0.5 : 0)) * u, j * u * 0.5]; line(x, [[a, b - u / 2], [a + u / 2, b], [a, b + u / 2], [a - u / 2, b]], 0.05 * k, true); disc(x, a, b, 0.06 * k); } });
    foil();
    line(x, edge(0), 0.1 * k);
    line(x, edge(0.2 * k), 0.03 * k);
    for (const y of [H * 0.25, H * 0.75]) at(x, X0 - 0.1 * s, y, () => {
      // 骨签和扣环
      fill(x, smooth([[-2.2 * s, 0], [-1.7 * s, -0.2 * s], [0.5 * s, -0.17 * s], [1.0 * s, 0], [0.5 * s, 0.17 * s], [-1.7 * s, 0.2 * s]], 6, true));
      box(x, -0.55 * s, -0.42 * s, 0.32 * s, 0.84 * s, 0.05 * k);
    });
  }, { foil: PALE }),

  cover("bamboo-slips", "竹简", CLOTH.tea, ({ W, H, k }) => { const n = max(9, Math.round((W - 1.6 * k) / (1.15 * k))); const s = (W - 1.6 * k) / n; const m = Math.ceil(n * 0.36); return { x: 0.8 * k + (n - m - 1) * s + 0.35 * k, y: H * 0.16, w: m * s - 0.7 * k, h: H * 0.68, upright: true, most: 1.45 * k }; }, ({ x, W, H, k, foil, blind }) => {
    const n = max(9, Math.round((W - 1.6 * k) / (1.15 * k)));
    const s = (W - 1.6 * k) / n;
    const m = Math.ceil(n * 0.36);
    const [a, b] = [n - m - 1, n - 1];
    const rnd = dice(3);
    range(n).forEach((i) => {
      if (i > a && i < b) return;
      const [t, d] = [0.8 * k + rnd() * 0.16 * k, rnd() * 0.16 * k];
      const w = i === a ? s * (m) : s;
      foil();
      x.lineWidth = 0.05 * k;
      x.beginPath();
      x.roundRect(0.8 * k + i * s + s * 0.07, t, w - s * 0.14, H - t - 0.8 * k - d, 0.1 * k);
      x.stroke();
      if (i === a) return;
      blind();
      range(3).forEach((j) => line(x, [[0.8 * k + (i + 0.3 + j * 0.2) * s, t + 0.4 * k], [0.8 * k + (i + 0.3 + j * 0.2 + 0.03 * sin(i * 3 + j)) * s, H - 1.4 * k]], 0.03 * k));
    });
    // 三道编绳，一上一下地绕
    foil();
    for (const y of [H * 0.105, H * 0.895]) for (const o of [0, PI]) line(x, range(n * 10 + 1).map((i): Pt => [0.8 * k + (i / 10) * s, y + 0.11 * k * sin((i / 10) * PI * 2 + o)]), 0.06 * k);
    for (const o of [0, 1]) brush(x, [[W - 0.8 * k, H * (0.105 + o * 0.79)], [W - 0.4 * k, H * (0.13 + o * 0.79)], [W - 0.5 * k, H * (0.17 + o * 0.77)]], 0.09 * k, () => 1);
  }, { foil: COPPER }),

  cover("gold-flecked", "洒金笺", CLOTH.cinnabar, ({ W, H, k }) => { const u = min(W, H) / 15.5; return { x: W * 0.5 - 1.55 * u, y: H * 0.15, w: 3.1 * u, h: H * 0.7, upright: true, most: 1.45 * k }; }, ({ x, W, H, k, foil, clear }) => {
    const rnd = dice(18);
    foil();
    // 大小不一的金箔碎片，散在纸上
    range(330).forEach(() => { const [a, b] = [rnd() * W, rnd() * H]; const r = (0.03 + 0.24 * rnd() ** 5) * k; fill(x, range(5).map((i) => { const [p, q] = pol(r * (0.6 + 0.6 * rnd()), (i / 5) * TAU + rnd()); return [a + p, b + q] as Pt; })); });
    const u = min(W, H) / 15.5;
    const [px, py, w, h] = [W * 0.5 - 2.1 * u, H * 0.15 - 0.9 * k, 4.2 * u, H * 0.7 + 1.8 * k];
    clear(() => x.fillRect(px, py, w, h));
    foil();
    box(x, px, py, w, h, 0.09 * k);
    box(x, px + 0.18 * k, py + 0.18 * k, w - 0.36 * k, h - 0.36 * k, 0.025 * k);
  }, { foil: PALE }),
];
