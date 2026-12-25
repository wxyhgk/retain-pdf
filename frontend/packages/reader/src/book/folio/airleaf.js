// A leaf in the air on screen: its points (bend.js puts them where they go), and what it does to the light.
//
// Light: between one sheet and the next (page, leaf, …, page) there is a pocket that is open at the head, the tail and
// the outer edges. How much of the room each point in it sees is the opening's outline as seen from there, which has an
// exact answer; the rest of what it sees is paper, lit in turn. So a page darkens softly under a leaf coming over it,
// deepest near the spine, and the leaf's underside picks up light from the page.
//
// Shadow: the leaf is laid flat onto the pages along every one of the window's many small lights, and the results are
// added up: a soft shadow, sharp where the leaf is close, without any of the usual shadow-map trouble.

import * as THREE from 'three';
import { NARC, NLAY, STATIONS } from './block.js';
import { ROWS, rowCoord } from './lightfield.js';
import { clamp, smoothstep } from './anim.js';

export const MAXL = 5; // leaves in the air at once that light and shade each other
// the grid the light and the shadow see a leaf by: cells across it, small near the gutter, and up the page
const NU = 19;
const NV = 14;
const N1 = NU + 1;
export const NN = N1 * (NV + 1);
/** Where the columns lie across the leaf (fraction of its width). */
const UCOL = (() => {
  const h = [];
  for (let i = 0; i < NU; i++) h.push(0.5 + 0.5 * smoothstep(0, 7, i));
  const sum = h.reduce((a, b) => a + b, 0);
  const u = new Float64Array(N1);
  for (let i = 0; i < NU; i++) u[i + 1] = u[i] + h[i] / sum;
  u[NU] = 1;
  return u;
})();
const NC = NARC + 1;
/** Rows a leaf is drawn with: the light map's own, and more between them. */
export const LV = (() => {
  const cut = [1, 1, 2, 3, 4, 5, 5, 4, 3, 2, 1, 1];
  const out = [0];
  cut.forEach((n, k) => {
    for (let i = 1; i <= n; i++) out.push(ROWS[k] + ((ROWS[k + 1] - ROWS[k]) * i) / n);
  });
  return out;
})();
export const NR = LV.length;

// ------------------------------------------------------------------ drawing the leaf
const VK = Array.from({ length: NV + 1 }, (_, j) => j / NV);
// that grid's columns and rows among the drawn ones
const AT_U = Array.from(UCOL, (u) => {
  let i = 0;
  while (i < NC - 2 && STATIONS[i + 1] < u) i++;
  return [i, clamp((u - STATIONS[i]) / (STATIONS[i + 1] - STATIONS[i]), 0, 1)];
});
const AT_V = VK.map((v) => {
  let j = 0;
  while (j < NR - 2 && LV[j + 1] < v) j++;
  return [j, clamp((v - LV[j]) / (LV[j + 1] - LV[j]), 0, 1)];
});

const LIFT = 0.006; // a page lies this far over the stack's own surface (cm) …
const OUT = STATIONS.map((t) => Math.min(1, t / 0.02)); // … but all of them start at the very bottom of the gutter

// the light is worked out at some of its columns and rows only
const GC = [0, 1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 19];
const GR = [0, 1, 3, 5, 7, 9, 11, 13, 14];
const CU = GC.length;
const CV = GR.length;
const coarse = (list, k) => {
  let i = 0;
  while (i < list.length - 2 && list[i + 1] < k) i++;
  return i + clamp((k - list[i]) / (list[i + 1] - list[i]), 0, 1);
};

/** Where the top page of either side lies: at the leaf's stations, and at the coarse grid's columns. */
export class Rest {
  constructor() {
    this.key = '';
    this.at = [0, 1].map(() => new Float32Array(NC * 4)); // x, z, normal
    this.col = [0, 1].map(() => new Float32Array(N1 * 2)); // x, z
  }

  read(shape) {
    if (shape.key === this.key) return this;
    this.key = shape.key;
    const o = NLAY * NC;
    for (let sd = 0; sd < 2; sd++) {
      const S = shape.side[sd];
      const R = this.at[sd];
      for (let i = 0; i < NC; i++) {
        const a = S.A[o + i];
        R[i * 4] = S.X[o + i];
        R[i * 4 + 1] = S.Z[o + i];
        R[i * 4 + 2] = sd ? Math.sin(a) : -Math.sin(a);
        R[i * 4 + 3] = sd ? -Math.cos(a) : Math.cos(a);
      }
      for (let k = 0, i = 0; k < N1; k++) {
        while (i < NC - 2 && STATIONS[i + 1] < UCOL[k]) i++;
        const f = clamp((UCOL[k] - STATIONS[i]) / (STATIONS[i + 1] - STATIONS[i]), 0, 1);
        this.col[sd][k * 2] = R[i * 4] + (R[i * 4 + 4] - R[i * 4]) * f;
        this.col[sd][k * 2 + 1] = R[i * 4 + 1] + (R[i * 4 + 5] - R[i * 4 + 1]) * f;
      }
    }
    return this;
  }
}
const INNER = STATIONS.findIndex((t) => t > 0.1); // inside this station a leaf lies as the part just outside it does

