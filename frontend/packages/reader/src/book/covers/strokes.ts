// 画封面用的笔法：都画在当前的坐标上，长度由调用的人给（厘米，或按 r 算）。
import { ribbon, swirl } from "../folio/stamping.js";
import type { Cover, CoverPen, TitlePlace } from "./types.js";

export type X = CanvasRenderingContext2D;
export type Pt = [number, number];
export const TAU = Math.PI * 2;
export const { sin, cos, PI, min, max, sqrt, abs, hypot, floor, ceil, round, atan2 } = Math;

// ------------------------------------------------------------------ 坐标
export const at = (x: X, px: number, py: number, draw: () => void, turn = 0, sx = 1, sy = sx) => {
  x.save();
  x.translate(px, py);
  if (turn) x.rotate(turn);
  if (sx !== 1 || sy !== 1) x.scale(sx, sy);
  draw();
  x.restore();
};
/** 绕着原点转 n 份。 */
export const spin = (x: X, n: number, draw: (i: number) => void, from = 0) => {
  for (let i = 0; i < n; i++) at(x, 0, 0, () => draw(i), from + (i / n) * TAU);
};
/** 左右对称：画一遍，再翻过来画一遍。 */
export const both = (x: X, draw: (side: number) => void) => {
  draw(1);
  at(x, 0, 0, () => draw(-1), 0, -1, 1);
};
export const clamp = (v: number) => max(0, min(1, v));
export const pol = (r: number, a: number): Pt => [r * cos(a), r * sin(a)];
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** 每次都一样的随机数。 */
export const dice = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// ------------------------------------------------------------------ 线和面
export const trace = (x: X, pts: readonly Pt[], close = false) => {
  x.beginPath();
  for (const [a, b] of pts) x.lineTo(a, b);
  if (close) x.closePath();
};
export const line = (x: X, pts: readonly Pt[], w: number, close = false) => {
  trace(x, pts, close);
  x.lineWidth = w;
  x.stroke();
};
export const fill = (x: X, pts: readonly Pt[]) => {
  trace(x, pts, true);
  x.fill();
};
export const ring = (x: X, cx: number, cy: number, r: number, w: number, a = 0, b = TAU) => {
  x.lineWidth = w;
  x.beginPath();
  x.arc(cx, cy, max(0, r), a, b);
  x.stroke();
};
export const disc = (x: X, cx: number, cy: number, r: number) => {
  x.beginPath();
  x.arc(cx, cy, r, 0, TAU);
  x.fill();
};
export const oval = (x: X, cx: number, cy: number, rx: number, ry: number, w: number, turn = 0) => {
  x.beginPath();
  x.ellipse(cx, cy, rx, ry, turn, 0, TAU);
  if (w) {
    x.lineWidth = w;
    x.stroke();
  } else x.fill();
};
export const box = (x: X, px: number, py: number, w: number, h: number, lw: number) => {
  x.lineWidth = lw;
  x.lineJoin = "miter";
  x.strokeRect(px, py, w, h);
};
/** 离边 d 的一圈框。 */
export const frame = ({ x, W, H }: CoverPen, d: number, w: number) => box(x, d, d, W - 2 * d, H - 2 * d, w);
/** 经过这些点的顺滑曲线。 */
export const smooth = (p: readonly Pt[], n = 10, close = false): Pt[] => {
  const out: Pt[] = [];
  const g = (i: number) => (close ? p[(i + p.length) % p.length] : p[max(0, min(p.length - 1, i))]);
  const last = close ? p.length : p.length - 1;
  for (let i = 0; i < last; i++) {
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const f = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  if (!close) out.push(p[p.length - 1] as Pt);
  return out;
};
/** 一笔：两头尖、中间粗（shape 自己定粗细，0 … 1）。 */
export const brush = (x: X, pts: readonly Pt[], w: number, shape: (t: number) => number = (t) => 0.12 + 0.88 * sin(PI * t) ** 0.7, n = 10) =>
  ribbon(x, smooth(pts, n), (t: number) => w * shape(t));
export const taper = (t: number) => 1 - 0.85 * t;
export const curl = (x: X, cx: number, cy: number, r: number, from: number, turns: number, dir: number, w: number, end = 0.12) =>
  ribbon(x, swirl(cx, cy, r, from, turns, dir, end), (t: number) => w * (1 - 0.55 * t));
/** SVG 写的形状，画在 1 单位里，放大 s 倍；w 是线宽（厘米），0 是填满。 */
export const shape = (x: X, d: string, s: number, w = 0) =>
  at(x, 0, 0, () => {
    const p = new Path2D(d);
    if (w) {
      x.lineWidth = w / s;
      x.stroke(p);
    } else x.fill(p);
  }, 0, s);
/** 把一块形状里头裁出来画。 */
export const within = (x: X, path: () => void, draw: () => void) => {
  x.save();
  path();
  x.clip();
  draw();
  x.restore();
};
export const rect = (x: X, a: number, b: number, w: number, h: number) => () => {
  x.beginPath();
  x.rect(a, b, w, h);
};
export const round4 = (x: X, a: number, b: number, w: number, h: number, r: number) => () => {
  x.beginPath();
  x.roundRect(a, b, w, h, r);
};
/** 正多边形的顶点。 */
export const ngon = (n: number, r: number, from = -PI / 2): Pt[] => range(n).map((i) => pol(r, from + (i / n) * TAU));

// ------------------------------------------------------------------ 花、叶、云、水
/** 花瓣一圈：顶上有个小尖，r0 到 r1。 */
export const bloom = (x: X, n: number, r0: number, r1: number, wide: number, w: number, from = 0, tip = 0.08) =>
  spin(x, n, () => {
    x.beginPath();
    x.moveTo(r0, 0);
    x.bezierCurveTo(r0 + (r1 - r0) * 0.3, -wide * 0.62, r1 * 0.94, -wide * 0.66, r1 * (1 - tip), -wide * 0.12);
    x.quadraticCurveTo(r1 * (1 - tip * 0.6), -wide * 0.02, r1, 0);
    x.quadraticCurveTo(r1 * (1 - tip * 0.6), wide * 0.02, r1 * (1 - tip), wide * 0.12);
    x.bezierCurveTo(r1 * 0.94, wide * 0.66, r0 + (r1 - r0) * 0.3, wide * 0.62, r0, 0);
    if (w) {
      x.lineWidth = w;
      x.stroke();
    } else x.fill();
  }, from);
/** 如意云头：正立着，宽约 2r，底在原点。 */
export const RUYI = "M0-1.25C.12-.95.42-1.02.62-.98 1-.9 1.16-.52.98-.24.8.04.42.02.32-.22.25-.42.42-.6.58-.52.46-.2.18-.06 0 .06-.18-.06-.46-.2-.58-.52-.42-.6-.25-.42-.32-.22-.42.02-.8.04-.98-.24-1.16-.52-1-.9-.62-.98-.42-1.02-.12-.95 0-1.25Z";
export const ruyi = (x: X, r: number, w = 0) => {
  if (!w) return shape(x, RUYI, r);
  // 两边各一笔卷进去，再从下面收回来
  both(x, () => {
    ribbon(x, smooth([[0, -1.28], [0.16, -1.08], [0.5, -1.06], [0.92, -0.9], [1.08, -0.52], [0.9, -0.18], [0.56, -0.14], [0.36, -0.36], [0.46, -0.62], [0.7, -0.6], [0.72, -0.42]].map(([a, b]) => [a * r, b * r] as Pt), 8), (t: number) => w * (1.1 - 0.5 * t));
    ribbon(x, smooth([[0, 0], [0.12, -0.12], [0.36, -0.12], [0.56, -0.02]].map(([a, b]) => [a * r, b * r] as Pt), 8), (t: number) => w * (1 - 0.5 * t));
  });
};
/** 祥云：如意头拖一条尾巴，头朝左，长约 3.4s。 */
export const cloud = (x: X, s: number, w: number) => {
  const c = (cx: number, cy: number, r: number, from: number, turns: number, dir: number) => ribbon(x, swirl(cx * s, cy * s, r * s, from, turns, dir, 0.14), (t: number) => w * (1 - 0.35 * t));
  c(-0.55, 0, 0.42, PI * 0.42, 1.55, 1);
  c(0.32, -0.12, 0.5, PI * 0.72, 1.5, 1);
  c(0.98, 0.1, 0.3, PI * 0.95, 1.35, 1);
  brush(x, [[-0.42 * s, 0.4 * s], [0.3 * s, 0.47 * s], [1.2 * s, 0.42 * s], [2.3 * s, 0.24 * s]], w, taper);
  brush(x, [[0.2 * s, 0.64 * s], [0.9 * s, 0.68 * s], [1.7 * s, 0.54 * s]], w * 0.7, undefined);
};
/** 卷叶：从原点长出去，长 l，往 dir 那边卷。 */
export const leaf = (x: X, l: number, wide: number, dir = 1, w = 0) => {
  x.beginPath();
  x.moveTo(0, 0);
  x.bezierCurveTo(l * 0.2, -wide * dir, l * 0.7, -wide * 0.9 * dir, l, -wide * 0.15 * dir);
  x.bezierCurveTo(l * 0.72, wide * 0.05 * dir, l * 0.4, wide * 0.55 * dir, 0, 0);
  if (w) {
    x.lineWidth = w;
    x.stroke();
  } else x.fill();
};
/** 梅花，五瓣。 */
export const plum = (x: X, r: number, w: number, turn = 0) =>
  at(x, 0, 0, () => {
    spin(x, 5, () => ring(x, 0, -r * 0.56, r * 0.42, w, PI * 0.82, PI * 2.18));
    spin(x, 10, () => {
      line(x, [[0, -r * 0.1], [0, -r * 0.42]], w * 0.6);
      disc(x, 0, -r * 0.45, w * 0.95);
    }, 0.1);
    disc(x, 0, 0, r * 0.09);
  }, turn);
/** 竹叶一撇。 */
export const blade = (x: X, l: number, w: number) => ribbon(x, smooth([[0, 0], [l * 0.35, -l * 0.02], [l, l * 0.05]], 8), (t: number) => w * (t < 0.3 ? t / 0.3 : (1 - t) / 0.7) ** 0.8 + w * 0.04);
/** 莲花，侧面，宽约 2r，底在原点。 */
export const lotus = (x: X, r: number, w: number, clear?: (d: () => void) => void) => {
  const p = (a: number, l: number, wide: number) => {
    const go = () => {
      x.beginPath();
      x.moveTo(0, 0);
      x.bezierCurveTo(l * 0.3, -wide, l * 0.75, -wide * 0.85, l, 0);
      x.bezierCurveTo(l * 0.75, wide * 0.85, l * 0.3, wide, 0, 0);
    };
    at(x, 0, 0, () => {
      clear?.(() => { go(); x.fill(); });
      go();
      x.lineWidth = w;
      x.stroke();
      line(x, [[l * 0.42, 0], [l * 0.86, 0]], w * 0.6);
    }, -PI / 2 + a);
  };
  for (const [a, l, wd] of [[1.36, 1.02, 0.2], [1.02, 1.06, 0.26], [0.66, 1.08, 0.3], [0.32, 1.1, 0.32]]) for (const s of [-1, 1]) p(s * a, l * r, wd * r);
  p(0, r * 1.12, r * 0.34);
};
/** 鳞、青海波：一格半径 r 的水纹，填满 w × h。 */
export const seigaiha = (x: X, w: number, h: number, r: number, lw: number, rings = 3) => {
  for (let j = 0, y = 0; y < h + r; j++, y += r / 2) for (let px = j % 2 ? 0 : -r; px <= w + r; px += 2 * r) {
    // 只画露出来的那段弧
    for (let q = 0; q < rings; q++) {
      const s = r * (1 - q / rings);
      const a = covered(s, r);
      if (a < PI / 2) ring(x, px, y + r / 2, s, q ? lw * 0.7 : lw, PI + a, TAU - a);
    }
  }
};
// 下一排的圆（圆心低 r/2、左右各 r）盖住的那段
const covered = (s: number, r: number) => {
  let a = 0;
  for (; a < PI / 2; a += 0.02) if (hypot(s * cos(a) - r, -s * sin(a) - r / 2) >= r) break;
  return a;
};
/** 一层层的山：轮廓由几个峰定，从左到右 0 … 1，高 0 … 1。 */
export const ridge = (w: number, h: number, peaks: readonly Pt[], n = 14): Pt[] => smooth(peaks.map(([a, b]) => [a * w, -b * h] as Pt), n);
/** 盘旋的藤：沿着一条线，两边轮流长出卷须。pts 要顺滑。 */
export const vine = (x: X, pts: readonly Pt[], n: number, r: number, w: number, end?: (px: number, py: number, side: number, i: number) => void) => {
  ribbon(x, pts as Pt[], () => w);
  for (let i = 0; i < n; i++) {
    const j = min(pts.length - 2, floor(((i + 0.5) / n) * pts.length));
    const [a, b] = [pts[j], pts[j + 1]];
    const dir = atan2(b[1] - a[1], b[0] - a[0]);
    const s = i % 2 ? 1 : -1;
    const [cx, cy] = [a[0] + r * cos(dir + (s * PI) / 2), a[1] + r * sin(dir + (s * PI) / 2)];
    ribbon(x, swirl(cx, cy, r, dir - (s * PI) / 2, 1.15, s, 0.22), (t: number) => w * (1 - 0.35 * t));
    at(x, a[0], a[1], () => leaf(x, r * 1.1, r * 0.45, s), dir - s * 0.5);
    end?.(cx, cy, s, i);
  }
};
/** 雷纹：方的回旋，边长 s，左上角在原点。 */
export const thunder = (x: X, s: number, w: number) =>
  line(x, [[0, 1], [0, 0], [1, 0], [1, 1], [0.25, 1], [0.25, 0.28], [0.74, 0.28], [0.74, 0.72], [0.5, 0.72], [0.5, 0.5]].map(([a, b]) => [a * s, b * s] as Pt), w);
/** 团寿。 */
export const shou = (x: X, r: number, w: number) => {
  ring(x, 0, 0, r, w);
  within(x, () => { x.beginPath(); x.arc(0, 0, r, 0, TAU); }, () => {
    line(x, [[0, -r], [0, r]], w);
    for (const m of [-1, 1]) {
      line(x, [[-r, m * r * 0.12], [r, m * r * 0.12]], w);
      line(x, [[-r * 0.62, m * r * 0.4], [r * 0.62, m * r * 0.4]], w);
      for (const s of [-1, 1]) line(x, [[s * r * 0.62, m * r * 0.4], [s * r * 0.62, m * r * 0.68], [s * r * 0.24, m * r * 0.68], [s * r * 0.24, m * r]], w);
    }
  });
};

// ------------------------------------------------------------------ 版式：书名放哪儿
type Size = { W: number; H: number; k: number };
type Place = Cover["title"];
/** 上面一块，h 是高占多少。 */
export const above = (m = 2.4, y = 2.4, h = 0.31, more: Partial<TitlePlace> = {}): Place => ({ W, H, k }: Size) => ({ x: m * k, y: y * k, w: W - 2 * m * k, h: H * h, ...more });
/** 下面一块。 */
export const below = (m = 2.4, y = 2.4, h = 0.28, more: Partial<TitlePlace> = {}): Place => ({ W, H, k }: Size) => ({ x: m * k, y: H - y * k - H * h, w: W - 2 * m * k, h: H * h, ...more });
/** 正中一块：宽、高各占多少，cy 是中心在哪。 */
export const middle = (w: number, h: number, cy = 0.5, more: Partial<TitlePlace> = {}): Place => ({ W, H }: Size) => ({ x: (W * (1 - w)) / 2, y: H * cy - (H * h) / 2, w: W * w, h: H * h, ...more });

export const cover = (key: string, name: string, cloth: string, title: Place, draw: Cover["draw"], more: Partial<Cover> = {}): Cover => ({ key, name, cloth, title, draw, ...more });

/** 布色。 */
export const CLOTH = {
  ink: "#2b2d33", navy: "#1c2740", azurite: "#1b3a50", pine: "#1f3a32", crimson: "#5a1d22", ochre: "#5a3420", rosewood: "#3a2022", night: "#1a1e27",
  plum: "#35293f", cinnabar: "#76241f", indigo: "#232f52", forest: "#25352a", tea: "#453326", soy: "#48211d", raven: "#27333a", sandal: "#4a2c22", slate: "#2d3a3f", wine: "#431b2b", moss: "#36391f", iron: "#33302e",
} as const;
/** 金色。 */
export const PALE = "#e2c48a";
export const RED = "#d99a4e";
export const COPPER = "#cc8c5a";
