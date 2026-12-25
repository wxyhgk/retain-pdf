// 往板上放的几样东西 → Excalidraw 元素。样子只有这里定：系统字体、墨色细线、不要手绘感。
import { CaptureUpdateAction, convertToExcalidrawElements } from "@excalidraw/excalidraw";

import type { BoardElement, BoardImage, SourceRef } from "./board-doc.js";
import { formulaData, INK, renderFormula, type FormulaImage } from "./formula.js";

/** Helvetica：用系统字体，中文也不下载字体。 */
export const BOARD_FONT = 2;
export const INKS = [{ color: INK, label: "墨" }, { color: "#8e8e93", label: "灰" }, { color: "#c0392b", label: "朱" }] as const;
const MUTED = "#6e6e73";
const EDGE = "#c7c7cc";

const freshId = (prefix: string) => `${prefix}${Math.random().toString(36).slice(2, 12)}`;

export function make(skeletons: unknown[]): BoardElement[] {
  return convertToExcalidrawElements(skeletons as Parameters<typeof convertToExcalidrawElements>[0], { regenerateIds: false }) as unknown as BoardElement[];
}

export function bumped(element: BoardElement, change: Partial<BoardElement>): BoardElement {
  return { ...element, ...change, version: element.version + 1, versionNonce: Math.floor(Math.random() * 2 ** 31), updated: Date.now() };
}

/** 「↖ 第 N 页」：不用 Excalidraw 的链接——那样会多一个改不了颜色的蓝色小图标。点它由 ReadingBoard 认。 */
export function sourceLabel(source: SourceRef, x: number, y: number, group: string): unknown {
  return {
    type: "text", id: freshId("s"), x, y, text: `↖ 第 ${source.page} 页`, fontSize: 14, fontFamily: BOARD_FONT, strokeColor: MUTED,
    groupIds: [group], customData: { kind: "source", source },
  };
}

export function quoteElements(text: string, source: SourceRef, width: number, x: number, y: number): BoardElement[] {
  const group = freshId("q");
  // 字放进方框里：Excalidraw 按框宽自动折行，框高自动撑开。
  const card = make([{
    type: "rectangle", id: freshId("q"), x, y, width, height: 40, strokeColor: EDGE, strokeWidth: 1, roughness: 0, roundness: { type: 3 }, groupIds: [group],
    customData: { kind: "quote", source },
    label: { text, fontSize: 16, fontFamily: BOARD_FONT, textAlign: "left", verticalAlign: "top", strokeColor: INK, groupIds: [group] },
  }]);
  return [...card, ...make([sourceLabel(source, x, y + (card[0].height as number) + 6, group)])];
}

export function pictureElements(fileId: string, w: number, h: number, source: SourceRef, x: number, y: number): BoardElement[] {
  const group = freshId("i");
  return make([
    { type: "image", id: freshId("i"), x, y, width: w, height: h, fileId, groupIds: [group], customData: { kind: "crop", source } },
    sourceLabel(source, x, y + h + 6, group),
  ]);
}

export function formulaElements(tex: string, color: string, image: FormulaImage, source: SourceRef | undefined, x: number, y: number, scale = 1): BoardElement[] {
  const group = freshId("f");
  const h = image.h * scale;
  return make([
    {
      type: "image", id: freshId("f"), x, y, width: image.w * scale, height: h, fileId: image.file.id,
      ...(source ? { groupIds: [group] } : {}),
      customData: { kind: "formula", tex, size: "m", color },
    },
    ...(source ? [sourceLabel(source, x, y + h + 8, group)] : []),
  ]);
}

/** 改一条公式的字或颜色；用户拉大过的话保持同样的放大倍数。 */
export async function redrawFormula(element: BoardElement, change: { tex?: string; color?: string }): Promise<{ element: BoardElement; image: FormulaImage } | null> {
  const data = formulaData(element);
  if (!data) return null;
  const tex = change.tex ?? data.tex;
  const color = change.color ?? data.color ?? INK;
  const [before, image] = await Promise.all([renderFormula(data.tex, data.size).catch(() => null), renderFormula(tex, data.size, color)]);
  const scale = before ? (element.width as number) / before.w || 1 : 1;
  return {
    image,
    element: bumped(element, { fileId: image.file.id, width: image.w * scale, height: image.h * scale, crop: null, customData: { ...element.customData, tex, color } }),
  };
}

/** 存着的板 → Excalidraw 要的图片：截图原样，公式按 TeX 重排（排不出来的留着空框，字还在）。 */
export async function boardFiles(elements: readonly BoardElement[], images: Record<string, BoardImage>): Promise<{ elements: BoardElement[]; files: FormulaImage["file"][] }> {
  const files = Object.entries(images).map(([id, image]) => ({ id, ...image, created: 1 }));
  const drawn = await Promise.all(elements.map(async (element) => {
    const data = formulaData(element);
    if (!data) return element;
    const image = await renderFormula(data.tex, data.size, data.color).catch(() => null);
    if (!image) return element;
    files.push(image.file);
    return { ...element, fileId: image.file.id, status: "saved" };
  }));
  return { elements: drawn, files };
}

export { CaptureUpdateAction };