export class LeafMesh {
  /** Two materials for the same leaf (bookmats.makePageMaterial): lying on the block, and in the air. */
  constructor(rest, air) {
    const n = NC * NR;
    const g = new THREE.BufferGeometry();
    this.P = new Float32Array(n * 3);
    this.N = new Float32Array(n * 3);
    this.R = new Float32Array(n); // how far it lies on a stack: 1 on the right one … −1 on the left one
    const uv = new Float32Array(n * 2);
    const lc = new Float32Array(n * 2);
    const lm = new Float32Array(n * 2);
    const idx = [];
    for (let j = 0; j < NR; j++)
      for (let i = 0; i < NC; i++) {
        const q = j * NC + i;
        uv[q * 2] = STATIONS[i];
        uv[q * 2 + 1] = LV[j];
        lm[q * 2] = i / NARC;
        lm[q * 2 + 1] = rowCoord(LV[j]);
        let k = 0;
        while (k < NU - 1 && UCOL[k + 1] < STATIONS[i]) k++;
        lc[q * 2] = coarse(GC, k + clamp((STATIONS[i] - UCOL[k]) / (UCOL[k + 1] - UCOL[k]), 0, 1));
        lc[q * 2 + 1] = coarse(GR, LV[j] * NV);
        if (i < NC - 1 && j < NR - 1) idx.push(q, q + 1, q + NC + 1, q, q + NC + 1, q + NC);
      }
    const dyn = (a, k) => new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', dyn(this.P, 3));
    g.setAttribute('normal', dyn(this.N, 3));
    g.setAttribute('aRest', dyn(this.R, 1));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('aLm', new THREE.BufferAttribute(lm, 2));
    g.setAttribute('aLc', new THREE.BufferAttribute(lc, 2));
    g.setIndex(idx);
    this.geometry = g;
    this.restMat = rest;
    this.airMat = air;
    // (it goes anywhere over the book: one sphere for all of that, or a finger's ray would miss it)
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
    this.mesh = new THREE.Mesh(g, rest);
    this.mesh.frustumCulled = false;
    this.mesh.userData.leaf = this;
  }

  moved() {
    const a = this.geometry.attributes;
    a.position.needsUpdate = a.normal.needsUpdate = a.aRest.needsUpdate = true;
  }

  /** Lie down on side sd (0 right, 1 left). */
  lie(rest, sd, H, lift = LIFT) {
    const { P, N } = this;
    const R = rest.at[sd];
    for (let j = 0; j < NR; j++)
      for (let i = 0; i < NC; i++) {
        const q = (j * NC + i) * 3;
        P[q] = R[i * 4] + R[i * 4 + 2] * lift * OUT[i];
        P[q + 1] = (LV[j] - 0.5) * H;
        P[q + 2] = R[i * 4 + 1] + R[i * 4 + 3] * lift * OUT[i];
        // (normals are the front's, whichever way up the leaf lies)
        N[q] = sd ? -R[i * 4 + 2] : R[i * 4 + 2];
        N[q + 1] = 0;
        N[q + 2] = sd ? -R[i * 4 + 3] : R[i * 4 + 3];
      }
    this.R.fill(sd ? -1 : 1);
    this.mesh.material = this.restMat;
    this.moved();
  }

  /**
   * An endpaper: the leaf at a stack's foot, pasted down on the board. It bridges the joint like any leaf, and reaches
   * `over` further out than one (cm), and as far as H up and down.
   */
  paste(rest, sd, H, over) {
    this.lie(rest, sd, H, 0.008);
    const { P } = this;
    const R = rest.at[sd];
    for (let i = 1; i < NC; i++) {
      const w = over * STATIONS[i] * STATIONS[i];
      const dx = (sd ? -1 : 1) * R[i * 4 + 3] * w; // (on along its own surface)
      const dz = (sd ? 1 : -1) * R[i * 4 + 2] * w;
      for (let j = 0; j < NR; j++) {
        P[(j * NC + i) * 3] += dx;
        P[(j * NC + i) * 3 + 2] += dz;
      }
    }
  }

  /**
   * It has been bent (bend.js); where it has all but touched down it lies exactly as a page at rest does. overR, overL:
   * how many leaves lie between it and the stack on either side (so leaves on top of each other keep their order).
   * tops: the stacks' surfaces, which it never dips into.
   */
  bent(rest, H, overR = 0, overL = 0, tops = null) {
    this.mesh.material = this.airMat;
    this.normals();
    this.settle(rest, H, overR, overL, tops);
    this.moved();
  }

  /** Normals from the points themselves. */
  normals() {
    const { P, N } = this;
    for (let j = 0; j < NR; j++)
      for (let i = 0; i < NC; i++) {
        const o = (j * NC + i) * 3;
        const l = i ? o - 3 : o;
        const r = i < NC - 1 ? o + 3 : o;
        const d = j ? o - NC * 3 : o;
        const t = j < NR - 1 ? o + NC * 3 : o;
        const ux = P[r] - P[l];
        const uy = P[r + 1] - P[l + 1];
        const uz = P[r + 2] - P[l + 2];
        const vx = P[t] - P[d];
        const vy = P[t + 1] - P[d + 1];
        const vz = P[t + 2] - P[d + 2];
        const x = uy * vz - uz * vy;
        const y = uz * vx - ux * vz;
        const z = ux * vy - uy * vx;
        const m = 1 / (Math.sqrt(x * x + y * y + z * z) || 1);
        N[o] = x * m;
        N[o + 1] = y * m;
        N[o + 2] = z * m;
      }
  }

