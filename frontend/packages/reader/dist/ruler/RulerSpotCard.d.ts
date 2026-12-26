import type { ReactElement } from "react";
import { type RulerEntry, type RulerSpot } from "../shared/content/reader-ruler.js";
import type { ReaderTocChapter } from "../shared/content/reader-toc.js";
export declare function RulerSpotCard({ entries, spot, at, chapters, onOpen, onFind, pinned, onPin }: {
    entries: readonly RulerEntry[];
    spot: RulerSpot;
    /** 停在多高（0–1）：卡片跟着，头尾都不出尺子。 */
    at: number;
    chapters: readonly ReaderTocChapter[];
    onOpen: (entry: RulerEntry) => void;
    onFind: () => void;
    /** 旁注钉在右边没有；onPin 钉上或取消，窗口放不下时不给。 */
    pinned?: boolean;
    onPin?: () => void;
}): ReactElement;
//# sourceMappingURL=RulerSpotCard.d.ts.map