// The light on the open book, worked out from its shape instead of painted on.
//
// A rig says where light comes from, in the book's frame (x across, y up the page, z off the table):
//   dome    the room itself: soft light from everywhere above
//   key     a large light far away (a window), as many small ones: { dir, color, soft }
//   points  small lights nearby (a flame, a lamp), as a few points: { pos, power, soft, group }; a group's colour and
//           flicker are uniforms (bookmats.lightUniforms.flame0 / flame1)
//
// For the pages at rest everything is computed here, once per shape or light, for every station along a leaf and a
// few rows up the page: what each point sees of the room past the other page and past its own page's hump, and the
// light the two pages throw at each other in the gutter. That is why the gutter is a warm, narrow fold and not a
// grey band, and why the page that faces the light brightens toward it while the other darkens.
//
// Light is in units of the light on a flat, open page by day (1).

import * as THREE from 'three';
import { NARC, NLAY, STATIONS } from './block.js';
import { clamp, smoothstep } from './anim.js';

/** Rows up the page the light is computed at (closer together near the head and tail, where light gets in past the end). */
export const ROWS = [0, 0.02, 0.06, 0.13, 0.22, 0.34, 0.5, 0.66, 0.78, 0.87, 0.94, 0.98, 1];
const NR = ROWS.length;
const NS = NARC + 1;
const HALF = Math.PI / 2;

/** Where v (0…1 up the page) falls among ROWS (0…1), for sampling the light map. */
export function rowCoord(v) {
  let i = 0;
  while (i < NR - 2 && ROWS[i + 1] < v) i++;
  return (i + clamp((v - ROWS[i]) / (ROWS[i + 1] - ROWS[i]), 0, 1)) / (NR - 1);
}

// ------------------------------------------------------------------ rigs
/** A window: n × m small lights over a patch of sky round `dir`, `w` × `h` (half-angles, radians), together `color`. */
export function windowLights(dir, w, h, color, n = 4, m = 4) {
  const D = new THREE.Vector3(...dir).normalize();
  const X = new THREE.Vector3(0, 0, 1).cross(D).normalize();
  const Y = D.clone().cross(X);
  const out = [];
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const a = (((i + 0.5) / n) * 2 - 1) * Math.tan(w);
      const b = (((j + 0.5) / m) * 2 - 1) * Math.tan(h);
      const d = D.clone().addScaledVector(X, a).addScaledVector(Y, b).normalize();
      out.push({ dir: [d.x, d.y, d.z], color: color.map((c) => c / (n * m)), soft: Math.max(w / n, h / m) * 1.25 });
    }
  // `color` is what they give a flat page together
  const flat = out.reduce((s, l) => s + Math.max(0, l.dir[2]), 0) / out.length;
  for (const l of out) l.color = l.color.map((c) => c / flat);
  return out;
}

/**
 * Daylight on the book you read: a large window high up on the left, and the bright room. High up, so that a page is
 * brightest lying down, a raised leaf grows darker the steeper it stands, and its shadow gathers in the gutter.
 */
export function daylight() {
  return {
    dome: { color: [0.407, 0.425, 0.448], lean: [-0.12, 0.13] },
    key: windowLights([-0.5, 0.42, 0.76], 0.4, 0.45, [0.605, 0.575, 0.537]),
    points: [],
  };
}

/** A lamp with a shade: how much of its light goes the way of a point it is seen from in direction l. */
export function cone(l, lx, ly, lz) {
  const c = l.cone;
  return c ? smoothstep(c.out, c.in, -(lx * c.dir[0] + ly * c.dir[1] + lz * c.dir[2])) : 1;
}

