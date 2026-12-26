// RetainPDF：从 Folio 的 reader.js 里摘出来的几个方法，书签跟着它那一页走（躺着、翻着、合在书里）。
// 改了一处：哪一条抬起来看 this.flagUp（鼠标指着的，BookFlags.tsx）。增减书签在 book-stage.ts 的 setFlags。
import { LV, NR } from './airleaf.js';
import { NARC, STATIONS } from './block.js';
import { FLAG, flagMatrix, flagScreenBox } from './markers.js';
import { _N, _P, _T, _U, _w } from './reader-common.js';

export class Flags {
  /** Where a flag stands on a leaf that is a sheet of its own (resting on top of a stack, or turning). */
  leafFlagFrame(leaf, f) {
    const { P } = leaf;
    const n = NARC + 1;
    let i = 1;
    while (i < NARC - 1 && STATIONS[i] < f.u) i++;
    const top = (NR - 1) * n;
    const at = (k, out) => out.set(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]);
    at(top + i, _P);
    at(top + i + 1, _T);
    at(top + i - 1, _w);
    _T.sub(_w).normalize();
    let j = NR - 2;
    while (j > 0 && LV[NR - 1] - LV[j] < 0.02) j--;
    at(j * n + i, _w);
    _U.copy(_P).sub(_w).normalize();
    _N.crossVectors(_T, _U).normalize();
  }

  /**
   * Every frame: each flag rides its leaf — on a sheet that is turning, or at its depth in a stack. One on a leaf
   * inside a block that is crossing waits until it lands.
   */
  updateMarkers(dt, c) {
    let busy = false;
    const { d, fan } = this;
    const N = d.leaves;
    const { shape } = this.model;
    const at = (this._at ||= {});
    for (const f of this.flags) {
      const mesh = this.flagMeshes.get(f.key);
      const ud = mesh.userData;
      const want = f.key === this.flagUp ? FLAG.LIFT : 0;
      if (Math.abs(ud.lift - want) > 0.002 && dt > 0) {
        ud.lift += (want - ud.lift) * (1 - Math.exp(-dt * 16));
        busy = true;
      } else ud.lift = want;
      const leaf = this.leafOf.get(f.k);
      if (leaf) this.leafFlagFrame(leaf, f);
      else {
        if (fan && f.k >= fan.kMin && f.k <= fan.kMax) {
          mesh.visible = false;
          continue;
        }
        // (kept a little under the stack's top, so the part stuck to its page never shows through the leaf above)
        // (one page at a time, those read are folded round behind the book: their flags stand there)
        const behind = this.single && f.k < this.s;
        const sd = f.k < c && !this.single ? 1 : 0;
        const n = sd ? (fan ? shape.hL / (d.tp / N) : c) : fan ? shape.hR / (d.tp / N) : N - c;
        const from = sd ? (f.k + 0.5) / Math.max(n, 0.5) : behind ? 0.02 : (N - f.k - 0.5) / Math.max(n, 0.5);
        shape.at(sd, Math.min(from, 1 - 0.05 / Math.max(0.06, shape.side[sd].h)), f.u * d.Wp, at);
        _P.set(at.x, d.Hp / 2, at.z);
        _T.set(Math.cos(at.a), 0, Math.sin(at.a));
        _U.set(0, 1, 0);
        _N.crossVectors(_T, _U).normalize();
      }
      if (mesh.parent !== this.model.group) this.model.group.add(mesh);
      mesh.visible = true;
      flagMatrix(mesh.matrix, _P, _T, _U, _N, ud.lift, f.front ? 1 : -1);
      mesh.matrixWorldNeedsUpdate = true;
    }
    return busy;
  }

  /** A flag's place on screen (for its label). */
  flagBox(key) {
    const m = this.flagMeshes && this.flagMeshes.get(key);
    if (!m || !m.visible || !m.parent) return null;
    m.updateWorldMatrix(true, false);
    return flagScreenBox(m.matrixWorld, this.app.camera, this.app.width, this.app.height);
  }
}
