import type { ReactElement } from "react";
import type { BookHistory } from "./use-book-history.js";
export declare function BookTray({ history, desk, lit, onLamp, sheet, onSheet }: {
    history: BookHistory;
    desk: boolean;
    lit: boolean;
    onLamp: () => void;
    /** 手里拿着一张要贴的便签。 */
    sheet: boolean;
    onSheet: (sheet: boolean) => void;
}): ReactElement | null;
//# sourceMappingURL=BookTray.d.ts.map