  /** It has been given a shape of its own (a jump's block, jump.js); `R` is set there too. */
  shaped() {
    this.mesh.material = this.airMat;
    this.normals();
    this.moved();
  }

  /** Its shape on the coarse grid, for the light and the shadow. */
  sample(out) {
    const { P, N } = this;
    for (let j = 0; j <= NV; j++) {
      const [r, fr] = AT_V[j];
      for (let i = 0; i <= NU; i++) {
        const [c, fc] = AT_U[i];
        const a = (r * NC + c) * 3;
        const o = (j * N1 + i) * 3;
        for (let k = 0; k < 3; k++) {
          const q = a + k;
          const w = NC * 3;
          out.p[o + k] = (P[q] * (1 - fc) + P[q + 3] * fc) * (1 - fr) + (P[q + w] * (1 - fc) + P[q + w + 3] * fc) * fr;
          out.n[o + k] = N[a + k];
        }
      }
    }
    return out;
  }

  /** Ease what lies within a hair of the stack into the resting page's own place. */
  settle(rest, H, overR, overL, tops) {
    const { P, N, R } = this;
    for (let j = 0; j < NR; j++) {
      const y = (LV[j] - 0.5) * H;
      const o = j * NC;
      for (let i = NC - 1; i >= 0; i--) {
        const q = (o + i) * 3;
        const sd = i < INNER ? (R[o + INNER] < 0 ? 1 : 0) : P[q] < 0 ? 1 : 0;
        const C = rest.at[sd];
        const nx = C[i * 4 + 2];
        const nz = C[i * 4 + 3];
        const up = (LIFT + 0.004 * (1 + (sd ? overL : overR))) * OUT[i];
        const x = C[i * 4] + nx * up;
        const z = C[i * 4 + 1] + nz * up;
        let w;
        if (i >= INNER) w = 1 - smoothstep(0.045, 0.16, Math.hypot(P[q] - x, P[q + 1] - y, P[q + 2] - z));
        else w = Math.abs(R[o + INNER]);
        R[o + i] = sd ? -w : w;
        if (w < 1 && tops) {
          // a stack's round shoulder can stand proud of a leaf passing low over it
          const T = tops[sd];
          const ax = sd ? -P[q] : P[q];
          if (ax > 0 && ax < T.x1) {
            const f = (ax / T.x1) * T.M;
            const m = f | 0;
            const rise = T.tab[m + 1] - T.tab[m];
            const sl = (rise * T.M) / T.x1;
            const c = 1 / Math.sqrt(1 + sl * sl);
            const d = (P[q + 2] - T.tab[m] - rise * (f - m)) * c - up - 0.016 * (1 - w) * OUT[i]; // (clear of the page there)
            if (d < 0) {
              P[q] += (sd ? -1 : 1) * sl * c * d;
              P[q + 2] -= c * d;
            }
          }
        }
        if (w <= 0) continue;
        P[q] += (x - P[q]) * w;
        P[q + 1] += (y - P[q + 1]) * w;
        P[q + 2] += (z - P[q + 2]) * w;
        const s = sd ? -1 : 1;
        N[q] += (nx * s - N[q]) * w;
        N[q + 1] -= N[q + 1] * w;
        N[q + 2] += (nz * s - N[q + 2]) * w;
      }
    }
  }

  dispose() {
    this.geometry.dispose();
  }
}

// ------------------------------------------------------------------ light in the pockets
const CHARTS = 2 + 2 * MAXL; // the right page, the left page, then each leaf's front and back
const TILES = 3; // light and opening; what of the window and the flames is seen; the flames' light off the paper
const NQ = CU * CV;
const EDGE_C = [0, 3, 6, 9, 13, 16, 19]; // points along a leaf's head and tail …
const EDGE_R = [0, 2, 5, 7, 9, 12, 14]; // … and up its outer edge
const OUTLINE = (() => {
  const out = EDGE_C.slice();
  for (const j of EDGE_R) if (j && j < NV) out.push(j * N1 + NU);
  for (let k = EDGE_C.length - 1; k >= 0; k--) out.push(NV * N1 + EDGE_C[k]);
  return out;
})();
const MARCH = [0.12, 0.3, 0.65, 1.2, 2.1, 3.4]; // looking along a light for the stacks' humps (cm)

export class LeafLight {
  constructor() {
    this.d = new Uint16Array(CHARTS * CU * CV * TILES * 4);
    this.tex = new THREE.DataTexture(this.d, CHARTS * CU, CV * TILES, THREE.RGBAFormat, THREE.HalfFloatType);
    this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter;
    this.loop = new Float32Array(3 * 96);
    this.f = new Float32Array(NQ); // what each point of a pocket's two sides sees of the outside
    this.g = new Float32Array(NQ);
    this.sa = new Float32Array(NQ * 3); // … and of the window and the flames
    this.sb = new Float32Array(NQ * 3);
    this.o = new Float32Array(6);
    this.key = { dir: [0, 0, 1], e: 0 };
    this.fl = [null, null];
    this.domeK = [1, 1, 1]; // how much of the day the lamps leave in the room, and of the window's
    this.keyK = 1;
    this.rest();
  }

  /** No leaf in the air: the pages see the whole room. */
  rest() {
    const one = THREE.DataUtils.toHalfFloat(1);
    this.d.fill(0);
    for (let i = 3; i < NQ * CHARTS * 4; i += 4) this.d[i] = one;
    this.tex.needsUpdate = true;
    this.quiet = true;
  }

