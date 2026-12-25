// Procedural hardcover book.
//
// Book frame (shared by the shelf and the reader):
//   x  across the page, spine/gutter at x = 0, fore-edge at x = +Wp (right half) / −Wp (left half)
//   y  up the page, centred
//   z  out of the pages; the boards' inner surfaces lie on z = 0 when the book is open flat
//
// The back board + right page stack never move. The front board + left stack + left resting leaf live
// in `leftContent`, which hinges around the axis (x = 0, z = tp/2): at angle 0 the book is open flat,
// at angle π that half lies exactly on top of the right half — the book is shut.

import * as THREE from 'three';
import { clamp } from './anim.js';
import { bindingKind, makeSkin, setBindingArt, setBindingKind } from './binding.js';
import { PAGE_EDGE } from './bookmats.js';
import { leavesOf } from './leaves.js';
import { knocked } from './years.js';
import { makeGates } from './roomlight.js';
import { bandPicture } from './textures.js';

export const SHELF_SCALE = 0.8;

/** calRel: the paper's thickness relative to Folio's own book wove (1), see paper.js; from: the page its leaves begin with (leaves.js). */
export function bookDims(pages, aspect, calRel = 1, from = 1) {
  aspect = clamp(aspect || 0.7, 0.42, 2.2);
  let Hp = 22.6;
  let Wp = Hp * aspect;
  if (Wp > 17.4) {
    Wp = 17.4;
    Hp = Wp / aspect;
  }
  const ov = 0.36; // board overhang beyond the leaves
  const bt = 0.2; // board thickness
  const jb = 0.3; // half the joint gap between boards at the spine
  const tp = clamp(0.55 + pages * 0.0082 * calRel, 0.7, 5.6); // text block thickness
  const leaves = leavesOf(pages, from);
  const Hc = Hp + 2 * ov;
  const Wc = Wp + ov - jb;
  const T = tp + 2 * bt;
  // the block is rounded and backed: its spine bulges out and its fore-edge is hollow by as much (as modelled
  // in tools/blender/old/folio_book.py), more for a thicker book
  const rd = clamp(0.11 * tp + 0.1, 0.1, 0.5);
  const d = { pages, from, aspect, calRel, Hp, Wp, ov, bt, jb, tp, leaves, Hc, Wc, T, rd };
  // the shut spine: its outer extent and its arc (the spine's artwork is laid out for that width)
  const c = spineCurve(d, Math.PI, 0);
  d.arc = c.outerArc;
  // closed-book bounding box (book frame) → centre used as the rotation pivot on the shelf
  const minX = Math.min(-0.42, c.minX);
  const maxX = jb + Wc;
  d.center = new THREE.Vector3((minX + maxX) / 2, 0, tp / 2);
  d.closedW = maxX - minX;
  return d;
}

// ------------------------------------------------------------------------------------------- the spine's curve
// The case spine runs from the back board's spine edge round to the front board's. Shut, it must clear the
// block's round with a little hollow behind it; open, it lies nearly flat under the gutter. Between the
// board and the spine's round the cloth dips into a French groove (the joint).
const SPINE_NS = 26;
const SPINE_CLEAR = 0.05; // the hollow between the block's round and the spine
const SPINE_TUCK = 0.08; // the spine's ends run this far into the boards' edges (no chink at the corners)
const GROOVE = { depth: 0.12, at: 0.32 + SPINE_TUCK, width: 0.17 }; // cm: how deep, how far from the board, how wide

