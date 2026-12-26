import { type ReactElement } from "react";
import type { ReaderExtension } from "../../extensions/types.js";
import type { ReaderAssistantPanel } from "./reader-assistant-types.js";
export type ReaderBarPlace = "side" | "bottom" | "compare";
/** 工具分两处画：留在栏上的（"bar"：底栏的画笔、右上角的提问和笔记），别的进「更多」（"more"，一行一个、写名字）。
 * "list"：全在一张单子里（右上角收成小把手时）。
 * 底栏放不下时（ReaderZoomHud）、右上角（ReaderCornerMenu）用。null：都在栏上。 */
export declare const ReaderBarPart: import("react").Context<{
    part: "bar" | "more" | "list";
    close?: () => void;
}>;
export declare function ReaderBarTools({ place, active, extensions: registered, without, only, off, }: {
    place: ReaderBarPlace;
    /** 开着哪个面板（它的按钮按下）。 */
    active?: ReaderAssistantPanel | null;
    extensions?: readonly ReaderExtension[];
    /** 这里不画的几颗（按钮的 key）：「书本」开着时画笔在中间那排，不放两份。 */
    without?: readonly string[];
    /** 只画这几颗，也不画面板按钮：手机底栏上单独那颗「提问」。 */
    only?: readonly string[];
    /** 变灰的几颗和原因。 */
    off?: Readonly<Record<string, string>>;
}): ReactElement | null;
//# sourceMappingURL=ReaderBarTools.d.ts.map