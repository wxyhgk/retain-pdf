// The open book as geometry, built from its block's shape (block.js) and lit by lightfield.js.
//
// Everything visible of a real case-bound book: two pages that run over the block and dive into the gutter; the page
// edges at head, tail and fore-edge, which follow every leaf's own curve; the arch of the spine with its headbands;
// the hollow under it; the boards with the cloth turned in over their edges and the endpapers pasted down; the case
// spine; and the table, with the book's shadow. While it opens or closes, the outsides of the boards and the spine
// are the shelf book's own (its cover, back and spine artwork).
//
// Book frame: x across, gutter at 0; y up the page, centred; z off the table, the boards' inner faces at 0.

import { knocked } from './years.js';
import * as THREE from 'three';
import { BlockShape, NARC, NLAY, STATIONS } from './block.js';
import { SpineMesh, boardGeometry } from './book3d.js';
import { Bulk, LightField, cone, daylight, lightPoints } from './lightfield.js';
import { LeafLight, LeafShade, Rest } from './airleaf.js';
import { lightUniforms } from './bookmats.js';
import { clamp, lerp, smoothstep } from './anim.js';

const NS = NARC + 1;
const FORE = 12; // rows up a fore-edge
const BSEG = 14; // round a headband
const _q = [0, 0];
const GLOW = [[0.62, 0.61, 0.57], [0.1, 0.05, 0.05], [0.55, 0.53, 0.48]]; // light given back by table, boards, leaves

// ------------------------------------------------------------------ one lit piece
/**
 * A mesh lit per vertex: positions and normals here, light in `aE` (the room) and `aF` (two flames, the window).
 * It is made of grids; the light is worked out at some of each grid's points and spread over the rest.
 */
export class Piece {
  /** grids: [{ a, b, ra, rb, flip }]: (a+1) × (b+1) points, b running fastest; ra, rb the rows and columns lit. */
  constructor(grids, mat, { extra = {}, lift = 0.012 } = {}) {
    let n = 0;
    const idx = [];
    const pick = [];
    for (const g of grids) {
      g.o = n;
      gridIndex(idx, g.a, g.b, n, g.flip);
      n += (g.a + 1) * (g.b + 1);
    }
    this.wi = new Uint16Array(n * 4);
    this.ww = new Float32Array(n * 4);
    for (const g of grids) {
      const base = pick.length;
      const C = g.rb.length;
      for (const i of g.ra) for (const j of g.rb) pick.push(g.o + i * (g.b + 1) + j);
      const at = (list, v) => {
        let k = 0;
        while (k < list.length - 2 && list[k + 1] < v) k++;
        return [k, clamp((v - list[k]) / (list[k + 1] - list[k]), 0, 1)];
      };
      for (let i = 0; i <= g.a; i++) {
        const [ki, fi] = at(g.ra, i);
        for (let j = 0; j <= g.b; j++) {
          const [kj, fj] = at(g.rb, j);
          const q = (g.o + i * (g.b + 1) + j) * 4;
          this.wi.set([base + ki * C + kj, base + ki * C + kj + 1, base + (ki + 1) * C + kj, base + (ki + 1) * C + kj + 1], q);
          this.ww.set([(1 - fi) * (1 - fj), (1 - fi) * fj, fi * (1 - fj), fi * fj], q);
        }
      }
    }
    this.n = n;
    this.lift = lift;
    this.pick = pick;
    this.P = new Float32Array(n * 3);
    this.N = new Float32Array(n * 3);
    this.E = new Float32Array(n * 3).fill(1);
    this.F = new Float32Array(n * 3);
    const m = pick.length;
    this.s = { P: new Float32Array(m * 3), N: new Float32Array(m * 3), E: new Float32Array(m * 3), F: new Float32Array(m * 3), all: Uint16Array.from({ length: m }, (_, i) => i) };
    const g = new THREE.BufferGeometry();
    const dyn = (a, k) => new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', dyn(this.P, 3));
    g.setAttribute('normal', dyn(this.N, 3));
    g.setAttribute('aE', dyn(this.E, 3));
    g.setAttribute('aF', dyn(this.F, 3));
    for (const [k, size] of Object.entries(extra)) {
      this[k] = new Float32Array(n * size);
      g.setAttribute(k, dyn(this[k], size));
    }
    g.setIndex(idx);
    this.geometry = g;
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false;
  }

  moved() {
    for (const k in this.geometry.attributes) if (k !== 'aE' && k !== 'aF') this.geometry.attributes[k].needsUpdate = true;
  }

