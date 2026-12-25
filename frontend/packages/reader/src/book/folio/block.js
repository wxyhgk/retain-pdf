// The shape of a bound block of leaves, open, shut or anywhere between: its cross-section, from which every part
// of the book is built (openbook.js).
//
// Section frame: x across the page, the gutter near x = 0, + to the right; z up from the table, the boards' inner
// faces at z = 0. Everything is in centimetres. Right-hand curves run toward +x, left-hand ones toward −x; a
// side's curves are kept in its own frame (x grows away from the gutter on both sides) and mirrored when used.
//
// How a real block opens: its spine, flat or rounded when shut, arches up under the opening. Every leaf leaves the
// spine square to that arch, bends over and lies down on the leaves below it, and all leaves are equally wide. So
//  - the pages dive into the gutter, and the head and tail edges of the page show that curve;
//  - lower leaves start further out along the arch and reach further out: the fore-edge fans into a slope;
//  - near the spine, where leaves part from the arch faster than they are thick, the block swells a little.

import { clamp, lerp, smoothstep } from './anim.js';

export const NLAY = 14; // layers of leaves drawn through a side's thickness
export const NARC = 44; // points along a leaf
const DEG = Math.PI / 180;

/** Arc-length stations along a leaf (0…1), close together near the gutter where it bends. */
export const STATIONS = new Float32Array(NARC + 1);
for (let i = 0; i <= NARC; i++) {
  const t = i / NARC;
  STATIONS[i] = 0.24 * t + 0.76 * Math.pow(t, 1.9);
}

// A leaf's bend, as three shapes over q (arc length ÷ the bend's own length), tabulated once:
//   E lets go of the starting angle, B is the bump that carries it to its height, D the swell settling back.
const QN = 512;
const QMAX = 24;
const TE = new Float32Array(QN + 2);
const TB = new Float32Array(QN + 2);
const TD = new Float32Array(QN + 2);
for (let i = 0; i <= QN + 1; i++) {
  const q = (i / QN) * QMAX;
  TE[i] = (1 + q + 0.35 * q * q) * Math.exp(-q);
  TB[i] = q * q * Math.exp(1.6 - q) * 0.5;
  TD[i] = Math.exp(-Math.pow((q - 5.2) / 2.6, 2));
}
const QS = QN / QMAX;

/**
 * One leaf's curve: from (x0, z0), leaving at angle a0 (from its own +x), bending over within about `len` to lie at
 * height z1 with slope 0. Its angle is a0·E + k·B − droop·D, and k is found so that the curve arrives at z1. Written
 * at STATIONS·W into X, Z, A from `o`.
 */
const NQ = 56;
const _e = new Float32Array(NQ);
const _b = new Float32Array(NQ);
const _h = new Float32Array(NQ);
function leafCurve(X, Z, A, o, W, x0, z0, a0, z1, len, droop) {
  const rise = z1 - z0;
  // steps close together near the gutter, where the bend is
  let s0 = 0;
  for (let i = 0; i < NQ; i++) {
    const t = (i + 1) / NQ;
    const s1 = W * (0.12 * t + 0.88 * t * t);
    const f = Math.min(QN, (((s0 + s1) / 2) / len) * QS);
    const j = Math.floor(f);
    const w = f - j;
    _e[i] = a0 * (TE[j] + (TE[j + 1] - TE[j]) * w) - droop * (TD[j] + (TD[j + 1] - TD[j]) * w);
    _b[i] = TB[j] + (TB[j + 1] - TB[j]) * w;
    _h[i] = s1 - s0;
    s0 = s1;
  }
  let lo = -2.2;
  let hi = 2.2;
  let k = 0;
  for (let n = 0; n < 24; n++) {
    let z = 0;
    let dz = 0;
    for (let i = 0; i < NQ; i++) {
      const a = _e[i] + k * _b[i];
      if (a > 1.5) z += 0.99749 * _h[i];
      else if (a < -1.5) z -= 0.99749 * _h[i];
      else {
        z += Math.sin(a) * _h[i];
        dz += Math.cos(a) * _b[i] * _h[i];
      }
    }
    const err = z - rise;
    if (Math.abs(err) < 1e-5) break;
    if (err > 0) hi = k;
    else lo = k;
    const k1 = dz > 1e-4 ? k - err / dz : (lo + hi) / 2;
    k = k1 > lo && k1 < hi ? k1 : (lo + hi) / 2;
  }
  const ang = (s) => {
    const f = Math.min(QN, (s / len) * QS);
    const j = Math.floor(f);
    const w = f - j;
    const a = a0 * (TE[j] + (TE[j + 1] - TE[j]) * w) + k * (TB[j] + (TB[j + 1] - TB[j]) * w) - droop * (TD[j] + (TD[j + 1] - TD[j]) * w);
    return a > 1.5 ? 1.5 : a < -1.5 ? -1.5 : a;
  };
  let x = x0;
  let z = z0;
  let s = 0;
  X[o] = x;
  Z[o] = z;
  A[o] = a0;
  for (let i = 1; i <= NARC; i++) {
    const s1 = STATIONS[i] * W;
    const ds = (s1 - s) / 3;
    for (let m = 0; m < 3; m++) {
      const a = ang(s + (m + 0.5) * ds);
      x += Math.cos(a) * ds;
      z += Math.sin(a) * ds;
    }
    s = s1;
    X[o + i] = x;
    Z[o + i] = z;
    A[o + i] = ang(s);
  }
}

