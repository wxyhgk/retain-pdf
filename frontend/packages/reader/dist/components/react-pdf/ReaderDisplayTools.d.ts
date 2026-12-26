import type { ReactElement, ReactNode } from "react";
import { type ReaderZoomMode } from "../../pdf/reader-zoom.js";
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
/** close：在「更多」里（一行一个、写名字），点了收起来。 */
export declare function ReaderDisplayToggles({ close, ...props }: {
    spread?: ReaderHudSpread | null;
    book?: ReaderHudBook | null;
    close?: () => void;
}): ReactElement | null;
export declare function ReaderZoomKeys({ mode, ...props }: {
    /** 点百分比回到默认大小：对照的说法不一样 */
    mode?: ReaderZoomMode | string;
    userZoom?: number;
    onZoomChange?: (zoom: number) => void;
    /** 「书本」开着时缩放按书算。 */
    book?: ReaderHudBook | null;
}): ReactElement;
//# sourceMappingURL=ReaderDisplayTools.d.ts.map