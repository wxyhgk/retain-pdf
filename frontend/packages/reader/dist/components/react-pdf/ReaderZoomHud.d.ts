import { type ReactNode } from "react";
import { type ReaderZoomMode } from "../../pdf/reader-zoom.js";
export type ReaderZoomHudProps = {
    /** 以下显示值缺省时从 reader context / hud context 取 */
    userZoom?: number;
    onZoomChange?: (zoom: number) => void;
    currentPage?: number;
    numPages?: number;
    onGoToPage?: (page: number) => void;
    /** 点百分比时重置到该模式默认缩放 */
    mode?: ReaderZoomMode | string;
    modeControls?: ReactNode;
    /** 书签按这本书存（和阅读位置同一个 scope）；不给就不显示书签。 */
    bookmarkScope?: string;
    /** 页码后面放的按钮（宿主自己加；阅读页不放，搜索在左栏）。 */
    searchSlot?: ReactNode;
    /** 左边最前面、书签前面（阅读页：搜索——打开左栏，2026-11-28 从顶栏左边挪下来）。 */
    startSlot?: ReactNode;
    /** 左边书签后面（阅读页：改了译文还没排进 PDF 的提示）。 */
    leftSlot?: ReactNode;
    /** 手机竖着（最紧一档）时书签后面那颗「提问」：右边竖条那时收成了小把手，最常用的不该多点一下（2026-12-25 用户：要）。 */
    askSlot?: ReactNode;
    /** 右边快捷键前面（阅读页：ReaderBarTools place="bottom"，画笔 ▾、截图）。 */
    toolsSlot?: ReactNode;
    /** 双页开关（2026-12-03）：available=false 是「对照」（已经是两栏，按钮变灰）；fits=false 是阅读区太窄，开着也照单页排。 */
    spread?: ReaderHudSpread | null;
    /** 「书本」开关；开着时缩放按书算（100% 是整本刚好放下）。 */
    book?: ReaderHudBook | null;
};
/** pageTo：眼前右边那一页；shut：书合着；onTurn：往前、往后翻一页；tray：立在中间的那排笔（book/BookTray）。 */
export type ReaderHudBook = {
    pageTo: number;
    shut: boolean;
    onTurn: (dir: 1 | -1) => void;
    tray?: ReactNode;
    on: boolean;
    available: boolean;
    zoom: number;
    onToggle: () => void;
    onZoom: (dir: 1 | -1) => void;
    onZoomReset: () => void;
};
export type ReaderHudSpread = {
    on: boolean;
    fits: boolean;
    available: boolean;
    onToggle: () => void;
};
export declare function ReaderZoomHud(props: ReaderZoomHudProps): import("react").JSX.Element;
//# sourceMappingURL=ReaderZoomHud.d.ts.map