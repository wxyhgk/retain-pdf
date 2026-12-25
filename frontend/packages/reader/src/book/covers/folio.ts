// Folio 原来的五张：凹纹花边、一圈金线、正中一枚花饰。
import { key, leaves, lozenges, meander, palmette, reels, rosette, straight, sun, wave, waves } from "../folio/stamping.js";
import type { Cover, CoverPen } from "./types.js";

type Strip = (x: CanvasRenderingContext2D, at: (u: number, v: number) => number[], n: number, w: number) => void;
type Device = (x: CanvasRenderingContext2D, r: number, fine: boolean) => void;

const inner = (k: number) => 1.6 * k;

/** 一圈凹下去的花边（夹在两条线中间，四角各一朵小花），里面一条金线。unit：花边一格有多宽（按它的高算）。 */
export function folioFrame({ x, W, H, k, blind, foil }: CoverPen, run: Strip, unit: number): void {
  const at = 0.72 * k;
  const band = 0.62 * k;
  const frame = (d: number, w: number) => {
    x.lineWidth = w;
    x.lineJoin = "miter";
    x.strokeRect(d, d, W - 2 * d, H - 2 * d);
  };
  blind();
  frame(at, 0.07 * k);
  frame(at + band, 0.045 * k);
  const inset = 0.13 * k;
  const h = band - 2 * inset;
  const pad = 0.16 * k;
  const [w1, h1] = [W - 2 * (at + band), H - 2 * (at + band)];
  for (const [ox, oy, turn, len] of [[at + band, at + band - inset, 0, w1], [W - at - band + inset, at + band, Math.PI / 2, h1], [W - at - band, H - at - band + inset, Math.PI, w1], [at + band - inset, H - at - band, -Math.PI / 2, h1]]) {
    x.save();
    x.translate(ox, oy);
    x.rotate(turn);
    x.translate(pad, 0);
    run(x, straight(len - 2 * pad, h) as (u: number, v: number) => number[], Math.round((len - 2 * pad) / (h * unit)), 0.045 * k);
    x.restore();
  }
  for (const cx of [at + band / 2, W - at - band / 2]) for (const cy of [at + band / 2, H - at - band / 2]) {
    x.save();
    x.translate(cx, cy);
    rosette(x, band * 0.36, false);
    x.restore();
  }
  foil();
  frame(inner(k), 0.035 * k);
}

const plate = (name: string, id: string, draw: Device, run: Strip, unit: number): Cover => ({
  key: id,
  name,
  cloth: "#2b2d33",
  title: ({ W, H, k }) => ({ x: inner(k) + 0.95 * k, y: inner(k) + 0.9 * k, w: W - 2 * (inner(k) + 0.95 * k), h: H * 0.33, top: true }),
  draw: (pen) => {
    const { x, W, H, k } = pen;
    folioFrame(pen, run, unit);
    x.translate(W / 2, H * 0.635);
    draw(x, Math.min(3.7 * k, W * 0.3, H * 0.2), true);
  },
});

export const FOLIO_COVERS: readonly Cover[] = [
  plate("圆花", "folio-rings", rosette, reels, 1.5),
  plate("希腊回纹", "folio-key", key, meander, 4 / 3),
  plate("水波", "folio-wave", wave, waves, 1.28),
  plate("棕叶", "folio-palmette", palmette, leaves, 0.86),
  plate("太阳", "folio-sun", sun, lozenges, 1.15),
];