/** A whole layer of a side, between two of the drawn ones: v from the board (0) to the page you read (1). */
export function layerOf(S, v, out) {
  const n = NARC + 1;
  const f = clamp(v, 0, 1) * NLAY;
  const l = Math.min(NLAY - 1, Math.floor(f));
  const w = f - l;
  const o = l * n;
  for (let i = 0; i < n; i++) {
    out.X[i] = S.X[o + i] + (S.X[o + n + i] - S.X[o + i]) * w;
    out.Z[i] = S.Z[o + i] + (S.Z[o + n + i] - S.Z[o + i]) * w;
    out.A[i] = S.A[o + i] + (S.A[o + n + i] - S.A[o + i]) * w;
  }
  return out;
}
export const layer = () => ({ X: new Float32Array(NARC + 1), Z: new Float32Array(NARC + 1), A: new Float32Array(NARC + 1) });
const _la = layer();
const _lb = layer();

export class BlockShape {
  /** d: { Wp, Hp, tp, rd } (page width and height, thickness of the block, depth of its round). */
  constructor(d) {
    this.d = d;
    const n = (NLAY + 1) * (NARC + 1);
    // open curves, per side (0 right, 1 left), layer 0 lying on the board … NLAY the page you read
    this.open = [0, 1].map(() => ({ X: new Float32Array(n), Z: new Float32Array(n), A: new Float32Array(n) }));
    this.side = [0, 1].map(() => ({ X: new Float32Array(n), Z: new Float32Array(n), A: new Float32Array(n), h: 0 }));
    this.key = '';
    this.gutter = { x: 0, z: 0 };
    this.foot = [0, 0]; // where each side's lowest leaf leaves the spine (its board stands off by this)
  }

  /**
   * hL, hR: thickness of the leaves on the left and on the right. open: 1 lying open … 0 shut (the left side turned
   * over onto the right). Returns true when the shape changed.
   */
  solve(hL, hR, open = 1) {
    const key = `${hL.toFixed(4)}|${hR.toFixed(4)}|${open.toFixed(4)}|${this.d.dive ?? 1}`;
    if (key === this.key) return false;
    this.key = key;
    this.hL = hL;
    this.hR = hR;
    this.openness = open;
    this.solveOpen(hL, hR);
    this.pose(open);
    return true;
  }