// ------------------------------------------------------------------ the field
export class LightField {
  constructor() {
    const n = 2 * NS * NR * 4;
    // the room's light (rgb) with flame group 0 (a), the window's (rgb) with group 1 (a), and where light mostly
    // comes from (xyz, for the paper's relief). A leaf in the air shades each of them differently, and a flame can
    // flicker without anything being worked out again.
    this.e = new Float32Array(n);
    this.k = new Float32Array(n);
    this.v = new Float32Array(n);
    this.eh = new Uint16Array(n);
    this.kh = new Uint16Array(n);
    this.vh = new Uint16Array(n);
    const tex = (d) => {
      const t = new THREE.DataTexture(d, 2 * NS, NR, THREE.RGBAFormat, THREE.HalfFloatType);
      t.minFilter = t.magFilter = THREE.LinearFilter;
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      return t;
    };
    this.texE = tex(this.eh);
    this.texK = tex(this.kh);
    this.texV = tex(this.vh);
    // the pages' section itself (x, z, normal), for shadows falling on them
    this.sh = new Uint16Array(2 * NS * 4);
    this.texS = new THREE.DataTexture(this.sh, 2 * NS, 1, THREE.RGBAFormat, THREE.HalfFloatType);
    this.texS.minFilter = this.texS.magFilter = THREE.LinearFilter;
    this.rho = [0.8, 0.775, 0.72]; // what a page gives back, print included
    const m = 2 * NS;
    // the section: both pages in one line, from the left fore-edge to the right one
    this.px = new Float32Array(m);
    this.pz = new Float32Array(m);
    this.nx = new Float32Array(m);
    this.nz = new Float32Array(m);
    this.ds = new Float32Array(m);
    this.hl = new Float32Array(m); // horizon angles to the left and to the right, and how far off they are
    this.hr = new Float32Array(m);
    this.dl = new Float32Array(m);
    this.dr = new Float32Array(m);
    this.K = new Float32Array(m * m); // what each strip of one page gives each strip of the other
    this.KD = new Float32Array(m * m);
  }

  /** Index of a station: side 0 right, 1 left. */
  static at(sd, i) {
    return sd ? NS - 1 - i : NS + i;
  }

  /** Read the pages' section off a BlockShape. */
  setShape(shape) {
    const { px, pz, nx, nz, ds, hl, hr, dl, dr, K, KD } = this;
    const m = 2 * NS;
    const Wp = shape.d.Wp;
    this.Hp = shape.d.Hp;
    const o = NLAY * NS;
    for (let sd = 0; sd < 2; sd++) {
      const S = shape.side[sd];
      for (let i = 0; i < NS; i++) {
        const k = LightField.at(sd, i);
        px[k] = S.X[o + i];
        pz[k] = S.Z[o + i];
        const a = S.A[o + i]; // the way the leaf runs from the gutter
        nx[k] = sd ? Math.sin(a) : -Math.sin(a);
        nz[k] = sd ? -Math.cos(a) : Math.cos(a);
        const s0 = i ? STATIONS[i - 1] : STATIONS[0];
        const s1 = i < NARC ? STATIONS[i + 1] : STATIONS[NARC];
        ds[k] = ((s1 - s0) / 2) * Wp;
      }
    }
    for (let i = 0; i < m; i++) {
      let a = 0;
      let d = 1e3;
      for (let j = i - 1; j >= 0; j--) {
        const dx = px[i] - px[j];
        if (dx < 1e-4) continue;
        const t = Math.atan2(pz[j] - pz[i], dx);
        if (t > a) {
          a = t;
          d = dx;
        }
      }
      hl[i] = a;
      dl[i] = d;
      a = 0;
      d = 1e3;
      for (let j = i + 1; j < m; j++) {
        const dx = px[j] - px[i];
        if (dx < 1e-4) continue;
        const t = Math.atan2(pz[j] - pz[i], dx);
        if (t > a) {
          a = t;
          d = dx;
        }
      }
      hr[i] = a;
      dr[i] = d;
    }
    // light thrown between the pages: strips as long as the page is high
    for (let i = 0; i < m; i++)
      for (let j = 0; j < m; j++) {
        const q = i * m + j;
        K[q] = 0;
        if (i === j) continue;
        const dx = px[j] - px[i];
        const dz = pz[j] - pz[i];
        const r = Math.hypot(dx, dz);
        if (r < 1e-3) continue;
        const ci = (dx * nx[i] + dz * nz[i]) / r;
        const cj = -(dx * nx[j] + dz * nz[j]) / r;
        if (ci <= 0 || cj <= 0) continue;
        K[q] = Math.min(0.5, (ci * cj * ds[j]) / (2 * Math.max(r, 0.6 * ds[j])));
        KD[q] = r;
      }
  }