  /** Remember where the lit points are now (the light is worked out for this, over the next frames). */
  sample() {
    const { s, pick, P, N } = this;
    for (let i = 0; i < pick.length; i++)
      for (let c = 0; c < 3; c++) {
        s.P[i * 3 + c] = P[pick[i] * 3 + c];
        s.N[i * 3 + c] = N[pick[i] * 3 + c];
      }
  }

  *light(bulk, rig, glow) {
    const { s } = this;
    for (let i = 0; i < s.all.length; i += 24) {
      lightPoints(bulk, rig, s.P, s.N, s.all, i, Math.min(s.all.length, i + 24), s.E, s.F, glow, this.lift);
      yield;
    }
  }

  /** Spread the new light over every vertex. */
  spread() {
    const { E, F, s, wi, ww, n } = this;
    for (let v = 0; v < n; v++) {
      const q = v * 4;
      for (let c = 0; c < 3; c++) E[v * 3 + c] = ww[q] * s.E[wi[q] * 3 + c] + ww[q + 1] * s.E[wi[q + 1] * 3 + c] + ww[q + 2] * s.E[wi[q + 2] * 3 + c] + ww[q + 3] * s.E[wi[q + 3] * 3 + c];
      for (let c = 0; c < 3; c++) F[v * 3 + c] = ww[q] * s.F[wi[q] * 3 + c] + ww[q + 1] * s.F[wi[q + 1] * 3 + c] + ww[q + 2] * s.F[wi[q + 2] * 3 + c] + ww[q + 3] * s.F[wi[q + 3] * 3 + c];
    }
    this.geometry.attributes.aE.needsUpdate = true;
    this.geometry.attributes.aF.needsUpdate = true;
  }
}

/** Triangles of a grid of (a+1) × (b+1) points, b running fastest, from vertex `o`. */
function gridIndex(out, a, b, o = 0, flip = false) {
  for (let i = 0; i < a; i++)
    for (let j = 0; j < b; j++) {
      const p = o + i * (b + 1) + j;
      const q = p + b + 1;
      if (flip) out.push(p, q, p + 1, p + 1, q, q + 1);
      else out.push(p, p + 1, q, p + 1, q + 1, q);
    }
  return out;
}

// ------------------------------------------------------------------ boards
// A board under cloth, as rings: from the middle of its inner face out to the turned-in cloth, over the rounded edge
// and down to the table. (scale toward the middle, distance in from the outer edge, height, outward and up parts of
// the normal)
const RIM = (() => {
  const r = 0.075; // the cloth rolls over the board's edge
  const out = [];
  for (const k of [0, 0.35, 0.65, 0.88]) out.push([k, 0.5, 0, 0, 1]);
  for (const d of [0.5, 0.42, 0.34, 0.26, 0.19, 0.13]) out.push([1, d, 0, 0, 1]);
  for (let k = 0; k <= 5; k++) {
    const a = ((k / 5) * Math.PI) / 2;
    out.push([1, r - r * Math.sin(a), -r + r * Math.cos(a), Math.sin(a), Math.cos(a)]);
  }
  out.push([1, 0, null, 1, 0]); // down on the table
  return out;
})();
const RING = 4 * 7 + 4 * 22; // points round a ring: seven round each corner, twenty-two along each side
const RIM_LIT = [0, 1, 2, 3, 4, 6, 9, 11, 13, 15, 16];
const RING_LIT = [...Array(4).keys()].flatMap((k) => [0, 3, 6, 9, 13, 18, 23, 26].map((i) => k * 29 + i)).concat(RING);

export class OpenBook {
  /** mats: { edge, cloth, band, hollow, table } (bookmats.js). One of these serves every book you open (`use`). */
  constructor(mats) {
    this.mats = mats;
    this.group = new THREE.Group();
    this.group.name = 'open book';
    this.field = new LightField();
    this.rest = new Rest(); // where the two pages lie
    this.pockets = new LeafLight();
    this.shade = new LeafShade();
    this.job = null;
    this.open = 1;
    this.single = false; // RetainPDF: one page at a time: the left half isn't there (one-page.ts)
    this.hurt = { wear: 0, seed: 0 }; // its boards' corners, knocked about
    this.build();
    this.setRig(daylight(), GLOW);
  }

  /**
   * Become this book. d: dims { Wp, Hp, tp, rd, ov, bt, jb, leaves, … }; art: the shelf book's own materials
   * { cover, back, spine, cloth }, for its outside while it opens.
   */
  use(d, art = null) {
    this.d = d;
    this.shape = this.flat = new BlockShape(d);
    this.rest.key = '';
    this.job = null;
    this.again = false;
    this.dress(art);
  }

