// 山水与楼台。
import { circle, ribbon, swirl } from "../folio/stamping.js";
import {
  CLOTH, COPPER, PALE, PI, RED, TAU, above, at, below, bloom, box, brush, cos, cover, dice, disc, fill, frame, line, max, min, ngon,
  oval, plum, pol, range, rect, ridge, ring, seigaiha, sin, smooth, spin, taper, trace, within, type Pt, type X,
} from "./strokes.js";
import type { Cover } from "./types.js";

/** 一重飞檐：宽 w，高 h，两角翘起来。底边在 y = 0。 */
export const eave = (x: X, w: number, h: number, lw: number, clear: (d: () => void) => void) => {
  const half = (m: number): Pt[] => smooth([[m * w * 0.24, -h], [m * w * 0.31, -h * 0.5], [m * w * 0.42, -h * 0.16], [m * w * 0.54, -h * 0.34]], 8);
  const low: Pt[] = smooth([[w * 0.54, -h * 0.34], [w * 0.4, -h * 0.02], [0, 0], [-w * 0.4, -h * 0.02], [-w * 0.54, -h * 0.34]], 8);
  const all = [...half(1), ...low, ...half(-1).reverse()];
  clear(() => fill(x, all));
  line(x, all, lw, true);
  within(x, () => trace(x, all, true), () => range(17).forEach((i) => { const u = (i - 8) / 8; line(x, smooth([[u * w * 0.24, -h], [u * w * 0.32, -h * 0.5], [u * w * 0.46, 0]], 6), lw * 0.45); }));
};
const boat = (x: X, s: number, w: number) => {
  line(x, smooth([[-1.5 * s, -0.32 * s], [-0.9 * s, 0.04 * s], [0, 0.14 * s], [0.9 * s, 0.02 * s], [1.45 * s, -0.26 * s]], 8), w * 1.4);
  line(x, smooth([[-1.5 * s, -0.32 * s], [-0.6 * s, -0.1 * s], [0.6 * s, -0.1 * s], [1.45 * s, -0.26 * s]], 8), w * 0.8);
  line(x, smooth([[-0.62 * s, -0.1 * s], [-0.5 * s, -0.5 * s], [0, -0.62 * s], [0.4 * s, -0.48 * s], [0.5 * s, -0.1 * s]], 8), w);
  for (const a of [-0.3, 0, 0.26]) line(x, [[a * s, -0.1 * s], [a * 0.9 * s, -0.56 * s]], w * 0.5);
  fill(x, [[0.86 * s, -0.1 * s], [0.84 * s, -0.5 * s], [1.02 * s, -0.5 * s], [1.06 * s, -0.12 * s]]);
  fill(x, [[0.72 * s, -0.52 * s], [0.93 * s, -0.68 * s], [1.14 * s, -0.52 * s]]);
  line(x, [[1.0 * s, -0.4 * s], [1.7 * s, -0.98 * s]], w * 0.6);
};