  /** Light the pages at rest, all at once. */
  bake(rig) {
    for (const _ of this.steps(rig)); // eslint-disable-line no-unused-vars
  }

  /** … or a row at a time (a generator), so a frame need never wait for it; what is shown changes at the end. */
  *steps(rig) {
    const { e, k: ek, v, px, pz, nx, nz, hl, hr, dl, dr, Hp } = this;
    const m = 2 * NS;
    const lean = rig.dome.lean || [0, 0];
    e.fill(0);
    ek.fill(0);
    v.fill(0);
    for (let r = 0; r < NR; r++) {
      const y = (ROWS[r] - 0.5) * Hp;
      const e0 = Hp / 2 - y; // to the head and to the tail
      const e1 = Hp / 2 + y;
      for (let i = 0; i < m; i++) {
        const q = (r * m + i) * 4;
        const ax = nx[i];
        const az = nz[i];
        let kr = 0;
        let kg = 0;
        let kb = 0;
        let f0 = 0;
        let f1 = 0;
        let vx = 0;
        let vy = 0;
        let vz = 0;
        // the room: what is left of the half-circle over the page between its two horizons (light still comes in
        // past the head and tail, round whatever stands in the way)
        const tilt = Math.atan2(-ax, az); // how far the page's face leans, + to the right going up
        const past = (d) => 0.5 * (1 - e0 / Math.hypot(e0, d)) + 0.5 * (1 - e1 / Math.hypot(e1, d));
        const sl = Math.sin(clamp(HALF - hl[i] - tilt, -HALF, HALF));
        const sr = Math.sin(clamp(HALF - hr[i] + tilt, -HALF, HALF));
        const sl0 = Math.sin(clamp(HALF - tilt, -HALF, HALF));
        const sr0 = Math.sin(clamp(HALF + tilt, -HALF, HALF));
        const see = (sl + (sl0 - sl) * past(dl[i]) + sr + (sr0 - sr) * past(dr[i])) / 2;
        // (the room is a little brighter on the window's side)
        const k = Math.max(0, see) * (1 + lean[0] * ax);
        const kl = (k * (rig.dome.color[0] + rig.dome.color[1] + rig.dome.color[2])) / 3;
        vx += kl * (ax * 0.6 + lean[0] * 0.8);
        vy += kl * lean[1] * 0.8;
        vz += kl * (az * 0.6 + 0.4);
        // the window
        for (const l of rig.key) {
          const [lx, ly, lz] = l.dir;
          const c = ax * lx + az * lz;
          if (c <= 0) continue;
          const s = c * this.sees(i, lx, ly, lz, y, l.soft);
          if (s <= 0) continue;
          kr += l.color[0] * s;
          kg += l.color[1] * s;
          kb += l.color[2] * s;
          const w = ((l.color[0] + l.color[1] + l.color[2]) / 3) * (s / c);
          vx += lx * w;
          vy += ly * w;
          vz += lz * w;
        }
        // flames and lamps
        for (const l of rig.points) {
          const lx = l.pos[0] - px[i];
          const ly = l.pos[1] - y;
          const lz = l.pos[2] - pz[i];
          const d2 = lx * lx + ly * ly + lz * lz;
          const d = Math.sqrt(d2);
          const c = (ax * lx + az * lz) / d;
          if (c <= 0) continue;
          const s = (c * l.power * cone(l, lx / d, ly / d, lz / d) * this.sees(i, lx / d, ly / d, lz / d, y, l.soft)) / d2;
          if (s <= 0) continue;
          if (l.group) f1 += s;
          else f0 += s;
          const w = (s / c / d) * (l.lum || 1);
          vx += lx * w;
          vy += ly * w;
          vz += lz * w;
        }
        e[q] = rig.dome.color[0] * k;
        e[q + 1] = rig.dome.color[1] * k;
        e[q + 2] = rig.dome.color[2] * k;
        e[q + 3] = f0;
        ek[q] = kr;
        ek[q + 1] = kg;
        ek[q + 2] = kb;
        ek[q + 3] = f1;
        v[q] = vx;
        v[q + 1] = vy;
        v[q + 2] = vz;
      }
      this.bounce(r);
      yield;
    }
    this.show();
  }