  build() {
    const { mats } = this;
    // page edges: head, tail and fore-edge of either side
    const LL = [0, 2, 4, 7, 10, 12, NLAY];
    const face = { a: NLAY, b: NARC, ra: LL, rb: [0, 2, 4, 7, 10, 14, 19, 25, 32, 38, NARC] };
    const fore = { a: NLAY, b: FORE, ra: LL, rb: [0, 2, 6, 10, FORE] };
    this.edges = new Piece([face, face, face, face, fore, fore].map((g) => ({ ...g })), mats.edge, { extra: { aEdge: 4 } });
    const board = { a: RIM.length - 1, b: RING, ra: RIM_LIT, rb: RING_LIT };
    this.boards = new Piece([{ ...board }, { ...board, flip: true }], mats.cloth, { extra: { aCloth: 4 } });
    // headbands: a silk-wound core along the arch at the head and at the tail
    const bn = 2 * NLAY + 8;
    const band = { a: bn, b: BSEG, ra: [0, 4, 7, 10, 13, 16, 18, 20, 23, 26, 29, 32, bn], rb: [0, 2, 4, 6, 8, 10, 12, BSEG] };
    this.bands = new Piece([{ ...band, flip: true }, { ...band }], mats.band, { extra: { aEdge: 4 } });
    // the hollow: the arch's underside going in, and the case spine across the bottom
    const hol = { a: 4, b: 2 * NLAY, ra: [0, 4], rb: [0, 2 * NLAY] };
    this.hollow = new Piece([{ ...hol }, { ...hol }], mats.hollow, { extra: { aEdge: 4 } });
    const rows = SPINE_ROWS.length - 1;
    this.spine = new Piece([{ a: 24, b: rows, ra: [0, 2, 5, 9, 12, 15, 19, 22, 24], rb: [0, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 20] }], mats.cloth, { extra: { aCloth: 4 } });
    // the table
    this.tx = tableLines();
    this.ty = tableLines();
    const tl = [0, 1, 5, 9, 12, 13, 14, 15, 16, 17, 18, 19, 22, 26, 30, 31];
    this.table = new Piece([{ a: this.tx.length - 1, b: this.ty.length - 1, ra: tl, rb: tl, flip: true }], mats.table, { lift: 0.004 });
    this.table.mesh.renderOrder = -2;
    this.pieces = [this.table, this.spine, this.hollow, this.boards, this.bands, this.edges];
    for (const p of this.pieces) this.group.add(p.mesh);
    this.outside = new THREE.Group();
    this.outside.visible = false;
    this.group.add(this.outside);
  }

  /** The outside, seen while it swings open or shut: the shelf book's boards and spine. */
  dress(art) {
    const g = this.outside;
    for (const m of [...g.children]) {
      m.geometry.dispose();
      g.remove(m);
    }
    this.case = null;
    if (!art) return;
    const { d } = this;
    const face = (fore, mat) => {
      const m = new THREE.Mesh(boardGeometry(d.Wc, d.Hc, d.bt, fore, art.hurt), [undefined, undefined, mat]);
      g.add(m);
      return m;
    };
    this.backBoard = face(1, art.back);
    this.frontBoard = face(-1, art.cover);
    this.case = new SpineMesh(d, art.spine, art.cloth, null);
    this.case.hurt = art.hurt;
    g.add(this.case.mesh);
  }

  /** Leaves' thickness lying on either side now. */
  get hL() {
    return this.shape.hL || 0;
  }
  get hR() {
    return this.shape.hR || 0;
  }

  /** Lay the book out for hL / hR of leaves on either side; `open` 1 flat … 0 shut. */
  set(hL, hR, open = 1) {
    const s = this.flat;
    if (!s.solve(hL, hR, open) && this.shape === s) return false;
    this.shape = s;
    this.open = open;
    this.lay();
    return true;
  }

  /** A block of leaves is crossing (jump.js): from the shape a to the shape b, e of the way (BlockShape.crossing). */
  cross(a, b, dir, T, e) {
    this.shape = this.mid ||= new BlockShape(this.d);
    this.shape.d = this.d;
    this.shape.crossing(a, b, dir, T, e);
    this.open = 1;
    this.lay();
  }

  lay() {
    const { open } = this;
    // (its cover comes round from behind once the book is half shut)
    const half = this.single && open > 0.5;
    this.boards.geometry.setDrawRange(0, half ? this.boards.geometry.index.count / 2 : Infinity);
    this.layEdges();
    this.layBoards();
    this.layBands();
    this.layTable();
    this.layOutside();
    this.rest.read(this.shape);
    if (open >= 1) {
      this.tops = [this.shape.makeTop(0), this.shape.makeTop(1)];
      if (this.single) Object.assign(this.tops[1], { x1: 0.02, xb: 0.03 }); // (nothing lies there to stand in the light)
      // shadows of leaves in the air are kept as they fall on this level (the higher stack's, so they're sharp there)
      this.level = Math.max(this.tops[0].h, this.tops[1].h);
    }
    this.spine.mesh.visible = this.hollow.mesh.visible = open >= 1;
    this.table.mesh.visible = open > 0.6;
    const { strength, swing } = this.mats.table.uniforms;
    strength.value = smoothstep(0.6, 1, open);
    const up = Math.PI * (1 - open);
    const L = this.shape.foot[1] + this.d.Wp + this.d.ov;
    swing.value.set(L * Math.cos(up), L * Math.sin(up), this.d.Hp / 2 + this.d.ov, smoothstep(0, 0.12, up));
  }

