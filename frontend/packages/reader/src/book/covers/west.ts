// 西边的样式：装饰艺术、哥特、伊斯兰几何、凯尔特编结、新艺术的花草。
import { ribbon } from "../folio/stamping.js";
import {
  CLOTH, COPPER, PALE, PI, RED, TAU, above, at, atan2, below, bloom, both, box, brush, ceil, cos, cover, disc, fill, frame, line, max, middle, min, ngon,
  oval, pol, range, rect, ring, round, sin, smooth, spin, taper, trace, within, type Pt, type X,
} from "./strokes.js";
import type { Cover, CoverPen } from "./types.js";

/** 一条双线的带子，自己压自己：pts 是中线，z 大的在上面。 */
const weave = ({ x, clear, foil }: CoverPen, strands: readonly { p: Pt[]; z: (t: number) => number }[], wide: number, lw: number, size: number) => {
  const parts = strands.flatMap(({ p, z }) => range(ceil((p.length - 1) / size)).map((i) => ({ p, a: i * size, z: z((i * size + size / 2) / (p.length - 1)) })));
  x.lineCap = "butt";
  for (const { p, a } of parts.sort((m, n) => m.z - n.z)) {
    const cut = (d: number) => p.slice(max(0, a - d), a + size + 1 + d);
    clear(() => line(x, cut(0), wide + lw * 3));
    foil();
    line(x, cut(1), wide);
    clear(() => line(x, cut(2), wide - lw * 2));
  }
  foil();
};
/** 圆角框上走一圈的点，匀着分 n 份：[x, y, 法线的方向]。 */
const track = (a: number, b: number, w: number, h: number, r: number, n: number) => {
  const sides: [number, number, number, number][] = [[a + r, b, 0, w - 2 * r], [a + w, b + r, PI / 2, h - 2 * r], [a + w - r, b + h, PI, w - 2 * r], [a, b + h - r, -PI / 2, h - 2 * r]];
  const arc = (PI / 2) * r;
  const all = 2 * (w + h - 4 * r) + 4 * arc;
  return range(n + 1).map((i): [number, number, number] => {
    let s = ((i % n) / n) * all;
    for (const [px, py, d, l] of sides) {
      if (s <= l) return [px + s * cos(d), py + s * sin(d), d + PI / 2];
      s -= l;
      if (s <= arc) {
        const [cx, cy] = [px + l * cos(d) - r * sin(d), py + l * sin(d) + r * cos(d)];
        const t = d - PI / 2 + s / r;
        return [cx + r * cos(t), cy + r * sin(t), t + PI];
      }
      s -= arc;
    }
    return [a + r, b, PI / 2];
  });
};
const tower = ({ x, clear, foil }: CoverPen, w: number, steps: readonly Pt[], lw: number, bars: number) => {
  // steps：[半宽, 高]，从下往上收
  const right = steps.flatMap(([q, h], i): Pt[] => [[q * w, i ? -steps[i - 1][1] : 0], [q * w, -h]]);
  const edge: Pt[] = [...right.map(([a, b]): Pt => [-a, b]), ...[...right].reverse()];
  clear(() => fill(x, edge));
  foil();
  line(x, edge, lw * 1.7);
  range(bars * 2 - 1).forEach((i) => {
    const a = ((i + 1 - bars) / bars) * w;
    const top = max(0, ...steps.filter(([q]) => q * w > Math.abs(a) + w * 0.02).map(([, h]) => h));
    line(x, [[a, 0], [a, -top + lw * 7]], lw * 0.6);
  });
};
const spray = (x: X, p: readonly Pt[], n: number, l: number, w: number, k: number) => {
  // 月桂的一枝：叶子一左一右，越到梢越小
  ribbon(x, p as Pt[], (t: number) => 0.09 * k * (1 - 0.6 * t));
  range(n).forEach((i) => {
    const t = (i + 0.6) / n;
    const j = min(p.length - 2, round(t * (p.length - 1)));
    const dir = atan2(p[j + 1][1] - p[j][1], p[j + 1][0] - p[j][0]);
    const s = l * (1 - 0.42 * t);
    for (const m of [-1, 1]) at(x, ...p[j], () => {
      const e = smooth([[0, 0], [s * 0.3, -w * s * 0.8], [s * 0.7, -w * s * 0.62], [s, 0], [s * 0.7, w * s * 0.62], [s * 0.3, w * s * 0.8]], 6, true);
      if (m > 0) fill(x, e); else { line(x, e, 0.045 * k, true); line(x, [[s * 0.15, 0], [s * 0.8, 0]], 0.028 * k); }
    }, dir + m * 0.62);
    if (i % 3 === 1) disc(x, p[j][0] + l * 0.3 * cos(dir + PI / 2), p[j][1] + l * 0.3 * sin(dir + PI / 2), 0.085 * k);
  });
};

