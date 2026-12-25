// RetainPDF：从 Folio 的 words.js 里摘出来的两个方法（原样），书页上的一处和屏幕上的一点互相换算。words.js 其余的没搬。
import * as THREE from 'three';
import { LV, NR } from './airleaf.js';
import { clamp } from './anim.js';
import { NARC, STATIONS } from './block.js';

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();

export class Spots {
  /** A spot of a page (u, v) as the screen shows it: [x, y], or null while its leaf isn't lying there. */
  pagePx(page, u, v) {
    const leaf = this.leafOf.get(this.leafWith(page));
    if (!leaf || !leaf.resting) return null;
    const x = clamp(this.sideWith(page) ? u : 1 - u, 0, 1);
    const y = clamp(1 - v, 0, 1);
    let i = 0;
    while (i < NARC - 1 && STATIONS[i + 1] < x) i++;
    let j = 0;
    while (j < NR - 2 && LV[j + 1] < y) j++;
    const fx = (x - STATIONS[i]) / (STATIONS[i + 1] - STATIONS[i]);
    const fy = (y - LV[j]) / (LV[j + 1] - LV[j]);
    const { P } = leaf;
    const at = (jj, ii, out) => out.fromArray(P, 3 * (jj * (NARC + 1) + ii));
    _a.set(0, 0, 0);
    for (const [jj, ii, w] of [[j, i, (1 - fx) * (1 - fy)], [j, i + 1, fx * (1 - fy)], [j + 1, i, (1 - fx) * fy], [j + 1, i + 1, fx * fy]]) _a.addScaledVector(at(jj, ii, _b), w);
    leaf.mesh.updateWorldMatrix(true, false);
    this.app.camera.updateMatrixWorld(); // (as the next frame will show it, not the last one)
    _a.applyMatrix4(leaf.mesh.matrixWorld).project(this.app.camera);
    return [((_a.x + 1) / 2) * this.app.width, ((1 - _a.y) / 2) * this.app.height];
  }

  /** The spot of `page` under the pointer, also beside the page or while its leaf is coming down: [u, v]. */
  spotOn(page, x, y) {
    const hit = this.hitPage(x, y);
    if (hit && hit.page === page) return [hit.u, hit.v];
    const bp = this.bookPoint(x, y);
    if (!bp) return null;
    return [this.sideWith(page) ? bp.x / this.d.Wp : 1 + bp.x / this.d.Wp, 0.5 - bp.y / this.d.Hp];
  }
}