  /** The rig as leaves in the air take it: one window, and up to two flames, each as one light. */
  setRig(rig) {
    this.rig = rig;
    let x = 0;
    let y = 0;
    let z = 0;
    for (const l of rig.key) {
      x += l.dir[0] * l.color[1];
      y += l.dir[1] * l.color[1];
      z += l.dir[2] * l.color[1];
    }
    const e = Math.hypot(x, y, z);
    this.key = { dir: e ? [x / e, y / e, z / e] : [0, 0, 1], e, soft: rig.key.length ? 0.33 : 0 };
    this.fl = [0, 1].map((g) => {
      const l = rig.points.filter((p) => (p.group || 0) === g);
      if (!l.length) return null;
      const p = l.reduce((t, q) => t + q.power, 0);
      return { pos: [0, 1, 2].map((k) => l.reduce((t, q) => t + q.pos[k] * q.power, 0) / p), power: p, soft: l[0].soft || 0.05 };
    });
  }

  /**
   * Light everything for the leaves in the air (`sheets`, from the right-hand side to the left).
   * shape: the block they fly over; tops: its two stacks (shape.makeTop). glow: what table, boards and leaves give back.
   * rho, tau: how much light paper gives back and lets through.
   */
  update(sheets, shape, tops, glow, rho = 0.76, tau = 0.2) {
    const n = Math.min(MAXL, sheets.length);
    if (!n) {
      if (!this.quiet) this.rest();
      return;
    }
    this.quiet = false;
    const { rig, key, fl } = this;
    this.W = shape.d.Wp;
    this.H = shape.d.Hp;
    this.z = [tops[0].h, tops[1].h];
    this.tops = tops;
    const side = (k) => (k === 0 ? 'R' : k === n + 1 ? 'L' : sheets[k - 1]);
    const dome = rig.dome.color.map((c, i) => c * this.domeK[i]);
    this.dome = dome;
    const kk = this.keyK;
    for (let b = 0; b <= n; b++) {
      const A = side(b); // its left-hand side is the pocket's right wall
      const B = side(b + 1);
      const m = this.outline(A, B);
      const fa = this.see(A, 1, m, this.f);
      const fb = this.see(B, -1, m, this.g);
      this.lights(A, 1, b, sheets, n, this.f, this.sa);
      this.lights(B, -1, b + 1, sheets, n, this.g, this.sb);
      // how brightly the two walls shine back: what reaches them through the opening, light let through from behind,
      // and each other's
      const wa = this.wall(A, 1, this.f, this.sa);
      const wb = this.wall(B, -1, this.g, this.sb);
      const settle = (a, b1) => {
        let pa = rho * a;
        let pb = rho * b1;
        for (let k = 0; k < 3; k++) {
          const t = rho * (a + (1 - fa) * pb);
          pb = rho * (b1 + (1 - fb) * pa);
          pa = t;
        }
        return [pa, pb];
      };
      const thru = (S) => (typeof S === 'string' ? 0 : tau * 0.75 * (key.e * kk * 0.6 + dome[1] * 0.5));
      const day = settle(wa.day * kk + wa.sky * dome[1] + thru(A), wb.day * kk + wb.sky * dome[1] + thru(B));
      const f0 = fl[0] ? settle(wa.f0, wb.f0) : [0, 0];
      const f1 = fl[1] ? settle(wa.f1, wb.f1) : [0, 0];
      this.put(A, 1, b, this.f, this.sa, day[1], f0[1], f1[1], glow, typeof B === 'string');
      this.put(B, -1, b + 1, this.g, this.sb, day[0], f0[0], f1[0], glow, typeof A === 'string');
    }
    this.tex.needsUpdate = true;
  }

  /** Point q of a surface's coarse grid with its normal on side s (+1 the leaf's front, −1 its back), into this.o. */
  point(S, s, q) {
    const { o, W, H, z } = this;
    const c = q % CU;
    const r = (q / CU) | 0;
    if (typeof S === 'string') {
      const x = STATIONS[c * 4] * W;
      o[0] = S === 'R' ? x : -x;
      o[1] = (GR[r] / NV - 0.5) * H;
      o[2] = z[S === 'R' ? 0 : 1];
      o[3] = 0;
      o[4] = 0;
      o[5] = 1;
    } else {
      const a = (GR[r] * N1 + GC[c]) * 3;
      for (let k = 0; k < 3; k++) {
        o[k] = S.p[a + k];
        o[3 + k] = S.n[a + k] * s;
      }
    }
    return o;
  }

  /** The outline of the opening between two surfaces, as a closed line of points. Returns how many. */
  outline(A, B) {
    const { loop: L, W, H, z } = this;
    let m = 0;
    const add = (x, y, zz) => {
      L[m * 3] = x;
      L[m * 3 + 1] = y;
      L[m * 3 + 2] = zz;
      m++;
    };
    const free = (S, back) => {
      if (typeof S === 'string') {
        const sx = S === 'R' ? 1 : -1;
        const zz = z[S === 'R' ? 0 : 1];
        // (from the gutter out along the tail, up the fore-edge, back in along the head)
        for (let k = 0; k < 7; k++) {
          const i = back ? 6 - k : k;
          add([0.02, W * 0.5, W, W, W, W * 0.5, 0.02][i] * sx, [-H / 2, -H / 2, -H / 2, 0, H / 2, H / 2, H / 2][i], zz);
        }
        return;
      }
      for (let k = 0; k < OUTLINE.length; k++) {
        const a = OUTLINE[back ? OUTLINE.length - 1 - k : k] * 3;
        add(S.p[a], S.p[a + 1], S.p[a + 2]);
      }
    };
    free(A, false);
    free(B, true);
    return m;
  }

