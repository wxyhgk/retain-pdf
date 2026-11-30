import type { ReaderFinderTab } from "../components/react-pdf/ReaderFinder.js";
import type { ReaderReactController } from "../hooks/use-reader-react-controller.js";
import type { JumpSource } from "../shared/types/reader-jump.js";
/** 窄于这个宽度左栏浮在书页上（占一栏书页就没地方了）。 */
export declare const SIDEBAR_PIN_MIN_VIEWPORT = 900;
type SidebarMemory = {
    tab: ReaderFinderTab;
};
export declare function loadSidebarMemory(): SidebarMemory;
/** mark：跳之前记足迹（app/use-jump-journal）。 */
export declare function useReaderFinder(c: ReaderReactController, mark?: (source: JumpSource) => void): {
    finder: ReaderFinderTab;
    setFinder: (tab: ReaderFinderTab | null) => void;
    toggleFinder: (tab: ReaderFinderTab) => void;
    toggleSidebar: () => void;
    pinned: boolean;
    findQuery: string;
    setFindQuery: import("react").Dispatch<import("react").SetStateAction<string>>;
    findTerm: string;
    findFocus: number;
    jumpFromFinder: (itemId: string) => void;
    jumpToPageFromFinder: (page: number) => void;
};
export type ReaderFinderState = ReturnType<typeof useReaderFinder>;
export {};
//# sourceMappingURL=use-reader-finder.d.ts.map