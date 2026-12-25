import { type ReactElement } from "react";
import type { ReaderExtension } from "../../extensions/types.js";
import type { ReaderAssistantPanel } from "./reader-assistant-types.js";
export type ReaderBarPlace = "side" | "bottom" | "compare";
export declare function ReaderBarTools({ place, active, extensions: registered, without, off, }: {
    place: ReaderBarPlace;
    /** 开着哪个面板（右缘竖条的面板按钮按下）。 */
    active?: ReaderAssistantPanel | null;
    extensions?: readonly ReaderExtension[];
    /** 这里不画的几颗（按钮的 key）：「书本」开着时画笔在中间那排，不放两份。 */
    without?: readonly string[];
    /** 变灰的几颗和原因。 */
    off?: Readonly<Record<string, string>>;
}): ReactElement | null;
//# sourceMappingURL=ReaderBarTools.d.ts.map