  /** The light it lies in. glow: what table, boards and pages give back. Nothing is worked out yet (relight). */
  setRig(rig, glow = this.glow) {
    this.rig = rig;
    this.glow = glow;
    this.pockets.setRig(rig);
    this.shade.setRig(rig);
    const u = lightUniforms;
    u.tE.value = this.field.texE;
    u.tK.value = this.field.texK;
    u.tV.value = this.field.texV;
    u.tD.value = this.pockets.tex;
    u.tShade.value = this.shade.target.texture;
    u.shadeAt.value = this.shade.at;
    const { key, fl } = this.pockets;
    const c = [0, 1, 2].map((k) => rig.key.reduce((t, l) => t + l.color[k], 0));
    u.keyDir.value.set(...key.dir);
    u.keyTone.value.set(...c).multiplyScalar(1 / c[1]);
    u.keyE.value.copy(u.keyTone.value).multiplyScalar(key.e);
    u.openDay.value.set(rig.dome.color[1], rig.key.reduce((t, l) => t + l.color[1] * Math.max(0, l.dir[2]), 0));
    [u.flameP0, u.flameP1].forEach((v, g) => (fl[g] ? v.value.set(...fl[g].pos, fl[g].power) : v.value.set(0, 0, 50, 0)));
  }

  /**
   * Work the light out anew for how the book lies now, a little every frame: call work(ms) until it returns false.
   * What is shown changes when all of it is done.
   */
  relight(now = false) {
    if (this.job && !now) {
      this.again = true; // (finish the one under way first, or quick page turns would never see it finished)
      return;
    }
    this.again = false;
    // (while it swings its parts keep the light they have lying open)
    const { open } = this;
    const { hL, hR } = this;
    if (open < 1) this.set(hL, hR, 1);
    const { Wp, Hp, ov, bt, jb } = this.d;
    const b = this.shape.foot;
    this.bulk = new Bulk(this.shape, [0, 1].map((s) => ({ x0: b[s] + jb, x1: b[s] + (s && this.single ? jb : Wp + ov) })), Hp / 2 + ov, bt, this.tops);
    this.field.setShape(this.shape);
    for (const p of this.pieces) p.sample();
    this.job = this.steps();
    if (open < 1) this.set(hL, hR, open);
  }

  /** How far a book's lowest leaves stand off from the gutter, wherever it lies open: the most it is ever wide. */
  static reach(d) {
    const b = new BlockShape(d);
    let most = 0;
    for (const f of [0, 0.25, 0.5]) {
      b.solve(d.tp * f, d.tp * (1 - f), 1);
      most = Math.max(most, b.foot[0], b.foot[1]);
    }
    return most;
  }

  *steps() {
    const { rig, glow, bulk } = this;
    yield* this.field.steps(rig);
    for (const p of this.pieces) if (p !== this.hollow) yield* p.light(bulk, rig, glow);
    this.against(rig);
    for (const p of this.pieces) if (p !== this.hollow) p.spread();
    // down in the hollow the light goes out quickly
    const H = this.hollow;
    const s = (rig.dome.color[1] + 0.5 * this.pockets.key.e) * 0.45;
    H.F.fill(0);
    for (let i = 0; i < H.n; i++) {
      const k = s * Math.exp(-H.aEdge[i * 4] * 2.2);
      H.E[i * 3] = k;
      H.E[i * 3 + 1] = k * 0.96;
      H.E[i * 3 + 2] = k * 0.9;
    }
    H.geometry.attributes.aE.needsUpdate = true;
  }

