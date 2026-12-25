import { type ReactElement } from "react";
import type { ReaderExtension } from "../../extensions/types.js";
import type { ReaderAssistantPanel } from "./reader-assistant-types.js";
export type ReaderBarPlace = "side" | "bottom" | "compare";
/** 栏上放不下时工具分两处（ReaderZoomHud、ReaderLine）：画笔留在栏上（"bar"），别的进「更多」（"more"，一行一个、写名字）。null：都在栏上。 */
export declare const ReaderBarPart: import("react").Context<{
    part: "bar" | "more";
    close?: () => void;
}>;
export declare function ReaderBarTools({ place, active, extensions: registered, without, only, off, corner, }: {
    place: ReaderBarPlace;
    /** 开着哪个面板（右缘竖条的面板按钮按下）。 */
    active?: ReaderAssistantPanel | null;
    extensions?: readonly ReaderExtension[];
    /** 四个角（ReaderCorners）：只在那里单独摆出来的几颗（荧光笔、橡皮）也画。 */
    corner?: boolean;
    /** 这里不画的几颗（按钮的 key、面板的 id）：「书本」开着时画笔在中间那排，不放两份。 */
    without?: readonly string[];
    /** 只画这几颗，也不画面板按钮：手机底栏上单独那颗「提问」。 */
    only?: readonly string[];
    /** 变灰的几颗和原因。 */
    off?: Readonly<Record<string, string>>;
}): ReactElement | null;
//# sourceMappingURL=ReaderBarTools.d.ts.map