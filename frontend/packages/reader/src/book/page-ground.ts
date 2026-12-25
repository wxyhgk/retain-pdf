// 一页没印东西的地方是什么颜色：扫描件的底是黄的、灰的，不先扣掉，整页字会被当成一张大图，铜版纸上就整页发亮。

export const WHITE = [1, 1, 1];

/** 缩到多大来看。 */
const W = 48;
const H = 64;
/** 看离页边第几格的那一圈：最外面一格留给扫描留下的黑边。 */
const RING = [1, 2];
/** 这一圈里至少这么多和底色差不多（每个颜色差不过这么些），才算是纸；满版照片的边上什么颜色都有。 */
const MOSTLY = 0.6;
const ALIKE = 26;
/** 比这还暗的不是纸，是印上去的深色底（封面、幻灯片），照样反光。 */
const DARKEST = 70;

/** 从一小张图（RGBA，w × h）里认出底色，线性光的 [r, g, b]；认不出来当白纸。 */
export function groundFrom(rgba: ArrayLike<number>, w: number, h: number): number[] {
  const ring: number[][] = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!RING.includes(Math.min(x, y, w - 1 - x, h - 1 - y))) continue;
      const i = 4 * (y * w + x);
      ring.push([rgba[i], rgba[i + 1], rgba[i + 2]]);
    }
  if (!ring.length) return WHITE;
  const middle = [0, 1, 2].map((c) => ring.map((p) => p[c]).sort((a, b) => a - b)[ring.length >> 1]);
  const alike = ring.filter((p) => p.every((v, c) => Math.abs(v - middle[c]) <= ALIKE)).length;
  if (alike < MOSTLY * ring.length || Math.min(...middle) < DARKEST) return WHITE;
  return middle.map((v) => linear(v / 255));
}

export function groundOf(page: HTMLCanvasElement): number[] {
  const small = document.createElement("canvas");
  small.width = W;
  small.height = H;
  const context = small.getContext("2d", { willReadFrequently: true });
  if (!context) return WHITE;
  context.drawImage(page, 0, 0, W, H);
  return groundFrom(context.getImageData(0, 0, W, H).data, W, H);
}

function linear(v: number): number {
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}
