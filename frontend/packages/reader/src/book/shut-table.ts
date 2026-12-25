// 书合上以后的桌面：台灯照在桌上的那一圈、书脚下的影子。摊开时的那块（folio/openbook.js 的 table）按摊开的书算，合上了用不上。
// 两块按合到哪儿此消彼长，离书远的地方看不出换过。
import * as THREE from "three";

import { makeTableMaterial } from "./folio/bookmats.js";
import { lightPoints } from "./folio/lightfield.js";
import { OpenBook, Piece, tableAt, tableLines } from "./folio/openbook.js";

const LIT = [0, 1, 5, 9, 12, 13, 14, 15, 16, 17, 18, 19, 22, 26, 30, 31];

export class ShutTable {
  readonly mesh: any;
  private piece: any;

  /** book：OpenBook；half：合上的书半宽（它摆在正中）。 */
  constructor(private book: any, private half: number) {
    const lines = tableLines();
    const material: any = makeTableMaterial();
    // 颜色、天光和摊开时的那块共用一份，只有书占的地方和浓淡是自己的。
    const own = new Set(["strength", "lies", "swing"]);
    for (const [name, uniform] of Object.entries(book.mats.table.uniforms)) if (!own.has(name)) material.uniforms[name] = uniform;
    this.piece = new Piece([{ a: lines.length - 1, b: lines.length - 1, ra: LIT, rb: LIT, flip: true }], material, { lift: 0.004 });
    this.mesh = this.piece.mesh;
    this.mesh.renderOrder = -3;
    this.mesh.visible = false;
    const { d } = book;
    const hc = d.Hc / 2;
    const { P, N } = this.piece;
    const out = (t: number, w: number) => Math.sign(t) * (w + tableAt(Math.abs(t), w));
    let q = 0;
    for (const x of lines) {
      for (const y of lines) {
        P.set([out(x, half), out(y, hc), -d.bt - 0.005], q);
        N[q + 2] = 1;
        q += 3;
      }
    }
    material.uniforms.lies.value.set(-half, half, hc, d.T);
    material.uniforms.swing.value.set(1, 0, hc, 0);
    this.piece.moved();
    this.piece.sample();
  }

  /** 按现在的灯算一遍（两百来个点，很快）。 */
  light(): void {
    const { book, half, piece } = this;
    const { s } = piece;
    const { d } = book;
    const box = {
      kind: 0,
      at(x: number, y: number) {
        const on = Math.abs(x) < half && Math.abs(y) < d.Hc / 2;
        this.kind = on ? 1 : 0;
        return on ? d.tp + d.bt : -d.bt;
      },
    };
    lightPoints(box, book.rig, s.P, s.N, s.all, 0, s.all.length, s.E, s.F, book.glow, piece.lift);
    (OpenBook.prototype as any).against.call({ table: piece }, book.rig);
    piece.spread();
  }

  /** 有多浓：0 是摊开着，1 是合上了。 */
  show(strength: number): void {
    this.mesh.visible = strength > 0;
    this.piece.mesh.material.uniforms.strength.value = strength;
  }

  dispose(): void {
    this.piece.geometry.dispose();
    this.mesh.material.dispose();
  }
}