  /** For every coarse point of a surface: the share of what it faces that lies in the opening. Returns the mean. */
  see(S, s, m, out) {
    const L = this.loop;
    let sum = 0;
    for (let q = 0; q < NQ; q++) {
      const o = this.point(S, s, q);
      const nx = o[3];
      const ny = o[4];
      const nz = o[5];
      let x = o[0] + nx * 0.06;
      let y = o[1] + ny * 0.06;
      let zz = o[2] + nz * 0.06;
      // (a point on the very edge lies on the opening's outline: look from a little further in)
      const c = q % CU;
      const r = (q / CU) | 0;
      const ci = c === CU - 1 ? CU - 2 : c;
      const ri = r === 0 ? 1 : r === CV - 1 ? CV - 2 : r;
      if (ci !== c || ri !== r) {
        this.point(S, s, ri * CU + ci);
        x += (o[0] + nx * 0.06 - x) * 0.5;
        y += (o[1] + ny * 0.06 - y) * 0.5;
        zz += (o[2] + nz * 0.06 - zz) * 0.5;
      }
      let ax = 0;
      let ay = 0;
      let az = 0;
      let t = 0;
      for (let k = 0; k <= m; k++) {
        const w = (k === m ? 0 : k) * 3;
        let bx = L[w] - x;
        let by = L[w + 1] - y;
        let bz = L[w + 2] - zz;
        const h = bx * nx + by * ny + bz * nz;
        if (h < 0) {
          // behind the surface: it can only be seen at the horizon
          bx -= nx * h;
          by -= ny * h;
          bz -= nz * h;
        }
        const l = 1 / Math.sqrt(bx * bx + by * by + bz * bz + 1e-9);
        bx *= l;
        by *= l;
        bz *= l;
        if (k) {
          const cx = ay * bz - az * by;
          const cy = az * bx - ax * bz;
          const cz = ax * by - ay * bx;
          const sn = Math.sqrt(cx * cx + cy * cy + cz * cz);
          if (sn > 1e-6) t += (Math.atan2(sn, ax * bx + ay * by + az * bz) / sn) * (cx * nx + cy * ny + cz * nz);
        }
        ax = bx;
        ay = by;
        az = bz;
      }
      const f = Math.min(1, Math.abs(t) / (2 * Math.PI));
      out[q] = f;
      sum += f;
    }
    return sum / NQ;
  }

  /** What every coarse point of a surface sees of the window and the two flames, into `out` (3 per point). */
  lights(S, s, k, sheets, n, f, out) {
    const { key, fl } = this;
    const page = typeof S === 'string';
    for (let q = 0; q < NQ; q++) {
      const o = this.point(S, s, q);
      const [px, py, pz, nx, ny, nz] = o;
      for (let c = 0; c < 3; c++) {
        const l = c ? fl[c - 1] : key;
        let v = 0;
        if (l && (c || key.e)) {
          let dx;
          let dy;
          let dz;
          let soft = l.soft;
          if (c) {
            dx = l.pos[0] - px;
            dy = l.pos[1] - py;
            dz = l.pos[2] - pz;
            const d = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
            dx *= d;
            dy *= d;
            dz *= d;
          } else [dx, dy, dz] = key.dir;
          v = 1;
          if (dx * nx + dy * ny + dz * nz > -0.3) {
            if (page) v = smoothstep(0.2, 0.8, f[q]); // (only for its shine: the shadow on it is drawn, LeafShade)
            else {
              v = this.past(px, py, pz, dx, dy, dz, soft);
              // a leaf standing on the light's side of this one
              if (dx < 0) for (let j = k; j < n && v > 0; j++) v *= pastSheet(px, py, pz, dx, dy, dz, soft, sheets[j]);
              else for (let j = k - 2; j >= 0 && v > 0; j--) v *= pastSheet(px, py, pz, dx, dy, dz, soft, sheets[j]);
            }
          }
        }
        out[q * 3 + c] = v;
      }
    }
  }

  /** How much of a light gets past the stacks to a point (matters down in the fold). */
  past(x, y, z, dx, dy, dz, soft) {
    let v = 1;
    if (dz <= 0) return 0;
    for (const t of MARCH) {
      const ax = x + dx * t;
      if (Math.abs(y + dy * t) > this.H / 2) break;
      const T = this.tops[ax < 0 ? 1 : 0];
      const a = ax < 0 ? -ax : ax;
      if (a >= T.x1) break;
      const f = (a / T.x1) * T.M;
      const m = f | 0;
      const h = z + dz * t - (T.tab[m] + (T.tab[m + 1] - T.tab[m]) * (f - m));
      const r = soft * t + 0.05;
      if (h < r) v = Math.min(v, smoothstep(-r, r, h));
      if (v <= 0) return 0;
    }
    return v;
  }

