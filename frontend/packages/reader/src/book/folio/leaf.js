// One leaf of the open book: its two printed sides, lying on a stack or in the air (airleaf.js draws it, bookmats.js
// is its paper). The reader keeps a few and hands them out to whichever leaves can be seen.

import { LeafMesh } from './airleaf.js';
import { blankWhite, clearInk, leafUniforms, makePageMaterial } from './bookmats.js';
import { BEND_FULL, CLEAN } from './years.js';

/** How far off a sheet was laid (−1 … 1, mostly little): the same for a leaf every time. */
function off(k, n) {
  const r = (m) => {
    let h = Math.imul((k + 1) * 31 + m, 0x9e3779b1);
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
    return ((h ^ (h >>> 13)) >>> 0) / 2 ** 32;
  };
  return r(2 * n) + r(2 * n + 1) - 1;
}

export class Leaf extends LeafMesh {
  constructor(paper) {
    const u = leafUniforms();
    super(makePageMaterial(paper, u), makePageMaterial(paper, u, true));
    this.u = u;
    this.paper = paper;
    this.past = null; // what years and hands left on it (years.js), if anything
    this.k = null; // which leaf of the book (leaves.js says which pages those are); −1: what is pasted inside the front board
    this.side = 0; // lying on the right (0) or the left (1); −1 in the air
    this.key = ''; // how it lies now (so it's laid down again only when the stack under it changes)
  }

  get resting() {
    return this.side >= 0;
  }

  /** Its place on the paper roll, so no two sheets look alike. */
  become(k) {
    this.k = k;
    this.key = '';
    this.u.fade.value = 1; // RetainPDF
    this.u.paperSeed.value.set((k * 0.6180339) % 1, (k * 0.4142136 + 0.37) % 1);
    this.u.laid2.value.set(off(k, 1), off(k, 2), off(k, 3));
    this.u.hairSide.value = k % 2; // (hair faces hair, flesh faces flesh)
  }

  setPages(front, back, inkFront, inkBack) {
    const { u } = this;
    u.mapFront.value = front || blankWhite;
    u.mapBack.value = back || blankWhite;
    u.inkFront.value = inkFront || clearInk;
    u.inkBack.value = inkBack || clearInk;
  }

  /** RetainPDF: the notes stuck on its two sides, each [left, top, right, bottom] of the page from its top left. */
  setLids(front, back) {
    for (const [lids, uniform] of [[front, this.u.lidFront], [back, this.u.lidBack]])
      uniform.value.forEach((r, i) => (lids[i] ? r.set(...lids[i]) : r.set(0, 0, 0, 0)));
  }

  /** RetainPDF: the colour of its two sides where nothing is printed, linear [r, g, b]. */
  setGrounds(front, back) {
    this.u.groundFront.value.fromArray(front);
    this.u.groundBack.value.fromArray(back);
  }

  /** What years and hands left on it; null: nothing, and it only waves a little (`cockle`: how much). */
  setPast(past, cockle = 0) {
    const { u } = this;
    const s = u.paperSeed.value;
    this.past = past;
    u.tStain.value = past ? past.stain.texture : CLEAN;
    u.tBend.value = past ? past.bend.texture : this.paper.cockle.texture;
    if (past) u.bendAt.value.set(1 / past.W, 1 / past.H, 0, 0);
    else u.bendAt.value.set(1 / 19, 1 / 19, s.y, s.x);
    u.bendK.value = past ? BEND_FULL : 0.72 * cockle;
  }

  /** Lie on a side of the block. */
  rest(rest, sd, H) {
    const key = `${rest.key}|${sd}`;
    if (key === this.key) return;
    this.key = key;
    this.side = sd;
    this.u.side.value = sd;
    this.mesh.renderOrder = 0;
    this.lie(rest, sd, H);
  }

  /** Lie on the board itself, pasted down over all of it that the cloth leaves free: H high, `over` wider than a page. */
  stick(rest, sd, H, over) {
    if (rest.key === this.key) return;
    this.key = rest.key;
    this.side = sd;
    this.u.side.value = sd;
    this.mesh.renderOrder = 0;
    this.paste(rest, sd, H, over);
  }

  /** In the air: `chart` its place among the leaves in the air (0 nearest the right-hand side), `order` when it's drawn. */
  fly(chart, order) {
    this.key = '';
    this.side = -1;
    this.u.chart.value = 2 + 2 * chart;
    this.mesh.renderOrder = 1 + order;
  }
}