  /** The block lying open: the arch under the opening, then every layer's curve. */
  solveOpen(hL, hR) {
    const { Wp } = this.d;
    const T = Math.max(1e-3, hL + hR);
    const q = (hR - hL) / T; // −1 all on the left … 1 all on the right
    // The opening's height. Even: the arch carries it to a good half of the stacks' height. Lopsided: the thick
    // side stands almost like a shut block and the opening is up near its top edge.
    const hi = Math.max(hL, hR);
    const lo = Math.min(hL, hR);
    const lop = smoothstep(0.25, 1, Math.abs(q));
    const depth = Math.min(0.95, lerp(0.42 * hi + 0.1, 0.3 * hi + 0.12, lop)) * (this.d.dive ?? 1); // how far the page dives into the gutter
    const zg = Math.max(0.02, hi - depth + 0.02);
    for (let sd = 0; sd < 2; sd++) {
      const h = sd ? hL : hR;
      const thick = h >= hi - 1e-6;
      const S = this.open[sd];
      const top = Math.max(h, 0.001);
      // the angle at which the page you read leaves the gutter
      const drop = top - zg; // + it has to climb out of the gutter, − it comes down to a thinner stack
      const aTop = drop > 0 ? Math.acos(clamp(1 - drop / Math.max(0.62, 0.75 * drop + 0.3), 0.18, 1)) : lerp(20, -26, smoothstep(0, 1.6, -drop)) * DEG;
      // the lowest leaf leaves the spine nearly flat, at the board
      const aLow = 7 * DEG;
      // along the arch from the opening (l = NLAY) down to the board (l = 0): each leaf starts one leaf's
      // thickness further along, square to its neighbour's start
      let x = 0;
      let z = zg;
      const starts = [];
      const dv = top / NLAY;
      const angAt = (v) => aLow + (Math.max(aTop, thick ? 20 * DEG : 8 * DEG) - aLow) * Math.pow(v, 0.62);
      starts[NLAY] = [x, z];
      for (let l = NLAY - 1; l >= 0; l--) {
        const a = angAt((l + 0.5) / NLAY);
        x += dv * Math.sin(a);
        z -= dv * Math.cos(a);
        starts[l] = [x, z];
      }
      // a thick side's arch comes down to the board at its foot: fit its height to that. A thin side's leaves are
      // sewn high up the arch, no further apart than they are thick, and bridge down to the board together.
      const zf = starts[0][1];
      const foot = Math.max(0.012, zg - top);
      const high = smoothstep(0.012, 0.4, foot); // how far its lowest leaf hangs clear of the board
      const fit = (l) => {
        const v = l / NLAY;
        const s = starts[l];
        return [s[0], s[1] - (zf - foot) * (1 - v)];
      };
      for (let l = 0; l <= NLAY; l++) {
        const v = l / NLAY;
        const [x0, z0] = fit(l);
        const z1 = v * top + 0.012;
        const a0 = l === NLAY ? aTop : Math.min(angAt(v), lerp(angAt(v), aTop, Math.max(v * v, high)));
        const rise = Math.abs(z1 - z0);
        const len = 0.24 + 0.3 * rise + 0.09 * v * top + 0.32 * Math.max(0, z0 - z1);
        const swell = 0.035 * v * Math.min(1, top / 1.2); // rad: the swell's far slope
        leafCurve(S.X, S.Z, S.A, l * (NARC + 1), Wp, x0, z0, a0, z1, len, swell);
      }
    }
  }

  /**
   * Between open (1) and shut (0): the left half swings over onto the right one about the gutter, as thick as it is,
   * and both uncurl as they close. Each half is worked out in its own frame (its board at height 0, x away from the
   * gutter), then the left one is turned; `turn(x, z)` does the same for whatever is fixed to the left half.
   */
  pose(open) {
    const { Wp, rd } = this.d;
    const n = NARC + 1;
    const T = Math.max(1e-3, this.hL + this.hR);
    const e = smoothstep(0, 1, open);
    const beta = Math.PI * open;
    const c = Math.cos(beta);
    const s = Math.sin(beta);
    for (let sd = 0; sd < 2; sd++) {
      const O = this.open[sd];
      const S = this.side[sd];
      const h = (S.h = sd ? this.hL : this.hR);
      if (open >= 1) {
        S.X.set(O.X);
        S.Z.set(O.Z);
        S.A.set(O.A);
      } else
        for (let l = 0; l <= NLAY; l++) {
          // shut, a layer lies flat at its own height, its fold on the spine's round
          const zs = (l / NLAY) * h;
          const r = (2 * (sd ? T - zs : zs)) / T - 1;
          const o = l * n;
          let x = lerp(-rd * (1 - r * r) * 0.9, O.X[o], e);
          let z = lerp(zs, O.Z[o], e);
          S.X[o] = x;
          S.Z[o] = z;
          S.A[o] = O.A[o] * e;
          // (summed station by station: coarser than the curve itself, so the difference is carried along and the
          // half lies exactly where the open book has it when it gets there)
          let cx = O.X[o];
          let cz = O.Z[o];
          for (let i = 1; i <= NARC; i++) {
            const ds = (STATIONS[i] - STATIONS[i - 1]) * Wp;
            const m = (O.A[o + i - 1] + O.A[o + i]) / 2;
            x += Math.cos(m * e) * ds;
            z += Math.sin(m * e) * ds;
            cx += Math.cos(m) * ds;
            cz += Math.sin(m) * ds;
            S.X[o + i] = x + (O.X[o + i] - cx) * e;
            S.Z[o + i] = z + (O.Z[o + i] - cz) * e;
            S.A[o + i] = O.A[o + i] * e;
          }
        }
      this.foot[sd] = S.X[0];
    }
    const t = NLAY * n;
    const R = this.side[0];
    const L = this.side[1];
    const x0 = L.X[t];
    const z0 = L.Z[t];
    const gx = (this.gutter.x = R.X[t]);
    const gz = (this.gutter.z = R.Z[t]);
    this.turn = (x, z, out) => {
      out[0] = gx + (x - x0) * c + (z - z0) * s;
      out[1] = gz + (x - x0) * s - (z - z0) * c;
      return out;
    };
    this.beta = beta;
    const q = [0, 0];
    for (let i = 0; i < L.X.length; i++) {
      this.turn(L.X[i], L.Z[i], q);
      L.X[i] = q[0];
      L.Z[i] = q[1];
      L.A[i] = beta - L.A[i];
    }
  }

