// 书侧面露着的那一叠书页（切口）：屏幕上这一点压着第几张，从那儿翻开是哪一页。厚书一下翻过去几十页就按这里，和手指插进书里一样。
// 只管量：从最上面一张到最下面一张，每一层的切口在屏幕上是一条线，看这一点落在哪两条线中间。
import * as THREE from "three";

import { NARC, NLAY } from "./folio/block.js";

export type PageEdge = {
  /** 从这儿翻开，眼前左边、右边那一页。 */
  page: number;
  to: number;
  /** 这一张的切口在屏幕上的线：上头、下头。 */
  line: [number, number, number, number];
  /** 指着的地方。 */
  x: number;
  y: number;
};

const _v = new THREE.Vector3();
const COLUMN = NARC + 1;

/**
 * least：露出来的那条在屏幕上至少多宽才算（手指按不准，要宽一些）；slack：偏出去这么远以内都算按在边上（按着滑的时候）。
 * 书正翻着、合着、没压着切口是 null。
 */
export function pageEdgeAt(stage: any, x: number, y: number, least: number, slack = 0): PageEdge | null {
  if (stage.phase !== "reading" || stage.flying) return null;
  const { app, d, model, s } = stage;
  const at = (layerX: number, py: number, layerZ: number): [number, number] => {
    _v.set(layerX, py, layerZ).applyMatrix4(model.group.matrixWorld).project(app.camera);
    return [((_v.x + 1) / 2) * app.width, ((1 - _v.y) / 2) * app.height];
  };
  for (const side of [0, 1]) {
    // 这一边除了眼前这张，底下还有几张能翻到。
    if (side && stage.single) continue;
    const below = side ? s : d.leaves - s - (stage.single ? 1 : 0);
    if (below < 1) continue;
    const { X, Z } = model.shape.side[side];
    const lines: [number, number, number, number][] = [];
    for (let l = NLAY; l >= 0; l--) {
      const i = l * COLUMN + NARC;
      lines.push([...at(X[i], d.Hp / 2, Z[i]), ...at(X[i], -d.Hp / 2, Z[i])]);
    }
    // 每条线在这么高的地方横着在哪：从最上面一张往外排。
    const across = lines.map(([ax, ay, bx, by]) => ax + ((bx - ax) * (y - ay)) / (by - ay));
    const way = side ? -1 : 1;
    const [first, last] = [across[0], across[NLAY]];
    if ((last - first) * way < least || (x - first) * way < -slack || (x - last) * way > slack) continue;
    let k = 0;
    while (k < NLAY - 1 && (x - across[k + 1]) * way > 0) k++;
    const f = Math.min(1, Math.max(0, (x - across[k]) / (across[k + 1] - across[k] || 1)));
    const line = lines[k].map((v, i) => v + (lines[k + 1][i] - v) * f) as PageEdge["line"];
    if (y < line[1] - slack || y > line[3] + slack) continue;
    const deep = Math.min(below - 1, Math.floor(((k + f) / NLAY) * below));
    const spread = side ? s - 1 - deep : s + 1 + deep;
    const { left, right } = stage.spreadPages(Math.min(d.leaves, Math.max(0, spread)));
    const page = left ?? right;
    // 最后一张背面没有页：没有可翻开的。
    if (!page) return null;
    return { page, to: right ?? page, line, x, y };
  }
  return null;
}
