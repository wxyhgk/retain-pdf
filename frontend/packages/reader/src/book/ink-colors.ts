// 皮肤里的颜色（CSS 变量、color-mix……）→ 画布认的颜色。

/** 一句 CSS 颜色在 host 那里算出来是什么。 */
export function cssColor(color: string, host: HTMLElement): string {
  const probe = document.createElement("i");
  probe.style.cssText = `position:absolute;visibility:hidden;color:${color}`;
  (host.parentElement ?? host).append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value || "#000";
}

/** 同上，给 0–255 的三个数。 */
export function rgbOf(color: string, host: HTMLElement): [number, number, number] {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return [0, 0, 0];
  context.fillStyle = cssColor(color, host);
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}