  /** Hand the light over to the GPU. */
  show() {
    const { e, k: ek, v, px, pz, nx, nz } = this;
    const m = 2 * NS;
    const H = THREE.DataUtils.toHalfFloat;
    for (let i = 0; i < e.length; i++) {
      this.eh[i] = H(e[i]);
      this.kh[i] = H(ek[i]);
      this.vh[i] = H(v[i]);
    }
    for (let i = 0; i < m; i++) {
      this.sh[i * 4] = H(px[i]);
      this.sh[i * 4 + 1] = H(pz[i]);
      this.sh[i * 4 + 2] = H(nx[i]);
      this.sh[i * 4 + 3] = H(nz[i]);
    }
    this.texE.needsUpdate = this.texK.needsUpdate = this.texV.needsUpdate = this.texS.needsUpdate = true;
  }

  /** How much of a small light at direction l a station sees past its horizons. */
  sees(i, lx, ly, lz, y, soft) {
    const ax = Math.abs(lx);
    if (ax < 1e-4) return lz > 0 ? 1 : 0;
    const h = lx < 0 ? this.hl[i] : this.hr[i];
    if (lz <= 0) return 0;
    const el = Math.atan2(lz, ax);
    let s = smoothstep(h - soft, h + soft, el);
    if (s < 1) {
      // a light toward the head or tail gets past the end of the page in its way
      const d = lx < 0 ? this.dl[i] : this.dr[i];
      const yy = Math.abs(y + (ly / ax) * d);
      s = Math.max(s, smoothstep(this.Hp / 2 - 0.4 * d * soft - 0.05, this.Hp / 2 + 0.4 * d * soft + 0.05, yy));
    }
    return s;
  }

  /** Light the pages throw at each other, over and over until it settles (one row up the page). */
  bounce(r) {
    const { e, k: ek, v, K, KD, rho, nx, nz, Hp } = this;
    const m = 2 * NS;
    const y = (ROWS[r] - 0.5) * Hp;
    const e0 = Hp / 2 - y;
    const e1 = Hp / 2 + y;
    // eight things bounce at once: the room (3), a flame, the window (3), another flame
    const D = (this._d ||= new Float32Array(m * 8));
    const T = (this._t ||= new Float32Array(m * 8));
    const R = [rho[0], rho[1], rho[2], rho[1], rho[0], rho[1], rho[2], rho[1]];
    const o = r * m * 4;
    for (let i = 0; i < m; i++)
      for (let c = 0; c < 4; c++) {
        T[i * 8 + c] = D[i * 8 + c] = e[o + i * 4 + c];
        T[i * 8 + 4 + c] = D[i * 8 + 4 + c] = ek[o + i * 4 + c];
      }
    // only the strips that see each other at all (the pages' slopes into the gutter)
    const P = (this._p ||= new Int32Array(m * m));
    if (r === 0) {
      this._np = 0;
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if (K[i * m + j] > 4e-4) P[this._np++] = i * m + j;
    }
    const np = this._np;
    const S = (this._s ||= new Float32Array(m * 8));
    for (let n = 0; n < 4; n++) {
      S.fill(0);
      for (let w = 0; w < np; w++) {
        const q = P[w];
        const i = (q / m) | 0;
        const a = i * 8;
        const b = (q - i * m) * 8;
        const d = KD[q];
        const k = K[q] * 0.5 * (e0 / Math.sqrt(e0 * e0 + d * d) + e1 / Math.sqrt(e1 * e1 + d * d));
        S[a] += k * T[b];
        S[a + 1] += k * T[b + 1];
        S[a + 2] += k * T[b + 2];
        S[a + 3] += k * T[b + 3];
        S[a + 4] += k * T[b + 4];
        S[a + 5] += k * T[b + 5];
        S[a + 6] += k * T[b + 6];
        S[a + 7] += k * T[b + 7];
      }
      for (let i = 0; i < m; i++) for (let c = 0; c < 8; c++) T[i * 8 + c] = D[i * 8 + c] + S[i * 8 + c] * R[c];
    }
    for (let i = 0; i < m; i++) {
      const q = o + i * 4;
      let add = 0;
      for (let c = 0; c < 4; c++) {
        add += (T[i * 8 + c] - e[q + c] + T[i * 8 + 4 + c] - ek[q + c]) / (c < 3 ? 3 : 1);
        e[q + c] = T[i * 8 + c];
        ek[q + c] = T[i * 8 + 4 + c];
      }
      v[q] += add * nx[i];
      v[q + 2] += add * nz[i];
    }
  }
}

