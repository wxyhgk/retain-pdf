// 那套笔和橡皮的小图（assets/tools.webp，由 scripts/draw-tools.mjs 从书桌上的模型画出来，排法写在那里）。用到才下载。
import sheetUrl from "./assets/tools.webp";

export type ToolPictureKind = "pen" | "pencil" | "highlighter" | "eraser";
/** stand：立着，笔尖朝上；held：拿在手里，笔尖在左下。 */
export type ToolPictureView = "stand" | "held";

const KINDS: readonly ToolPictureKind[] = ["pen", "pencil", "highlighter", "eraser"];
const LINEAR = Float32Array.from({ length: 256 }, (_, i) => (i / 255 <= 0.04045 ? i / 255 / 12.92 : ((i / 255 + 0.055) / 1.055) ** 2.4));
const encode = (v: number) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);

let sheet: Promise<{ data: Uint8ClampedArray; width: number; cell: number }> | null = null;
function load() {
  sheet ??= new Promise<HTMLImageElement>((done, fail) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = fail;
    image.src = sheetUrl;
  }).then((image) => {
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("没有画布");
    context.drawImage(image, 0, 0);
    return { data: context.getImageData(0, 0, canvas.width, canvas.height).data, width: canvas.width, cell: canvas.width / KINDS.length };
  });
  return sheet;
}

/** 画一支笔，rgb 是笔身的颜色（只有钢笔认）。 */
export async function drawTool(canvas: HTMLCanvasElement, kind: ToolPictureKind, view: ToolPictureView, rgb: readonly number[]): Promise<void> {
  const key = `${kind}-${view}-${rgb}`;
  canvas.dataset.key = key;
  const { data, width, cell } = await load();
  // 等图的时候又换了一支：以后来的为准。
  if (canvas.dataset.key !== key) return;
  canvas.width = canvas.height = cell;
  const context = canvas.getContext("2d");
  if (!context) return;
  const out = context.createImageData(cell, cell);
  const left = KINDS.indexOf(kind) * cell;
  const top = view === "held" ? 2 * cell : 0;
  const tint = kind === "pen" ? rgb.map((v) => LINEAR[v]) : null;
  for (let y = 0; y < cell; y++) {
    for (let x = 0; x < cell; x++) {
      const from = 4 * ((top + y) * width + left + x);
      const more = tint ? LINEAR[data[from + 4 * cell * width]] : 0;
      const to = 4 * (y * cell + x);
      for (let k = 0; k < 3; k++) out.data[to + k] = tint ? encode(LINEAR[data[from + k]] + more * tint[k]) : data[from + k];
      out.data[to + 3] = data[from + 3];
    }
  }
  context.putImageData(out, 0, 0);
}

/** 鼠标变成手里那支：多大（CSS 像素），笔尖在图里的哪里。 */
const CURSOR = 68;
const TIP = [0.6 / 12, 11.4 / 12];

export async function toolCursor(kind: ToolPictureKind, rgb: readonly number[]): Promise<string> {
  const picture = document.createElement("canvas");
  await drawTool(picture, kind, "held", rgb);
  const small = document.createElement("canvas");
  small.width = small.height = CURSOR * 2;
  const context = small.getContext("2d");
  if (!context) return "crosshair";
  context.imageSmoothingQuality = "high";
  // 白橡皮在白纸上也看得出边。
  context.shadowColor = "rgb(40 36 28 / 0.45)";
  context.shadowBlur = 3;
  context.drawImage(picture, 0, 0, small.width, small.height);
  return `image-set(url("${small.toDataURL()}") 2x) ${Math.round(TIP[0] * CURSOR)} ${Math.round(TIP[1] * CURSOR)}, crosshair`;
}