/** The spine's centre line for a cover angle (0 open … π shut) and openness: points, unit tangents, arc. */
function spineCurve(d, angle, o) {
  const { jb, bt, tp, rd } = d;
  const zc = tp / 2;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const rot = (x, z) => [x * ca + (z - zc) * sa, -x * sa + (z - zc) * ca + zc];
  const x0 = jb + SPINE_TUCK;
  const A = [x0, -bt / 2];
  const dA = [-1, 0];
  const B = rot(-x0, -bt / 2);
  const dB = [-ca, sa];
  const dist = Math.hypot(B[0] - A[0], B[1] - A[1]) - 2 * SPINE_TUCK;
  // shut, the handles reach far enough for the curve to clear the round (x at mid-curve = x0 − ¾k)
  const kRound = (x0 + rd + SPINE_CLEAR + bt / 2) / 0.75;
  const k = Math.max(Math.min(0.9, dist * 0.36), kRound * (1 - o));
  const sag = 0.28 * o;
  const P1 = [A[0] + dA[0] * k, A[1] + dA[1] * k - sag];
  const P2 = [B[0] - dB[0] * k, B[1] - dB[1] * k - sag];
  const pts = [];
  const tans = [];
  for (let i = 0; i <= SPINE_NS; i++) {
    const t = i / SPINE_NS;
    const it = 1 - t;
    const x = it * it * it * A[0] + 3 * it * it * t * P1[0] + 3 * it * t * t * P2[0] + t * t * t * B[0];
    const z = it * it * it * A[1] + 3 * it * it * t * P1[1] + 3 * it * t * t * P2[1] + t * t * t * B[1];
    const dx = 3 * it * it * (P1[0] - A[0]) + 6 * it * t * (P2[0] - P1[0]) + 3 * t * t * (B[0] - P2[0]);
    const dz = 3 * it * it * (P1[1] - A[1]) + 6 * it * t * (P2[1] - P1[1]) + 3 * t * t * (B[1] - P2[1]);
    const l = Math.hypot(dx, dz) || 1;
    pts.push([x, z]);
    tans.push([dx / l, dz / l]);
  }
  const arc = [0];
  for (let i = 1; i <= SPINE_NS; i++) arc.push(arc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = arc[SPINE_NS] || 1;
  // the outer surface: half the spine's thickness out, less the groove near each end
  const half = bt / 2;
  const dips = arc.map((a) => grooveDip(a) + grooveDip(L - a));
  let outerArc = 0;
  let minX = Infinity;
  let prev = null;
  for (let i = 0; i <= SPINE_NS; i++) {
    const ho = half - dips[i];
    const q = [pts[i][0] - tans[i][1] * ho, pts[i][1] + tans[i][0] * ho];
    if (prev) outerArc += Math.hypot(q[0] - prev[0], q[1] - prev[1]);
    prev = q;
    minX = Math.min(minX, q[0]);
  }
  return { pts, tans, arc, L, dips, outerArc, minX };
}

/** How far the cloth dips into the French groove at arc distance a from a board. */
function grooveDip(a) {
  const t = (a - GROOVE.at) / GROOVE.width;
  return GROOVE.depth * Math.exp(-t * t);
}

// ------------------------------------------------------------------------------------------- block
const BLOCK_NL = 10; // layers through the thickness
const BLOCK_X = [0, 0.06, 0.13, 0.21, 0.34]; // cm from the back: points along a layer, close together where it's rounded

/**
 * The shut book's page block: head, tail and fore-edge (the boards hide the rest). It is rounded: each leaf sits out
 * toward the spine by the round at its depth, so the back bulges and the fore-edge is hollow; and backed: its
 * shoulders are rounded off under the joints.
 */
function blockGeometry(d) {
  const { tp, rd, Wp, Hp } = d;
  const xs = [...BLOCK_X, Wp];
  const lines = d.leaves / 128; // (the edges' picture: 128 leaves high, 12 cm wide)
  const pos = [];
  const nor = [];
  const uv = [];
  const idx = [];
  const n = xs.length;
  for (const side of [1, -1]) {
    const base = pos.length / 3;
    for (let l = 0; l <= BLOCK_NL; l++) {
      const f = l / BLOCK_NL;
      const q = 2 * f - 1;
      for (const x of xs) {
        pos.push(x - rd * (1 - q * q), (side * Hp) / 2, f * tp - 0.09 * q * Math.exp((-x * x) / 0.03));
        nor.push(0, side, 0);
        uv.push(x / 12, f * lines);
      }
    }
    for (let l = 0; l < BLOCK_NL; l++)
      for (let i = 0; i < n - 1; i++) {
        const a = base + l * n + i;
        const b = a + n;
        if (side > 0) idx.push(a, b, a + 1, a + 1, b, b + 1);
        else idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
  }
  const fore = pos.length / 3;
  for (let l = 0; l <= BLOCK_NL; l++) {
    const f = l / BLOCK_NL;
    const q = 2 * f - 1;
    const lean = (4 * rd * q) / tp;
    const k = 1 / Math.hypot(1, lean);
    for (const side of [-1, 1]) {
      pos.push(Wp - rd * (1 - q * q), (side * Hp) / 2, f * tp);
      nor.push(k, 0, -lean * k);
      uv.push(side < 0 ? 0 : Hp / 12, f * lines);
    }
    if (l < BLOCK_NL) {
      const a = fore + l * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

// ------------------------------------------------------------------------------------------- spine
// The case spine as a loop round its cross-section, for every point along its curve: up the outer face (the
// spine's artwork), rolled over into a head cap, down the inside (cloth), and rolled under at the tail. The
// cloth dips into the French groove next to each board (spineCurve). Headbands sit in the hollow at the head
// and tail of the block, against the spine's inside.
const CAP_STEPS = 4; // segments round a rolled cap
const BAND_R = 0.15; // a headband's core, ≈ 1.5 mm
const BAND_SEG = 10; // round it
const BAND_NS = 24; // along it
const BAND_PITCH = 0.16; // one light and one dark bead

export class SpineMesh {
  constructor(d, spineMat, clothMat, bandMat = null) {
    this.d = d;
    // the loop: outer face tail → head (rows a little in from each end, for the caps' shading), the head cap,
    // the inside head → tail, the tail cap; it closes on row 0
    const rows = [];
    for (const f of [0, 0.035, 0.965, 1]) rows.push({ kind: 'out', f });
    for (let k = 1; k < CAP_STEPS; k++) rows.push({ kind: 'head', th: (k / CAP_STEPS) * Math.PI });
    for (const f of [1, 0.965, 0.035, 0]) rows.push({ kind: 'in', f });
    for (let k = 1; k < CAP_STEPS; k++) rows.push({ kind: 'tail', th: (k / CAP_STEPS) * Math.PI });
    this.rows = rows;
    const J = rows.length;
    const C = SPINE_NS + 1;
    const n = J * C;
    this.pos = new Float32Array(n * 3);
    this.uv = new Float32Array(n * 2);
    this.occ = new Float32Array(n);
    const g = new THREE.BufferGeometry();
    const pa = new THREE.BufferAttribute(this.pos, 3);
    pa.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', pa);
    const ua = new THREE.BufferAttribute(this.uv, 2);
    ua.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('uv', ua);
    g.setAttribute('folioOcc', new THREE.BufferAttribute(this.occ, 1));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    // the outer side of the loop carries the artwork; the inside and the turned-under half of each cap, cloth
    const outerSideT = (r) => r.kind === 'out' || (r.kind === 'head' && r.th <= Math.PI / 2 + 1e-6) || (r.kind === 'tail' && r.th >= Math.PI / 2 - 1e-6);
    const art = [];
    const cloth = [];
    for (let jr = 0; jr < J; jr++) {
      const jn = (jr + 1) % J;
      const list = outerSideT(rows[jr]) && outerSideT(rows[jn]) ? art : cloth;
      for (let i = 0; i < SPINE_NS; i++) {
        const a = jr * C + i;
        const b = jr * C + i + 1;
        const c = jn * C + i;
        const e = jn * C + i + 1;
        list.push(a, b, c, b, e, c);
      }
    }
    g.setIndex([...art, ...cloth]);
    g.addGroup(0, art.length, 0);
    g.addGroup(art.length, cloth.length, 1);
    this.geometry = g;
    this.mesh = new THREE.Mesh(g, [spineMat, clothMat]);
    this.mesh.frustumCulled = false;
    this.key = '';
    if (bandMat) this.band = new BandMesh(bandMat);
  }

  /** Outer arc length of the spine when shut — the spine texture is laid out for this. */
  static closedArcLength(d) {
    return d.arc;
  }

  /** `shift`: how far the two boards' joints stand from where they'd be ([xR, zR, xL, zL], the open book's arch). */
  update(angle, o, shift = null) {
    const key = angle.toFixed(4) + '|' + o.toFixed(4) + (shift ? '|' + shift.map((v) => v.toFixed(3)).join() : '');
    if (key === this.key) return;
    this.key = key;
    const { bt, Hc, Hp } = this.d;
    const { pts, tans, arc, L, dips } = spineCurve(this.d, angle, o);
    if (shift)
      pts.forEach((q, i) => {
        const t = arc[i] / L;
        const w = t * t * (3 - 2 * t);
        q[0] += shift[0] * (1 - w) + shift[2] * w;
        q[1] += shift[1] * (1 - w) + shift[3] * w;
      });
    const P = this.pos;
    const U = this.uv;
    const O = this.occ;
    const C = SPINE_NS + 1;
    const half = bt / 2;
    const hurt = this.hurt ? this.hurt.wear : 0;
    const seed = this.hurt ? this.hurt.seed : 0;
    for (let i = 0; i <= SPINE_NS; i++) {
      const [px, pz] = pts[i];
      const nx = -tans[i][1]; // outward
      const nz = tans[i][0];
      const ho = half - dips[i];
      const hi = half;
      const r = (ho + hi) / 2;
      const c = (ho - hi) / 2;
      const ytop = Hc / 2 - r;
      const u = arc[i] / L;
      const sEnd = Math.min(arc[i], L - arc[i]);
      for (let jr = 0; jr < this.rows.length; jr++) {
        const row = this.rows[jr];
        let off;
        let y;
        if (row.kind === 'out') {
          off = ho;
          y = -ytop + 2 * ytop * row.f;
        } else if (row.kind === 'in') {
          off = -hi;
          y = -ytop + 2 * ytop * row.f;
        } else if (row.kind === 'head') {
          off = c + r * Math.cos(row.th);
          y = ytop + r * Math.sin(row.th);
        } else {
          off = c - r * Math.cos(row.th);
          y = -ytop - r * Math.sin(row.th);
        }
        if (hurt) {
          // the ends of the spine: pushed in where it was pulled off the shelf, and soft
          const end = Math.max(0, 1 - (Hc / 2 - Math.abs(y)) / 0.5);
          const w = hurt * end * end * (0.02 + 0.07 * Math.sin(Math.PI * u) ** 2 * (0.6 + 0.4 * Math.sin(seed * 40 + (y > 0 ? 0 : 2))) + 0.012 * Math.sin(u * 13 + seed * 90));
          y -= Math.sign(y) * w;
          off -= 0.7 * w * (off > c ? 1 : 0.4);
        }
        const k = jr * C + i;
        P[k * 3] = px + nx * off;
        P[k * 3 + 1] = y;
        P[k * 3 + 2] = pz + nz * off;
        U[k * 2] = u;
        U[k * 2 + 1] = (y + Hc / 2) / Hc;
        O[k] = spineOcclusion(row, sEnd, Hc / 2 - Math.abs(y), off < c, u);
      }
    }
    const g = this.geometry;
    g.attributes.position.needsUpdate = true;
    g.attributes.uv.needsUpdate = true;
    g.attributes.folioOcc.needsUpdate = true;
    g.computeVertexNormals();
    if (this.band) this.band.update(pts, tans, arc, L, half, Hp);
  }
}

/**
 * How much of the room's light a point of the spine loses to its own folds (0 none … 1 all), fitted to an
 * ambient-occlusion bake of this very geometry in Blender (tools/blender/old/folio_book.py, bake_spine_ao; rays
 * out to 1.2 cm, Walden's size, shut):
 *   outer face   ≈ 0.09 on the floor of the French groove, nothing elsewhere
 *   rolled caps  ≈ 0.10 on their inner side, where they turn under into the hollow
 *   inside       ≈ 0.30 near the head and tail, deepening to ≈ 0.57 behind the middle of the round
 */
function spineOcclusion(row, sEnd, fromEnd, inside, u) {
  if (row.kind === 'out') {
    const g = (sEnd - GROOVE.at) / GROOVE.width;
    return 0.09 * Math.exp(-g * g);
  }
  if (row.kind === 'head' || row.kind === 'tail') {
    // head caps run from the outside (th 0) over to the inside (π), tail caps the other way
    const inward = row.kind === 'head' ? row.th / Math.PI : 1 - row.th / Math.PI;
    return 0.1 * Math.max(0, (inward - 0.5) * 2) ** 1.5;
  }
  const deep = Math.sin(Math.PI * u) ** 3;
  return 0.3 + 0.27 * deep * Math.min(1, Math.max(0, (fromEnd - 0.1) / 0.7));
}

/** A headband: a two-coloured silk bead worked over a core, in the hollow at one end of the spine. */
class BandMesh {
  constructor(mat) {
    const C = BAND_SEG + 1;
    const n = (BAND_NS + 1) * C * 2;
    this.pos = new Float32Array(n * 3);
    this.uv = new Float32Array(n * 2);
    const g = new THREE.BufferGeometry();
    const pa = new THREE.BufferAttribute(this.pos, 3);
    pa.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', pa);
    g.setAttribute('uv', new THREE.BufferAttribute(this.uv, 2));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const idx = [];
    for (let b = 0; b < 2; b++)
      for (let j = 0; j < BAND_NS; j++)
        for (let k = 0; k < BAND_SEG; k++) {
          const a = (b * (BAND_NS + 1) + j) * C + k;
          const c = a + C;
          if (b === 0) idx.push(a, c, a + 1, a + 1, c, c + 1);
          else idx.push(a, a + 1, c, a + 1, c + 1, c);
        }
    g.setIndex(idx);
    this.geometry = g;
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false;
  }

  update(pts, tans, arc, L, half, Hp) {
    // along the middle of the spine's curve (not into the joints), against its inside
    const trim = Math.min(0.32, 0.2 * L);
    const P = this.pos;
    const U = this.uv;
    const C = BAND_SEG + 1;
    let seg = 0;
    for (let j = 0; j <= BAND_NS; j++) {
      const sj = trim + ((L - 2 * trim) * j) / BAND_NS;
      while (seg < SPINE_NS - 1 && arc[seg + 1] < sj) seg++;
      const f = Math.min(1, Math.max(0, (sj - arc[seg]) / (arc[seg + 1] - arc[seg] || 1)));
      const px = pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * f;
      const pz = pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * f;
      let tx = tans[seg][0] + (tans[seg + 1][0] - tans[seg][0]) * f;
      let tz = tans[seg][1] + (tans[seg + 1][1] - tans[seg][1]) * f;
      const tl = Math.hypot(tx, tz) || 1;
      tx /= tl;
      tz /= tl;
      const nx = -tz; // outward from the spine
      const nz = tx;
      const cx = px - nx * (half + BAND_R * 0.9);
      const cz = pz - nz * (half + BAND_R * 0.9);
      for (let b = 0; b < 2; b++) {
        const sy = b === 0 ? 1 : -1;
        const cy = sy * (Hp / 2 - BAND_R * 0.3);
        for (let k = 0; k <= BAND_SEG; k++) {
          const a = (k / BAND_SEG) * Math.PI * 2;
          const v = (b * (BAND_NS + 1) + j) * C + k;
          P[v * 3] = cx + nx * Math.cos(a) * BAND_R;
          P[v * 3 + 1] = cy + Math.sin(a) * BAND_R;
          P[v * 3 + 2] = cz + nz * Math.cos(a) * BAND_R;
          U[v * 2] = (sj - trim) / BAND_PITCH;
          U[v * 2 + 1] = k / BAND_SEG;
        }
      }
    }
    const g = this.geometry;
    g.attributes.position.needsUpdate = true;
    g.attributes.uv.needsUpdate = true;
    g.computeVertexNormals();
  }
}

// ------------------------------------------------------------------------------------------- boards
// A board under cloth: its outer corners a little rounded, the spine-side ones barely (they sit in the
// joint), the cloth rolled softly over every edge. Faces and UVs as BoxGeometry laid them out before, so the
// cover artwork lands where it did: groups 0 the edges (cloth), 1 the inside (endpaper), 2 the outside.
const BOARD_RC = 0.18;
const BOARD_RS = 0.07;
const BOARD_EDGE = 0.06;
const BOARD_ROLL = 3;
const BOARD_ARC = 6;

export function boardGeometry(W, H, bt, fore, hurt = null) {
  const h = bt / 2;
  const E = BOARD_EDGE;
  // the outline round the corners, CCW seen from +z: (+x,−y) → (+x,+y) → (−x,+y) → (−x,−y)
  const corners = [
    [1, -1, -Math.PI / 2],
    [1, 1, 0],
    [-1, 1, Math.PI / 2],
    [-1, -1, Math.PI],
  ];
  const outline = []; // { cx, cy, r, dx, dy }
  for (const [sx, sy, a0] of corners) {
    const r = sx === fore ? BOARD_RC : BOARD_RS;
    const cx = sx * (W / 2 - r);
    const cy = sy * (H / 2 - r);
    for (let k = 0; k <= BOARD_ARC; k++) {
      const a = a0 + ((k / BOARD_ARC) * Math.PI) / 2;
      outline.push({ cx, cy, r, dx: Math.cos(a), dy: Math.sin(a) });
    }
  }
  outline.push(outline[0]); // closed, so the edges' u runs on without a jump
  const N = outline.length;
  // the edge's profile from the outside face round to the inside: (inset, z, normal xy part, normal z part)
  const prof = [];
  for (let k = 0; k <= BOARD_ROLL; k++) {
    const p = ((k / BOARD_ROLL) * Math.PI) / 2;
    prof.push([E - E * Math.sin(p), -h + E - E * Math.cos(p), Math.sin(p), -Math.cos(p)]);
  }
  for (let k = BOARD_ROLL; k >= 0; k--) {
    const p = ((k / BOARD_ROLL) * Math.PI) / 2;
    prof.push([E - E * Math.sin(p), h - E + E * Math.cos(p), Math.sin(p), Math.cos(p)]);
  }
  const pos = [];
  const nor = [];
  const uv = [];
  const groups = [[], [], []];
  const at = (o, inset) => [o.cx + o.dx * (o.r - inset), o.cy + o.dy * (o.r - inset)];
  const uvOuter = (x, y) => [(W / 2 - x) / W, (y + H / 2) / H];
  const uvInner = (x, y) => [(x + W / 2) / W, (y + H / 2) / H];
  // perimeter distance along the outline (the edges' cloth runs along it)
  const per = [0];
  for (let i = 1; i < N; i++) {
    const [ax, ay] = at(outline[i - 1], 0);
    const [bx, by] = at(outline[i], 0);
    per.push(per[i - 1] + Math.hypot(bx - ax, by - ay));
  }
  // rings: the outer roll carries the cover (its art wraps a little over the edge), the rest is cloth
  const ringStart = [];
  for (let m = 0; m < prof.length; m++) {
    ringStart.push(pos.length / 3);
    const [inset, z, nxy, nz] = prof[m];
    for (let i = 0; i < N; i++) {
      const o = outline[i];
      const [x, y] = at(o, inset);
      pos.push(x, y, z);
      nor.push(o.dx * nxy, o.dy * nxy, nz);
      if (m <= BOARD_ROLL) uv.push(...uvOuter(x, y));
      else uv.push(per[i] / 3, (z + h) / H);
    }
  }
  for (let m = 0; m < prof.length - 1; m++) {
    const g = m < BOARD_ROLL ? groups[2] : groups[0];
    const a0 = ringStart[m];
    const b0 = ringStart[m + 1];
    for (let i = 0; i < N - 1; i++) g.push(a0 + i, a0 + i + 1, b0 + i + 1, a0 + i, b0 + i + 1, b0 + i);
  }
  // the flat faces, as fans from the middle
  const fan = (inset, z, nz, uvf, list, flip) => {
    const c = pos.length / 3;
    pos.push(0, 0, z);
    nor.push(0, 0, nz);
    uv.push(...uvf(0, 0));
    const s0 = pos.length / 3;
    for (let i = 0; i < N; i++) {
      const [x, y] = at(outline[i], inset);
      pos.push(x, y, z);
      nor.push(0, 0, nz);
      uv.push(...uvf(x, y));
    }
    for (let i = 0; i < N - 1; i++) {
      if (flip) list.push(c, s0 + i + 1, s0 + i);
      else list.push(c, s0 + i, s0 + i + 1);
    }
  };
  fan(E, -h, -1, uvOuter, groups[2], true);
  fan(E, h, 1, uvInner, groups[1], false);
  if (hurt && hurt.wear > 0)
    for (let i = 0; i < pos.length; i += 3) knocked(hurt, pos[i], pos[i + 1], W, H, fore, fore).forEach((v, k) => (pos[i + k] += v));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const idx = [...groups[0], ...groups[1], ...groups[2]];
  g.setIndex(idx);
  g.addGroup(0, groups[0].length, 0);
  g.addGroup(groups[0].length, groups[1].length, 1);
  g.addGroup(groups[0].length + groups[1].length, groups[2].length, 2);
  return g;
}

// ------------------------------------------------------------------------------------------- book
/** A shut book, as it stands on the shelf (the open one: openbook.js). */
export class BookModel {
  /** d: dims from bookDims(). mats: { cover, back, cloth, endpaper, spine, headband, edge }. */
  constructor(d, mats) {
    this.d = d;
    this.group = new THREE.Group();
    this.group.name = 'book';
    this.back = new THREE.Mesh(boardGeometry(d.Wc, d.Hc, d.bt, 1), [mats.cloth, mats.endpaper, mats.back]);
    this.back.position.set(d.jb + d.Wc / 2, 0, -d.bt / 2);
    this.front = new THREE.Mesh(boardGeometry(d.Wc, d.Hc, d.bt, -1), [mats.cloth, mats.endpaper, mats.cover]);
    this.front.position.set(d.jb + d.Wc / 2, 0, d.tp + d.bt / 2);
    this.front.rotation.y = Math.PI;
    this.block = new THREE.Mesh(blockGeometry(d), mats.edge);
    this.spine = new SpineMesh(d, mats.spine, mats.cloth, mats.headband);
    this.spine.update(Math.PI, 0);
    this.group.add(this.back, this.front, this.block, this.spine.mesh);
    if (this.spine.band) this.group.add(this.spine.band.mesh);
  }

  /** Its corners and the ends of its spine, knocked about by use. hurt: { wear, seed }. */
  setHurt(hurt) {
    if (this.hurt && Math.abs(this.hurt.wear - hurt.wear) < 0.004) return;
    const { Wc, Hc, bt } = this.d;
    if (this.hurt || hurt.wear > 0)
      for (const [m, fore] of [[this.back, 1], [this.front, -1]]) {
        m.geometry.dispose();
        m.geometry = boardGeometry(Wc, Hc, bt, fore, hurt);
      }
    this.hurt = this.spine.hurt = hurt;
    this.spine.key = '';
    this.spine.update(Math.PI, 0);
  }

  /** Meshes used for picking on the shelf. */
  pickables() {
    return [this.back, this.front, this.spine.mesh, this.block];
  }

  dispose() {
    this.group.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
    });
  }
}

// ------------------------------------------------------------------------------------------- materials
/**
 * The per-book material set. Boards, spine and the insides of the boards are all the binding (cloth or leather, see
 * binding.js) in the book's colour; `tex.spine` is the spine's artwork + stamp texture. The front cover gets its
 * artwork later (shelf.ensureCover) and shows the plain binding until then. `gates` (roomlight.js): the neighbours that
 * stand in its light, shared by all of a book's materials.
 */
export function makeBookMaterials(look, tex, shared, d, paper) {
  const kind = bindingKind(look);
  const color = new THREE.Color(look.cloth);
  const gates = makeGates();
  const face = [d.Wc, d.Hc];
  const cover = makeSkin({ binding: kind, color, face, stamped: true, wear: true, part: 0, gates });
  const back = makeSkin({ binding: kind, color, face, wear: true, part: 1, gates });
  const inner = makeSkin({ binding: kind, color, face, gates });
  const edges = makeSkin({ binding: kind, color, face: [3, d.Hc], part: 3, gates });
  // the boards' edges are often seen exactly edge-on: depth on such a sliver is ill-conditioned and would poke a
  // hairline through the spine — push it back
  edges.polygonOffset = true;
  edges.polygonOffsetFactor = 4;
  edges.polygonOffsetUnits = 4;
  const spine = makeSkin({ binding: kind, face: [d.arc, d.Hc], stamped: true, wear: true, part: 2, gates });
  spine.uniforms.dye.value.copy(color);
  setBindingArt(spine, tex.spine);
  const headband = makeSkin({ map: headbandTexture(color), rough: 0.5, gates });
  return { cover, back, cloth: edges, endpaper: inner, spine, headband, edge: blockMaterial(shared, paper, gates), gates };
}

/** A headband's two silks: ivory, and the binding's colour deepened nearly to black. */
function headbandTexture(cloth) {
  const deep = cloth.clone().multiplyScalar(0.22);
  return bandPicture('#ebe3cd', '#' + deep.getHexString());
}

/** The page block's edges in a paper (paper.resolvePaper): toned with age, soiled with use, or gilt. */
function blockMaterial(shared, r, gates) {
  const gilt = r.edge === 'gilt';
  // (the picture of the edges is as bright as 0.74 on average)
  const color = gilt ? new THREE.Color(0.86, 0.6, 0.24) : PAGE_EDGE.clone().multiply(r.edgeColor);
  return makeSkin({ map: shared.edges, color: color.multiplyScalar(1 / 0.74), rough: gilt ? 0.35 : 0.9, gloss: 0.3, metal: gilt ? 0.8 : 0, block: true, gates });
}

/** A book's age and wear on its outside and its page block. r: its paper (paper.resolvePaper); seed: years.seedOf. */
export function ageBookMaterials(mats, r, seed, d) {
  for (const k of ['cover', 'back', 'cloth', 'spine']) {
    const y = mats[k].uniforms.years.value;
    y.set(r.worn, r.settings.age, seed, y.w);
  }
  const u = mats.edge.uniforms;
  u.past.value.set(r.ageTone, r.foxK, r.wear, d.leaves);
  u.page.value.set(d.Wp, d.Hp, seed);
}

/** Recolour / change the binding of a material set in place. */
export function restyleBookMaterials(mats, look, plain) {
  const kind = bindingKind(look);
  const cloth = new THREE.Color(look.cloth);
  for (const k of ['cover', 'back', 'endpaper', 'cloth', 'spine']) setBindingKind(mats[k], kind);
  for (const k of ['back', 'endpaper', 'cloth']) mats[k].color.copy(cloth);
  if (plain) mats.cover.color.copy(cloth);
  for (const k of ['cover', 'back', 'cloth', 'spine']) mats[k].uniforms.dye.value.copy(cloth);
  setBindingArt(mats.headband, headbandTexture(cloth));
}