  /** The light a surface takes in through the opening, on average: window, room, and either flame. */
  wall(S, s, f, sees) {
    const { key, fl } = this;
    const w = { day: 0, sky: 0, f0: 0, f1: 0 };
    let c = 0;
    for (let q = 0; q < NQ; q += 2, c++) {
      const o = this.point(S, s, q);
      const nl = o[3] * key.dir[0] + o[4] * key.dir[1] + o[5] * key.dir[2];
      if (nl > 0) w.day += nl * key.e * sees[q * 3];
      w.sky += Math.min(f[q], (1 + o[5]) / 2);
      for (let g = 0; g < 2; g++) {
        const l = fl[g];
        if (!l) continue;
        const dx = l.pos[0] - o[0];
        const dy = l.pos[1] - o[1];
        const dz = l.pos[2] - o[2];
        const d2 = dx * dx + dy * dy + dz * dz;
        const nd = (dx * o[3] + dy * o[4] + dz * o[5]) / Math.sqrt(d2);
        if (nd > 0) w[g ? 'f1' : 'f0'] += ((nd * l.power) / d2) * sees[q * 3 + 1 + g];
      }
    }
    w.day /= c;
    w.sky /= c;
    w.f0 /= c;
    w.f1 /= c;
    return w;
  }

  /** Write a surface's side into the light map. clear: no other leaf in the air stands over it. */
  put(S, s, b, f, sees, shine, s0, s1, glow, clear) {
    const HF = THREE.DataUtils.toHalfFloat;
    const { d, rig, dome, domeK } = this;
    const lean = rig.dome.lean || [0, 0];
    const page = typeof S === 'string';
    const chart = page ? (S === 'R' ? 0 : 1) : 2 + 2 * (b - 1) + (s > 0 ? 0 : 1);
    const row = CHARTS * CU;
    for (let q = 0; q < NQ; q++) {
      const at = (((q / CU) | 0) * row + chart * CU + (q % CU)) * 4;
      const cover = 1 - f[q];
      let sky = 0;
      let down = 0;
      let k = 1;
      if (!page) {
        const o = this.point(S, s, q);
        const up = (1 + o[5]) / 2;
        down = Math.max(0, 1 - up - cover); // the table and boards beyond the pages
        sky = Math.max(0, f[q] - down);
        k = 1 + lean[0] * o[3] + lean[1] * o[4];
      } // (a page keeps its own light, lightfield.js, where the leaf lets it: here only the share, and the leaf's shine)
      d[at] = HF(sky * dome[0] * k + down * glow[0][0] * domeK[0] + cover * shine);
      d[at + 1] = HF(sky * dome[1] * k + down * glow[0][1] * domeK[1] + cover * shine * 0.985);
      d[at + 2] = HF(sky * dome[2] * k + down * glow[0][2] * domeK[2] + cover * shine * 0.94);
      d[at + 3] = HF(f[q]);
      const a2 = at + CV * row * 4;
      for (let c = 0; c < 3; c++) d[a2 + c] = HF(sees[q * 3 + c]);
      const a3 = a2 + CV * row * 4;
      d[a3] = HF(cover * s0);
      d[a3 + 1] = HF(cover * s1);
      // where a leaf still lies on its stack it has the light of a page lying there (lightfield.js), but for what
      // another leaf standing over it takes and gives
      d[a3 + 2] = HF(clear ? 1 : f[q]);
      d[a3 + 3] = HF(clear ? 0 : cover * shine);
    }
  }
}

/** How much of a light in direction d (half as wide as `soft`, radians) a point sees past a leaf. */
const _pu = new Float32Array(OUTLINE.length + 1);
const _pv = new Float32Array(OUTLINE.length + 1);
function pastSheet(x, y, z, dx, dy, dz, soft, S) {
  // looking along the light: the leaf's outline on the plane across it
  const h = Math.hypot(dx, dz) || 1;
  const ux = dz / h;
  const uz = -dx / h;
  const vx = dy * uz;
  const vy = dz * ux - dx * uz;
  const vz = -dy * ux;
  const n = OUTLINE.length;
  let far = 0;
  for (let k = 0; k <= n; k++) {
    const a = OUTLINE[k % n] * 3;
    const ax = S.p[a] - x;
    const ay = S.p[a + 1] - y;
    const az = S.p[a + 2] - z;
    _pu[k] = ax * ux + az * uz;
    _pv[k] = ax * vx + ay * vy + az * vz;
    if (k < n) far += Math.max(0, ax * dx + ay * dy + az * dz);
  }
  const r = Math.max(0.12, (far / n) * soft);
  let best = 1e9;
  let wind = 0;
  for (let k = 0; k < n; k++) {
    const au = _pu[k];
    const av = _pv[k];
    const bu = _pu[k + 1];
    const bv = _pv[k + 1];
    const eu = bu - au;
    const ev = bv - av;
    const t = clamp(-(au * eu + av * ev) / (eu * eu + ev * ev + 1e-9), 0, 1);
    const du = au + eu * t;
    const dv = av + ev * t;
    const dd = du * du + dv * dv;
    if (dd < best) best = dd;
    const cr = au * bv - av * bu;
    if (av <= 0) {
      if (bv > 0 && cr > 0) wind++;
    } else if (bv <= 0 && cr < 0) wind--;
  }
  const dist = Math.sqrt(best) * (wind ? -1 : 1);
  return smoothstep(-r, r, dist);
}

