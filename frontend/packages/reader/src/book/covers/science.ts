// 自然科学里的图形：天上的、晶体的、分子的、贝壳和声音的。
import { ribbon } from "../folio/stamping.js";
import {
  CLOTH, COPPER, PALE, PI, RED, TAU, above, abs, at, below, box, clamp, cos, cover, dice, disc, fill, floor, hypot, line, max, min, middle, oval, pol, range, rect,
  ring, sin, spin, sqrt, within, type Pt, type X,
} from "./strokes.js";
import type { Cover } from "./types.js";

/** 很多小点一次填完。 */
const dust = (x: X, pts: readonly Pt[], r: number) => {
  x.beginPath();
  for (const [a, b] of pts) { x.moveTo(a + r, b); x.arc(a, b, r, 0, TAU); }
  x.fill();
};
/** 等值线：格子 nx × ny，每格 s，f 在格点上的值。 */
const contour = (x: X, nx: number, ny: number, s: number, f: readonly number[], v: number, w: number) => {
  x.beginPath();
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const [a, b, c, d] = [f[j * (nx + 1) + i], f[j * (nx + 1) + i + 1], f[(j + 1) * (nx + 1) + i + 1], f[(j + 1) * (nx + 1) + i]];
    const e: Pt[] = [];
    if (a > v !== b > v) e.push([i + (v - a) / (b - a), j]);
    if (b > v !== c > v) e.push([i + 1, j + (v - b) / (c - b)]);
    if (d > v !== c > v) e.push([i + (v - d) / (c - d), j + 1]);
    if (a > v !== d > v) e.push([i, j + (v - a) / (d - a)]);
    for (let q = 0; q + 1 < e.length; q += 2) { x.moveTo(e[q][0] * s, e[q][1] * s); x.lineTo(e[q + 1][0] * s, e[q + 1][1] * s); }
  }
  x.lineWidth = w;
  x.stroke();
};
/** 雪花的一枝，六枝转出来。arms：[在哪, 多长]。 */
const flake = (x: X, r: number, w: number, arms: readonly Pt[], core: number) => {
  spin(x, 6, () => {
    line(x, [[r * core, 0], [r, 0]], w);
    for (const [t, l] of arms) for (const m of [-1, 1]) {
      const [a, b] = pol(l * r, (m * PI) / 3);
      line(x, [[t * r, 0], [t * r + a, b]], w * 0.72);
      if (l > 0.2) for (const q of [0.45, 0.7]) line(x, [[t * r + a * q, b * q], [t * r + a * q + l * r * 0.3, b * q]], w * 0.5);
    }
    fill(x, [[r, -w * 1.4], [r + w * 3, 0], [r, w * 1.4], [r - w * 3, 0]]);
  }, PI / 6);
  line(x, range(6).map((i) => pol(r * core, (i / 6) * TAU + PI / 6)), w, true);
  line(x, range(6).map((i) => pol(r * core * 0.6, (i / 6) * TAU + PI / 6)), w * 0.5, true);
};

