import type { ReaderAssistantPanel } from "../components/react-pdf/index.js";
import type { ReaderApi } from "../extensions/types.js";
import type { ReaderReactController } from "../hooks/use-reader-react-controller.js";
import type { ReaderTranslationVersions } from "../hooks/use-reader-version-compare.js";
import type { JumpJournal } from "./use-jump-journal.js";
import type { PdfOutlineNode } from "../pdf/pdf-outline.js";
import type { RegionHoverStore } from "../shared/state/region-hover-store.js";
/** 扩展登记的那张表，以及阅读页排版要先知道的一项（扩展的浮层贴右边让出多宽）。
 * 单独一个 hook：书页区的宽度、对照放不放得下要在排台面之前算，而给扩展看的接口（下面）要用排好的台面。 */
export declare function useReaderContributionTable(): {
    contributionStore: import("../extensions/registry.js").ReaderContributionStore;
    contributions: import("../extensions/registry.js").ReaderContributions;
    reserveRight: number;
};
export type ReaderContributionTable = ReturnType<typeof useReaderContributionTable>;
/** 右边只停一个：扩展的浮层刚贴到右边时，关掉停着的面板（Markdown）；面板刚打开时，扩展从 activePanel 看到、自己挪开
 * （提问那一栏收起来，见 ask/use-ask-place）。两头都只看「刚变」的那一下，后来的那个留下。 */
export declare function useRightDockSlot(reserveRight: number, assistantPanel: unknown, closeAssistant: () => void): void;
export declare function useReaderExtensionHost(c: ReaderReactController, table: ReaderContributionTable, { translationVersions, bookmarks, regionHover, assistantPanel, closeAssistant, openAssistant, visiblePdfMode, changeWorkspace, jumpToBlockIn, zoomDocuments, editBlock, translatedPane, panelHost, goToPage, notesPin: { kept: notesKept, set: setNotesPinned, hidden: notesHidden }, journal, }: {
    translationVersions: ReaderTranslationVersions;
    bookmarks: readonly PdfOutlineNode[];
    regionHover: RegionHoverStore;
    assistantPanel: ReaderAssistantPanel | null;
    closeAssistant: () => void;
    openAssistant: ReaderApi["openPanel"];
    visiblePdfMode: ReaderApi["visibleMode"];
    changeWorkspace: ReaderApi["setWorkspace"];
    jumpToBlockIn: ReaderApi["jumpToBlock"];
    zoomDocuments: ReaderApi["pdfDocuments"];
    editBlock: ReaderApi["editBlock"];
    translatedPane: ReaderApi["translatedPane"];
    panelHost?: HTMLElement | null;
    /** 记足迹的跳页（app/use-jump-journal）；不给就是不记的 c.goToPage。 */
    goToPage?: ReaderApi["goToPage"];
    /** 笔记钉在右边、取消（hooks/use-side-pins）；hidden 是笔记单子开着、先让开，这时按收起单子以后的宽度算放不放得下。 */
    notesPin: {
        kept: boolean;
        set: (on: boolean) => void;
        hidden: number;
    };
    /** 足迹：扩展只看得到能回到哪、怎么回去。 */
    journal?: Pick<JumpJournal, "history" | "step">;
}): {
    readerApi: ReaderApi;
    contributionStore: import("../extensions/registry.js").ReaderContributionStore;
    contributions: import("../extensions/registry.js").ReaderContributions;
    pageLayers: import("../extensions/registry.js").ReaderPageLayer[];
    compareVersion: import("../extensions/types.js").ReaderComparedDocument;
    textMarks: import("../shared/content/reader-text-marks.js").ReaderTextMarks;
    menuSections: import("../extensions/registry.js").ReaderMenuSection[];
    pointerTakenId: string;
    reserveRight: number;
};
//# sourceMappingURL=use-reader-extension-host.d.ts.map