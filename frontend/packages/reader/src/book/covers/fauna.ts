// 祥禽瑞兽：团龙、团凤、仙鹤、蝠、鱼、蝶。
import { beads, circle, petal, ribbon } from "../folio/stamping.js";
import {
  CLOTH, COPPER, PALE, PI, RED, above, at, atan2, below, both, brush, cloud, cos, cover, curl, disc, fill, hypot, line, max, min,
  oval, pol, range, ring, shou, sin, smooth, spin, taper, within, rect, type Pt, type X,
} from "./strokes.js";
import type { Cover } from "./types.js";

type Clear = (d: () => void) => void;
/** 把 [u, v] 一列点按 s 放大。 */
const by = (s: number, pts: number[][]) => pts.map(([a, b]) => [a * s, b * s] as Pt);

/** 云龙：身子盘成一个圆，头在里面，朝着火珠。r 是整条龙的半径。 */
const dragon = (x: X, r: number, w: number, clear: Clear) => {
  // 身子的中线：从尾巴（外圈）绕一圈多，收到中间抬起头
  const body = smooth(by(r, [[-0.62, 0.74], [-0.9, 0.36], [-0.93, -0.2], [-0.62, -0.72], [-0.08, -0.93], [0.52, -0.78], [0.86, -0.34], [0.84, 0.22], [0.52, 0.62], [0.04, 0.68], [-0.36, 0.42], [-0.42, 0.02], [-0.2, -0.26]]), 12);
  const thick = (t: number) => r * (0.035 + 0.125 * sin(PI * min(1, t * 0.72 + 0.06)) ** 0.9);
  const n = body.length;
  const nor = body.map((_, i): Pt => { const [a, b] = [body[max(0, i - 1)], body[min(n - 1, i + 1)]]; const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const off = (m: number) => body.map(([a, b], i): Pt => [a + nor[i][0] * thick(i / (n - 1)) * m, b + nor[i][1] * thick(i / (n - 1)) * m]);
  // 背鳍
  range(44).forEach((i) => { const j = 3 + Math.round((i / 44) * (n - 8)); const t = thick(j / (n - 1)); const [p, q] = [off(-1)[j], off(-1)[j + 2] || off(-1)[n - 1]]; const m = off(-1.62)[min(n - 1, j + 3)]; void t; fill(x, [p, m, q]); });
  // 爪：腿上三道弯，五个指头
  const leg = (j: number, side: number, reach: number, turn: number) => {
    const [px, py] = off(side * 0.6)[j];
    const dir = atan2(nor[j][1] * side, nor[j][0] * side);
    const knee: Pt = [px + cos(dir + turn) * reach * r, py + sin(dir + turn) * reach * r];
    const d2 = dir - turn * 1.1;
    const paw: Pt = [knee[0] + cos(d2) * reach * 0.75 * r, knee[1] + sin(d2) * reach * 0.75 * r];
    brush(x, [[px, py], knee, paw], 0.07 * r, (t) => 1 - 0.5 * t, 6);
    range(5).forEach((q) => { const a = d2 + (q - 2) * 0.52; brush(x, [paw, [paw[0] + cos(a) * 0.055 * r, paw[1] + sin(a) * 0.055 * r], [paw[0] + cos(a + 0.35) * 0.115 * r, paw[1] + sin(a + 0.35) * 0.115 * r]], 0.026 * r, taper, 4); });
  };
  leg(Math.round(n * 0.24), -1, 0.13, 0.6);
  leg(Math.round(n * 0.4), 1, 0.13, -0.5);
  leg(Math.round(n * 0.57), 1, 0.11, 0.7);
  leg(Math.round(n * 0.74), -1, 0.13, 0.5);
  clear(() => fill(x, [...off(-1), ...off(1).reverse()]));
  line(x, off(-1), w);
  line(x, off(1), w);
  line(x, off(0.42), w * 0.5);
  // 鳞、腹甲
  for (let i = 4; i < n - 6; i += 2) for (const m of [-0.62, -0.1]) { const k = m < -0.4 ? i : i + 1; const [a, b] = off(m)[k]; const t = thick(k / (n - 1)) * 0.3; const d = atan2(nor[k][1], nor[k][0]); ring(x, a, b, t, w * 0.55, d - PI * 1.05, d + PI * 0.05); }
  for (let i = 3; i < n - 5; i += 2) line(x, [off(0.42)[i], off(1)[i]], w * 0.5);
  // 尾
  for (const [a, l] of [[2.0, 0.3], [2.45, 0.26], [1.55, 0.26], [1.1, 0.16]]) brush(x, [body[0], [body[0][0] + cos(a) * l * 0.5 * r, body[0][1] + sin(a) * l * 0.5 * r], [body[0][0] + cos(a - 0.4) * l * r, body[0][1] + sin(a - 0.4) * l * r]], 0.05 * r, (t) => 1 - 0.9 * t, 6);
  // 头：朝右上，张着嘴
  at(x, -0.16 * r, -0.29 * r, () => {
    const s = r * 0.36;
    for (const [a, l] of [[2.5, 0.92], [2.8, 1.05], [3.1, 0.98], [3.42, 0.8]]) brush(x, by(s, [[-0.1, 0.05], [cos(a) * l * 0.55, sin(a) * l * 0.55 + 0.05], [cos(a + 0.3) * l, sin(a + 0.3) * l]]), 0.13 * s, (t) => 1 - 0.85 * t, 6);
    const head = smooth(by(s, [[-0.42, 0.3], [-0.5, -0.06], [-0.24, -0.36], [0.1, -0.36], [0.34, -0.22], [0.66, -0.22], [0.86, -0.36], [1, -0.2], [0.92, -0.02], [0.6, 0.04], [0.36, 0.1], [0.5, 0.22], [0.78, 0.24], [0.8, 0.36], [0.5, 0.46], [0.1, 0.42], [-0.16, 0.5]]), 6, true);
    clear(() => fill(x, head));
    line(x, head, w * 1.1, true);
    for (const a of [0.5, 0.62, 0.74]) fill(x, by(s, [[a, 0.03], [a + 0.05, 0.13], [a + 0.09, 0.02]]));
    disc(x, 0.1 * s, -0.14 * s, 0.075 * s);
    brush(x, by(s, [[-0.06, -0.2], [0.1, -0.28], [0.27, -0.16]]), 0.06 * s);
    for (const [p, q] of [[-0.16, -0.36], [0.02, -0.38]]) brush(x, by(s, [[p, q], [p - 0.12, q - 0.36], [p - 0.44, q - 0.52], [p - 0.52, q - 0.78]]), 0.1 * s, (t) => 1 - 0.7 * t, 6);
    brush(x, by(s, [[0.9, -0.24], [1.2, -0.44], [1.42, -0.2], [1.3, 0.06]]), 0.05 * s, taper);
    brush(x, by(s, [[0.9, -0.06], [1.12, 0.16], [1.04, 0.46], [1.24, 0.6]]), 0.05 * s, taper);
    for (const [a, l] of [[1.2, 0.34], [1.55, 0.4], [1.95, 0.36]]) brush(x, by(s, [[0.3, 0.44], [0.3 + cos(a) * l * 0.6, 0.44 + sin(a) * l * 0.6], [0.3 + cos(a + 0.4) * l, 0.44 + sin(a + 0.4) * l]]), 0.07 * s, taper, 5);
  }, -0.42);
};
export const pearl = (x: X, r: number, w: number) => {
  disc(x, 0, 0, r * 0.4);
  ring(x, 0, 0, r * 0.56, w);
  for (const [a, l] of [[-1.57, 1.5], [-0.9, 1.1], [-2.24, 1.1], [-0.2, 0.9], [-2.94, 0.9]]) brush(x, [pol(r * 0.6, a), pol(r * (0.6 + l * 0.3), a + 0.18), pol(r * (0.5 + l * 0.55), a - 0.1), pol(r * (0.55 + l * 0.75), a + 0.08)], r * 0.17, (t) => 1 - 0.9 * t, 6);
};
/** 仙鹤展翅：头朝上，两翼张开，宽约 2s。 */
const crane = (x: X, s: number, w: number, clear: Clear) => {
  const wing = () => {
    // 飞羽一根根排开，外面几根最长
    range(11).forEach((i) => { const t = i / 10; const a = -0.42 + 1.62 * t; const l = 1.04 - 0.62 * t ** 0.8; const root: Pt = [0.12 + 0.4 * (1 - t), -0.13 + 0.12 * t]; const tip: Pt = [root[0] + cos(a) * l * 0.62, root[1] + sin(a) * l * 0.62]; const q = by(s, [root, [(root[0] + tip[0]) / 2 + 0.03 * sin(a), (root[1] + tip[1]) / 2 - 0.05 * cos(a)], tip]); clear(() => brush(x, q, 0.15 * s, (u) => 0.55 + 0.45 * sin(PI * u))); brush(x, q, 0.085 * s, (u) => 0.35 + 0.65 * sin(PI * min(1, u * 0.85 + 0.1)), 6); });
    const arm = smooth(by(s, [[0.02, -0.2], [0.3, -0.36], [0.62, -0.3], [0.56, -0.14], [0.3, -0.12], [0.1, 0.12]]), 8, true);
    clear(() => fill(x, arm));
    line(x, arm, w, true);
    range(5).forEach((i) => ring(x, (0.2 + 0.08 * i) * s, -0.2 * s, 0.055 * s, w * 0.6, 0.2, PI));
  };
  both(x, wing);
  // 尾、腿
  for (const m of [-1, 1]) line(x, by(s, [[m * 0.04, 0.4], [m * 0.035, 1.02]]), w * 1.1);
  for (const a of [-0.5, -0.25, 0, 0.25, 0.5]) at(x, 0, 0.3 * s, () => { petal(x, PI / 2, 0, 0.3 * s, 0.09 * s); x.fill(); }, a);
  const body = smooth(by(s, [[0, -0.36], [0.12, -0.12], [0.12, 0.14], [0, 0.42], [-0.12, 0.14], [-0.12, -0.12]]), 8, true);
  clear(() => fill(x, body));
  line(x, body, w, true);
  brush(x, by(s, [[0, -0.28], [0.07, -0.5], [-0.05, -0.72], [0.02, -0.92]]), 0.075 * s, (t) => 1 - 0.35 * t);
  disc(x, 0.02 * s, -0.94 * s, 0.05 * s);
  fill(x, by(s, [[-0.02, -0.95], [0.03, -1.24], [0.06, -0.95]]));
};
/** 蝠：两翼卷成如意，头朝上。宽约 2s。 */
export const bat = (x: X, s: number, w: number, clear: Clear) => {
  both(x, () => {
    const wing = smooth(by(s, [[0.06, -0.2], [0.34, -0.5], [0.74, -0.56], [1, -0.24], [0.94, 0.12], [0.76, 0.02], [0.62, 0.2], [0.44, 0.08], [0.28, 0.28], [0.08, 0.2]]), 7);
    clear(() => fill(x, wing));
    line(x, wing, w);
    curl(x, 0.68 * s, -0.24 * s, 0.2 * s, PI * 0.3, 1.2, -1, w * 0.95);
    brush(x, by(s, [[0.12, -0.08], [0.3, -0.26], [0.5, -0.12]]), w * 0.9);
  });
  const body = smooth(by(s, [[0, -0.2], [0.15, -0.06], [0.13, 0.16], [0, 0.32], [-0.13, 0.16], [-0.15, -0.06]]), 7, true);
  clear(() => fill(x, body));
  line(x, body, w, true);
  for (const y of [0.02, 0.11, 0.2]) ring(x, 0, (y - 0.06) * s, 0.09 * s, w * 0.7, 0.5, PI - 0.5);
  clear(() => disc(x, 0, -0.27 * s, 0.17 * s));
  ring(x, 0, -0.27 * s, 0.12 * s, w);
  both(x, () => { fill(x, by(s, [[0.02, -0.38], [0.13, -0.58], [0.13, -0.31]])); disc(x, 0.05 * s, -0.28 * s, 0.022 * s); curl(x, 0.07 * s, 0.4 * s, 0.07 * s, -PI / 2 - 0.6, 1, 1, w * 0.9); });
};
/** 锦鲤，从上面看，身子一弯。长约 2s，头朝右。 */
const koi = (x: X, s: number, w: number, clear: Clear) => {
  const mid = (t: number): Pt => [s * (1 - 1.55 * t), s * 0.3 * sin(t * 3.6 - 0.5)];
  const fat = (t: number) => s * 0.25 * (t < 0.3 ? sin((PI / 2) * min(1, t / 0.3 + 0.12)) : (1 - (t - 0.3) / 0.74) ** 0.85);
  const p = (t: number, m: number): Pt => { const [a, b] = [mid(t - 0.01), mid(t + 0.01)]; const l = hypot(b[0] - a[0], b[1] - a[1]); const c = mid(t); return [c[0] - ((b[1] - a[1]) / l) * fat(t) * m, c[1] + ((b[0] - a[0]) / l) * fat(t) * m]; };
  const side = (m: number) => range(31).map((i) => p(i / 30, m));
  const [tx, ty] = mid(1);
  for (const [a, l] of [[2.55, 0.62], [2.85, 0.5], [3.2, 0.44], [3.55, 0.54], [3.85, 0.66]]) brush(x, [[tx, ty], [tx + cos(a) * l * 0.5 * s, ty + sin(a) * l * 0.5 * s], [tx + cos(a + 0.16) * l * s, ty + sin(a + 0.16) * l * s]], 0.1 * s, (t) => 0.4 + 0.6 * sin(PI * t), 6);
  for (const m of [-1, 1]) { const [a, b] = p(0.32, m); const o = atan2(b - mid(0.32)[1], a - mid(0.32)[0]); for (const q of [0, 0.28, 0.56]) brush(x, [[a, b], [a + cos(o - m * q * -1 - m * -0.5) * 0.2 * s, b + sin(o + m * (q + 0.5)) * 0.2 * s], [a + cos(o + m * (q + 0.62)) * 0.38 * s, b + sin(o + m * (q + 0.62)) * 0.38 * s]], 0.06 * s, (t) => 0.4 + 0.6 * sin(PI * t), 5); }
  const out = [...side(-1), ...side(1).reverse()];
  clear(() => fill(x, out));
  line(x, out, w, true);
  // 鳞：一排排错开的弧
  for (let i = 0; i < 15; i++) for (const m of i % 2 ? [-0.66, 0, 0.66] : [-0.34, 0.34]) { const t = 0.27 + i * 0.044; const [a, b] = p(t, m); const [c, d] = mid(t + 0.02); const [e, f] = mid(t); ring(x, a, b, fat(t) * 0.36, w * 0.6, atan2(d - f, c - e) - PI / 2, atan2(d - f, c - e) + PI / 2); }
  line(x, range(9).map((i) => p(0.23, -1 + i / 4)), w * 0.8);
  for (const m of [-1, 1]) { const [a, b] = p(0.1, m * 0.62); disc(x, a, b, 0.032 * s); brush(x, [p(0.01, m * 0.6), [1.08 * s, mid(0)[1] + m * 0.16 * s], [1.14 * s, mid(0)[1] + m * 0.3 * s]], 0.022 * s, taper, 5); }
};
const butterfly = (x: X, s: number, w: number, fine = true) => {
  both(x, () => {
    const up = smooth(by(s, [[0.04, -0.06], [0.24, -0.56], [0.7, -0.92], [1.04, -0.78], [0.96, -0.3], [0.6, 0.02], [0.06, 0.06]]), 8, true);
    const low = smooth(by(s, [[0.05, 0.06], [0.5, 0.08], [0.74, 0.32], [0.62, 0.62], [0.42, 0.62], [0.4, 0.98], [0.26, 0.62], [0.08, 0.3]]), 8, true);
    line(x, up, w * 1.3, true);
    line(x, low, w * 1.3, true);
    if (!fine) return;
    for (const [a, b] of [[0.88, -0.74], [0.94, -0.5], [0.8, -0.22], [0.52, -0.02]]) brush(x, by(s, [[0.08, -0.04], [a * 0.55, b * 0.62], [a * 0.92, b * 0.92]]), w * 0.8, taper);
    oval(x, 0.72 * s, -0.56 * s, 0.1 * s, 0.13 * s, w, 0.5);
    disc(x, 0.72 * s, -0.56 * s, 0.045 * s);
    oval(x, 0.5 * s, 0.36 * s, 0.085 * s, 0.1 * s, w);
    disc(x, 0.5 * s, 0.36 * s, 0.035 * s);
    brush(x, by(s, [[0.02, -0.22], [0.1, -0.6], [0.26, -0.82]]), w * 0.7, () => 1);
    disc(x, 0.26 * s, -0.83 * s, w * 1.2);
  });
  petal(x, PI / 2, -0.24 * s, 0.42 * s, 0.11 * s);
  x.fill();
};

export const FAUNA_COVERS: readonly Cover[] = [
  cover("coiled-dragon", "团龙", CLOTH.crimson, below(2.1, 1.9, 0.25), (p) => {
    const { x, W, H, k, foil, blind, clear } = p;
    const r = min(W * 0.36, H * 0.25);
    const g: Clear = (d) => { clear(d); foil(); };
    x.translate(W / 2, H * 0.345);
    blind();
    circle(x, r * 1.2, 0.14 * k);
    foil();
    circle(x, r * 1.12, 0.045 * k);
    dragon(x, r, 0.045 * k, g);
    at(x, r * 0.36, -r * 0.24, () => pearl(x, r * 0.13, 0.03 * k));
  }, { foil: RED }),

  cover("phoenix", "团凤", CLOTH.plum, below(2.1, 1.9, 0.25), ({ x, W, H, k, foil, clear }) => {
    const r = min(W * 0.37, H * 0.26);
    const w = 0.045 * k;
    const g: Clear = (d) => { clear(d); foil(); };
    x.translate(W / 2, H * 0.345);
    foil();
    // 三条长尾翎，绕着圆转大半圈，梢上有眼
    range(5).forEach((i) => {
      const q = r * (0.98 - 0.15 * i);
      const a0 = 2.5 - i * 0.08;
      const a1 = a0 - 3.45 + i * 0.52;
      const pts = range(40).map((j): Pt => { const t = j / 39; const rr = q * (0.42 + 0.58 * min(1, t * 3.2) ** 0.7); return pol(rr, a0 + (a1 - a0) * t); });
      ribbon(x, pts, (t: number) => w * (1.6 - 0.7 * t));
      for (let j = 9; j < 36; j += 1) { const [a, b] = [pts[j], pts[j + 1]]; const d = atan2(b[1] - a[1], b[0] - a[0]); for (const m of [-1, 1]) ribbon(x, [a, [a[0] + cos(d + m * 0.5) * r * 0.07, a[1] + sin(d + m * 0.5) * r * 0.07]], (t: number) => w * (0.8 - 0.6 * t)); }
      const e = pts[39];
      const d = atan2(e[1] - pts[37][1], e[0] - pts[37][0]);
      at(x, e[0], e[1], () => { g(() => { petal(x, 0, -r * 0.05, r * 0.27, r * 0.17); x.fill(); }); petal(x, 0, -r * 0.05, r * 0.27, r * 0.17); x.lineWidth = w; x.stroke(); disc(x, r * 0.13, 0, r * 0.034); ring(x, r * 0.13, 0, r * 0.055, w * 0.6); }, d);
    });
    // 翅膀
    const wing = (px: number, py: number, t: number, s: number, flip: number) => at(x, px * r, py * r, () => range(9).forEach((i) => { const a = -1.42 - i * 0.2; const l = s * (0.8 - 0.05 * i) * r; at(x, 0, 0, () => { g(() => { petal(x, 0, 0, l, l * 0.24); x.fill(); }); petal(x, 0, 0, l, l * 0.24); x.lineWidth = w * 0.9; x.stroke(); line(x, [[l * 0.3, 0], [l * 0.82, 0]], w * 0.6); }, a); }), t, 1, flip);
    wing(0.14, -0.02, 0.12, 1.02, 1);
    // 身子、颈、头
    const body = smooth(by(r, [[-0.3, 0.26], [-0.12, -0.04], [0.16, -0.12], [0.3, -0.3], [0.24, -0.46], [0.34, -0.56], [0.46, -0.46], [0.42, -0.2], [0.28, 0.08], [0.02, 0.3]]), 8, true);
    g(() => fill(x, body));
    line(x, body, w * 1.2, true);
    range(3).forEach((j) => range(5 - j).forEach((i) => ring(x, (-0.16 + i * 0.09 + j * 0.05) * r, (0.18 - i * 0.055 - j * 0.03 + 0.02) * r, r * 0.045, w * 0.6, 0.6, PI + 0.4)));
    disc(x, 0.35 * r, -0.47 * r, r * 0.018);
    fill(x, by(r, [[0.43, -0.5], [0.58, -0.44], [0.46, -0.42]]));
    for (const a of [-2.1, -1.8, -1.5]) at(x, 0.33 * r, -0.54 * r, () => { petal(x, 0, 0, r * 0.2, r * 0.055); x.fill(); disc(x, r * 0.21, 0, r * 0.02); }, a);
    wing(-0.02, 0.1, -0.12, 0.8, 1);
    circle(x, r * 1.12, w);
  }, { foil: PALE }),

  cover("twin-cranes", "团鹤", CLOTH.navy, below(2.2, 1.8, 0.25), ({ x, W, H, k, foil, clear }) => {
    const r = min(W * 0.37, H * 0.265);
    const g: Clear = (d) => { clear(d); foil(); };
    x.translate(W / 2, H * 0.345);
    foil();
    circle(x, r, 0.05 * k);
    circle(x, r * 0.965, 0.022 * k);
    for (const m of [0, 1]) at(x, 0, 0, () => at(x, r * 0.38, -r * 0.06, () => crane(x, r * 0.47, 0.04 * k, g), 0.42), m * PI);
    for (const m of [0, 1]) at(x, 0, 0, () => { at(x, r * 0.02, -r * 0.74, () => cloud(x, r * 0.13, 0.05 * k)); }, m * PI);
  }, { foil: PALE }),

  cover("five-bats", "五福捧寿", CLOTH.cinnabar, below(2.2, 2, 0.24), ({ x, W, H, k, foil, clear }) => {
    const r = min(W * 0.33, H * 0.225);
    const g: Clear = (d) => { clear(d); foil(); };
    x.translate(W / 2, H * 0.345);
    foil();
    shou(x, r * 0.34, 0.075 * k);
    circle(x, r * 0.4, 0.025 * k);
    spin(x, 5, () => at(x, 0, -r * 0.8, () => bat(x, r * 0.4, 0.05 * k, g), PI));
    circle(x, r * 1.18, 0.05 * k);
    beads(x, 60, r * 1.25, 0.05 * k);
    circle(x, r * 1.32, 0.025 * k);
  }, { foil: RED }),

  cover("koi", "双鱼", CLOTH.azurite, above(2.2, 1.9, 0.27), ({ x, W, H, k, foil, blind, clear }) => {
    const r = min(W * 0.36, H * 0.265);
    const g: Clear = (d) => { clear(d); foil(); };
    x.translate(W / 2, H * 0.665);
    blind();
    within(x, rect(x, -W, -H * 0.27, 2 * W, H), () => { for (const q of [0.55, 0.8, 1.05, 1.3, 1.55]) circle(x, r * q, 0.07 * k); });
    foil();
    for (const m of [0, 1]) at(x, 0, 0, () => at(x, r * 0.12, -r * 0.5, () => koi(x, r * 0.72, 0.045 * k, g), 0.12), m * PI);
  }, { foil: PALE }),

  cover("butterflies", "百蝶", CLOTH.sandal, ({ W, H, k }) => ({ x: 1.9 * k, y: H * 0.36, w: W * 0.62, h: H * 0.3, left: true }), ({ x, W, H, k, foil, blind }) => {
    const s = min(W / 15.5, H / 22);
    for (const [a, b, q, t] of [[0.78, 0.19, 2.5, 0.5], [0.3, 0.17, 1.25, -0.5], [0.86, 0.6, 1.1, -0.35], [0.66, 0.83, 1.9, -0.7], [0.22, 0.85, 1.35, 0.6], [0.52, 0.3, 0.55, 0.9], [0.92, 0.42, 0.6, 1.1], [0.44, 0.73, 0.6, 0.2]]) at(x, a * W, b * H, () => { if (q < 0.65) blind(); else foil(); butterfly(x, q * s, (q < 0.65 ? 0.1 : 0.045) * k, q > 0.65); }, t);
  }, { foil: COPPER }),

  cover("crane-flight", "云鹤", CLOTH.night, ({ W, H, k }) => ({ x: 1.8 * k, y: H * 0.6, w: W - 3.6 * k, h: H * 0.4 - 1.9 * k, left: true }), ({ x, W, H, foil, blind, clear }) => {
    const s = min(W / 15.5, H / 22);
    const g: Clear = (d) => { clear(d); foil(); };
    blind();
    for (const [a, b, q] of [[0.14, 0.13, 1.1], [0.55, 0.44, 1.3], [0.05, 0.42, 0.9], [0.72, 0.08, 0.9]]) at(x, a * W, b * H, () => cloud(x, q * s, 0.12 * s));
    foil();
    at(x, W * 0.6, H * 0.27, () => crane(x, 3.9 * s, 0.06 * s, g), 0.62);
    at(x, W * 0.2, H * 0.32, () => crane(x, 1.5 * s, 0.04 * s, g), 0.5);
    at(x, W * 0.33, H * 0.12, () => crane(x, 0.95 * s, 0.03 * s, g), 0.72);
  }),
];
