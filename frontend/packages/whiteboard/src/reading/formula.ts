// 板上的公式 = 一张 SVG 图片元素，TeX 留在 customData 里（双击拿出来改，重排后换图）。
import { cachedMath, prepareMath } from "../math/engine.js";
import type { FontSizeKey } from "../layout/measure.js";

export const INK = "#1d1d1f";

export type FormulaData = { kind: "formula"; tex: string; size: FontSizeKey; color?: string };

export function formulaData(element: { type: string; customData?: Record<string, unknown> } | null | undefined): FormulaData | null {
  const data = element?.customData as FormulaData | undefined;
  return element?.type === "image" && data?.kind === "formula" && typeof data.tex === "string" ? data : null;
}

function toBase64(text: string): string {
  let binary = "";
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/** 图片编号：同一条公式同一个颜色是同一张。局域网 http 打开的页面没有 crypto.subtle，自己算一个短的（两路 FNV-1a）。 */
export function formulaImageId(tex: string, size: FontSizeKey, color: string): string {
  const key = `${size}|${color}|${tex}`;
  let a = 0x811c9dc5;
  let b = 0x01000193;
  for (let index = 0; index < key.length; index += 1) {
    a = Math.imul(a ^ key.charCodeAt(index), 0x01000193);
    b = Math.imul(b ^ key.charCodeAt(key.length - 1 - index), 0x01000193) + index | 0;
  }
  return `formula-${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}-${key.length.toString(36)}`;
}

export type FormulaImage = { w: number; h: number; file: { id: string; mimeType: string; dataURL: string; created: number } };

/** 排不出来时抛错，message 是 MathJax 说的原因。 */
export async function renderFormula(tex: string, size: FontSizeKey = "m", color: string = INK): Promise<FormulaImage> {
  await prepareMath([{ tex, size }]);
  const math = cachedMath(tex, size);
  if (!math || math.error || !math.svg) throw new Error(math?.error ?? "公式没排出来");
  // <img> 里的 currentColor 永远是黑的，直接写死颜色。
  const svg = math.svg.replaceAll("currentColor", color);
  return { w: math.w, h: math.h, file: { id: formulaImageId(tex, size, color), mimeType: "image/svg+xml", dataURL: `data:image/svg+xml;base64,${toBase64(svg)}`, created: 1 } };
}