  /**
   * The top of a side as the leaves above it feel it: height at distance x from the gutter (in the side's own frame),
   * and its slope. Built from the top layer's curve.
   */
  makeTop(sd) {
    const S = this.side[sd];
    const o = NLAY * (NARC + 1);
    const X = S.X.slice(o, o + NARC + 1);
    if (sd) for (let i = 0; i < X.length; i++) X[i] = -X[i];
    const Z = S.Z.subarray(o, o + NARC + 1);
    // resampled evenly in x, for a quick lookup
    const M = 256;
    const x1 = X[NARC] + 0.001;
    const tab = new Float32Array(M + 2);
    let i = 0;
    for (let m = 0; m <= M + 1; m++) {
      const x = Math.min((m / M) * x1, x1);
      while (i < NARC - 1 && X[i + 1] < x) i++;
      const w = clamp((x - X[i]) / Math.max(1e-6, X[i + 1] - X[i]), 0, 1);
      tab[m] = lerp(Z[i], Z[i + 1], w);
    }
    // beyond the fore-edge: the fan of leaves slopes down to the board
    const oEnd = NARC;
    const xb = Math.abs(S.X[oEnd]);
    return { tab, M, x1, xb: Math.max(xb, x1 + 0.02), h: S.Z[o + NARC] };
  }

  /**
   * Lying open while a block of its leaves, `T` thick, crosses over: from the shape `a` it left to the shape `b` it
   * makes when it lands, `e` of the way. dir: +1 it goes from the right to the left. What lies still on either side is
   * the part of that stack the block doesn't belong to, in both shapes.
   */
  crossing(a, b, dir, T, e) {
    const n = NARC + 1;
    this.hL = dir > 0 ? a.hL : a.hL - T;
    this.hR = dir > 0 ? a.hR - T : a.hR;
    this.openness = 1;
    this.beta = Math.PI;
    this.key = `x${a.key}|${b.key}|${e.toFixed(4)}`;
    for (let sd = 0; sd < 2; sd++) {
      const left = dir > 0 === (sd === 0); // the side it leaves
      const h = sd ? this.hL : this.hR;
      const ha = sd ? a.hL : a.hR;
      const hb = sd ? b.hL : b.hR;
      const ca = left ? h / Math.max(1e-6, ha) : 1;
      const cb = left ? 1 : h / Math.max(1e-6, hb);
      const S = this.side[sd];
      S.h = h;
      for (let l = 0; l <= NLAY; l++) {
        layerOf(a.side[sd], (l / NLAY) * ca, _la);
        layerOf(b.side[sd], (l / NLAY) * cb, _lb);
        const o = l * n;
        for (let i = 0; i < n; i++) {
          S.X[o + i] = lerp(_la.X[i], _lb.X[i], e);
          S.Z[o + i] = lerp(_la.Z[i], _lb.Z[i], e);
          S.A[o + i] = lerp(_la.A[i], _lb.A[i], e);
        }
      }
      this.foot[sd] = lerp(a.foot[sd], b.foot[sd], e);
    }
    this.gutter.x = lerp(a.gutter.x, b.gutter.x, e);
    this.gutter.z = lerp(a.gutter.z, b.gutter.z, e);
    const gx = this.gutter.x;
    this.turn = (x, z, out) => {
      out[0] = 2 * gx - x;
      out[1] = z;
      return out;
    };
  }

  /** Point and angle on a layer (fraction v of the side's thickness, 0 at the board) at arc length s. */
  at(sd, v, s, out = {}) {
    const S = this.side[sd];
    const f = clamp(v, 0, 1) * NLAY;
    const l0 = Math.min(NLAY - 1, Math.floor(f));
    const fl = f - l0;
    const t = clamp(s / this.d.Wp, 0, 1);
    let i = 0;
    while (i < NARC - 1 && STATIONS[i + 1] < t) i++;
    const fi = clamp((t - STATIONS[i]) / (STATIONS[i + 1] - STATIONS[i]), 0, 1);
    const g = (Q) => {
      const a = l0 * (NARC + 1) + i;
      const b = a + NARC + 1;
      return lerp(lerp(Q[a], Q[a + 1], fi), lerp(Q[b], Q[b + 1], fi), fl);
    };
    out.x = g(S.X);
    out.z = g(S.Z);
    out.a = g(S.A);
    return out;
  }
}
