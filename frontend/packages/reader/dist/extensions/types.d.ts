import type { TranslatedLayout } from "../hooks/reader-session/translated-layout.js";
import type { ComponentType, ReactNode } from "react";
import type { Icon as IconType } from "@retainpdf/icons";
import type { PdfOutlineNode } from "../pdf/pdf-outline.js";
import type { ReaderMetadata, ReaderRegion } from "../shared/data/reader-regions.js";
import type { ReaderAssistantPanel } from "../shared/types/reader-assistant-panels.js";
import type { ReaderVersionOption } from "../contracts/session.js";
import type { ReaderPaneId } from "../pdf/reader-dom-contract.js";
import type { RegionPdfDocument } from "../pdf/RegionCanvas.js";
import type { ReaderTextMarks } from "../shared/content/reader-text-marks.js";
import type { JumpPlace, JumpSource } from "../shared/types/reader-jump.js";
import type { ReaderNote } from "../contracts/ask.js";
import type { ReaderNotesState } from "../ask/notes/use-reader-notes.js";
import type { ReaderHighlight, ReaderHighlightRect } from "../contracts/highlights.js";
import type { InkStroke, ReaderInk } from "../hooks/use-reader-ink.js";
/** 扩展能看到、能用的阅读页：正在读的书、书的块和目录、几个动作。阅读页状态变了就换一个新对象。 */
export type ReaderApi = {
    documentId: string;
    jobId: string;
    /** 书名；不知道是空的。 */
    title: string;
    /** 正在读的译文版本；没有是 null。 */
    versionId: string | null;
    /** 这本书的几份译文（宿主给了版本端口才有）。 */
    translationVersions: readonly ReaderVersionOption[];
    regions: readonly ReaderRegion[];
    metadata: ReaderMetadata | null;
    bookmarks: readonly PdfOutlineNode[];
    pageCount: number;
    /** 换书、换任务时变：扩展据此丢掉上一本书的状态。 */
    resetKey: string;
    /** 悬停框现在认出的块。 */
    hoveredItemId: () => string | null;
    /** 跳到某一页。用户点的跳转写上 source（从哪儿跳的），跳之前读到的地方记进足迹（Alt+← 回去、左栏「去过」）。 */
    goToPage: (page: number, pane?: "source" | "translated", source?: JumpSource) => void;
    /** 跳到某一块（读到的位置记进足迹）。 */
    jumpToBlock: (itemId: string, pane?: ReaderPaneId, source?: JumpSource) => void;
    /** 现在读到第几页（读的时候才取，不跟着翻页重画扩展）。 */
    currentPage: () => number;
    /** 把这一块的译文变成编辑框（只开着原文时先切到对照）；draft 给了就先填进去（存之前还能改）。这本书现在不能改（没译文、在处理、拼出来的书）是 null；表格这类不能改的块什么都不做。 */
    editBlock: ((itemId: string, draft?: string) => void) | null;
    /** 书页的滚动外壳（扩展在它上面接事件：悬停预览……）；还没挂上是 null。 */
    shellEl: HTMLElement | null;
    /** 主栏（单栏时就是那一栏，对照时是原文栏）。 */
    primaryPane: ReaderPaneId;
    /** 各栏读好的 PDF（画某一块的放大图、预览用）；还没读好是 null。 */
    pdfDocuments: {
        source: RegionPdfDocument | null;
        translated: RegionPdfDocument | null;
    };
    /** 书还在翻译、有实时译文（翻译过程直播据此连推送，2026-11-30）。 */
    liveTranslating: boolean;
    /** 纯本地 PDF（没有任务）：要任务的功能（Markdown……）用不了。 */
    sourceOnly: boolean;
    /** 开着哪个面板（扩展定义里 panels 的 id），没开是 null。 */
    activePanel: ReaderAssistantPanel | null;
    /** 右侧停靠栏里放面板的那个元素（2026-11-28 起面板在中间工作区的横排里实占一栏）：扩展用 createPortal 把面板画进去；还没挂上是 null。 */
    panelHost: HTMLElement | null;
    closePanel: () => void;
    /** 打开一个面板（扩展定义里 panels 的 id）：右边原来停着的让位。 */
    openPanel: (panel: ReaderAssistantPanel) => void;
    /** 跳走之前读到的地方（没跳过是 null），和回去：尺子上画一个空心的记号（app/use-jump-journal）。 */
    trail?: {
        back: JumpPlace | null;
        goBack: () => void;
    };
    /** 旁注钉在右边：这会儿钉着没有、窗口放不放得下、钉上或取消。 */
    notesPin?: {
        on: boolean; /** 记着要钉（笔记单子开着时先让开，on 是 false）。 */
        kept: boolean;
        fits: boolean;
        set: (on: boolean) => void;
    };
    /** 现在看的是原文 / 对照 / 译文。 */
    visibleMode: "source" | "compare" | "translated";
    /** 切原文 / 对照 / 译文（保持读到的页）。 */
    setWorkspace: (mode: "source" | "compare" | "translated") => void;
    /**
     * 译文栏怎么画（hooks/reader-session/translated-layout.ts）：canHtml 是这本有完整版面、能用 HTML 画；
     * usePdf 是用户选了照旧用译文 PDF（只在这次打开里有效）。HTML 页菜单里的「译文栏用 PDF」用它。
     */
    translatedPane: {
        canHtml: boolean;
        usePdf: boolean;
        setUsePdf: (usePdf: boolean) => void;
        /** 译文栏正用 HTML 画时的版面（引用预览这类要画译文那一块的，用原文页加版面画）；照旧用译文 PDF 时是 null。 */
        layout: TranslatedLayout | null;
        /**
         * 译文 PDF（pdfDocuments.translated 是 null 时才要）：译文栏用 HTML 画时没下载，要的时候（截图带进提问）现下一份，下过就留着。
         * 没有译文 PDF 是 null。
         */
        loadPdf: () => Promise<RegionPdfDocument | null>;
    };
};
/** 右键书页的那一下：点在哪个元素、屏幕坐标、第几页（认不出是 0）。 */
export type ReaderMenuContext = {
    target: Element;
    clientX: number;
    clientY: number;
    page: number;
};
/**
 * 右键菜单画笔那一排上面的一项。inSelectionBar：书页上选着字时也放进选字浮条（「复制 · 收藏 · 提问」那一条，
 * ReaderSelectionLayer），值是浮条上写的字（2026-11-28，提问的「问这段」在浮条上写「提问」；2026-12-26 起只有 复制 · 高亮 · 批注 · 提问）。
 * then：点完以后原地接着出的一颗，几秒不点自己没（点了「高亮」出「重点」）。
 * icon：浮条上画的图标（不给画提问的气泡；2026-12-03 高亮给荧光笔）。disabled：现在用不了的原因，灰掉、悬停里写着（2026-12-25）。
 */
