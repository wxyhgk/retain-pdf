// 往板上放的几样东西 → Excalidraw 元素。样子只有这里定：系统字体、墨色细线、不要手绘感。
import { CaptureUpdateAction, convertToExcalidrawElements } from "@excalidraw/excalidraw";
import { formulaData, INK, renderFormula } from "./formula.js";
/** Helvetica：用系统字体，中文也不下载字体。 */
export const BOARD_FONT = 2;
export const INKS = [{ color: INK, label: "墨" }, { color: "#8e8e93", label: "灰" }, { color: "#c0392b", label: "朱" }];
const MUTED = "#6e6e73";
const EDGE = "#c7c7cc";
const freshId = (prefix) => `${prefix}${Math.random().toString(36).slice(2, 12)}`;
export function make(skeletons) {
    return convertToExcalidrawElements(skeletons, { regenerateIds: false });
}
export function bumped(element, change) {
    return { ...element, ...change, version: element.version + 1, versionNonce: Math.floor(Math.random() * 2 ** 31), updated: Date.now() };
}
/** 「↖ 第 N 页」：不用 Excalidraw 的链接——那样会多一个改不了颜色的蓝色小图标。点它由 ReadingBoard 认。 */
export function sourceLabel(source, x, y, group) {
    return {
        type: "text", id: freshId("s"), x, y, text: `↖ 第 ${source.page} 页`, fontSize: 14, fontFamily: BOARD_FONT, strokeColor: MUTED,
        groupIds: [group], customData: { kind: "source", source },
    };
}
export function quoteElements(text, source, width, x, y) {
    const group = freshId("q");
    // 字放进方框里：Excalidraw 按框宽自动折行，框高自动撑开。
    const card = make([{
            type: "rectangle", id: freshId("q"), x, y, width, height: 40, strokeColor: EDGE, strokeWidth: 1, roughness: 0, roundness: { type: 3 }, groupIds: [group],
            customData: { kind: "quote", source },
            label: { text, fontSize: 16, fontFamily: BOARD_FONT, textAlign: "left", verticalAlign: "top", strokeColor: INK, groupIds: [group] },
        }]);
    return [...card, ...make([sourceLabel(source, x, y + card[0].height + 6, group)])];
}
export function pictureElements(fileId, w, h, source, x, y) {
    const group = freshId("i");
    return make([
        { type: "image", id: freshId("i"), x, y, width: w, height: h, fileId, groupIds: [group], customData: { kind: "crop", source } },
        sourceLabel(source, x, y + h + 6, group),
    ]);
}
export function formulaElements(tex, color, image, source, x, y, scale = 1) {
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
export async function redrawFormula(element, change) {
    const data = formulaData(element);
    if (!data)
        return null;
    const tex = change.tex ?? data.tex;
    const color = change.color ?? data.color ?? INK;
    const [before, image] = await Promise.all([renderFormula(data.tex, data.size).catch(() => null), renderFormula(tex, data.size, color)]);
    const scale = before ? element.width / before.w || 1 : 1;
    return {
        image,
        element: bumped(element, { fileId: image.file.id, width: image.w * scale, height: image.h * scale, crop: null, customData: { ...element.customData, tex, color } }),
    };
}
/** 存着的板 → Excalidraw 要的图片：截图原样，公式按 TeX 重排（排不出来的留着空框，字还在）。 */
export async function boardFiles(elements, images) {
    const files = Object.entries(images).map(([id, image]) => ({ id, ...image, created: 1 }));
    const drawn = await Promise.all(elements.map(async (element) => {
        const data = formulaData(element);
        if (!data)
            return element;
        const image = await renderFormula(data.tex, data.size, data.color).catch(() => null);
        if (!image)
            return element;
        files.push(image.file);
        return { ...element, fileId: image.file.id, status: "saved" };
    }));
    return { elements: drawn, files };
}
export { CaptureUpdateAction };