export const SCENE_COVERS: readonly Cover[] = [
  cover("cliff-sea", "海水江崖", CLOTH.navy, above(2.1, 1.9, 0.29), ({ x, W, H, k, foil, clear }) => {
    const y0 = H * 0.7;
    foil();
    // 立水：一排排斜着的彩条
    const n = Math.round(W / (0.5 * k)) * 2;
    range(n + 1).forEach((i) => { const px = (i / n) * W; const lean = ((px - W / 2) / W) * 2.6 * k; line(x, smooth([[px + lean * 0.2, y0 + 1.6 * k], [px + lean * 0.5 + 0.12 * k, (y0 + H) / 2 + 0.8 * k], [px + lean, H]], 6), (i % 4 === 0 ? 0.09 : 0.032) * k); });
    // 平水
    clear(() => x.fillRect(0, y0, W, 2.2 * k));
    foil();
    within(x, rect(x, 0, y0 - 0.5 * k, W, 2.7 * k), () => at(x, 0, y0 + 0.2 * k, () => seigaiha(x, W, 1.6 * k, 0.86 * k, 0.045 * k)));
    clear(() => x.fillRect(0, y0 + 2.15 * k, W, 0.24 * k));
    foil();
    line(x, [[0, y0 + 2.15 * k], [W, y0 + 2.15 * k]], 0.09 * k);
    // 山石：三座，直上直下
    const rock = (cx: number, h: number, w: number) => {
      const pts = [[-1, 0], [-0.94, 0.42], [-0.6, 0.5], [-0.56, 0.72], [-0.24, 0.78], [-0.17, 1], [0.17, 1], [0.24, 0.78], [0.56, 0.72], [0.6, 0.5], [0.94, 0.42], [1, 0]].map(([a, b]) => [cx + (a * w) / 2, y0 + 0.9 * k - b * h] as Pt);
      clear(() => fill(x, pts));
      foil();
      line(x, pts, 0.085 * k);
      for (const q of [0.78, 0.56, 0.34]) line(x, pts.map(([a, b]) => [cx + (a - cx) * q, y0 + 0.9 * k - (y0 + 0.9 * k - b) * (0.5 + q / 2) ] as Pt), 0.032 * k);
    };
    rock(W * 0.5, min(5.4 * k, H * 0.25), 3.9 * k);
    rock(W * 0.5 - 3.3 * k, 3 * k, 2.7 * k);
    rock(W * 0.5 + 3.3 * k, 3 * k, 2.7 * k);
    // 浪头
    const crest = (cx: number, m: number, s: number) => at(x, cx, y0 + 0.7 * k, () => { range(3).forEach((i) => ribbon(x, [...smooth([[-1.9 * s, 0.4 * s], [-1 * s, (0.1 - i * 0.05) * s], [(-0.4 - i * 0.1) * s, (-0.7 + i * 0.16) * s]], 8), ...swirl(0.02 * s, (-0.72 + i * 0.05) * s, (0.44 - i * 0.12) * s, PI * 1.02, 0.95, 1, 0.3)], (t: number) => 0.07 * k * (1.1 - 0.6 * t))); disc(x, 0.8 * s, -1.2 * s, 0.07 * k); disc(x, 0.45 * s, -1.5 * s, 0.05 * k); }, 0, m, 1);
    crest(W * 0.5 - 5.2 * k, 1, 1 * k);
    crest(W * 0.5 + 5.2 * k, -1, 1 * k);
  }, { foil: PALE }),

  cover("far-peaks", "远岫", CLOTH.raven, above(2, 1.9, 0.27, { left: true, top: true }), ({ x, W, H, k, foil, clear }) => {
    foil();
    ring(x, W * 0.77, H * 0.43, min(W, H) * 0.075, 0.06 * k);
    const hills: [Pt[], number, number][] = [
      [[[-0.1, 0.32], [0.08, 0.5], [0.2, 0.44], [0.36, 0.86], [0.46, 0.7], [0.6, 0.96], [0.76, 0.6], [0.92, 0.72], [1.1, 0.5]], 0.68, 0.5],
      [[[-0.1, 0.6], [0.1, 0.92], [0.24, 0.62], [0.4, 0.72], [0.54, 0.34], [0.72, 0.5], [0.88, 0.3], [1.1, 0.42]], 0.78, 0.36],
      [[[-0.1, 0.2], [0.14, 0.3], [0.34, 0.16], [0.56, 0.5], [0.74, 0.86], [0.88, 0.7], [1.1, 1]], 0.9, 0.34],
      [[[-0.1, 0.7], [0.12, 0.86], [0.34, 0.5], [0.6, 0.3], [0.86, 0.2], [1.1, 0.24]], 1, 0.2],
    ];
    hills.forEach(([p, y, h]) => {
      const pts = ridge(W, H * h * 0.55, p, 16).map(([a, b]) => [a, b + H * y] as Pt);
      clear(() => fill(x, [...pts, [W * 1.1, H * 1.1], [-W * 0.1, H * 1.1]]));
      foil();
      line(x, pts, 0.075 * k);
      // 顺着山势的几道皴，越往下越淡
      range(6).forEach((j) => line(x, pts.map(([a, b]) => [a, b + (0.24 + j * (0.24 + j * 0.05)) * k + 0.05 * k * sin(a * 3 / k + j)] as Pt), 0.03 * k * (1 - j * 0.12)));
    });
  }),

  cover("lone-boat", "孤舟", CLOTH.night, above(2, 2, 0.3, { top: true }), ({ x, W, H, k, foil, blind }) => {
    const s = min(W / 15.5, H / 20);
    foil();
    at(x, W * 0.62, H * 0.66, () => boat(x, 1.7 * s, 0.05 * s));
    const rnd = dice(4);
    range(15).forEach((i) => { const y = H * 0.685 + i * i * 0.028 * s + i * 0.28 * s; if (y > H - 1.2 * k) return; const c = W * (0.62 - 0.02 * i + 0.1 * (rnd() - 0.5)); const l = (2.6 + 0.36 * i) * s * (0.6 + 0.6 * rnd()); line(x, range(24).map((j): Pt => { const t = j / 23; return [c - l + 2 * l * t, y + 0.06 * s * sin(t * 16 + i)]; }), 0.04 * s); if (rnd() > 0.45) { const d = W * (0.12 + 0.24 * ((i * 0.618) % 1)); line(x, [[d, y + 0.12 * s], [d + 1.6 * s * rnd() + 0.5 * s, y + 0.12 * s]], 0.03 * s); } });
    blind();
    line(x, ridge(W, H * 0.09, [[-0.1, 0.1], [0.08, 0.5], [0.2, 0.36], [0.32, 0.9], [0.48, 0.3], [0.62, 0.12]], 14).map(([a, b]) => [a, b + H * 0.6]), 0.12 * k);
  }, { foil: PALE }),

  cover("moon-gate", "月洞门", CLOTH.slate, ({ W, H, k }) => { const r = min(W * 0.37, H * 0.33); return { x: W / 2 - r * 0.76, y: H * 0.47 - r * 0.58, w: r * 1.52, h: r * 1.02, most: 1.2 * k }; }, ({ x, W, H, k, foil, blind }) => {
    const r = min(W * 0.4, H * 0.35);
    const cy = H * 0.47;
    foil();
    ring(x, W / 2, cy, r, 0.16 * k);
    ring(x, W / 2, cy, r - 0.28 * k, 0.035 * k);
    blind();
    // 墙上的砖缝
    x.save();
    x.beginPath(); x.rect(0, 0, W, H * 0.88); x.arc(W / 2, cy, r + 0.3 * k, 0, TAU, true); x.clip();
    for (let j = 0; j * 0.86 * k < H * 0.9; j++) { line(x, [[0, j * 0.86 * k], [W, j * 0.86 * k]], 0.05 * k); for (let i = 0; i * 2 * k < W + 2 * k; i++) line(x, [[(i * 2 + (j % 2)) * k, j * 0.86 * k], [(i * 2 + (j % 2)) * k, (j + 1) * 0.86 * k]], 0.05 * k); }
    x.restore();
    foil();
    line(x, [[0, H * 0.88], [W, H * 0.88]], 0.09 * k);
    line(x, [[0, H * 0.9], [W, H * 0.9]], 0.03 * k);
    // 门里探出来的一枝，和地上的石子路
    within(x, () => { x.beginPath(); x.arc(W / 2, cy, r - 0.3 * k, 0, TAU); }, () => {
      const [bx, by] = [W / 2 + r * 0.95, cy + r * 0.62];
      brush(x, [[bx, by + 0.5 * k], [bx - r * 0.4, by - r * 0.02], [bx - r * 0.85, by + r * 0.06], [bx - r * 1.3, by - r * 0.03]], 0.17 * k, (t) => 1 - 0.8 * t);
      brush(x, [[bx - r * 0.4, by], [bx - r * 0.62, by + r * 0.2], [bx - r * 0.9, by + r * 0.24]], 0.09 * k, taper);
      for (const [a, b, q] of [[0.42, 0, 0.1], [0.83, 0.05, 0.085], [0.64, 0.2, 0.075], [1.15, 0, 0.06]]) at(x, bx - r * a, by + r * b, () => plum(x, r * q, 0.035 * k, a * 5));
    });
    range(3).forEach((j) => range(9).forEach((i) => oval(x, W / 2 + (i - 4 + (j % 2 ? 0.5 : 0)) * (1.05 + j * 0.3) * k, H * (0.92 + j * 0.026), (0.36 + j * 0.1) * k, (0.09 + 0.03 * j) * k, 0.03 * k)));
  }),

  cover("arched-bridge", "拱桥", CLOTH.pine, above(2, 1.9, 0.28), ({ x, W, H, k, foil, blind, clear }) => {
    const [s, y] = [min(W / 15.5, H / 20), H * 0.68];
    const half = min(W * 0.46, 7.4 * s);
    foil();
    const deck = (t: number): Pt => [W / 2 + t * half * 1.08, y - 3.3 * s * cos((t * PI) / 2) ** 1.25 + 0.05 * s];
    const top = range(41).map((i) => deck(-1 + i / 20));
    line(x, top, 0.1 * s);
    line(x, top.map(([a, b]) => [a, b + 0.3 * s] as Pt), 0.035 * s);
    // 栏杆
    range(19).forEach((i) => { const [a, b] = deck(-0.9 + i * 0.1); line(x, [[a, b], [a, b - 0.56 * s]], 0.07 * s); disc(x, a, b - 0.64 * s, 0.08 * s); });
    line(x, range(37).map((i) => { const [a, b] = deck(-0.9 + i * 0.05); return [a, b - 0.4 * s] as Pt; }), 0.035 * s);
    // 拱券：半圆，连倒影是一整个圆
    const r = 2.35 * s;
    ring(x, W / 2, y, r, 0.1 * s, PI, TAU);
    ring(x, W / 2, y, r + 0.42 * s, 0.04 * s, PI, TAU);
    range(15).forEach((i) => { const a = PI + (PI * (i + 0.5)) / 15; line(x, [[W / 2 + r * cos(a), y + r * sin(a)], [W / 2 + (r + 0.42 * s) * cos(a), y + (r + 0.42 * s) * sin(a)]], 0.035 * s); });
    line(x, [[0, y], [W / 2 - r, y]], 0.07 * s);
    line(x, [[W / 2 + r, y], [W, y]], 0.07 * s);
    range(13).forEach((i) => { const d = 0.18 * s + i * 0.26 * s; if (d > r) return; const l = Math.sqrt(r * r - d * d); line(x, [[W / 2 - l, y + d], [W / 2 + l, y + d]], 0.045 * s); });
    range(10).forEach((i) => { const d = y + (0.4 + i * 0.42) * s; if (d > H - k) return; for (const m of [-1, 1]) { const a = W / 2 + m * (3 + 0.6 * ((i * 7) % 5)) * s; line(x, [[a, d], [a + m * (1.4 + ((i * 3) % 4) * 0.5) * s, d]], 0.035 * s); } });
    blind();
    range(3).forEach((i) => ring(x, W / 2, y, r + (1.4 + i * 0.6) * s, 0.07 * s, 0, PI));
    void clear;
  }, { foil: PALE }),

  cover("pagoda", "塔影", CLOTH.sandal, ({ W, H, k }) => ({ x: 1.8 * k, y: 1.9 * k, w: W * 0.45, h: H - 3.8 * k, left: true }), ({ x, W, H, k, foil, blind, clear }) => {
    const s = min(W / 15.5, H / 21);
    const g = (d: () => void) => { clear(d); foil(); };
    blind();
    disc(x, W * 0.74, H * 0.33, 3.3 * s);
    foil();
    x.translate(W * 0.74, H - 1.5 * k);
    line(x, [[-3.4 * s, 0], [3.4 * s, 0]], 0.1 * s);
    line(x, [[-3.9 * s, 0.28 * s], [3.9 * s, 0.28 * s]], 0.04 * s);
    let y = 0;
    range(7).forEach((i) => {
      const w = (3.9 - 0.36 * i) * s;
      const h = (1.42 - 0.08 * i) * s;
      box(x, -w * 0.33, y - h, w * 0.66, h, 0.055 * s);
      for (const m of [-1, 1]) line(x, [[m * w * 0.13, y], [m * w * 0.13, y - h]], 0.035 * s);
      x.beginPath(); x.moveTo(-w * 0.07, y); x.lineTo(-w * 0.07, y - h * 0.4); x.arc(0, y - h * 0.4, w * 0.07, PI, TAU); x.lineTo(w * 0.07, y); x.lineWidth = 0.04 * s; x.stroke();
      line(x, [[-w * 0.4, y - h * 0.24], [w * 0.4, y - h * 0.24]].map(([a, b]) => [a, b] as Pt), 0.03 * s);
      y -= h;
      at(x, 0, y + 0.1 * s, () => eave(x, w * 1.12, 0.78 * s, 0.055 * s, g));
      y -= 0.62 * s;
    });
    line(x, [[0, y], [0, y - 2 * s]], 0.09 * s);
    range(5).forEach((i) => oval(x, 0, y - (0.35 + 0.26 * i) * s, (0.36 - 0.05 * i) * s, 0.07 * s, 0.045 * s));
    disc(x, 0, y - 2.05 * s, 0.13 * s);
  }, { foil: RED }),

  cover("roof-tiles", "青瓦", CLOTH.iron, below(2, 1.8, 0.29), ({ x, W, H, k, foil, blind }) => {
    // 屋面：一垄一垄的瓦，檐口一排瓦当和滴水
    const n = max(7, Math.round(W / (1.7 * k)) | 1);
    const s = W / n;
    const y = H * 0.53;
    blind();
    range(n).forEach((i) => { for (let j = 0; j * 0.72 * k < y; j++) ring(x, (i + 0.5) * s, y - j * 0.72 * k - 0.35 * k, s * 0.33, 0.08 * k, 0.12, PI - 0.12); });
    foil();
    range(n + 1).forEach((i) => { for (const m of [-1, 1]) line(x, [[i * s + m * s * 0.17, 0], [i * s + m * s * 0.17, y]], 0.05 * k); for (let j = 1; j * 1.44 * k < y; j++) ring(x, i * s, y - j * 1.44 * k, s * 0.17, 0.035 * k, 0, PI); });
    range(n + 1).forEach((i) => at(x, i * s, y + s * 0.02, () => { circle(x, s * 0.27, 0.08 * k); circle(x, s * 0.2, 0.03 * k); bloom(x, 5, s * 0.03, s * 0.15, s * 0.1, 0); }));
    range(n).forEach((i) => at(x, (i + 0.5) * s, y, () => { line(x, smooth([[-s * 0.25, s * 0.06], [-s * 0.21, s * 0.26], [-s * 0.08, s * 0.34], [0, s * 0.5], [s * 0.08, s * 0.34], [s * 0.21, s * 0.26], [s * 0.25, s * 0.06]], 6), 0.06 * k); bloom(x, 3, 0, s * 0.13, s * 0.09, 0, PI / 2); }));
  }),

  cover("stepped-lattice", "步步锦", CLOTH.rosewood, ({ W, H, k }) => { const m = 1.8 * k + 3 * min(W, H) * 0.055; return { x: m, y: H * 0.33, w: W - 2 * m, h: H * 0.34, most: 1.25 * k }; }, (p) => {
    const { x, W, H, k, foil, blind } = p;
    foil();
    frame(p, 0.8 * k, 0.13 * k);
    // 一圈套一圈的方框，短棂错开着撑住
    const step = min(W, H) * 0.055;
    x.translate(W / 2, H / 2);
    const [a, b] = [W / 2 - 0.8 * k, H / 2 - 0.8 * k];
    range(3).forEach((i) => {
      const [p1, q1] = [a - i * step, b - i * step];
      const [p2, q2] = [p1 - step, q1 - step];
      box(x, -p2, -q2, 2 * p2, 2 * q2, 0.075 * k);
      const [nx, ny] = [max(2, Math.round(p2 / (2.2 * step))), max(2, Math.round(q2 / (2.2 * step)))];
      for (let j = -nx; j <= nx; j++) if ((j + nx + i) % 2 === 0) for (const m of [-1, 1]) line(x, [[(j / (nx + 0.5)) * p2, m * q1], [(j / (nx + 0.5)) * p2, m * q2]], 0.075 * k);
      for (let j = -ny; j <= ny; j++) if ((j + ny + i) % 2 === 0) for (const m of [-1, 1]) line(x, [[m * p1, (j / (ny + 0.5)) * q2], [m * p2, (j / (ny + 0.5)) * q2]], 0.075 * k);
    });
    const [ia, ib] = [a - 3 * step - 0.26 * k, b - 3 * step - 0.26 * k];
    box(x, -ia, -ib, 2 * ia, 2 * ib, 0.03 * k);
    blind();
    for (const s of [-1, 1]) for (const t of [-1, 1]) at(x, s * (ia - 0.55 * k), t * (ib - 0.55 * k), () => bloom(x, 4, 0, 0.36 * k, 0.24 * k, 0, PI / 4));
  }, { foil: COPPER }),

  cover("leaking-windows", "漏窗", CLOTH.azurite, above(2, 1.9, 0.3), ({ x, W, H, k, foil, blind }) => {
    // 园子里一道墙，四扇花样不同的窗
    const r = min(W * 0.17, H * 0.105);
    const [cx, cy] = [W * 0.23, H * 0.555];
    const edge = [
      () => { x.beginPath(); x.arc(0, 0, r, 0, TAU); },
      () => { x.beginPath(); spin(x, 1, () => {}); range(8).forEach((i) => { const [a, b] = pol(r * 1.05, PI / 8 + (i * PI) / 4); x.lineTo(a, b); }); x.closePath(); },
      () => { const q = r * 0.5; x.beginPath(); for (const [a, b, f] of [[0, -q, PI], [q, 0, -PI / 2], [0, q, 0], [-q, 0, PI / 2]]) x.arc(a, b, q * 0.98, f, f + PI); x.closePath(); },
      () => { const pts = smooth([[-r * 1.05, -r * 0.42], [0, -r * 0.8], [r * 1.05, -r * 0.42]], 10); x.beginPath(); for (const [a, b] of pts) x.lineTo(a, b); x.lineTo(r * 0.62, r * 0.78); x.quadraticCurveTo(0, r * 0.5, -r * 0.62, r * 0.78); x.closePath(); },
    ];
    const inside = [
      () => { range(9).forEach((i) => { const a = (i - 4) * r * 0.26; line(x, [[a - r, -r], [a + r, r]], 0.045 * k); line(x, [[a + r, -r], [a - r, r]], 0.045 * k); }); },
      () => { for (const q of [0.76, 0.5, 0.24]) line(x, ngon(8, r * q, PI / 8), 0.045 * k, true); spin(x, 8, () => line(x, [[r * 0.24, 0], [r * 1.05, 0]], 0.045 * k), PI / 8); },
      () => { for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) ring(x, i * r * 0.27, j * r * 0.27, r * 0.19, 0.035 * k); },
      () => { const u = r * 0.24; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const [a, b] = [(i + (j % 2 ? 0.5 : 0)) * u * 1.732, j * u * 1.5]; line(x, ngon(6, u).map(([p, q]) => [p + a, q + b] as Pt), 0.032 * k, true); } },
    ];
    range(4).forEach((i) => at(x, i % 2 ? W - cx - W * 0.04 : cx + W * 0.04, i < 2 ? cy : cy + r * 2.55, () => {
      blind();
      x.lineWidth = 0.5 * k;
      edge[i]();
      x.stroke();
      foil();
      within(x, edge[i], inside[i]);
      edge[i]();
      x.lineWidth = 0.11 * k;
      x.lineJoin = "miter";
      x.stroke();
    }));
  }, { foil: PALE }),

  cover("caisson", "藻井", CLOTH.cinnabar, below(2.2, 1.7, 0.23), ({ x, W, H, k, foil, blind }) => {
    // 方里套方，一层转四十五度，当中一朵莲
    const r = min(W * 0.4, H * 0.29);
    x.translate(W / 2, H * 0.36);
    foil();
    const sq = (s: number, t: number, w: number) => at(x, 0, 0, () => box(x, -s, -s, 2 * s, 2 * s, w), t);
    sq(r, 0, 0.12 * k);
    sq(r * 0.955, 0, 0.03 * k);
    const teeth = (s: number, n: number, h: number) => spin(x, 4, () => range(n).forEach((i) => { const a = -s + ((i + 0.5) / n) * 2 * s; const u = s / n; line(x, smooth([[a - u, -s], [a - u * 0.6, -s + h * 0.7], [a, -s + h], [a + u * 0.6, -s + h * 0.7], [a + u, -s]], 4), 0.035 * k); }));
    teeth(r * 0.955, 13, r * 0.1);
    const d = r * 0.955 * 0.88 * Math.SQRT1_2;
    sq(r * 0.84, 0, 0.035 * k);
    sq(d * 0.99, PI / 4, 0.08 * k);
    sq(d * 0.92, PI / 4, 0.03 * k);
    const e = d * 0.92 * Math.SQRT1_2;
    at(x, 0, 0, () => teeth(d * 0.92, 9, r * 0.07), PI / 4);
    sq(e * 0.97, 0, 0.07 * k);
    circle(x, e * 0.93, 0.03 * k);
    bloom(x, 12, e * 0.42, e * 0.9, e * 0.34, 0.045 * k);
    bloom(x, 12, e * 0.56, e * 0.8, e * 0.1, 0);
    bloom(x, 8, e * 0.12, e * 0.44, e * 0.24, 0.04 * k, PI / 8);
    disc(x, 0, 0, e * 0.09);
    spin(x, 4, () => { at(x, r * 0.665, r * 0.665, () => at(x, 0, 0, () => { bloom(x, 5, r * 0.02, r * 0.17, r * 0.1, 0.035 * k, PI); disc(x, 0, 0, r * 0.03); }, PI / 4)); at(x, 0, -e * 1.27, () => bloom(x, 3, 0, e * 0.24, e * 0.14, 0, -PI / 2)); });
    blind();
    sq(r * 1.07, 0, 0.12 * k);
  }, { foil: RED }),
];