export type ReaderMenuItem = {
    key: string;
    label: string;
    hint?: string;
    inSelectionBar?: string;
    icon?: IconType;
    disabled?: string;
    onSelect: () => void;
    then?: {
        label: string;
        icon: IconType;
        onSelect: () => void;
    };
};
/**
 * 每一页上叠一层（页边的标记、笔迹……）：页码、这一页画出来的宽高（像素）、哪一栏（对比版本时左栏是 "compare"）、
 * 这一页现在画没画（离视口远的页只是占位，active 是 false，重的层可以先不画）。
 */
export type ReaderPageLayerProps = {
    page: number;
    width: number;
    height: number;
    pane: "source" | "translated" | "compare";
    active: boolean;
};
/**
 * 页边的一条旁注（margin/MarginNotes，2026-12-25）：自己写的、问过的、做过的题都写在这一列里，一页一起编号。
 * 谁开着由扩展自己记（annotations-state 的 margin 管着同一时间只开一条）。
 */
export type ReaderMarginEntry = {
    key: string;
    /** 字体跟着它变：AI 说的宋体、自己写的黑体、题加粗。ref 是点了「[12]」临时写出来的那条文献：不编号，不算记过的。 */
    kind: "note" | "ask" | "quiz" | "ref";
    page: number;
    pane: "source" | "translated";
    /** 对着这一页多高的地方（0–1）。 */
    y: number;
    /** 说的那一段到哪为止（最后一行的左头和底边，0–1）：手机上书页从它下面裂开；不给就从 y 那一行下面。 */
    foot?: {
        x: number;
        y: number;
    };
    /** 收着时露出的那几行。 */
    title: string;
    /** 跟在后面的一句小字（题：还不会）。 */
    meta?: string;
    /** 读屏、悬停的说明。 */
    label: string;
    open: boolean;
    toggle: (open: boolean) => void;
    /** 展开以后的样子；floating 时（页边写不下）要自己是一张浮卡。 */
    body: (floating: boolean) => ReactNode;
    /** 什么时候问的、做的（ISO）；笔记的日期在笔记自己身上。 */
    at?: string;
    /** 刚起头、还没写成的：单子和尺子先不记。 */
    fresh?: boolean;
    /** 只写在页边（正在问的）：笔记单子开着也在页边展开，单子里只有它的名字。 */
    stays?: boolean;
    /** 页边写不下时，点号码改做这个（打开提问那一栏、题卡），不展开。 */
    away?: () => void;
};
/** 书页区右上角或底栏右边的一颗按钮（ReaderBarTools，2026-11-28 起三行壳层：顶栏、底栏都是全宽实占位的栏）。
 * 给了 popup 的点了弹出它（done 收起），没给的点了调 onClick；给了 dropdown 的旁边多一个 ▾，点 ▾ 弹出它（画笔的笔型、颜色、撤销）。 */