export const SCIENCE_COVERS: readonly Cover[] = [
  cover("moon-phases", "月相", CLOTH.night, above(2.1, 2.1, 0.34), ({ x, W, H, k, foil, blind }) => {
    const R = W * 0.95;
    const [cx, cy] = [W / 2, H * 0.79 - R];
    const n = 9;
    blind();
    for (const d of [-2.3, 2.3]) ring(x, cx, cy, R + d * k, 0.07 * k);
    foil();
    ring(x, cx, cy, R, 0.024 * k);
    const q = min(W / 15.5, H / 15) * 0.94;
    range(n).forEach((i) => {
      const u = i - 4;
      const a = PI / 2 - (Math.sign(u) * [0, 2.08, 3.92, 5.54, 6.98][abs(u)] * q) / R;
      const r = [0.98, 0.86, 0.74, 0.64, 0.56][abs(u)] * q;
      at(x, cx + R * cos(a), cy + R * sin(a), () => {
        x.save(); x.globalCompositeOperation = "source-over"; x.fillStyle = "#000"; disc(x, 0, 0, r + 0.1 * k); x.restore();
        ring(x, 0, 0, r, 0.028 * k);
        if (abs(u) === 4) return;
        // 亮的一半，加上（减去）半个椭圆
        const side = u <= 0 ? 1 : -1;
        const e = cos((abs(u) / 4) * PI);
        fill(x, [...range(41).map((j) => { const [p, q] = pol(r, -PI / 2 + (j / 40) * PI); return [side * p, q] as Pt; }), ...range(41).map((j) => { const [p, q] = pol(r, PI / 2 - (j / 40) * PI); return [-side * p * e, q] as Pt; })]);
      }, a - PI / 2);
    });
  }, { foil: PALE }),

  cover("orbits", "行星", CLOTH.indigo, above(1.9, 1.9, 0.3, { left: true }), ({ x, W, H, k, foil, blind, clear }) => {
    const R = min(W * 0.8, H * 0.52);
    x.translate(W * 0.6, H * 0.69);
    x.rotate(-0.33);
    const tilt = 0.4;
    foil();
    const orbit = [0.17, 0.26, 0.36, 0.47, 0.64, 0.82, 1];
    orbit.forEach((q, i) => oval(x, 0, 0, R * q, R * q * tilt, (i === 4 ? 0.06 : 0.028) * k));
    clear(() => disc(x, 0, 0, R * 0.075)); foil();
    disc(x, 0, 0, R * 0.06);
    range(16).forEach((i) => line(x, [pol(R * 0.075, (i / 16) * TAU), pol(R * (i % 2 ? 0.095 : 0.115), (i / 16) * TAU)], 0.028 * k));
    [[0.7, 0.1], [2.5, 0.17], [4.0, 0.19], [5.4, 0.14], [2.75, 0.56], [1.2, 0.44], [3.75, 0.27]].forEach(([a, r], i) => at(x, R * orbit[i] * cos(a), R * orbit[i] * tilt * sin(a), () => {
      clear(() => disc(x, 0, 0, (r + 0.1) * k)); foil();
      if (i === 5) { ring(x, 0, 0, r * k, 0.05 * k); disc(x, 0, 0, r * 0.72 * k); oval(x, 0, 0, r * 2.1 * k, r * 0.6 * k, 0.05 * k, 0.5); return; }
      if (i !== 4) { disc(x, 0, 0, r * k); return; }
      ring(x, 0, 0, r * k, 0.05 * k);
      within(x, () => { x.beginPath(); x.arc(0, 0, r * k, 0, TAU); }, () => { for (const [y, w] of [[-0.3, 0.05], [-0.13, 0.12], [0.08, 0.05], [0.24, 0.09]]) line(x, [[-k, y * k], [k, y * k]], w * k); });
    }));
    const rnd = dice(8);
    dust(x, range(170).map((): Pt => { const [a, q] = [rnd() * TAU, R * (0.535 + 0.045 * rnd())]; return [q * cos(a), q * tilt * sin(a)]; }), 0.02 * k);
    blind();
    oval(x, 0, 0, R * 1.18, R * 1.18 * tilt, 0.09 * k);
  }),

  cover("orbital", "电子云", CLOTH.raven, below(2.1, 1.8, 0.25), ({ x, W, H, k, foil, blind }) => {
    // 3d z² 的截面：点的疏密就是找到电子的机会
    const R = min(W * 0.43, H * 0.29);
    x.translate(W / 2, 1.5 * k + R);
    const rnd = dice(32);
    const pts: Pt[] = [];
    for (let i = 0; i < 60000 && pts.length < 5200; i++) {
      const [a, b] = [rnd() * 2 - 1, rnd() * 2 - 1];
      const q = hypot(a, b);
      if (q > 1 || q < 0.001) continue;
      const g = (3 * (b / q) ** 2 - 1) * (q * 9.5) ** 2 * Math.exp((-q * 9.5) / 1.5);
      if (rnd() < (g * g) / 6) pts.push([a * R, b * R]);
    }
    foil();
    dust(x, pts, 0.026 * k);
    blind();
    for (const q of [1, 0.66, 0.33]) ring(x, 0, 0, R * q, 0.06 * k);
    foil();
    // 两条节面
    const e = Math.acos(1 / sqrt(3));
    x.setLineDash([0.16 * k, 0.16 * k]);
    for (const a of [e, -e]) line(x, [pol(-R, a - PI / 2), pol(R, a - PI / 2)], 0.022 * k);
    x.setLineDash([]);
  }, { foil: PALE }),

  cover("graphene", "石墨烯", CLOTH.ink, above(2, 2, 0.32), ({ x, W, H, k, foil }) => {
    const see = (a: number, b: number): [number, number, number] => {
      // a 往右，b 往远处；一层起伏的膜
      const z = 0.55 * sin(a * 0.42 + b * 0.3) + 0.35 * sin(a * 0.2 - b * 0.5 + 1);
      const d = 6.4 / (6.4 + b);
      return [W / 2 + a * d * W * 0.115, H * 0.47 + (H * 0.55) * d ** 1.05 - z * d * H * 0.05, d];
    };
    foil();
    const h = sqrt(3) / 2;
    const show = ([, y]: readonly number[]) => y > H * 0.52 && y < H * 1.05;
    for (let j = -2; j < 15; j++) for (let i = -14; i < 15; i++) {
      const [a, b] = [(i + (j % 2 ? 0.5 : 0)) * 2 * h * 0.8, j * 1.5 * 0.8];
      const me = see(a, b + 0.4);
      const up = see(a, b + 1.2);
      const [l, r] = [see(a - h * 0.8, b), see(a + h * 0.8, b)];
      for (const o of [up, l, r]) if (show(me) && show(o)) line(x, [[me[0], me[1]], [o[0], o[1]]], 0.085 * k * me[2] ** 1.5);
      for (const o of [me, l]) if (show(o)) disc(x, o[0], o[1], 0.2 * k * o[2] ** 1.6);
    }
  }, { foil: COPPER }),

  cover("double-helix", "双螺旋", CLOTH.plum, ({ W, H, k }) => ({ x: 1.7 * k, y: 2 * k, w: W * 0.51, h: H * 0.48, left: true, top: true }), ({ x, W, H, k, foil, clear }) => {
    const A = min(W * 0.13, H * 0.1);
    const L = hypot(W, H);
    x.translate(W * 0.77, H * 0.5);
    x.rotate(0.2);
    const pitch = A * 5.6;
    const f = (y: number, s: number) => (y / pitch) * TAU + s * 2.35;
    const n = 420;
    const y = (i: number) => -L / 2 + (i / n) * L;
    foil();
    for (let i = 0; i < L / (pitch / 11); i++) {
      const v = -L / 2 + (i * pitch) / 11;
      const [a, b] = [A * sin(f(v, 0)), A * sin(f(v, 1))];
      line(x, [[a, v], [a + (b - a) * 0.46, v]], 0.09 * k);
      line(x, [[a + (b - a) * 0.54, v], [b, v]], 0.035 * k);
    }
    // 先画后面的半圈，再画前面的，前面的压住后面的
    for (const front of [false, true]) for (const s of [0, 1]) {
      let run: number[] = [];
      const end = () => {
        if (run.length > 1) {
          const p = run.map((i): Pt => [A * sin(f(y(i), s)), y(i)]);
          const w = (t: number) => k * (front ? 0.24 + 0.16 * sin(PI * t) : 0.24 - 0.13 * sin(PI * t));
          if (front) { clear(() => ribbon(x, p, (t: number) => w(t) + 0.2 * k)); foil(); }
          ribbon(x, p, w);
        }
        run = [];
      };
      range(n + 1).forEach((i) => { if (cos(f(y(i), s)) > 0 === front) run.push(i); else end(); });
      end();
    }
  }),

  cover("sunflower", "葵花籽", CLOTH.ochre, above(1.9, 1.9, 0.27, { left: true }), ({ x, W, H, k, foil, blind }) => {
    // 每一颗比前一颗转过 137.5°
    const R = min(W * 0.5, H * 0.27);
    x.translate(W * 0.42, H - R * 0.86);
    const g = PI * (3 - sqrt(5));
    const n = 520;
    foil();
    range(n).forEach((i) => {
      const t = sqrt((i + 0.5) / n);
      const s = R * 0.036 * (0.35 + 0.75 * t);
      at(x, ...pol(R * t, i * g), () => fill(x, [[-s * 1.25, 0], [0, -s * 0.72], [s * 1.25, 0], [0, s * 0.72]]), i * g);
    });
    range(55).forEach((i) => at(x, 0, 0, () => { const e = R * (i % 2 ? 1.3 : 1.42); x.lineWidth = 0.04 * k; x.beginPath(); x.moveTo(R * 1.05, 0); x.quadraticCurveTo(R * 1.2, -R * 0.075, e, 0); x.quadraticCurveTo(R * 1.2, R * 0.075, R * 1.05, 0); x.stroke(); }, (i / 55) * TAU));
    blind();
    ring(x, 0, 0, R * 1.5, 0.1 * k);
  }, { foil: RED }),

  cover("nautilus", "鹦鹉螺", CLOTH.slate, below(2.1, 1.8, 0.27), ({ x, W, H, k, foil, blind }) => {
    const b = Math.log(3.05) / TAU;
    const R = min(W * 0.46, H * 0.335);
    x.translate(W * 0.455, H * 0.355);
    const end = 6 * PI + 0.35;
    const r = (t: number) => R * Math.exp(b * (t - end));
    const P = (t: number, q = 1): Pt => pol(r(t) * q, t);
    foil();
    ribbon(x, range(260).map((i) => P(end - (i / 259) * 6.3 * PI + 0)), (t: number) => 0.12 * k * (1 - 0.8 * t));
    // 隔板：一间一间越来越小，最外面一间是空的
    let t = end - PI * 0.62;
    for (let i = 0; i < 34; i++) {
      const [o, q] = [P(t), P(t - TAU + 0.16)];
      const m = P(t - 0.23, 0.66);
      x.lineWidth = max(0.018, 0.055 * (r(t) / R) ** 0.6) * k;
      x.beginPath(); x.moveTo(...o); x.quadraticCurveTo(...m, ...q); x.stroke();
      const c: Pt = [o[0] * 0.25 + m[0] * 0.5 + q[0] * 0.25, o[1] * 0.25 + m[1] * 0.5 + q[1] * 0.25];
      if (r(t) > R * 0.12) disc(x, ...c, 0.09 * k * sqrt(r(t) / R));
      t -= 0.235;
    }
    const [m0, m1] = [P(end), P(end - TAU)];
    x.lineWidth = 0.07 * k;
    x.beginPath(); x.moveTo(...m0); x.quadraticCurveTo((m0[0] + m1[0]) / 2 - R * 0.03, (m0[1] + m1[1]) / 2 - R * 0.16, ...m1); x.stroke();
    blind();
    for (let i = 0; i < 9; i++) { const a = end - 0.18 - i * 0.2; line(x, range(12).map((j) => P(a - 0.03 * j, 0.96 - j * 0.05)), 0.08 * k); }
  }, { foil: PALE }),

  cover("chladni", "声纹", CLOTH.sandal, ({ W, H, k }) => { const s = min((H - 4 * k) / 3, W * 0.29); return { x: 1.4 * k + s + 1.1 * k, y: 1.8 * k, w: W - s - 4 * k, h: H - 3.6 * k, left: true }; }, ({ x, W, H, k, foil, blind }) => {
    // 板子一响，沙子聚到不动的线上
    const s = min((H - 4 * k) / 3, W * 0.29);
    const rnd = dice(17);
    [[2, 5, 1], [3, 7, -1], [4, 6, 1]].forEach(([m, n, sign], i) => at(x, 1.4 * k + s / 2, H / 2 + (i - 1) * min(s + 1.6 * k, (H - 2.8 * k - s) / 2), () => {
      const pts: Pt[] = [];
      for (let q = 0; q < 26000 && pts.length < 2300; q++) {
        const [a, b] = [rnd() * 2 - 1, rnd() * 2 - 1];
        const u = (v: number, c: number) => cos((c * PI * (v + 1)) / 2);
        const v = u(a, m) * u(b, n) + sign * u(a, n) * u(b, m);
        if (abs(v) < 0.13 * rnd() ** 1.6) pts.push([(a * s) / 2.12, (b * s) / 2.12]);
      }
      foil();
      dust(x, pts, 0.024 * k);
      box(x, -s / 2, -s / 2, s, s, 0.07 * k);
      blind();
      box(x, -s / 2 - 0.16 * k, -s / 2 - 0.16 * k, s + 0.32 * k, s + 0.32 * k, 0.1 * k);
    }));
  }, { foil: PALE }),

  cover("contours", "等高线", CLOTH.pine, middle(0.7, 0.34, 0.44), ({ x, W, H, k, foil, blind }) => {
    const s = 0.24 * k;
    const [nx, ny] = [Math.ceil(W / s), Math.ceil(H / s)];
    const hills = [[0.95, 0.04, 0.3, 1.15], [0.1, 0.98, 0.32, 1.25], [0.62, 0.9, 0.2, 0.75], [0.02, 0.1, 0.2, 0.6], [1.02, 0.66, 0.17, 0.62], [0.42, -0.04, 0.16, 0.4]];
    const f = range((nx + 1) * (ny + 1)).map((i) => {
      const [a, b] = [((i % (nx + 1)) * s) / W, (floor(i / (nx + 1)) * s) / H];
      const [u, v] = [a + 0.025 * sin(b * 21) + 0.012 * sin(a * 37 + b * 11), b + 0.02 * sin(a * 17 + 1)];
      let q = 0;
      for (const [cx, cy, r, h] of hills) q += h * Math.exp(-((u - cx) ** 2 + (v - cy) ** 2 * 1.5) / (r * r));
      // 书名那一块是平地
      const d = hypot(max(0, abs(a - 0.5) - 0.35) * W, max(0, abs(b - 0.44) - 0.17) * H) / k;
      const m = clamp((d - 0.35) / 2.4);
      return q * m * m * (3 - 2 * m);
    });
    foil();
    range(13).forEach((i) => contour(x, nx, ny, s, f, 0.07 + i * 0.09, (i % 4 ? 0.026 : 0.065) * k));
    blind();
    contour(x, nx, ny, s, f, 0.025, 0.09 * k);
  }),

  cover("field-lines", "磁力线", CLOTH.soy, below(2.1, 1.8, 0.27), ({ x, W, H, k, foil }) => {
    const cy = H * 0.335;
    const d = min(H * 0.105, W * 0.15);
    within(x, rect(x, 0, 0, W, H * 0.64), () => at(x, W / 2, cy, () => {
      foil();
      // 上下两个磁极，顺着场走
      const walk = (a: number, m: number) => {
        let [u, v] = [0.12 * d * sin(a), -d - 0.12 * d * cos(a)];
        const p: Pt[] = [[u, v]];
        for (let i = 0; i < 700; i++) {
          const [r1, r2] = [hypot(u, v + d) ** 3, hypot(u, v - d) ** 3];
          const [ex, ey] = [u / r1 - u / r2, (v + d) / r1 - (v - d) / r2];
          const l = hypot(ex, ey);
          const h = d * 0.045 * (1 + hypot(u, v) / d / 2);
          [u, v] = [u + (ex / l) * h, v + (ey / l) * h];
          p.push([u, v]);
          if (hypot(u, v - d) < 0.12 * d || abs(u) > W || v < -H) break;
          // 会伸进书名里的不画
          if (v > H * 0.62 - cy && abs(u) < W / 2) return;
        }
        at(x, 0, 0, () => line(x, p, (m % 3 === 0 ? 0.06 : 0.026) * k));
        at(x, 0, 0, () => line(x, p, (m % 3 === 0 ? 0.06 : 0.026) * k), 0, -1, 1);
      };
      range(17).forEach((i) => walk(PI * (0.06 + (i / 17) * 0.94), i));
      const w = d * 0.34;
      x.save(); x.globalCompositeOperation = "source-over"; x.fillStyle = "#000"; x.fillRect(-w - 0.12 * k, -d * 1.16 - 0.12 * k, 2 * w + 0.24 * k, d * 2.32 + 0.24 * k); x.restore();
      x.fillRect(-w, -d * 1.16, 2 * w, d * 1.16);
      box(x, -w, -d * 1.16, 2 * w, d * 2.32, 0.08 * k);
      range(5).forEach((i) => line(x, [[-w + ((i + 1) * w) / 3, 0.12 * d], [-w + ((i + 1) * w) / 3, d * 1.04]], 0.025 * k));
    }));
  }, { foil: COPPER }),

  cover("snowflakes", "雪花", "#24364a", ({ W, H, k }) => ({ x: 1.9 * k, y: H * 0.7 - 1.9 * k, w: W * 0.655, h: H * 0.3, left: true }), ({ x, W, H, k, foil, blind }) => {
    const s = min(W / 15.5, H / 22);
    foil();
    const one = (a: number, b: number, r: number, w: number, arms: readonly Pt[], core: number, turn: number) => at(x, a * W, b * H, () => flake(x, r * s, w * k, arms, core), turn);
    one(0.63, 0.3, 4.9, 0.085, [[0.26, 0.15], [0.42, 0.3], [0.58, 0.26], [0.74, 0.17], [0.87, 0.09]], 0.16, 0.1);
    one(0.15, 0.13, 1.35, 0.05, [[0.45, 0.28], [0.7, 0.18]], 0.2, 0.3);
    one(0.13, 0.43, 0.8, 0.045, [[0.5, 0.3]], 0.24, 0);
    one(0.86, 0.62, 1.05, 0.045, [[0.4, 0.2], [0.65, 0.28]], 0.18, 0.5);
    one(0.88, 0.87, 0.6, 0.035, [[0.55, 0.28]], 0.2, 0.2);
    const rnd = dice(5);
    dust(x, range(60).map((): Pt => [rnd() * W, rnd() * H * 0.62]), 0.03 * k);
    blind();
    at(x, 0.63 * W, 0.3 * H, () => line(x, range(6).map((i) => pol(5.5 * s, (i / 6) * TAU + PI / 6)), 0.1 * k, true), 0.1);
  }, { foil: PALE }),
];