  /** The table keeps the share of each light that reaches it (its shader knows what the bare table would get). */
  against(rig) {
    const { s } = this.table;
    const day = rig.key.reduce((t, l) => t + l.color[1] * Math.max(0, l.dir[2]), 0);
    for (let i = 0; i < s.all.length; i++) {
      const o = i * 3;
      const f = [0, 0];
      for (const l of rig.points) {
        const x = l.pos[0] - s.P[o];
        const y = l.pos[1] - s.P[o + 1];
        const z = l.pos[2] - s.P[o + 2];
        const d = Math.hypot(x, y, z);
        f[l.group ? 1 : 0] += (Math.max(0, z / d) * l.power * cone(l, x / d, y / d, z / d)) / (d * d);
      }
      s.E[o] = Math.min(1, s.E[o + 1] / rig.dome.color[1]);
      s.F[o] = f[0] > 1e-5 ? Math.min(1, s.F[o] / f[0]) : 1;
      s.F[o + 1] = f[1] > 1e-5 ? Math.min(1, s.F[o + 1] / f[1]) : 1;
      s.F[o + 2] = day ? Math.min(1, s.F[o + 2] / day) : 1;
    }
  }

  /** Spend up to `ms` on the light under way. Returns true while there is more to do. */
  work(ms = 1e9) {
    if (!this.job) return false;
    const end = performance.now() + ms;
    do {
      if (this.job.next().done) {
        this.job = null;
        if (this.again) this.relight();
        return !!this.job;
      }
    } while (performance.now() < end);
    return true;
  }

  /** The pages' own light, now, for a shape of the block (every frame while it swings or leaves cross in a block). */
  lightPages(shape = this.shape) {
    this.field.setShape(shape);
    this.field.bake(this.rig);
  }

  /** The light and shadow of the leaves in the air (`sheets`, from the right-hand side to the left). */
  fly(renderer, sheets) {
    lightUniforms.shadeLevel.value = this.level;
    const { domeK, keyK } = lightUniforms;
    this.pockets.domeK = domeK.value.toArray();
    this.pockets.keyK = keyK.value.y;
    lightUniforms.alone.value = sheets.length > 1 ? 0 : 1;
    this.pockets.update(sheets, this.shape, this.tops, this.glow);
    this.shade.render(renderer, sheets, this.rest, this.level);
  }

  layEdges() {
    const { P, N, aEdge } = this.edges;
    const { Hp, Wp, tp, leaves } = this.d;
    const S = this.shape.side;
    let q = 0;
    let gone = false; // RetainPDF: the left side, one page at a time
    const put = (x, y, z, nx, ny, nz, a, b, c, d) => {
      P[q * 3] = gone ? 0 : x;
      P[q * 3 + 1] = y;
      P[q * 3 + 2] = z;
      N[q * 3] = nx;
      N[q * 3 + 1] = ny;
      N[q * 3 + 2] = nz;
      aEdge[q * 4] = a;
      aEdge[q * 4 + 1] = b;
      aEdge[q * 4 + 2] = c;
      aEdge[q * 4 + 3] = d;
      q++;
    };
    // (which leaf of the book a layer is: the first lies lowest on the left, the last lowest on the right)
    const leafAt = (sd, l, n) => (sd ? (l / NLAY) * n : leaves - (l / NLAY) * n);
    for (const e of [1, -1])
      for (let sd = 0; sd < 2; sd++) {
        gone = this.single && sd === 1;
        const n = (S[sd].h / tp) * leaves;
        for (let l = 0; l <= NLAY; l++)
          for (let i = 0; i < NS; i++) {
            const o = l * NS + i;
            // along the leaf (cm), which leaf, which face (0 head, 1 tail, 2 fore), how thick a layer is here
            const o1 = (l < NLAY ? l + 1 : l) * NS + i;
            const o0 = (l < NLAY ? l : l - 1) * NS + i;
            const th = Math.hypot(S[sd].X[o1] - S[sd].X[o0], S[sd].Z[o1] - S[sd].Z[o0]);
            put(S[sd].X[o], (e * Hp) / 2, S[sd].Z[o], 0, e, 0, STATIONS[i] * Wp, leafAt(sd, l, n), e > 0 ? 0 : 1, th * NLAY / Math.max(1e-3, S[sd].h));
          }
      }
    for (let sd = 0; sd < 2; sd++) {
      gone = this.single && sd === 1;
      const n = (S[sd].h / tp) * leaves;
      for (let l = 0; l <= NLAY; l++) {
        const o = l * NS + NARC;
        const a = Math.max(0, l - 1) * NS + NARC;
        const b = Math.min(NLAY, l + 1) * NS + NARC;
        let tx = S[sd].X[b] - S[sd].X[a];
        let tz = S[sd].Z[b] - S[sd].Z[a];
        const m = Math.hypot(tx, tz) || 1;
        tx /= m;
        tz /= m;
        const s = sd ? -1 : 1;
        for (let j = 0; j <= FORE; j++) put(S[sd].X[o], (j / FORE - 0.5) * Hp, S[sd].Z[o], tz * s, 0, -tx * s, (j / FORE) * Hp, leafAt(sd, l, n), 2, m / Math.max(1e-3, S[sd].h));
      }
    }
    this.edges.moved();
  }

