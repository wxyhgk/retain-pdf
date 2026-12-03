import type { ReaderSpread } from "../shared/state/reader-spread.js";
export type ReaderSpreadApi = {
    /** 用户选的（对照、窄屏时眼前不一定按两页排，见 effectiveSpread）。 */
    spread: ReaderSpread;
    setSpread: (next: ReaderSpread) => void;
    /** 关 ↔ 开（开的时候回到上次用的那种：封面单独或成对）。 */
    toggleSpread: () => void;
};
export declare function useReaderSpread(persistenceKey: string, beforeChange?: () => void): ReaderSpreadApi;
//# sourceMappingURL=use-reader-spread.d.ts.map