export type ReaderToolbarItem = {
    key: string;
    label: string;
    /** 悬停说明；不给用 label。 */
    title?: string;
    Icon: IconType;
    /** 画在 Icon 的位置上的东西（画笔：当前笔色的小圆点，2026-11-28）；不给画 Icon。 */
    mark?: ReactNode;
    /** 放哪：书页区右上角（打开面板的，默认：提问在外面，别的在「⋯」里）、底栏右边（在书页上动手的：画笔、截图），
     *  或顶栏中间「对照」后面的 ▾（换对照的看法：对比版本）。 */
    place?: "side" | "bottom" | "compare";
    /** 按下的样子（开着、正在用）。 */
    pressed?: boolean;
    onClick?: () => void;
    popup?: (done: () => void) => ReactNode;
    /** 旁边的 ▾ 弹出的东西（主按钮照旧 onClick）。 */
    dropdown?: (done: () => void) => ReactNode;
};
/** 对照时左栏换成的另一份 PDF（对比版本）：地址、块（source 已换成那一份的字）、两栏书页上的水印。 */
export type ReaderComparedDocument = {
    url: string;
    regions: ReaderRegion[];
    left: {
        name: string;
        createdAt: string;
    };
    right: {
        name: string;
        createdAt: string;
    };
};
/** 「书本」里画在纸上的一样东西（书页是贴图，pageLayer 的元素放不进去）；坐标、线宽都是这一页宽高的比例。 */
export type ReaderBookPaint = {
    kind: "highlight";
    id: string;
    rects: readonly ReaderHighlightRect[]; /** 笔记面板里点了这一条（第几次点）：框一下。 */
    pointed?: number;
} | ({
    kind: "stroke";
} & Pick<InkStroke, "id" | "tool" | "color" | "width" | "points">);
/** 「书本」里的荧光笔：顺着字划就是一条高亮。 */
export type ReaderBookMarker = {
    /** 现在选着的字划上，返回新划的几条（划过的不算、没存成的不算）。 */
    mark: () => Promise<ReaderHighlight[]>;
    /** 这一处（页宽高的比例）的高亮；没有是 null。 */
    at: (page: number, pane: "source" | "translated", x: number, y: number) => ReaderHighlight | null;
    /** 橡皮擦得掉吗（写了批注的不擦，免得字跟着没了）。 */
    erasable: (highlight: ReaderHighlight) => boolean;
    remove: (highlight: ReaderHighlight) => Promise<boolean>;
    /** 擦掉的划回来；返回新的那条。 */
    restore: (highlight: ReaderHighlight) => Promise<ReaderHighlight | null>;
};
/** 「书本」上的便签：阅读页那份笔记，和现在看的译文版本。 */
export type ReaderBookNotes = {
    state: ReaderNotesState;
    versionId: string | null;
    /** 笔记面板里点了哪一条（第几次点）：框一下。 */
    pointed: {
        id: string;
        serial: number;
    } | null;
    onBack: (note: ReaderNote) => void;
    onCite: (ref: string) => void;
};
/** 扩展在「书本」（book/）里的那一份。 */
export type ReaderBookContribution = {
    paint?: (page: number, pane: "source" | "translated") => readonly ReaderBookPaint[];
    ink?: ReaderInk;
    marker?: ReaderBookMarker;
    notes?: ReaderBookNotes;
    /** 这一页里点了有反应的词（学习版的英文词）：点在上面不翻页，点击照常传出去。 */
    words?: (page: number, pane: "source" | "translated") => RegExp | null;
};
/** 快捷键说明里列出来的一条（扩展自己监听按键，这里只是说明）。 */
export type ReaderShortcut = {
    keys: string;
    desc: string;
};
/** 一个扩展往阅读页上放的东西；每一项都可以没有。 */
export type ReaderContribution = {
    /** 右键书页时问一次，给这一下要加的菜单项（同步算，不能等）。 */
    menuItems?: (context: ReaderMenuContext) => readonly ReaderMenuItem[];
    /** 每一页上画的一层。 */
    pageLayer?: (props: ReaderPageLayerProps) => ReactNode;
    /** 写在页边的旁注。 */
    margin?: readonly ReaderMarginEntry[];
    /** 笔记单子（右边那一栏）：开没开着；页边、搜索结果从这里把它打开或者指到某一条。 */
    noteList?: {
        open: boolean;
        point: (key: string) => void; /** 有几条对得上这个词。 */
        count: (query: string) => number; /** 打开单子，搜这个词。 */
        search: (query: string) => void;
    };
    /** 右边尺子旁边写着重点的名字：页边够宽时旁注让出一条（margin/margin-place 的 NAMES_EDGE）。 */
    rulerNames?: boolean;
    /** 「书本」开着时画在纸上的、拿在手里的。 */
    book?: ReaderBookContribution;
    /** 右键菜单里菜单项下面的一块（画笔的笔和颜色那一排）：page 是右键的那一页（认不出是 0），close 收起菜单。 */
    menuSection?: (context: {
        page: number;
        close: () => void;
    }) => ReactNode;
    /** 这个扩展正占着书页上的指针（画笔模式：拖动是画）：书页不出悬停框、双击不放大、文字层不让拖选。 */
    takesPointer?: boolean;
    /** 快捷键说明里单独一组，组名是扩展的 title。 */
    shortcuts?: readonly ReaderShortcut[];
    /** 底栏工具里的按钮，按扩展顺序（提问排第一；带面板的扩展，面板按钮跟在它的按钮后面）。 */
    toolbarItems?: readonly ReaderToolbarItem[];
    /** 书页文字层里一段字（在第几页、哪一栏）要标出来的几段（包成 <mark>，class 和 data-* 属性由扩展定）；几个扩展的合在一起，重叠的先到的赢。 */
    textMarks?: ReaderTextMarks;
    /** 对照时左栏换成这一份；同时有几个扩展给，用第一个。 */
    comparedDocument?: ReaderComparedDocument | null;
    /** 书页右边让出多宽（px）：扩展自己画的浮层贴在右边时（提问窗贴右边），书页区（连同底栏）往左让，不被盖住；几个扩展给，取最大。
     * 右边只停一个：这个值从 0 变成正数时，阅读页关掉停着的面板；之后面板又打开了（activePanel 从 null 变成有），扩展要自己挪开。 */
    reserveRight?: number;
};
/**
 * 扩展的一个面板（右边停靠的那种，同一时间只开一个）：启动器（底栏工具）上一颗按钮、开着时顶上的 tab。
 * 写在扩展定义上、不走运行时登记：面板开没开要按书存、重开阅读页恢复，id 必须是 shared/types/reader-assistant-panels 里登记过的
 * （类型上就卡住）；面板内容由扩展自己画（看 useReaderApi().activePanel）。
 */
export type ReaderPanelTab = {
    id: ReaderAssistantPanel;
    /** 按钮、tab 上的字。 */
    label: string;
    /** 窄的时候的缩写。 */
    short: string;
    Icon: IconType;
    /** 没有任务（纯本地 PDF）时禁用并说明原因。 */
    needsJob: boolean;
    /** 按钮放在书页区右上角外面，不收进「⋯」。 */
    outside?: boolean;
    /** 停靠栏固定这么宽（px），不给分栏线拖；不给就是分栏线拖出来的宽度（几个面板共用）。 */
    width?: number;
};
/**
 * 一个扩展：一个组件，挂在阅读页根节点里浮层的位置，用 useReaderApi() 读阅读页、useReaderContribution() 登记贡献。
 * 它画出来的就是它盖在阅读页上的东西（浮动窗口……），没有就 return null。浮层不放进贡献表：那样扩展里每变一下都要经表让整个阅读页重画
 * （2026-11-27 真机试出来过：表 → 阅读页重画 → 扩展重画 → 新元素又登记，React #185 死循环）。
 */
export type ReaderExtension = {
    id: string;
    title: string;
    Component: ComponentType;
    panels?: readonly ReaderPanelTab[];
};
//# sourceMappingURL=types.d.ts.map