  layBoards() {
    const { P, N, aCloth } = this.boards;
    const { Hp, Wp, ov, bt, jb } = this.d;
    const hc = Hp / 2 + ov;
    const c = Math.cos(this.shape.beta);
    const s = Math.sin(this.shape.beta);
    const { hurt } = this;
    let q = 0;
    for (let sd = 0; sd < 2; sd++) {
      // in the half's own frame: its spine edge in the joint, its fore-edge beyond the leaves
      const x0 = this.footOf(sd) + jb;
      const x1 = this.footOf(sd) + Wp + ov;
      const cx = (x0 + x1) / 2;
      const hw = (x1 - x0) / 2;
      const rc = 0.2; // its corners, a little rounded
      const ring = (this._ring ||= new Float32Array(RING * 4));
      let w = 0;
      for (let k = 0; k < 4; k++) {
        const sx = k === 0 || k === 3 ? 1 : -1;
        const sy = k < 2 ? 1 : -1;
        const a0 = (k * Math.PI) / 2;
        for (let m = 0; m < 7; m++) {
          const a = a0 + ((m / 6) * Math.PI) / 2;
          ring[w++] = sx * (hw - rc);
          ring[w++] = sy * (hc - rc);
          ring[w++] = Math.cos(a);
          ring[w++] = Math.sin(a);
        }
        const nsx = k < 2 ? -1 : 1;
        const nsy = k === 0 || k === 3 ? 1 : -1;
        for (let m = 0; m < 22; m++) {
          const f = smoothstep(0, 1, (m + 1) / 23) * 0.35 + ((m + 1) / 23) * 0.65;
          ring[w++] = lerp(sx * (hw - rc), nsx * (hw - rc), f);
          ring[w++] = lerp(sy * (hc - rc), nsy * (hc - rc), f);
          ring[w++] = Math.cos(a0 + Math.PI / 2);
          ring[w++] = Math.sin(a0 + Math.PI / 2);
        }
      }
      // (while it swings, the outsides are the shelf book's: these keep a hair inside them)
      const hid = this.open < 1 ? 0.035 : 0;
      for (const [k, inn0, z0, no, nu] of RIM) {
        const z = z0 === null ? hid - bt : z0;
        const inn = inn0 + (z < -1e-6 ? hid : 0);
        for (let i = 0; i <= RING; i++) {
          const m = (i % RING) * 4;
          const dx = ring[m + 2];
          const dy = ring[m + 3];
          let x = cx + (ring[m] + dx * (rc - inn)) * k;
          let y = (ring[m + 1] + dy * (rc - inn)) * k;
          const inX = x1 - x;
          const inY = hc - Math.abs(y);
          if (hurt.wear > 0 && inX < 1.2 && inY < 1.2) {
            const w = knocked(hurt, x - cx, y, 2 * hw, 2 * hc, 1, sd ? -1 : 1);
            x += w[0];
            y += w[1];
          }
          P[q * 3 + 1] = y;
          N[q * 3 + 1] = dy * no;
          if (sd) {
            this.shape.turn(x, z, _q);
            P[q * 3] = _q[0];
            P[q * 3 + 2] = _q[1];
            N[q * 3] = dx * no * c + nu * s;
            N[q * 3 + 2] = dx * no * s - nu * c;
          } else {
            P[q * 3] = x;
            P[q * 3 + 2] = z;
            N[q * 3] = dx * no;
            N[q * 3 + 2] = nu;
          }
          // the cloth runs on over the edge and down (cm), and how far in from the fore-edge and from the head or tail
          // a point lies (the cloth is turned in there, and the endpaper pasted down on it)
          const down = z < 0 ? -z : 0;
          aCloth[q * 4] = (x + dx * down) * (sd ? -1 : 1);
          aCloth[q * 4 + 1] = y + dy * down;
          aCloth[q * 4 + 2] = inX;
          aCloth[q * 4 + 3] = inY;
          q++;
        }
      }
    }
    this.boards.moved();
    if (this.open < 1) return;
    // the case spine lies between the boards, sagging a little under the arch
    const S = this.spine;
    q = 0;
    const xl = -(this.shape.foot[1] + jb + 0.07);
    const xr = this.shape.foot[0] + jb + 0.07;
    for (let i = 0; i <= 24; i++)
      for (let j = 0; j < SPINE_ROWS.length; j++) {
        const u = i / 24;
        const v = SPINE_ROWS[j];
        // rolled over at the head and tail
        const end = Math.min(v, 1 - v) * 2 * hc;
        const roll = clamp(1 - end / 0.09, 0, 1);
        S.P[q * 3] = lerp(xl, xr, u);
        S.P[q * 3 + 1] = (v * 2 - 1) * (hc - 0.02);
        const e = Math.min(u, 1 - u) * (xr - xl);
        const joint = Math.exp(-(((e - 0.22) / 0.13) ** 2));
        S.P[q * 3 + 2] = -0.02 - 0.05 * smoothstep(0, 0.3, e) - 0.055 * joint - 0.09 * roll * roll;
        S.N[q * 3 + 1] = (v < 0.5 ? -1 : 1) * roll;
        S.N[q * 3 + 2] = 1 - roll * 0.6;
        S.aCloth[q * 4] = S.P[q * 3];
        S.aCloth[q * 4 + 1] = S.P[q * 3 + 1];
        S.aCloth[q * 4 + 1] = S.P[q * 3 + 1] + (v < 0.5 ? -0.1 : 0.1) * roll;
        S.aCloth[q * 4 + 2] = -1; // (no edge of a board)
        S.aCloth[q * 4 + 3] = -1;
        q++;
      }
    S.moved();
  }

