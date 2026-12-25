// 锦纹、团花：织在绸缎上、画在瓷器上的纹样。
import { beads, circle, petal, ribbon } from "../folio/stamping.js";
import {
  CLOTH, COPPER, PALE, PI, RED, above, at, below, bloom, both, box, cover, dice, disc, fill, frame, leaf, line, max, middle, min,
  ngon, plum, range, rect, ring, ruyi, sin, smooth, spin, sqrt, thunder, vine, within, type Pt, type X,
} from "./strokes.js";
import type { Cover } from "./types.js";

/** 莲花正面，缠枝上的那种：中间莲蓬，两层花瓣，外面一圈卷叶。 */
const scrollLotus = (x: X, r: number, w: number, clear: (d: () => void) => void) => {
  clear(() => disc(x, 0, 0, r * 1.02));
  bloom(x, 10, r * 0.42, r, r * 0.42, w);
  bloom(x, 10, r * 0.55, r * 0.86, r * 0.16, 0);
  bloom(x, 10, r * 0.24, r * 0.56, r * 0.22, w * 0.8, PI / 10);
  ring(x, 0, 0, r * 0.22, w);
  disc(x, 0, 0, r * 0.05);
  spin(x, 6, () => disc(x, r * 0.13, 0, r * 0.03));
};

/** 开光：上下左右各鼓出一个尖的框。 */
const ogee = (w: number, h: number) => {
  const [a, b] = [w / 2, h / 2];
  const t = min(a, b);
  const pts: Pt[] = [[0, -b], [t * 0.1, -b + t * 0.09], [t * 0.36, -b + t * 0.13], [a - t * 0.22, -b + t * 0.14], [a - t * 0.13, -b + t * 0.24], [a - t * 0.14, -t * 0.3], [a - t * 0.09, -t * 0.1], [a, 0]];
  const q = smooth(pts, 6);
  const right = [...q, ...q.slice(0, -1).reverse().map(([p, r]) => [p, -r] as Pt)];
  return [...right, ...right.slice(1, -1).reverse().map(([p, r]) => [-p, r] as Pt)];
};

