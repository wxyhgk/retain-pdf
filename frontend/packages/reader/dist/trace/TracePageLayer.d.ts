import { type ReactElement } from "react";
import type { ReaderLiveTranslationLayoutPage } from "../contracts/live-translation.js";
import { type TraceStore } from "./use-translation-trace.js";
/** 一页上的过程层。layoutPage 是这一页的版面（段的位置，PDF 点、左上角起）。 */
export declare function TracePageLayer({ store, layoutPage, page, width }: {
    store: TraceStore;
    layoutPage: ReaderLiveTranslationLayoutPage | undefined;
    page: number;
    width: number;
}): ReactElement | null;
//# sourceMappingURL=TracePageLayer.d.ts.map