  /** How far out from the gutter a side's top leaf reaches, lying open. */
  flatEnd(sd) {
    const S = this.open < 1 ? this.shape.open[sd] : this.shape.side[sd];
    return Math.abs(S.X[NLAY * NS + NARC]);
  }

  /** How far a half's lowest leaf (and with it its board) stands off from the gutter, in the half's own frame. */
  footOf(sd) {
    return this.shape.foot[sd];
  }

  /** The covers' outsides and the spine, while it swings. */
  layOutside() {
    const g = this.outside;
    g.visible = this.open < 1 && !!this.case;
    if (!g.visible) return;
    this.frontBoard.visible = !this.single || this.open <= 0.5;
    const { jb, bt, Wc, tp } = this.d;
    const { shape } = this;
    this.backBoard.position.set(shape.foot[0] + jb + Wc / 2, 0, -bt / 2);
    // the front board: laid out as it lies when open (x running left from the joint), then turned
    shape.turn(shape.foot[1] + jb + Wc / 2, -bt / 2, _q);
    this.frontBoard.position.set(_q[0], 0, _q[1]);
    this.frontBoard.rotation.y = Math.PI - shape.beta;
    // the spine runs from joint to joint
    const angle = Math.PI - shape.beta;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const lx = -jb * ca + (-bt / 2 - tp / 2) * sa;
    const lz = jb * sa + (-bt / 2 - tp / 2) * ca + tp / 2;
    shape.turn(shape.foot[1] + jb, -bt / 2, _q);
    this.case.update(angle, this.open, [shape.foot[0], 0, _q[0] - lx, _q[1] - lz]);
  }

  /** The arch, from the left foot over the gutter to the right one: [x, z] with its outward normal. */
  arch() {
    const S = this.shape.side;
    const pts = [];
    for (let l = 0; l <= NLAY; l++) pts.push([S[1].X[l * NS], S[1].Z[l * NS]]);
    for (let l = NLAY - 1; l >= 0; l--) pts.push([S[0].X[l * NS], S[0].Z[l * NS]]);
    return pts;
  }

