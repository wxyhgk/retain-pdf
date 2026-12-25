import { type ReactElement, type RefObject } from "react";
import type { ReaderBookmark } from "../shared/state/reader-bookmarks.js";
import type { BookStage } from "./book-stage.js";
export declare function BookFlags({ stage, bookmarks, onFrame }: {
    stage: RefObject<BookStage | null>;
    bookmarks: readonly ReaderBookmark[];
    /** 登记一个「画完一帧叫我」：按钮跟到书签现在的位置。 */
    onFrame: (listener: () => void) => () => void;
}): ReactElement;
//# sourceMappingURL=BookFlags.d.ts.map