export const TEXTILE_COVERS: readonly Cover[] = [
  cover("lotus-scroll", "缠枝莲", CLOTH.navy, above(2.3, 2.1, 0.3), (p) => {
    const { x, W, H, k, foil, clear } = p;
    foil();
    frame(p, 0.9 * k, 0.05 * k);
    const w = 0.055 * k;
    const s = min(W / 15.5, (H * 0.55) / 11.5);
    x.translate(W / 2, H - 1.5 * k);
    both(x, () => {
      const main = smooth([[0, 0], [-1.1 * s, -1.5 * s], [-3.4 * s, -2.1 * s], [-5 * s, -4.1 * s], [-3.9 * s, -6.6 * s], [-1.6 * s, -6.9 * s], [-0.4 * s, -8.3 * s]], 16);
      vine(x, main, 7, 0.74 * s, w);
    });
    at(x, 0, -4.4 * s, () => scrollLotus(x, 1.75 * s, w, clear));
    both(x, () => at(x, -3.45 * s, -4.35 * s, () => scrollLotus(x, 0.98 * s, w * 0.85, clear)));
    at(x, 0, -8.6 * s, () => { x.fillStyle = "#f00"; ruyi(x, 0.52 * s); });
  }),

  cover("baoxiang", "宝相花", CLOTH.wine, below(2.4, 2.2, 0.27), ({ x, W, H, k, foil, blind }) => {
    const r = min(W * 0.36, H * 0.24);
    const w = 0.05 * k;
    x.translate(W / 2, H * 0.335);
    blind();
    ring(x, 0, 0, r * 1.16, 0.12 * k);
    foil();
    // 外层八朵如意，里面一层一层小下去
    spin(x, 8, () => at(x, 0, -r * 0.62, () => { ruyi(x, r * 0.3, w * 1.2); petal2up(x, r * 0.04, r * 0.24, r * 0.07); }));
    spin(x, 8, () => at(x, 0, -r * 0.72, () => { leaf(x, r * 0.24, r * 0.09, 1); leaf(x, r * 0.24, r * 0.09, -1); }, -PI / 2), PI / 8);
    bloom(x, 8, r * 0.3, r * 0.62, r * 0.27, w, PI / 8);
    bloom(x, 8, r * 0.38, r * 0.54, r * 0.1, 0, PI / 8);
    bloom(x, 8, r * 0.16, r * 0.4, r * 0.18, w, 0);
    circle(x, r * 0.17, w * 1.6);
    beads(x, 12, r * 0.12, r * 0.014);
    disc(x, 0, 0, r * 0.05);
  }, { foil: RED }),

  cover("cloud-collar", "如意云肩", CLOTH.indigo, middle(0.58, 0.3), ({ x, W, H, k, foil, blind }) => {
    const r = min(W, H) * 0.235;
    const w = 0.055 * k;
    x.translate(W / 2, H / 2);
    // 四面垂下来的云头，中间留给书名
    const lobe = (px: number, py: number, turn: number, s: number) => at(x, px, py, () => {
      blind();
      ruyi(x, s * 1.08);
      foil();
      ruyi(x, s, w * 1.6);
      at(x, 0, -s * 0.05, () => ruyi(x, s * 0.78, w * 0.7));
      at(x, 0, -s * 0.36, () => { bloom(x, 6, s * 0.06, s * 0.24, s * 0.16, 0); });
      for (const m of [-1, 1]) disc(x, m * s * 0.62, -s * 0.52, s * 0.05);
    }, turn);
    if (W > H) {
      // 横的书：云头从左右两边来
      const q = H * 0.17;
      lobe(-W * 0.5 + q * 1.65, 0, -PI / 2, q);
      lobe(W * 0.5 - q * 1.65, 0, PI / 2, q);
    } else {
      lobe(0, -H * 0.5 + r * 1.95, 0, r);
      lobe(0, H * 0.5 - r * 1.95, PI, r);
    }
    foil();
    for (const [a, b, t] of [[-1, -1, PI * 0.75], [1, -1, -PI * 0.75], [1, 1, -PI * 0.25], [-1, 1, PI * 0.25]]) at(x, a * W * 0.5, b * H * 0.5, () => { ring(x, 0, 0, r * 0.95, w * 1.4); ring(x, 0, 0, r * 0.86, w * 0.6); spin(x, 24, () => petal2(x, r * 0.5, r * 0.8, r * 0.07)); }, t);
  }, { foil: PALE }),

  cover("fret-window", "回纹开光", CLOTH.ink, middle(0.56, 0.36, 0.5), ({ x, W, H, k, foil, blind, clear }) => {
    const n = Math.round(W / (0.86 * k));
    const s = W / n;
    blind();
    for (let i = 0; i < n; i++) for (let j = 0; j * s < H; j++) at(x, (i + 0.14) * s, (j + 0.14) * s, () => { if ((i + j) % 2) { x.translate(s * 0.72, 0); x.scale(-1, 1); } thunder(x, s * 0.72, 0.1 * s); });
    x.translate(W / 2, H / 2);
    const [w, h] = [W * 0.74, H * 0.56];
    clear(() => fill(x, ogee(w, h)));
    foil();
    line(x, ogee(w, h), 0.1 * k, true);
    line(x, ogee(w - 0.5 * k, h - 0.5 * k), 0.035 * k, true);
    for (const m of [-1, 1]) at(x, 0, m * h * 0.5 - m * 0.95 * k, () => { bloom(x, 8, 0.1 * k, 0.42 * k, 0.24 * k, 0); });
  }),

  cover("linked-lozenge", "方胜锦", CLOTH.cinnabar, below(2, 1.9, 0.3), (p) => {
    const { x, W, H, k, foil, blind } = p;
    const h = H * 0.5;
    foil();
    within(x, rect(x, 1.1 * k, 1.1 * k, W - 2.2 * k, h), () => {
      // 两个菱形套在一起是方胜，连成一片；套住的那一小格里放一朵四瓣花
      const s = (W - 2.2 * k) / 5;
      const q = s * 1.1;
      x.translate(W / 2, 1.1 * k + h / 2);
      const n = Math.ceil(max(W / s, h / q) / 2) + 1;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const [cx, cy] = [(i + (j % 2 ? 0.5 : 0)) * s, (j * q) / 2];
        const di = (e: number): Pt[] => [[cx, cy - (q / 2) * e], [cx + (s / 2) * e, cy], [cx, cy + (q / 2) * e], [cx - (s / 2) * e, cy]];
        line(x, di(1.3), 0.075 * k, true);
        line(x, di(1.13), 0.028 * k, true);
        at(x, cx, cy, () => { bloom(x, 4, 0.02 * k, s * 0.17, s * 0.11, 0, PI / 4); });
      }
    });
    foil();
    box(x, 1.1 * k, 1.1 * k, W - 2.2 * k, h, 0.09 * k);
    blind();
    box(x, 1.1 * k, h + 1.5 * k, W - 2.2 * k, H - h - 2.6 * k, 0.07 * k);
  }, { foil: RED }),

  cover("tortoise", "龟背锦", CLOTH.pine, ({ W, H, k }) => ({ x: 1.9 * k, y: 1.9 * k, w: W * 0.66, h: H * 0.32, top: true, left: true }), ({ x, W, H, k, foil, blind }) => {
    const r = 1.05 * k;
    const [dx, dy] = [r * sqrt(3), r * 1.5];
    for (let j = 0; j * dy < H + r; j++) for (let i = -1; i * dx < W + r; i++) {
      const [cx, cy] = [W - i * dx - (j % 2 ? dx / 2 : 0), H - j * dy];
      // 从右下角漫开，越远越淡：金的 → 压的 → 没有
      const d = (W - cx) / W + ((H - cy) / H) * 1.5;
      if (d > 1.12) continue;
      at(x, cx, cy, () => {
        if (d < 0.86) foil(); else blind();
        line(x, ngon(6, r * 0.94), 0.05 * k, true);
        if (d < 0.7) line(x, ngon(6, r * 0.72), 0.03 * k, true);
        if (d < 0.54) { bloom(x, 6, r * 0.12, r * 0.52, r * 0.26, (i + j) % 3 ? 0.035 * k : 0); disc(x, 0, 0, r * 0.07); }
      });
    }
  }),

  cover("coins", "连环钱", CLOTH.tea, above(2, 1.9, 0.27), ({ x, W, H, k, foil, blind }) => {
    const [y, h] = [H * 0.42, H * 0.36];
    const n = Math.round(W / (2.3 * k));
    const s = W / n;
    const rows = max(2, Math.round(h / s));
    const top = y + (h - rows * s) / 2;
    foil();
    within(x, rect(x, 0, top, W, rows * s), () => {
      for (let i = 0; i <= n; i++) for (let j = 0; j <= rows; j++) {
        ring(x, i * s, top + j * s, s * 0.707, 0.05 * k);
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) at(x, (i + 0.5) * s, top + (j + 0.5) * s, () => { line(x, ngon(4, s * 0.17), 0.045 * k, true); disc(x, 0, 0, s * 0.03); });
      for (let i = 0; i <= n; i++) for (let j = 0; j <= rows; j++) at(x, i * s, top + j * s, () => { line(x, ngon(4, s * 0.17), 0.045 * k, true); disc(x, 0, 0, s * 0.03); });
    });
    for (const [a, d] of [[top, -1], [top + rows * s, 1]]) { line(x, [[0, a], [W, a]], 0.1 * k); line(x, [[0, a + d * 0.22 * k], [W, a + d * 0.22 * k]], 0.03 * k); }
    blind();
    line(x, [[0, H - 1.3 * k], [W, H - 1.3 * k]], 0.09 * k);
    line(x, [[0, H - 1.05 * k], [W, H - 1.05 * k]], 0.05 * k);
  }, { foil: COPPER }),

  cover("endless-knot", "盘长结", CLOTH.crimson, below(2.2, 1.8, 0.24), ({ x, W, H, k, foil, clear }) => {
    const s = min(W * 0.062, H * 0.043);
    const w = s * 0.34;
    foil();
    line(x, [[W / 2, 0], [W / 2, H * 0.29 - 3.76 * s]], 0.11 * k);
    x.translate(W / 2, H * 0.29);
    x.save();
    x.rotate(PI / 4);
    // 三横三竖的双线，一上一下地穿
    const strip = (horiz: boolean, i: number, a: number, b: number) => {
      const c = (i - 1) * 2 * s;
      const go = () => { if (horiz) x.fillRect(a, c - w * 1.05, b - a, w * 2.1); else x.fillRect(c - w * 1.05, a, w * 2.1, b - a); };
      clear(go);
      foil();
      for (const m of [-1, 1]) line(x, horiz ? [[a, c + m * w * 0.8], [b, c + m * w * 0.8]] : [[c + m * w * 0.8, a], [c + m * w * 0.8, b]], w * 0.42);
    };
    const e = 2 * s + w * 1.6;
    for (let i = 0; i < 3; i++) strip(true, i, -e, e);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) strip(false, i, (j - 1) * 2 * s - s, (j - 1) * 2 * s + s); else for (const m of [-1, 1]) for (const [a, b] of [[(j - 1) * 2 * s - s, (j - 1) * 2 * s - w * 1.05], [(j - 1) * 2 * s + w * 1.05, (j - 1) * 2 * s + s]]) line(x, [[(i - 1) * 2 * s + m * w * 0.8, a], [(i - 1) * 2 * s + m * w * 0.8, b]], w * 0.42);
    // 边上的耳
    for (let q = 0; q < 4; q++) at(x, 0, 0, () => {
      for (const i of [-1, 0]) for (const d of [w * 0.8, -w * 0.8]) { ring(x, e, (2 * i + 1) * s, s + d, w * 0.42, -PI / 2, PI / 2); }
    }, (q * PI) / 2);
    x.restore();
    // 穗子
    const y0 = 3.76 * s;
    line(x, [[0, y0], [0, y0 + 0.9 * s]], 0.11 * k);
    disc(x, 0, y0 + 1.1 * s, s * 0.34);
    for (let i = -6; i <= 6; i++) line(x, smooth([[i * s * 0.035, y0 + 1.4 * s], [i * s * 0.09, y0 + 2.4 * s], [i * s * 0.1, y0 + 4.4 * s + (i % 2) * s * 0.12]], 6), 0.028 * k);
    x.fillRect(-s * 0.42, y0 + 1.72 * s, s * 0.84, s * 0.12);
  }, { foil: RED }),

  cover("eight-ways", "八达晕", CLOTH.azurite, middle(0.52, 0.3), ({ x, W, H, k, foil, blind, clear }) => {
    // 八角套着方，四面八方连成网，正中空出一个大八角
    const s = W / 3;
    const oct = (r: number) => ngon(8, r, PI / 8);
    x.translate(W / 2, H / 2);
    const rows = Math.ceil(H / s / 2);
    for (let i = -2; i <= 2; i++) for (let j = -rows; j <= rows; j++) at(x, i * s, j * s, () => {
      foil();
      line(x, oct(s * 0.5), 0.055 * k, true);
      blind();
      line(x, oct(s * 0.43), 0.09 * k, true);
      foil();
      line(x, oct(s * 0.36), 0.03 * k, true);
      bloom(x, 8, s * 0.07, s * 0.3, s * 0.16, 0.035 * k, PI / 8);
      bloom(x, 8, s * 0.1, s * 0.2, s * 0.06, 0);
      disc(x, 0, 0, s * 0.03);
      at(x, s / 2, s / 2, () => { line(x, ngon(4, s * 0.14), 0.035 * k, true); disc(x, 0, 0, s * 0.03); });
    });
    const [w, h] = [W * 0.66, H * 0.44];
    const c = min(w, h) * 0.22;
    const hole = (m: number): Pt[] => { const [a, b, q] = [w / 2 - m, h / 2 - m, c - m * 0.4]; return [[-a + q, -b], [a - q, -b], [a, -b + q], [a, b - q], [a - q, b], [-a + q, b], [-a, b - q], [-a, -b + q]]; };
    clear(() => fill(x, hole(-0.24 * k)));
    foil();
    line(x, hole(-0.24 * k), 0.05 * k, true);
    line(x, hole(0), 0.13 * k, true);
  }, { foil: PALE }),

  cover("pearl-roundels", "联珠团窠", CLOTH.ochre, ({ W, H, k }) => ({ x: W * 0.4, y: 1.8 * k, w: W * 0.6 - 1.5 * k, h: H - 3.6 * k, left: true }), ({ x, W, H, k, foil, blind }) => {
    const r = min(W * 0.17, (H - 2.4 * k) / 6.6);
    const cx = W * 0.2;
    const gap = (H - 6 * r) / 4;
    range(3).forEach((i) => at(x, cx, gap + r + i * (2 * r + gap), () => {
      foil();
      circle(x, r, 0.06 * k);
      beads(x, 20, r * 0.87, r * 0.065);
      circle(x, r * 0.74, 0.06 * k);
      if (i === 1) {
        // 一对回头的鸟太小看不清：中间这枚用八出团花
        spin(x, 8, () => at(x, 0, -r * 0.34, () => ruyi(x, r * 0.21, 0.035 * k)));
        bloom(x, 8, r * 0.08, r * 0.34, r * 0.16, 0);
      } else {
        bloom(x, 6, r * 0.2, r * 0.66, r * 0.36, 0.04 * k);
        bloom(x, 6, r * 0.3, r * 0.54, r * 0.13, 0);
        bloom(x, 6, r * 0.06, r * 0.26, r * 0.14, 0.035 * k, PI / 6);
      }
    }));
    range(2).forEach((i) => at(x, cx, gap + 2 * r + gap / 2 + i * (2 * r + gap), () => { if (gap > 0.5 * k) bloom(x, 4, 0, min(gap * 0.62, 0.7 * k), 0.4 * k, 0); }));
    blind();
    line(x, [[W * 0.37, 1.2 * k], [W * 0.37, H - 1.2 * k]], 0.08 * k);
  }),

  cover("falling-petals", "落花流水", CLOTH.slate, above(2, 2, 0.3), ({ x, W, H, k, foil, blind, clear }) => {
    const y0 = H * 0.46;
    const rnd = dice(7);
    foil();
    within(x, rect(x, 0, y0 - 2 * k, W, H), () => {
      const n = 13;
      for (let i = 0; i < n; i++) {
        const y = y0 + ((H - y0) * (i + 0.4)) / n;
        const pts = range(61).map((j): Pt => { const u = j / 60; return [u * W, y + 0.42 * k * sin(u * 8 + i * 0.55) + 0.2 * k * sin(u * 19 - i * 0.9)]; });
        ribbon(x, pts, (t: number) => 0.03 * k + 0.055 * k * max(0, sin(t * 11 + i * 1.7)));
      }
    });
    const flowers = [[0.2, 0.62, 0.95], [0.72, 0.53, 0.72], [0.55, 0.78, 1.15], [0.88, 0.84, 0.85], [0.13, 0.9, 0.7], [0.36, 0.5, 0.45], [0.9, 0.42, 0.4]];
    for (const [a, b, s] of flowers) at(x, a * W, b * H, () => { clear(() => { spin(x, 5, () => disc(x, 0, -s * k * 0.56, s * k * 0.52)); }); foil(); plum(x, s * k, 0.05 * k); }, rnd() * 3);
    blind();
  }, { foil: PALE }),

  cover("persimmon", "柿蒂窠", CLOTH.forest, middle(0.52, 0.34, 0.5), ({ x, W, H, k, foil, blind }) => {
    // 四瓣柿蒂，对着四边，书名在当中的方里
    const [a, b] = [W * 0.31, H * 0.215];
    const w = 0.05 * k;
    x.translate(W / 2, H / 2);
    const petal4 = (g: number): Pt[] => {
      const half = (hw: number, hh: number, reach: number): Pt[] => smooth([[-hw, -hh], [-hw * 0.97, -hh - reach * 0.4], [-hw * 0.5, -hh - reach * 0.74], [0, -hh - reach]], 10);
      const whole = (h: Pt[]) => [...h, ...h.slice(0, -1).reverse().map(([p, q]) => [-p, q] as Pt)];
      const v = whole(half(a + g, b + g, H / 2 - b - 1.2 * k));
      const s = whole(half(b + g, a + g, W / 2 - a - k)).map(([p, q]) => [-q, p] as Pt);
      return [...v, ...s, ...v.map(([p, q]) => [-p, -q] as Pt), ...s.map(([p, q]) => [-p, -q] as Pt)];
    };
    foil();
    line(x, petal4(0), w * 2, true);
    line(x, petal4(-0.24 * k), w * 0.7, true);
    box(x, -a + 0.5 * k, -b + 0.5 * k, 2 * a - k, 2 * b - k, w * 0.7);
    for (const m of [-1, 1]) {
      at(x, 0, m * (b + (H / 2 - b) * 0.36), () => { spin(x, 4, () => at(x, 0, -0.22 * k, () => ruyi(x, 0.6 * k, w * 0.9))); disc(x, 0, 0, 0.1 * k); });
      at(x, m * (a + (W / 2 - a) * 0.36), 0, () => { spin(x, 4, () => at(x, 0, -0.12 * k, () => ruyi(x, 0.34 * k, w * 0.7))); disc(x, 0, 0, 0.06 * k); });
    }
    blind();
    for (const s of [-1, 1]) for (const t of [-1, 1]) at(x, s * W * 0.4, t * H * 0.41, () => { bloom(x, 8, 0.1 * k, 0.9 * k, 0.5 * k, 0); });
  }),
];
function petal2up(x: X, r0: number, r1: number, w: number) {
  petal(x, -PI / 2, r0, r1, w);
  x.fill();
}
function petal2(x: X, r0: number, r1: number, w: number) {
  petal(x, 0, r0, r1, w);
  x.fill();
}