/** GLSL: a surface's coarse light. chart: 0 right page, 1 left page, 2 + 2·leaf front, 3 + 2·leaf back. */
export const LEAF_GLSL = /* glsl */ `
uniform sampler2D tD;
vec4 pocketTile(float chart, vec2 lc, float tile) {
  return texture2D(tD, vec2((chart * ${CU.toFixed(1)} + clamp(lc.x, 0.0, ${(CU - 1).toFixed(1)}) + 0.5) / ${(CHARTS * CU).toFixed(1)}, (tile * ${CV.toFixed(1)} + clamp(lc.y, 0.0, ${(CV - 1).toFixed(1)}) + 0.5) / ${(CV * TILES).toFixed(1)}));
}
// light from the room and the paper opposite (rgb), and how open the pocket is there (a); off: what of the two flames
// comes back off the paper opposite
vec4 pocketLight(float chart, vec2 lc, out vec2 off) {
  off = pocketTile(chart, lc, 2.0).xy;
  return pocketTile(chart, lc, 0.0);
}
// … for the part of a leaf that lies on its stack: what the leaf over it gives (rgb) and leaves of the room (a)
vec4 pocketRest(float chart, vec2 lc) {
  vec4 f = pocketTile(chart, lc, 2.0);
  return vec4(vec3(1.0, 0.985, 0.94) * f.a, f.b);
}
// how much of the window and of the two flames is seen
vec3 pocketSees(float chart, vec2 lc) {
  return pocketTile(chart, lc, 1.0).xyz;
}
// a page's place on that grid: st along the leaf (0…1, by stations), v up it
vec2 pageCoarse(float st, float v) {
  float k = v * ${NV.toFixed(1)};
  float r = k < 1.0 ? k : k > ${(NV - 1).toFixed(1)} ? ${(CV - 2).toFixed(1)} + (k - ${(NV - 1).toFixed(1)}) : 1.0 + (k - 1.0) * 0.5;
  return vec2(st * ${(CU - 1).toFixed(1)}, r);
}
`;

// ------------------------------------------------------------------ shadow on the pages
const KEYS = 51; // lights over the window; each takes 5/255 of its light away where the leaf stands in it
const FLAMES = 17; // over each flame; 15/255 each
const PASSES = KEYS + 2 * FLAMES;