// ------------------------------------------------------------------ everything round the pages
// The boards' borders, the page edges, headbands, spine and table: lit per vertex, from how much of the room and of
// each light every point sees over the book's own bulk (its height at any place: boards, leaves, sloping fore-edges).
const NAZ = 16;
const AZ = Array.from({ length: NAZ }, (_, k) => {
  const a = ((k + 0.5) / NAZ) * Math.PI * 2;
  return [Math.cos(a), Math.sin(a)];
});
const REACH = [0.03, 0.08, 0.16, 0.28, 0.46, 0.75, 1.2, 1.9, 3, 4.8, 7.5, 12];

/** The book as a height over every place on the table (block, boards, table), from a BlockShape. */
export class Bulk {
  /** boards: [{ x0, x1 }, …] per side (from the gutter outward), `hc` half their height, `bt` their thickness. */
  constructor(shape, boards, hc, bt, tops = [shape.makeTop(0), shape.makeTop(1)]) {
    this.tops = tops;
    this.hp = shape.d.Hp / 2;
    this.boards = boards;
    this.hc = hc;
    this.bt = bt;
  }

  /** Height at (x, y); `kind` is set to 0 table, 1 board, 2 leaves. */
  at(x, y) {
    const sd = x < 0 ? 1 : 0;
    const ax = x < 0 ? -x : x;
    const ay = y < 0 ? -y : y;
    if (ay < this.hp) {
      const T = this.tops[sd];
      if (ax < T.x1) {
        const f = (ax / T.x1) * T.M;
        const m = f | 0;
        this.kind = 2;
        return T.tab[m] + (T.tab[m + 1] - T.tab[m]) * (f - m);
      }
      if (ax < T.xb) {
        this.kind = 2;
        return T.h * (1 - (ax - T.x1) / (T.xb - T.x1));
      }
    }
    const b = this.boards[sd];
    if (ay < this.hc && ax < b.x1 && ax > b.x0) {
      this.kind = 1;
      return 0;
    }
    this.kind = 0;
    return -this.bt;
  }
}

const _hor = new Float32Array(NAZ);
const _hit = new Float32Array(NAZ);

/**
 * Light the points `pick[from … to)` of P (xyz) with normals N: into E (rgb, by place in `pick`) the room and what the
 * surroundings give back, into F the rig's two groups of flames and its window (its green), each to be scaled as it
 * dims or flickers. `lift`: start this far off the surface.
 * `glow`: what the surroundings give back: [table, board, leaves], rgb each.
 */