export const WEST_COVERS: readonly Cover[] = [
  cover("deco-sunburst", "旭日", CLOTH.ink, above(2.6, 2.5, 0.31), (pen) => {
    const { x, W, H, k, foil, blind } = pen;
    const d = 0.95 * k;
    const cy = H - d;
    foil();
    frame(pen, d, 0.09 * k);
    frame(pen, d + 0.22 * k, 0.025 * k);
    within(x, rect(x, d + 0.22 * k, H * 0.4, W - 2 * d - 0.44 * k, H * 0.6 - d - 0.22 * k), () => at(x, W / 2, cy, () => {
      const r = min(H * 0.5, W * 0.62);
      range(33).forEach((i) => {
        const a = -PI + (i / 32) * PI;
        if (i % 2) { line(x, [pol(r * 0.36, a), pol(r * 0.82, a)], 0.03 * k); disc(x, ...pol(r * 0.85, a), 0.07 * k); return; }
        const e = r * (i % 4 ? 0.92 : 1.04);
        fill(x, [pol(r * 0.36, a - 0.004), pol(e, a - 0.017), pol(e + 0.25 * k, a), pol(e, a + 0.017), pol(r * 0.36, a + 0.004)]);
      });
      ring(x, 0, 0, r * 0.33, 0.13 * k);
      ring(x, 0, 0, r * 0.3, 0.03 * k);
      range(5).forEach((i) => ring(x, 0, 0, r * (0.045 + i * 0.045), 0.035 * k));
      blind();
      ring(x, 0, 0, r * 1.14, 0.1 * k);
    }));
  }),

  cover("deco-fans", "孔雀扇", CLOTH.raven, middle(0.62, 0.36), ({ x, W, H, k, foil, clear }) => {
    const n = max(3, round(W / (3.9 * k)));
    const r = W / n / 2;
    for (let j = 0, y = 0; y < H + r * 1.1; j++, y += r) for (let px = j % 2 ? r : 0; px <= W + 0.01; px += 2 * r) at(x, px, y, () => {
      clear(() => disc(x, 0, 0, r));
      foil();
      ring(x, 0, 0, r, 0.07 * k, PI, TAU);
      ring(x, 0, 0, r * 0.88, 0.025 * k, PI, TAU);
      range(11).forEach((i) => line(x, [pol(r * 0.8, PI + ((i + 0.5) / 11) * PI), [0, r * 0.94]], 0.03 * k));
      range(11).forEach((i) => disc(x, ...pol(r * 0.8, PI + ((i + 0.5) / 11) * PI), 0.045 * k));
    });
    const [w, h] = [W * 0.76, H * 0.46];
    const c = 1.1 * k;
    const oct = (d: number): Pt[] => { const [a, b, e] = [w / 2 - d, h / 2 - d, c - d * 0.42]; return [[-a + e, -b], [a - e, -b], [a, -b + e], [a, b - e], [a - e, b], [-a + e, b], [-a, b - e], [-a, -b + e]]; };
    at(x, W / 2, H / 2, () => { clear(() => fill(x, oct(-0.3 * k))); foil(); line(x, oct(0), 0.11 * k, true); line(x, oct(0.24 * k), 0.028 * k, true); });
  }, { foil: PALE }),

  cover("deco-towers", "摩天楼", CLOTH.night, above(2, 1.9, 0.29), (pen) => {
    const { x, W, H, k, foil, blind } = pen;
    const s = min(H * 0.56, W * 0.92);
    blind();
    range(4).forEach((i) => ring(x, W / 2, H - 1.3 * k - s * 0.56, s * (0.13 + i * 0.09), 0.07 * k, PI, TAU));
    x.translate(W / 2, H - 1.3 * k);
    const go = (px: number, w: number, h: number, steps: readonly Pt[], bars: number) => at(x, px * W, 0, () => tower(pen, w * W, steps.map(([a, b]) => [a, b * h * s] as Pt), 0.034 * k, bars));
    for (const m of [-1, 1]) go(m * 0.4, 0.062, 0.42, [[1, 0.7], [0.66, 0.9], [0.3, 1]], 3);
    for (const m of [-1, 1]) go(m * 0.3, 0.07, 0.3, [[1, 0.82], [0.6, 1]], 4);
    for (const m of [-1, 1]) go(m * 0.19, 0.075, 0.56, [[1, 0.6], [0.72, 0.8], [0.44, 0.93], [0.16, 1]], 4);
    go(0, 0.105, 0.82, [[1, 0.42], [0.78, 0.62], [0.56, 0.78], [0.34, 0.9], [0.14, 0.97]], 6);
    foil();
    fill(x, [[-0.05 * k, -0.79 * s], [0, -0.96 * s], [0.05 * k, -0.79 * s]]);
    line(x, [[-W * 0.475, 0], [W * 0.475, 0]], 0.1 * k);
    line(x, [[-W * 0.475, 0.2 * k], [W * 0.475, 0.2 * k]], 0.028 * k);
  }, { foil: COPPER }),

  cover("rose-window", "玫瑰窗", CLOTH.wine, below(2.1, 1.8, 0.27), ({ x, W, H, k, foil, blind }) => {
    const r = min(W * 0.39, H * 0.268);
    x.translate(W / 2, 1.7 * k + r);
    blind();
    ring(x, 0, 0, r * 1.07, 0.13 * k);
    foil();
    for (const [q, w] of [[1, 0.1], [0.955, 0.03], [0.6, 0.06], [0.23, 0.07], [0.2, 0.025]]) ring(x, 0, 0, r * q, w * k);
    bloom(x, 8, r * 0.03, r * 0.17, r * 0.11, 0);
    spin(x, 12, () => {
      line(x, [[r * 0.23, 0], [r * 0.47, 0]], 0.075 * k);
      disc(x, r * 0.47, 0, 0.075 * k);
      at(x, 0, 0, () => {
        // 两根柱子中间一个尖拱，拱里一片三叶
        const [a, b] = [pol(r * 0.47, -PI / 12), pol(r * 0.47, PI / 12)];
        x.lineWidth = 0.05 * k;
        x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(r * 0.575, -r * 0.1, r * 0.595, 0); x.quadraticCurveTo(r * 0.575, r * 0.1, ...b); x.stroke();
        for (const [u, v] of [[0.5, 0], [0.445, -0.038], [0.445, 0.038]]) ring(x, r * u, r * v, r * 0.035, 0.028 * k);
        line(x, [[r * 0.27, 0], [r * 0.4, 0]], 0.025 * k);
      }, PI / 12);
    });
    spin(x, 12, () => {
      const q = r * 0.168;
      ring(x, r * 0.778, 0, q, 0.055 * k);
      at(x, r * 0.778, 0, () => { spin(x, 4, () => ring(x, q * 0.42, 0, q * 0.36, 0.028 * k, -PI * 0.78, PI * 0.78)); disc(x, 0, 0, q * 0.13); });
      const [a, b] = pol(r * 0.9, PI / 12); ring(x, a, b, r * 0.036, 0.028 * k);
      const [c, d] = pol(r * 0.652, PI / 12); ring(x, c, d, r * 0.028, 0.028 * k);
    }, PI / 12);
  }, { foil: PALE }),

  cover("lancet-arch", "尖拱", CLOTH.iron, ({ W, H, k }) => { const w = min(W - 2.6 * k, (H - 2.6 * k) * 0.68); const y = 1.3 * k + w * 0.826; return { x: W / 2 - w / 2 + 1.35 * k, y, w: w - 2.7 * k, h: H - 2.3 * k - y }; }, ({ x, W, H, k, foil, blind }) => {
    const w = min(W - 2.6 * k, (H - 2.6 * k) * 0.68);
    const [y0, y1] = [1.3 * k + w * 0.866, H - 1.3 * k];
    x.translate(W / 2, 0);
    const arch = (d: number, lw: number, base = y1) => { const a = Math.acos((w / 2) / (w - d)); x.lineWidth = lw; x.beginPath(); x.moveTo(-w / 2 + d, base); x.lineTo(-w / 2 + d, y0); x.arc(w / 2, y0, w - d, PI, PI + a); x.arc(-w / 2, y0, w - d, -a, 0); x.lineTo(w / 2 - d, base); x.stroke(); };
    foil();
    arch(0, 0.1 * k); arch(0.2 * k, 0.03 * k); arch(0.62 * k, 0.05 * k);
    line(x, [[-w / 2 - 0.3 * k, y1], [w / 2 + 0.3 * k, y1]], 0.1 * k);
    for (const m of [-1, 1]) for (const y of [y0 + 0.1 * k, y1 - 0.5 * k]) fill(x, [[m * (w / 2 - 0.14 * k), y - 0.12 * k], [m * (w / 2 - 0.7 * k), y - 0.12 * k], [m * (w / 2 - 0.62 * k), y + 0.12 * k], [m * (w / 2 - 0.2 * k), y + 0.12 * k]]);
    // 拱头里一枚六叶圆窗，两边各一条泪形
    const q = w * 0.185;
    at(x, 0, y0 - w * 0.36, () => {
      ring(x, 0, 0, q, 0.07 * k); ring(x, 0, 0, q * 0.9, 0.025 * k);
      spin(x, 6, () => { ring(x, q * 0.5, 0, q * 0.27, 0.04 * k); disc(x, q * 0.5, 0, 0.06 * k); });
      ring(x, 0, 0, q * 0.17, 0.04 * k);
    });
    both(x, () => {
      at(x, w * 0.31, y0 - w * 0.15, () => { const e = w * 0.088; ring(x, 0, 0, e, 0.05 * k); spin(x, 4, () => ring(x, e * 0.42, 0, e * 0.36, 0.028 * k, -PI * 0.78, PI * 0.78)); disc(x, 0, 0, e * 0.12); });
    });
    at(x, 0, y0 - w * 0.65, () => { spin(x, 3, () => ring(x, 0, -w * 0.024, w * 0.022, 0.035 * k), PI); });
    blind();
    for (let i = 1; i < 4; i++) for (const m of [-1, 1]) line(x, [[m * (w / 2 + i * 0.32 * k), H], [m * (w / 2 + i * 0.32 * k), 0]], 0.05 * k);
  }),

  cover("girih", "星与十字", CLOTH.azurite, ({ W, H, k }) => ({ x: 1.6 * k, y: 2 * k, w: W * 0.66 - 2.9 * k, h: H - 4 * k, left: true }), ({ x, W, H, k, foil, blind, clear }) => {
    // 八角星和十字相扣，双线的带子
    const x0 = W * 0.67;
    const n = max(4, round(H / (3.7 * k)));
    const a = H / n;
    const R = a / 2;
    const star = (r: number, i = 0.765): Pt[] => range(16).map((j) => pol(j % 2 ? r * i : r, (j / 16) * TAU));
    within(x, rect(x, x0, 0, W - x0, H), () => {
      const each = (go: () => void) => { for (let j = 0; j < n; j++) for (let i = 0; x0 + i * a < W; i++) at(x, x0 + (i + 0.5) * a, (j + 0.5) * a, go); };
      foil();
      each(() => line(x, star(R), 0.2 * k, true));
      clear(() => each(() => line(x, star(R), 0.12 * k, true)));
      foil();
      each(() => { line(x, star(R * 0.62), 0.03 * k, true); bloom(x, 8, R * 0.1, R * 0.5, R * 0.24, 0.035 * k, PI / 8); disc(x, 0, 0, R * 0.09); });
      for (let j = 0; j <= n; j++) for (let i = 0; x0 + i * a <= W + R; i++) at(x, x0 + i * a, j * a, () => { fill(x, range(8).map((q) => pol(R * (q % 2 ? 0.1 : 0.3), (q / 8) * TAU))); });
    });
    line(x, [[x0, 0], [x0, H]], 0.11 * k);
    line(x, [[x0 - 0.24 * k, 0], [x0 - 0.24 * k, H]], 0.028 * k);
    blind();
    line(x, [[x0 - 0.6 * k, 0], [x0 - 0.6 * k, H]], 0.1 * k);
  }),

  cover("peacock-feather", "孔雀翎", CLOTH.pine, ({ W, H, k }) => ({ x: 1.7 * k, y: H * 0.42, w: W * 0.5, h: H * 0.58 - 1.9 * k, left: true }), ({ x, W, H, k, foil, clear }) => {
    const s = min(W * 0.052, H * 0.037);
    const p = smooth([[W * 0.93, H * 1.02], [W * 0.88, H * 0.8], [W * 0.82, H * 0.58], [W * 0.74, H * 0.38], [W * 0.66, H * 0.25]], 30);
    foil();
    // 羽枝：下面疏而短，靠近眼斑密而长
    range(46).forEach((i) => {
      const t = (i / 45) * 0.9;
      const j = min(p.length - 2, round(t * (p.length - 2)));
      const dir = atan2(p[j + 1][1] - p[j][1], p[j + 1][0] - p[j][0]);
      const l = s * (2 + 2.6 * t ** 1.4);
      for (const m of [-1, 1]) at(x, ...p[j], () => {
        const e = smooth([[0, 0], [l * 0.55, m * l * 0.36], [l * 1.0, m * l * 0.52], [l * 1.38, m * l * 0.5]], 8);
        ribbon(x, e, (u: number) => 0.045 * k * (1 - 0.5 * u));
        if (i % 3 === 0) disc(x, ...(e[e.length - 1] as Pt), 0.05 * k);
      }, dir);
    });
    ribbon(x, p, (t: number) => 0.13 * k * (1 - 0.5 * t));
    const [ex, ey] = p[p.length - 1];
    at(x, ex, ey, () => {
      const drop = (q: number, lift = 0): Pt[] => smooth([[2.3 * q * s, 0], [1.0 * q * s, -1.42 * q * s], [-1.05 * q * s, -1.3 * q * s], [-1.75 * q * s, 0], [-1.05 * q * s, 1.3 * q * s], [1.0 * q * s, 1.42 * q * s]].map(([a, b]) => [a + lift * s, b] as Pt), 10, true);
      range(34).forEach((i) => { const a = -PI * 0.78 + (i / 33) * PI * 1.56; line(x, [pol(2.2 * s, a), pol((3.2 + 0.7 * cos(a)) * s, a * 1.02)], 0.03 * k); });
      clear(() => fill(x, drop(1.45)));
      foil();
      line(x, drop(1.45), 0.05 * k, true); line(x, drop(1.3), 0.025 * k, true); line(x, drop(1.02), 0.07 * k, true);
      fill(x, drop(0.74, -0.1));
      clear(() => { fill(x, drop(0.42, -0.35)); });
      foil();
      fill(x, drop(0.24, -0.42));
    }, atan2(p[p.length - 1][1] - p[p.length - 6][1], p[p.length - 1][0] - p[p.length - 6][0]));
  }),

  cover("celtic-plait", "凯尔特编结", CLOTH.forest, middle(0.56, 0.52), (pen) => {
    const { x, W, H, k, foil, blind } = pen;
    const m = 1.75 * k;
    const n = 1440;
    const t = track(m, m, W - 2 * m, H - 2 * m, 1.5 * k, n);
    const turns = 3 * round((2 * (W + H - 4 * m)) / (3 * 2.1 * k)) + 1;
    // 一根带子绕三圈，自己编成三股
    const f = (i: number, s: number) => ((i / n + s) * turns * TAU) / 3;
    weave(pen, range(3).map((s) => ({
      p: t.map(([a, b, d], i): Pt => { const o = 0.62 * k * sin(f(i, s)); return [a + o * cos(d), b + o * sin(d)]; }),
      z: (q: number) => sin(2 * f(q * n, s)),
    })), 0.3 * k, 0.05 * k, 12);
    foil();
    box(x, 0.62 * k, 0.62 * k, W - 1.24 * k, H - 1.24 * k, 0.03 * k);
    box(x, 2.88 * k, 2.88 * k, W - 5.76 * k, H - 5.76 * k, 0.03 * k);
    blind();
    box(x, 3.15 * k, 3.15 * k, W - 6.3 * k, H - 6.3 * k, 0.09 * k);
  }),

  cover("lily-of-the-valley", "铃兰", CLOTH.moss, ({ W, H, k }) => ({ x: W * 0.4, y: H * 0.42, w: W * 0.6 - 1.6 * k, h: H * 0.58 - 1.8 * k, left: true }), ({ x, W, H, k, foil, clear }) => {
    const s = min(W / 15.5, H / 22);
    x.translate(0, H);
    const P = (l: readonly Pt[]) => l.map(([a, b]) => [a * s, -b * s] as Pt);
    const leafy = (edge: readonly Pt[], back: readonly Pt[]) => {
      const [a, b] = [smooth(P(edge), 14), smooth(P(back), 14)];
      clear(() => fill(x, [...a, ...[...b].reverse()]));
      foil();
      line(x, a, 0.07 * k); line(x, b, 0.07 * k);
      for (const q of [0.2, 0.4, 0.6, 0.8]) line(x, a.map(([u, v], i): Pt => [u + (b[i][0] - u) * q, v + (b[i][1] - v) * q]).slice(0, 52), 0.024 * k);
    };
    const stem = (l: readonly Pt[], n: number, from: number) => {
      const p = smooth(P(l), 16);
      foil();
      ribbon(x, p, (t: number) => 0.09 * k * (1 - 0.5 * t));
      range(n).forEach((i) => {
        const t = from + ((i + 0.5) / n) * (1 - from);
        const [a, b] = p[min(p.length - 1, round(t * (p.length - 1)))];
        const q = (0.62 - 0.32 * (i / n)) * s;
        const [dx, dy] = [(i % 2 ? 0.55 : 0.95) * s, (i % 2 ? 0.5 : 0.2) * s];
        brush(x, [[a, b], [a + dx * 0.6, b - 0.12 * s], [a + dx, b + dy]], 0.05 * k, () => 1);
        at(x, a + dx, b + dy, () => {
          const bell = smooth(([[0, 0], [0.55, 0.12], [0.72, 0.62], [0.68, 0.95], [0.98, 1.2], [0.5, 1.12], [0.3, 1.3], [0, 1.14], [-0.3, 1.3], [-0.5, 1.12], [-0.98, 1.2], [-0.68, 0.95], [-0.72, 0.62], [-0.55, 0.12]] as Pt[]).map(([u, v]) => [u * q, v * q] as Pt), 5, true);
          clear(() => fill(x, bell)); foil();
          if (i % 3 === 1) fill(x, bell); else { line(x, bell, 0.05 * k, true); line(x, [[0, q * 0.2], [0, q * 0.8]], 0.025 * k); }
        }, -0.12);
      });
    };
    stem([[2.6, -0.3], [2.7, 6], [3.6, 12], [6.0, 16.6], [9.6, 18.6], [12.4, 18.2]], 9, 0.42);
    leafy([[2.5, -0.4], [0.5, 4], [0.2, 9], [1.4, 14.2]], [[2.9, -0.4], [4.1, 4], [3.6, 9.4], [1.4, 14.2]]);
    leafy([[2.7, -0.4], [2.6, 3], [3.5, 6.6], [5.4, 9.4]], [[3.4, -0.4], [5.3, 2.4], [5.9, 6], [5.4, 9.4]]);
  }, { foil: PALE }),

  cover("laurel", "月桂", CLOTH.crimson, middle(0.52, 0.36, 0.46), ({ x, W, H, k, foil, blind }) => {
    x.translate(W / 2, H * 0.47);
    const [rx, ry] = [W * 0.375, H * 0.36];
    foil();
    both(x, () => spray(x, range(90).map((i): Pt => { const a = PI * 0.515 - (i / 89) * PI * 0.86; return [rx * cos(a), ry * sin(a)]; }), 15, 1.75 * k, 0.17, k));
    // 底下一条带子扎住
    both(x, () => {
      brush(x, [[0, ry], [0.7 * k, ry - 0.55 * k], [1.35 * k, ry - 0.2 * k], [0.8 * k, ry + 0.25 * k], [0, ry]], 0.09 * k, () => 1);
      brush(x, [[0, ry], [0.55 * k, ry + 0.9 * k], [1.5 * k, ry + 1.25 * k], [1.9 * k, ry + 2.0 * k]], 0.16 * k, taper);
    });
    disc(x, 0, ry, 0.2 * k);
    blind();
    oval(x, 0, 0, rx + 1.75 * k, ry + 1.75 * k, 0.08 * k);
  }),

  cover("compass-rose", "罗经花", CLOTH.navy, above(1.9, 1.9, 0.29, { left: true }), ({ x, W, H, k, foil, blind, clear }) => {
    // 海图：玫瑰花在一角，方位线铺过半张纸
    const [cx, cy] = [W * 0.64, H * 0.68];
    const r = min(W * 0.265, H * 0.2);
    blind();
    within(x, rect(x, 0, 0, W, H), () => at(x, cx, cy, () => range(32).forEach((i) => line(x, [pol(r * 1.25, (i / 32) * TAU), pol(W + H, (i / 32) * TAU)], 0.045 * k))));
    x.translate(cx, cy);
    foil();
    ring(x, 0, 0, r * 1.02, 0.03 * k);
    ring(x, 0, 0, r * 0.8, 0.09 * k);
    ring(x, 0, 0, r * 0.74, 0.025 * k);
    range(64).forEach((i) => { if (i % 2) line(x, [pol(r * 0.74, (i / 64) * TAU), pol(r * 0.8, (i / 64) * TAU)], 0.025 * k); });
    const points = (n: number, l: number, w: number, from: number) => spin(x, n, () => {
      const [a, b]: [Pt, Pt] = [pol(l * w, -PI / 4), pol(l * w, PI / 4)];
      clear(() => fill(x, [[0, 0], a, [l, 0], b]));
      foil();
      fill(x, [[0, 0], a, [l, 0]]);
      line(x, [[0, 0], b, [l, 0]], 0.035 * k, true);
    }, from);
    points(16, r * 0.7, 0.16, PI / 16);
    points(8, r * 0.72, 0.2, PI / 8);
    points(4, r * 0.9, 0.24, PI / 4);
    points(4, r * 1.2, 0.24, 0);
    clear(() => disc(x, 0, 0, r * 0.11)); foil();
    ring(x, 0, 0, r * 0.11, 0.05 * k);
    fill(x, ngon(4, r * 0.06));
    at(x, 0, -r * 1.2, () => { trace(x, [[0, -0.75 * k], [0.2 * k, -0.3 * k], [0, -0.08 * k], [-0.2 * k, -0.3 * k]], true); x.fill(); both(x, () => brush(x, [[0.02 * k, -0.12 * k], [0.34 * k, -0.3 * k], [0.46 * k, -0.5 * k], [0.34 * k, -0.58 * k]], 0.1 * k, taper)); });
  }, { foil: RED }),
];
