// RetainPDF：从 Folio 的 ui-pictures.js 里摘出来的一段（原样，图改从 assets/tray.webp 取）：底栏里立着的笔和橡皮。
import tray from './assets/tray.webp';

function load() {
  return new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = no;
    im.src = tray;
  });
}

// Each stands in the picture twice: above as it is with its coloured parts black, below how much light those parts give
// back in white. What colour they have is worked out between the two, in light, not in screen values.
const TOOLS = ['pen', 'pencil', 'marker', 'eraser'];
const LIN = Float32Array.from({ length: 256 }, (_, i) => (i / 255 <= 0.04045 ? i / 255 / 12.92 : Math.pow((i / 255 + 0.055) / 1.055, 2.4)));
const enc = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(Math.min(1, v), 1 / 2.4) - 0.055);
let sheet = null;

function toolSheet() {
  sheet ??= load().then((im) => {
    const c = document.createElement('canvas');
    c.width = im.width;
    c.height = im.height;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0);
    return { px: x.getImageData(0, 0, c.width, c.height).data, W: c.width, w: c.width / TOOLS.length, h: c.height / 2 };
  });
  return sheet;
}

/** Draw a tool ('pen', 'pencil', 'marker', 'eraser') into a canvas, in an ink's colour [r, g, b]. */
export async function drawTool(canvas, kind, rgb = [0, 0, 0]) {
  const key = kind + rgb;
  if (canvas.dataset.key === key) return;
  canvas.dataset.key = key;
  const S = await toolSheet().catch(() => null);
  if (!S || canvas.dataset.key !== key) return;
  canvas.width = S.w;
  canvas.height = S.h;
  const x = canvas.getContext('2d');
  const out = x.createImageData(S.w, S.h);
  const ink = rgb.map((v) => LIN[v]);
  const x0 = TOOLS.indexOf(kind) * S.w;
  for (let r = 0; r < S.h; r++)
    for (let c = 0; c < S.w; c++) {
      const i = 4 * (r * S.W + x0 + c);
      const add = LIN[S.px[i + 4 * S.h * S.W]];
      const o = 4 * (r * S.w + c);
      for (let k = 0; k < 3; k++) out.data[o + k] = enc(LIN[S.px[i + k]] + add * ink[k]);
      out.data[o + 3] = S.px[i + 3];
    }
  x.putImageData(out, 0, 0);
}