export function lightPoints(bulk, rig, P, N, pick, from, to, E, F, glow, lift = 0.012) {
  for (let i = from; i < to; i++) {
    const o = pick[i] * 3;
    const nx = N[o];
    const ny = N[o + 1];
    const nz = N[o + 2];
    const x = P[o] + nx * lift;
    const y = P[o + 1] + ny * lift;
    const z = P[o + 2] + nz * lift;
    let r = 0;
    let g = 0;
    let b = 0;
    for (let k = 0; k < NAZ; k++) {
      const [cx, cy] = AZ[k];
      let t = -0.4; // (tangent of the horizon's elevation; a little below level, over the table)
      let hit = 0;
      for (const d of REACH) {
        const h = (bulk.at(x + cx * d, y + cy * d) - z) / d;
        if (h > t) {
          t = h;
          hit = bulk.kind;
        }
      }
      const el = Math.atan(t);
      _hor[k] = el;
      const A = nx * cx + ny * cy;
      // the slice of the room over the horizon, and what lies under it
      const zero = nz > 1e-4 ? Math.atan2(-A, nz) : A > 0 ? -HALF : HALF;
      const from = Math.max(el, zero);
      const S = (q) => A * (q / 2 + Math.sin(2 * q) / 4) + (nz * Math.sin(q) ** 2) / 2;
      const S1 = A * (Math.PI / 4) + nz / 2;
      const sky = Math.max(0, S1 - S(Math.min(from, HALF)));
      const low = Math.max(-HALF, zero);
      const under = el > low ? Math.max(0, S(el) - S(low)) : 0;
      const w = 2 / NAZ;
      const c = glow[hit];
      const lean = 1 + (rig.dome.lean ? rig.dome.lean[0] * cx + rig.dome.lean[1] * cy : 0);
      r += w * (sky * rig.dome.color[0] * lean + under * c[0]);
      g += w * (sky * rig.dome.color[1] * lean + under * c[1]);
      b += w * (sky * rig.dome.color[2] * lean + under * c[2]);
      _hit[k] = hit;
    }
    const seen = (lx, ly, lz, soft) => {
      let a = (Math.atan2(ly, lx) / (Math.PI * 2)) * NAZ - 0.5;
      if (a < 0) a += NAZ;
      const k = Math.floor(a) % NAZ;
      const f = a - Math.floor(a);
      const h = _hor[k] + (_hor[(k + 1) % NAZ] - _hor[k]) * f;
      return smoothstep(h - soft - 0.05, h + soft + 0.05, Math.atan2(lz, Math.hypot(lx, ly)));
    };
    let w = 0;
    for (const l of rig.key) {
      const [lx, ly, lz] = l.dir;
      const c = nx * lx + ny * ly + nz * lz;
      if (c > 0) w += l.color[1] * c * seen(lx, ly, lz, l.soft);
    }
    E[i * 3] = r;
    E[i * 3 + 1] = g;
    E[i * 3 + 2] = b;
    let f0 = 0;
    let f1 = 0;
    for (const l of rig.points) {
      const lx = l.pos[0] - x;
      const ly = l.pos[1] - y;
      const lz = l.pos[2] - z;
      const d2 = lx * lx + ly * ly + lz * lz;
      const d = Math.sqrt(d2);
      const c = (nx * lx + ny * ly + nz * lz) / d;
      if (c <= 0) continue;
      const s = (c * seen(lx / d, ly / d, lz / d, l.soft) * l.power * cone(l, lx / d, ly / d, lz / d)) / d2;
      if (l.group) f1 += s;
      else f0 += s;
    }
    // under the leaves themselves (the hollow of the spine, the gap where a few leaves bridge down to their board)
    // light comes in only past the head or tail, and not far
    const deep = bulk.at(x, y) > z + 0.06 && bulk.kind === 2 ? Math.exp(-1.7 * (bulk.hp - Math.abs(y))) : 1;
    if (deep < 1) {
      E[i * 3] *= deep;
      E[i * 3 + 1] *= deep;
      E[i * 3 + 2] *= deep;
    }
    F[i * 3] = f0 * deep;
    F[i * 3 + 1] = f1 * deep;
    F[i * 3 + 2] = w * deep;
  }
}

/** Light at a place that stands clear, no part of the book in the way: written to E and F at vertex k. */
export function clearLight(rig, glow, P, N, k, E, F) {
  const o = k * 3;
  const nz = N[o + 2];
  const up = (1 + nz) / 2;
  const c = rig.dome.color;
  for (let j = 0; j < 3; j++) E[o + j] = c[j] * up * 0.92 + glow[2][j] * (1 - up) * 0.8;
  let w = 0;
  for (const l of rig.key) w += Math.max(0, N[o] * l.dir[0] + N[o + 1] * l.dir[1] + nz * l.dir[2]) * l.color[1];
  let f0 = 0;
  let f1 = 0;
  for (const l of rig.points) {
    const x = l.pos[0] - P[o];
    const y = l.pos[1] - P[o + 1];
    const z = l.pos[2] - P[o + 2];
    const d2 = x * x + y * y + z * z;
    const d = Math.sqrt(d2);
    const f = (Math.max(0, x * N[o] + y * N[o + 1] + z * nz) * l.power * cone(l, x / d, y / d, z / d)) / (d2 * d);
    if (l.group) f1 += f;
    else f0 += f;
  }
  F[o] = f0;
  F[o + 1] = f1;
  F[o + 2] = w;
}