  layBands() {
    const { Hp } = this.d;
    const A = this.arch();
    const m = A.length;
    // open, the band runs on a little past either foot, along the boards; shut, it ends inside the spine's hollow
    const path = [];
    const { turn } = this.shape;
    const e1 = smoothstep(0.3, 1, this.open);
    const on = 0.035 * e1;
    const o = turn(0, 0, [0, 0]);
    const w = turn(1, 0, [0, 0]);
    const run = [0];
    for (let k = 1; k < m; k++) run.push(run[k - 1] + Math.hypot(A[k][0] - A[k - 1][0], A[k][1] - A[k - 1][1]));
    const cut = Math.min(0.3, 0.2 * run[m - 1]) * (1 - e1);
    let g = 0;
    for (let k = -4; k < m + 4; k++) {
      const s = clamp(run[clamp(k, 0, m - 1)], cut, run[m - 1] - cut);
      while (g < m - 2 && run[g + 1] < s) g++;
      const f = clamp((s - run[g]) / Math.max(1e-6, run[g + 1] - run[g]), 0, 1);
      const p = [lerp(A[g][0], A[g + 1][0], f), lerp(A[g][1], A[g + 1][1], f)];
      if (k < 0) {
        p[0] -= k * on * (w[0] - o[0]);
        p[1] -= k * on * (w[1] - o[1]);
      } else if (k >= m) p[0] += (k - m + 1) * on;
      path.push(p);
    }
    const B = this.bands;
    let q = 0;
    const r = clamp(0.045 + 0.012 * this.d.tp, 0.05, 0.095);
    for (const e of [1, -1]) {
      let run = 0;
      for (let k = 0; k < path.length; k++) {
        const a = path[Math.max(0, k - 1)];
        const b = path[Math.min(path.length - 1, k + 1)];
        let tx = b[0] - a[0];
        let tz = b[1] - a[1];
        const l = Math.hypot(tx, tz) || 1;
        tx /= l;
        tz /= l;
        const nx = -tz; // up out of the arch
        const nz = tx;
        if (k) run += Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]);
        // it sits against the folds, just under the leaves' starts
        const cx = path[k][0] - nx * r * 0.35;
        const cz = Math.max(r * 0.6, path[k][1] - nz * r * 0.35);
        for (let j = 0; j <= BSEG; j++) {
          const t = (j / BSEG) * Math.PI * 2;
          const ca = Math.cos(t);
          const sa = Math.sin(t);
          B.P[q * 3] = cx + nx * ca * r;
          B.P[q * 3 + 1] = e * (Hp / 2 + r * 0.75) + sa * r * e;
          B.P[q * 3 + 2] = cz + nz * ca * r;
          B.N[q * 3] = nx * ca;
          B.N[q * 3 + 1] = sa * e;
          B.N[q * 3 + 2] = nz * ca;
          B.aEdge[q * 4] = run;
          B.aEdge[q * 4 + 1] = j / BSEG;
          q++;
        }
      }
    }
    B.moved();
    // the hollow under the arch, going in from either end
    const H = this.hollow;
    q = 0;
    for (const e of [1, -1])
      for (let i = 0; i <= 4; i++) {
        const deep = [0, 0.25, 0.6, 1.2, 2.4][i];
        for (let k = 0; k < m; k++) {
          H.P[q * 3] = A[k][0];
          H.P[q * 3 + 1] = e * (Hp / 2 - deep);
          H.P[q * 3 + 2] = A[k][1] - 0.02;
          H.N[q * 3 + 2] = -1;
          H.aEdge[q * 4] = deep;
          q++;
        }
      }
    H.moved();
  }

  layTable() {
    const { P, N } = this.table;
    const { Hp, Wp, ov, bt } = this.d;
    const hc = Hp / 2 + ov;
    let q = 0;
    const X = this.tx;
    const Y = this.ty;
    if (this.open < 0.6) return;
    const wr = this.shape.foot[0] + Wp + ov;
    const wl = this.shape.foot[1] + (this.single ? this.d.jb + 0.07 : Wp + ov);
    for (let i = 0; i < X.length; i++)
      for (let j = 0; j < Y.length; j++) {
        // lines gather at the boards' edges, where the shadow is tight
        const x = X[i] < 0 ? -(wl + tableAt(-X[i], wl)) : wr + tableAt(X[i], wr);
        const y = Y[j] < 0 ? -(hc + tableAt(-Y[j], hc)) : hc + tableAt(Y[j], hc);
        P[q * 3] = x;
        P[q * 3 + 1] = y;
        P[q * 3 + 2] = -bt - 0.005;
        N[q * 3 + 2] = 1;
        q++;
      }
    this.mats.table.uniforms.lies.value.set(-wl, wr, hc, 0.6 * this.d.tp);
    this.table.moved();
  }

  dispose() {
    for (const p of this.pieces) p.geometry.dispose();
    for (const m of this.outside.children) m.geometry.dispose();
    this.pockets.tex.dispose();
    this.shade.dispose();
    for (const t of [this.field.texE, this.field.texK, this.field.texV, this.field.texS]) t.dispose();
  }
}

// rows up the case spine: close together at the ends, where the cloth rolls over
const SPINE_ROWS = [0, 0.0015, 0.003, 0.005, 0.008, 0.013, 0.02, 0.03, 0.045, 0.075, 0.5, 0.925, 0.955, 0.97, 0.98, 0.987, 0.992, 0.995, 0.997, 0.9985, 1];

/** Lines across the table, the inner half (−0.2…0.2) under the book, the outer ones beyond its edge, the last past the screen's. */
export function tableLines() {
  const out = [-1.25];
  const n = 14;
  for (let i = n; i > 0; i--) out.push(-(0.25 + (0.75 * i) / n));
  out.push(-0.2, 0.2);
  for (let i = 1; i <= n; i++) out.push(0.25 + (0.75 * i) / n);
  out.push(1.25);
  return out;
}
/** A line's distance from the book's edge (cm; negative under the book). */
export function tableAt(t, w) { // （RetainPDF 改：这两个导出给合上时的桌面用，shut-table.ts）
  if (t < 0.24) return -w * 0.6;
  if (t > 1) return 25 + 800 * (t - 1);
  const u = (t - 0.25) / 0.75;
  return -0.08 + 24 * Math.pow(u, 3) + 1.2 * u;
}
