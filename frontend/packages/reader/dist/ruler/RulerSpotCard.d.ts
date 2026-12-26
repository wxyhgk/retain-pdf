import type { ReactElement } from "react";
import { type RulerEntry, type RulerSpot } from "../shared/content/reader-ruler.js";
import type { ReaderTocChapter } from "../shared/content/reader-toc.js";
export declare function RulerSpotCard({ entries, spot, at, chapters, onOpen, onList }: {
    entries: readonly RulerEntry[];
    spot: RulerSpot;
    /** 停在多高（0–1）：卡片跟着，头尾都不出尺子。 */
    at: number;
    chapters: readonly ReaderTocChapter[];
    onOpen: (entry: RulerEntry) => void;
    /** 打开笔记单子，停在这一条。 */
    onList: (entry: RulerEntry | undefined) => void;
}): ReactElement;
//# sourceMappingURL=RulerSpotCard.d.ts.map