export class LeafShade {
  /** halfW, halfH: how far from the gutter's middle the shadow is kept (cm), on the pages' level. */
  constructor(halfW = 24, halfH = 17) {
    this.half = new THREE.Vector2(halfW, halfH);
    this.at = new THREE.Vector4(halfW, halfH, 0, 0); // … and how far shadows slide per cm further down
    this.target = new THREE.WebGLRenderTarget(384, 272, { samples: 4, depthBuffer: true, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    const g = new THREE.InstancedBufferGeometry();
    this.pos = new Float32Array(MAXL * NN * 3);
    this.off = new Float32Array(MAXL * NN); // how much a point counts: what lies on its stack shades no more than the stack does
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('off', new THREE.BufferAttribute(this.off, 1).setUsage(THREE.DynamicDrawUsage));
    const idx = [];
    for (let l = 0; l < MAXL; l++)
      for (let j = 0; j < NV; j++)
        for (let i = 0; i < NU; i++) {
          const a = l * NN + j * N1 + i;
          idx.push(a, a + 1, a + N1 + 1, a, a + N1 + 1, a + N1);
        }
    g.setIndex(idx);
    g.setAttribute('pass', new THREE.InstancedBufferAttribute(new Float32Array(PASSES).map((_, i) => i), 1));
    this.lights = Array.from({ length: PASSES }, () => new THREE.Vector4());
    this.geometry = g;
    this.material = new THREE.ShaderMaterial({
      uniforms: { half2: { value: this.half }, level: { value: 1 }, light: { value: this.lights } },
      vertexShader: /* glsl */ `
attribute float pass;
attribute float off;
uniform vec2 half2;
uniform float level;
uniform vec4 light[${PASSES}]; // direction (w 0) or place (w 1)
varying vec3 vC;
varying float vO;
varying float vT;
void main() {
  int k = int(pass + 0.5);
  vec4 L = light[k];
  float h = position.z - level;
  vec4 c;
  if (L.w < 0.5) c = vec4(position.xy - L.xy / L.z * h, 0.0, 1.0);
  else {
    float H = L.z - level;
    c = vec4(position.xy * H - L.xy * h, 0.0, max(0.05 * H, H - h));
  }
  // each light nearer than the one before: overlapping parts of the leaf count once for each
  gl_Position = vec4(c.xy / half2, (1.0 - 2.0 * (pass + 1.0) / ${(PASSES + 2).toFixed(1)}) * c.w, c.w);
  // what is down in the gutter shades the slope across it, but only with the light behind it: nothing up on the pages
  float behind = step(0.0, position.x * (L.x - L.w * position.x));
  vO = off * mix(behind, 1.0, smoothstep(-0.25, 0.05, h));
  vT = fract(pass * 0.618034 + 0.31);
  vC = (k < ${KEYS} ? vec3(5.0 / 255.0, 0.0, 0.0) : k < ${KEYS + FLAMES} ? vec3(0.0, 15.0 / 255.0, 0.0) : vec3(0.0, 0.0, 15.0 / 255.0));
}`,
      fragmentShader: `varying vec3 vC;
varying float vO;
varying float vT;
void main() {
  if (vO <= vT) discard; // (what counts in part counts for some of the lights: so it never keeps out what stands above it)
  gl_FragColor = vec4(vC, 0.0);
}`,
      side: THREE.DoubleSide,
      transparent: true,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      depthFunc: THREE.LessDepth,
    });
    this.mesh = new THREE.Mesh(g, this.material);
    this.mesh.frustumCulled = false;
    this.scene = new THREE.Scene();
    this.scene.add(this.mesh);
    this.camera = new THREE.Camera();
    this.on = true; // (drawn once, empty, before it is first used)
  }

  /** Spread the shadow's lights over the rig's window and flames. */
  setRig(rig) {
    const put = (o, n, list, place) => {
      for (let i = 0; i < n; i++) {
        const v = this.lights[o + i];
        if (!list.length) {
          v.set(0, 0, 1e4, 0);
          continue;
        }
        const l = list[i % list.length];
        const p = place ? l.pos : l.dir;
        // (more lights than the rig lists: scattered round each of its own)
        const t = i * 2.399963;
        const r = Math.sqrt((((i / list.length) | 0) + 0.5) / Math.ceil(n / list.length)) * (place ? l.size || 0.5 : (l.soft || 0.1) * 0.8);
        v.set(p[0] + Math.cos(t) * r, p[1] + Math.sin(t) * r, p[2] + (place ? Math.sin(t * 1.7) * r : 0), place ? 1 : 0);
      }
    };
    put(0, KEYS, rig.key, false);
    put(KEYS, FLAMES, rig.points.filter((l) => !l.group), true);
    put(KEYS + FLAMES, FLAMES, rig.points.filter((l) => l.group), true);
    let x = 0;
    let y = 0;
    let z = 0;
    for (const l of rig.key.length ? rig.key : rig.points.map((q) => ({ dir: q.pos }))) {
      x += l.dir[0];
      y += l.dir[1];
      z += l.dir[2];
    }
    this.at.z = z ? x / z : 0;
    this.at.w = z ? y / z : 0;
  }

  /** Redraw the shadow of these sheets, as it falls on the pages' level. */
  render(renderer, sheets, rest, level) {
    if (!sheets.length && !this.on) return;
    this.on = sheets.length > 0;
    const n = Math.min(MAXL, sheets.length);
    for (let l = 0; l < n; l++) {
      const p = sheets[l].p;
      this.pos.set(p, l * NN * 3);
      for (let j = 0; j <= NV; j++)
        for (let i = 0; i <= NU; i++) {
          const a = j * N1 + i;
          const C = rest.col[p[a * 3] < 0 ? 1 : 0];
          this.off[l * NN + a] = (sheets[l].shade ?? 1) * smoothstep(0.16, 0.5, Math.hypot(p[a * 3] - C[i * 2], p[a * 3 + 2] - C[i * 2 + 1], p[a * 3 + 1] - (j / NV - 0.5) * sheets[l].H));
        }
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.off.needsUpdate = true;
    this.geometry.setDrawRange(0, n * NU * NV * 6);
    this.geometry.instanceCount = PASSES;
    this.level = level;
    this.material.uniforms.level.value = level;
    const old = renderer.getRenderTarget();
    const c = renderer.getClearColor(new THREE.Color());
    const a = renderer.getClearAlpha();
    renderer.setRenderTarget(this.target);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, true, false);
    this.mesh.visible = n > 0;
    renderer.render(this.scene, this.camera); // (with nothing in the air too: a bare clear never reaches the texture)
    renderer.setRenderTarget(old);
    renderer.setClearColor(c, a);
  }

  dispose() {
    this.target.dispose();
    this.geometry.dispose();
    this.material.dispose();
  }
}

/** GLSL: what the leaves in the air leave of the window (x) and of the two flames (y, z) at a place. */
export const SHADE_GLSL = /* glsl */ `
uniform sampler2D tShade;
uniform vec4 shadeAt; // half size of the map, how far shadows slide per cm further down
uniform float shadeLevel;
uniform vec4 shadeP0; // where the two flames stand (w 0: it's out)
uniform vec4 shadeP1;
uniform vec3 shadeK; // how much of each light a leaf keeps out (some always finds its way round it)
uniform float alone; // 1: there is only one leaf in the air
vec3 shadowAt(vec2 q) {
  vec2 c = abs(q / shadeAt.xy);
  float in1 = (1.0 - smoothstep(0.72, 1.0, c.x)) * (1.0 - smoothstep(0.72, 1.0, c.y)); // (it thins out towards the map's edge)
  return texture2D(tShade, q / shadeAt.xy * 0.5 + 0.5).rgb * in1;
}
vec3 leafShade(vec3 p) {
  // (the picture is of the pages' level: a place further down, in the gutter, finds its shadow along each light's own way)
  float down = shadeLevel - p.z;
  vec3 s = shadowAt(p.xy + shadeAt.zw * down);
  if (shadeP0.w > 0.0) s.y = shadowAt(p.xy + (shadeP0.xy - p.xy) * down / max(shadeP0.z - p.z, 2.0)).y;
  if (shadeP1.w > 0.0) s.z = shadowAt(p.xy + (shadeP1.xy - p.xy) * down / max(shadeP1.z - p.z, 2.0)).z;
  return 1.0 - s * shadeK;
}
`;
