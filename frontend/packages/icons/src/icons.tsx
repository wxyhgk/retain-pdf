// 图标都在这里，按用途起名：一个图形只给一个用途，同一个用途到哪都是同一个图形。
// 画法见 README.md（照 resources/brand/RetainPDF-logo.svg）。颜色跟着字走，线宽画死在图形里，调用处只给 size。
// /* @__PURE__ */ 是为了没用到的打包时能去掉。
import { bold, frame, icon, line, solid } from "./create-icon.js";

const PAGE = "M14.6 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3V9.4h-3.8a2.6 2.6 0 0 1-2.6-2.6Z";
const FOLD = "M16.9 2.1 21.9 7.1h-3.5a1.5 1.5 0 0 1-1.5-1.5Z";
const BOX = "M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z";
const BLOCK = "M6 2.2h12A3.8 3.8 0 0 1 21.8 6v12a3.8 3.8 0 0 1-3.8 3.8H6A3.8 3.8 0 0 1 2.2 18V6A3.8 3.8 0 0 1 6 2.2Z";
const BUBBLE = "M10.6 18H18a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v7.4h4.6a3 3 0 0 1 3 3Z";
const TAIL = "M8.3 21.8 2.2 15.7h4.4a1.7 1.7 0 0 1 1.7 1.7Z";
const LENS = "M17 10.2a6.8 6.8 0 1 1-13.6 0 6.8 6.8 0 0 1 13.6 0Z";
const HANDLE = "M17.4 15.7l4.7 4.7-1.9 1.9-4.7-4.7Z";

// —— 看哪一份、怎么排 ——
export const SourceIcon = /* @__PURE__ */ icon(frame(PAGE), solid(FOLD), bold("M6.9 18.1 10.3 8.6h1.2l3.4 9.5M8.4 15.2h5", 2.1));
export const CompareIcon = /* @__PURE__ */ icon(
  frame("M10 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h4"),
  solid("M12.2 2.2H18A3.8 3.8 0 0 1 21.8 6v12a3.8 3.8 0 0 1-3.8 3.8h-5.8ZM14.3 7.2v1.6h5.1V7.2Zm0 4v1.6h5.1v-1.6Zm0 4v1.6h3v-1.6Z"),
  line("M5.7 8H10M5.7 12H10M5.7 16h2.7", 1.6),
);
export const TranslatedIcon = /* @__PURE__ */ icon(
  frame(PAGE), solid(FOLD),
  bold("M5.9 10.9h9.8M10.8 8.1v2.8", 1.9),
  bold("M13.9 10.9c-.8 3.1-3.3 5.9-7.7 7.2M7.7 10.9c.8 3.1 3.3 5.9 7.7 7.2", 1.9),
);
/** 学习版：译文里夹着一块英文词。 */
export const StudyIcon = /* @__PURE__ */ icon(frame(PAGE), solid(FOLD), solid("M6.4 9.4h6.4v4.2H6.4Z"), bold("M15.2 11.5h2.2"), bold("M6.7 17h10.6"));
/** 一张有字的纸（logo 去掉 R）。 */
export const PageIcon = /* @__PURE__ */ icon(frame(PAGE), solid(FOLD), bold("M6.7 12.5h10.6"), bold("M6.7 16.7h6"));
export const VersionsIcon = /* @__PURE__ */ icon(frame(PAGE), solid(FOLD), bold("M11.5 8.2v7M8 11.7h7"), bold("M8 17.6h7"));
export const SpreadIcon = /* @__PURE__ */ icon(
  frame("M5.5 4h4.7v16H5.5A2.5 2.5 0 0 1 3 17.5v-11A2.5 2.5 0 0 1 5.5 4ZM13.8 4h4.7A2.5 2.5 0 0 1 21 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-4.7Z"),
  line("M5.4 8.6h2.9M5.4 12h1.9M15.7 8.6h2.9M15.7 12h1.9", 1.6),
);
export const BookIcon = /* @__PURE__ */ icon(
  frame("M12 6.3C9.8 4.7 6.5 4.1 3 4.1v13.8c3.5 0 6.8.6 9 2.2 2.2-1.6 5.5-2.2 9-2.2V4.1h-.8M12 5.9v14.2M12 6.3c.6-.45 1.3-.8 2-1.1"),
  solid("M15 2.6h4v10.2l-2-1.9-2 1.9Z"),
);
/** 深色文档：没开是半页黑，开着是整页黑。 */
export const DocDarkIcon = /* @__PURE__ */ icon(
  frame(PAGE),
  solid(FOLD),
  solid("M2.2 12.6h19.6V18a3.8 3.8 0 0 1-3.8 3.8H6A3.8 3.8 0 0 1 2.2 18ZM6.6 16.2v1.7h8.2v-1.7Z"),
  line("M6.6 9.3h5.6", 1.6),
);
export const DocDarkOnIcon = /* @__PURE__ */ icon(
  solid("M15.4 2.2H6A3.8 3.8 0 0 0 2.2 6v12A3.8 3.8 0 0 0 6 21.8h12a3.8 3.8 0 0 0 3.8-3.8V8.6h-3.7a2.7 2.7 0 0 1-2.7-2.7ZM6.6 11.5v1.7h10.8v-1.7Zm0 4.2v1.7h6.2v-1.7Z"),
  solid(FOLD),
);

// —— 往哪走 ——
export const BackIcon = /* @__PURE__ */ icon(bold("M21 12H5.5M12 4.8 4.8 12l7.2 7.2"));
export const ArrowUpIcon = /* @__PURE__ */ icon(bold("M12 21V5.5M4.8 12 12 4.8l7.2 7.2"));
export const ArrowDownIcon = /* @__PURE__ */ icon(bold("M12 3v15.5M4.8 12l7.2 7.2 7.2-7.2"));
export const PrevIcon = /* @__PURE__ */ icon(bold("M15.7 4.2 7.9 12l7.8 7.8", 2.2));
export const NextIcon = /* @__PURE__ */ icon(bold("M8.3 4.2 16.1 12l-7.8 7.8", 2.2));
export const UpIcon = /* @__PURE__ */ icon(bold("M4.2 15.7 12 7.9l7.8 7.8", 2.2));
export const DownIcon = /* @__PURE__ */ icon(bold("M4.2 8.3 12 16.1l7.8-7.8", 2.2));
/** ▾ 有下拉的、展开着的；▸ 收着的。 */
export const CaretIcon = /* @__PURE__ */ icon(solid("M4 8h16l-8 9Z"));
export const CaretRightIcon = /* @__PURE__ */ icon(solid("M8 4v16l9-8Z"));
export const ZoomOutIcon = /* @__PURE__ */ icon(bold("M4.5 12h15"));
export const ZoomInIcon = /* @__PURE__ */ icon(bold("M4.5 12h15M12 4.5v15"));
export const SearchIcon = /* @__PURE__ */ icon(line(LENS, 1.8), solid(HANDLE));
export const EnlargeIcon = /* @__PURE__ */ icon(line(LENS, 1.8), solid(HANDLE), bold("M10.2 6.8v6.8M6.8 10.2h6.8", 1.8));
export const OutlineIcon = /* @__PURE__ */ icon(solid("M2.6 3h4.8v4.8H2.6Z"), bold("M9.8 5.4h11.6M12 12.3h9.4M12 19.2h9.4"), line("M5 9.2v10h4.6M5 12.3h4.6", 1.6));
/** 没夹、没钉的空着，夹上、钉住的全实心。 */
export const BookmarkIcon = /* @__PURE__ */ icon(frame("M11 3H8a2.5 2.5 0 0 0-2.5 2.5V20.3L11 16.2Z"), solid("M13 2.2h3A3.3 3.3 0 0 1 19.3 5.5v16.3L13 17Z"));
export const BookmarkedIcon = /* @__PURE__ */ icon(solid("M8 2.2h8A3.3 3.3 0 0 1 19.3 5.5v16.3L12 16.3 4.7 21.8V5.5A3.3 3.3 0 0 1 8 2.2Z"));
export const PinIcon = /* @__PURE__ */ icon(frame("M7 3.2h10M9 3.2v7.3L5.8 13.9v1.6h12.4v-1.6L15 10.5V3.2"), solid("M11 17.4h2V22h-2Z"));
export const PinnedIcon = /* @__PURE__ */ icon(solid("M7 2.4h10V5h-1.2v5.2l3.2 3.4v2.7H5v-2.7l3.2-3.4V5H7Z"), solid("M11 17.4h2V22h-2Z"));
export const PlaceIcon = /* @__PURE__ */ icon(solid("M12 2.2a7.7 7.7 0 0 1 7.7 7.7c0 4.6-3.5 8.5-7.7 12-4.2-3.5-7.7-7.4-7.7-12A7.7 7.7 0 0 1 12 2.2ZM9.2 7.1v5.6h5.6V7.1Z"));

// —— 面板 ——
export const AskIcon = /* @__PURE__ */ icon(frame(BUBBLE), solid(TAIL), line("M7 7.5h10M12.6 11.4H17", 1.7));
export const NewAskIcon = /* @__PURE__ */ icon(frame(BUBBLE), solid(TAIL), bold("M13 6.2v8M9 10.2h8", 2.1));
export const QuestionIcon = /* @__PURE__ */ icon(
  solid("M10.9 18.8H18a3.8 3.8 0 0 0 3.8-3.8V6A3.8 3.8 0 0 0 18 2.2H6A3.8 3.8 0 0 0 2.2 6v8.3h5.6a3 3 0 0 1 3.1 3.1ZM10.9 12.7v2h2.2v-2ZM8.5 8.2h2.1c0-1 .6-1.5 1.5-1.5s1.5.5 1.5 1.3c0 1.2-2.7 1.5-2.7 3.6h2.1c0-1.3 2.7-1.6 2.7-3.9 0-1.8-1.5-2.9-3.6-2.9-2.2 0-3.6 1.2-3.6 3.4Z"),
  solid(TAIL),
);
export const ConversationsIcon = /* @__PURE__ */ icon(
  frame("M6 16.5 3 18.5V6a3 3 0 0 1 3-3h8.5a3 3 0 0 1 3 3v.5"),
  solid("M10.8 8.3h7.5a3.5 3.5 0 0 1 3.5 3.5v10l-4.2-3h-6.8a3.5 3.5 0 0 1-3.5-3.5v-3.5a3.5 3.5 0 0 1 3.5-3.5Z"),
);
export const BranchIcon = /* @__PURE__ */ icon(line("M5.8 9v12.5M5.8 16.5h7.4a5 5 0 0 0 5-5V9.5", 1.8), solid("M2.8 2.5h6v6h-6ZM15.2 2.5h6v6h-6Z"));
export const MarkdownIcon = /* @__PURE__ */ icon(frame(PAGE), solid(FOLD), bold("M7.4 18v-6.6h.4l4.2 4.7 4.2-4.7h.4V18"));
export const AnnotateIcon = /* @__PURE__ */ icon(
  frame("M10.5 21H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v3.5"),
  line("M7 8h10M7 12.2h4.8", 1.7),
  solid("M19.3 11.7 22 14.4l-6 6-2.7-2.7ZM12.3 18.9 14.8 21.4 11.5 22.2Z"),
);
/** 考考我：会的一行打勾，还没做的一行是方块。 */
export const QuizIcon = /* @__PURE__ */ icon(frame(BOX), bold("M5.7 8.4l1.9 1.9 3.3-3.8", 1.9), solid("M6 14h4v4H6Z"), line("M13 8.6h5M13 16h5", 1.6));
export const HtmlPageIcon = /* @__PURE__ */ icon(
  solid("M6 2.7h12a3.8 3.8 0 0 1 3.8 3.8v1.3H2.2V6.5A3.8 3.8 0 0 1 6 2.7Z"),
  frame("M3 9.8h18V18a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z"),
  line("M7 13.7h7.5M7 17.2h4", 1.6),
);
export const DownloadIcon = /* @__PURE__ */ icon(solid("M10.7 2.5h2.6v6.7h4.2L12 15.2 6.5 9.2h4.2Z"), frame("M3 13.5V18a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-4.5"));
export const SettingsIcon = /* @__PURE__ */ icon(
  line("M2.5 6.2h10.3M19.2 6.2h2.3M2.5 12.2h2.3M11.2 12.2h10.3M2.5 18.2h8.3M17.2 18.2h4.3", 1.6),
  solid("M14 3.5h4v5.4h-4ZM6 9.5h4v5.4H6ZM12 15.5h4v5.4h-4Z"),
);
export const GlossaryIcon = /* @__PURE__ */ icon(
  solid("M6 2.2h1.8v19.6H6A3.8 3.8 0 0 1 2.2 18V6A3.8 3.8 0 0 1 6 2.2Z"),
  frame("M9.9 3H18a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H9.9Z"),
  bold("M15.4 8.2v7.6M11.6 12h7.6"),
);
export const PictureIcon = /* @__PURE__ */ icon(frame(BOX), solid("M5.5 18.5 10.4 11.5l3 4 1.9-2.2 3.2 5.2Z"), solid("M14.7 6.2h3v3h-3Z"));
export const AttachPageIcon = /* @__PURE__ */ icon(frame(PAGE), solid(FOLD), solid("M5.7 18.5 10.3 11.8l2.8 3.8 1.7-1.9 3.5 4.8Z"), solid("M6.2 7h3v3h-3Z"));
export const DockIcon = /* @__PURE__ */ icon(frame(BOX), solid("M13.8 5.2H18a.8.8 0 0 1 .8.8v12a.8.8 0 0 1-.8.8h-4.2Z"));
export const FloatIcon = /* @__PURE__ */ icon(frame("M9.5 21H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v3.5"), solid("M13.7 11.5h6.1a2 2 0 0 1 2 2v6.3a2 2 0 0 1-2 2h-6.1a2 2 0 0 1-2-2v-6.3a2 2 0 0 1 2-2Z"));
export const FullIcon = /* @__PURE__ */ icon(solid("M12.5 2.5h9v9ZM11.5 21.5h-9v-9Z"), bold("M17.5 6.5l-11 11"));
export const ShrinkIcon = /* @__PURE__ */ icon(solid("M13 2v9h9ZM11 22v-9H2Z"), bold("M21.7 2.3 16 8M8 16l-5.7 5.7"));

// —— 白板 ——
/** 一块支起来的板，角上一块实心。 */
export const BoardIcon = /* @__PURE__ */ icon(
  frame("M5.5 3.2h13A2.5 2.5 0 0 1 21 5.7v8.6a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 14.3V5.7a2.5 2.5 0 0 1 2.5-2.5Z"),
  solid("M12.6 9h5.6v5h-5.6Z"),
  line("M6 7h5.4M8.2 16.9 6.6 21.8M15.8 16.9l1.6 4.9", 1.7),
);
export const SelectIcon = /* @__PURE__ */ icon(solid("M4 2.4 20.8 10.6l-6.6 2.2 4 6.3-2.8 1.8-4-6.3-4.6 5.2Z"));
export const PanIcon = /* @__PURE__ */ icon(solid("M12 1.6 15.6 6H8.4ZM12 22.4 8.4 18h7.2ZM1.6 12 6 8.4v7.2ZM22.4 12 18 15.6V8.4Z"), bold("M12 5.5v13M5.5 12h13"));
/** 方框、圆：右下角一块实心是拉大小的那一角。 */
export const RectIcon = /* @__PURE__ */ icon(frame("M13.8 19H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v4.8"), solid("M15.8 14.8h6v6h-6Z"));
export const EllipseIcon = /* @__PURE__ */ icon(line("M13.6 19.9A8.5 8.5 0 1 1 19.9 12.9", 1.8), solid("M15.8 14.8h6v6h-6Z"));
export const ArrowIcon = /* @__PURE__ */ icon(solid("M21.4 2.6 19.2 13.3 10.7 4.8Z"), bold("M3.4 20.6 15 9", 2.2));
export const TextIcon = /* @__PURE__ */ icon(bold("M4.6 7.8V4.4h14.8v3.4M12 4.4v15.2M8.4 19.6h7.2", 2.2));
export const EraserIcon = /* @__PURE__ */ icon(frame("M12 6.4 5.2 13.2a2 2 0 0 0 0 2.8l4 4h3.2l5.3-5.3"), solid("M13.2 5.2l1.9-1.9a2.4 2.4 0 0 1 3.4 0l3 3a2.4 2.4 0 0 1 0 3.4l-1.9 1.9Z"), line("M9 20h12.5", 1.8));
/** 把板上的东西都收进眼前。 */
export const FitIcon = /* @__PURE__ */ icon(frame(BOX), solid("M6 6.2h5.4v4.6H6Z"), solid("M15.6 6.6a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4Z"), line("M6 14.4h12M6 17.6h7", 1.6));

// —— 在书页上动手 ——
export const InkIcon = /* @__PURE__ */ icon(
  solid("M2.3 21.7 5 9.9l6.9-2.5 4.7 4.7-2.5 6.9Zm2.7-1.6 5-5a1.7 1.7 0 1 0-1.1-1.1l-5 5Z"),
  solid("M13.2 6 16.9 2.3l4.8 4.8-3.7 3.7Z"),
);
export const HighlightIcon = /* @__PURE__ */ icon(solid("M14.7 2.2 21.8 9.3 15 16.1 7.9 9Z"), solid("M7 9.9l7.1 7.1-1.8 1.8H7.7L5.2 16.3v-4.6Z"), bold("M2.5 21.2h19", 1.8));
export const StickyIcon = /* @__PURE__ */ icon(
  frame("M14.6 21H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8.6h-3.8a2.6 2.6 0 0 0-2.6 2.6Z"),
  solid("M16.9 21.9 21.9 16.9h-3.5a1.5 1.5 0 0 0-1.5 1.5Z"),
  line("M7 8.3h10M7 12.5h5", 1.8),
);
export const CropIcon = /* @__PURE__ */ icon(
  frame("M8 3H6a3 3 0 0 0-3 3v2M16 3h2a3 3 0 0 1 3 3v2M8 21H6a3 3 0 0 1-3-3v-2M16 21h2a3 3 0 0 0 3-3v-2"),
  solid("M7 8.2A1.2 1.2 0 0 1 8.2 7h7.6A1.2 1.2 0 0 1 17 8.2v7.6a1.2 1.2 0 0 1-1.2 1.2H8.2A1.2 1.2 0 0 1 7 15.8Z"),
);
export const LampIcon = /* @__PURE__ */ icon(line("M11.2 5 5.2 10.7l4.3 8.5", 1.8), solid("M10.3 3.7 12.9 1.9 21.6 9.6 11.3 13.5Z"), solid("M3.5 19.2h13v2.6h-13Z"));
export const PapersIcon = /* @__PURE__ */ icon(solid("M12 2 22 7.3 12 12.6 2 7.3Z"), line("M2.8 11.8 12 16.7l9.2-4.9M2.8 16.3 12 21.2l9.2-4.9", 1.7));
export const ClosedBookIcon = /* @__PURE__ */ icon(
  solid("M6 2.2h1.8v19.6H6A3.8 3.8 0 0 1 2.2 18V6A3.8 3.8 0 0 1 6 2.2Z"),
  solid("M9.1 2.2H18A3.8 3.8 0 0 1 21.8 6v12a3.8 3.8 0 0 1-3.8 3.8H9.1ZM11.9 6.6v1.8h7V6.6Zm0 3.8v1.8h4.2v-1.8Z"),
);

// —— 对一条东西做什么 ——
export const EditIcon = /* @__PURE__ */ icon(solid("M17.2 2.3 21.7 6.8l-2.1 2.1-4.5-4.5ZM14.2 5.3l4.5 4.5-9.5 9.5-4.5-4.5ZM3.9 15.9l4.2 4.2-5.8 1.6Z"));
export const UndoIcon = /* @__PURE__ */ icon(solid("M9.3 2.3v11.6L2.5 8.1Z"), bold("M8.8 8.1h6a5.6 5.6 0 0 1 0 11.2H5.5", 2.2));
export const RedoIcon = /* @__PURE__ */ icon(solid("M14.7 2.3v11.6l6.8-5.8Z"), bold("M15.2 8.1h-6a5.6 5.6 0 0 0 0 11.2h9.3", 2.2));
export const CopyIcon = /* @__PURE__ */ icon(
  frame("M6.9 15.6H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h6.6a3 3 0 0 1 3 3v.9"),
  solid("M11.7 8.5h7a3.1 3.1 0 0 1 3.1 3.1v7.1a3.1 3.1 0 0 1-3.1 3.1h-7a3.1 3.1 0 0 1-3.2-3.1v-7.1a3.1 3.1 0 0 1 3.2-3.1Z"),
);
export const DeleteIcon = /* @__PURE__ */ icon(solid("M9 2.2h6v2.3h6v2.6H3V4.5h6Z"), frame("M5 9v9a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V9"), line("M9.7 10v7.5M14.3 10v7.5", 1.6));
export const DoneIcon = /* @__PURE__ */ icon(bold("M3.7 12.3l5.8 5.8L20.5 6", 2.3));
export const CloseIcon = /* @__PURE__ */ icon(bold("M4.8 4.8l14.4 14.4M19.2 4.8 4.8 19.2"));
export const MoreIcon = /* @__PURE__ */ icon(solid("M2.7 10.2h3.6v3.6H2.7ZM10.2 10.2h3.6v3.6h-3.6ZM17.7 10.2h3.6v3.6h-3.6Z"));
export const FilterIcon = /* @__PURE__ */ icon(solid("M2.5 3.2h19v2.9l-7.2 7.2v8.5l-4.6-3v-5.5L2.5 6.1Z"));
export const HistoryIcon = /* @__PURE__ */ icon(line("M6 6.3A8.3 8.3 0 1 1 3.7 12.5", 1.8), solid("M2.6 2.3v7.2h7.2Z"), bold("M12.2 7.5v5.3l3.7 2.2"));
export const RetryIcon = /* @__PURE__ */ icon(line("M18.2 6.5A8.3 8.3 0 1 0 20.3 12", 2.1), solid("M21.5 2.3v7.4h-7.4Z"));
export const QuoteIcon = /* @__PURE__ */ icon(solid("M2.5 4.5h8v8.3c0 3.9-2.3 6.3-6.5 6.9v-2.9c2-.5 3-1.6 3-3.6H2.5ZM13 4.5h8v8.3c0 3.9-2.3 6.3-6.5 6.9v-2.9c2-.5 3-1.6 3-3.6H13Z"));

// —— 进行到哪、结果怎样 ——
export const LiveIcon = /* @__PURE__ */ icon(line("M8 16a5.7 5.7 0 0 1 0-8M16 8a5.7 5.7 0 0 1 0 8M4.8 19.2a10.2 10.2 0 0 1 0-14.4M19.2 4.8a10.2 10.2 0 0 1 0 14.4", 1.8), solid("M9.8 9.8h4.4v4.4H9.8Z"));
export const FinishedIcon = /* @__PURE__ */ icon(solid(`${BLOCK}M7.6 10.9l3 3 5.9-6.7 1.7 1.5-7.5 8.5-4.7-4.7Z`));
export const FailedIcon = /* @__PURE__ */ icon(solid(`${BLOCK}M8.5 7 7 8.5l3.5 3.5L7 15.5 8.5 17l3.5-3.5 3.5 3.5 1.5-1.5-3.5-3.5L17 8.5 15.5 7 12 10.5Z`));
export const SkippedIcon = /* @__PURE__ */ icon(solid(`${BLOCK}M6.8 10.9v2.2h10.4v-2.2Z`));
export const WarnIcon = /* @__PURE__ */ icon(solid("M12 2.2 22.6 21.3H1.4ZM10.9 9v6h2.2V9Zm0 7.6v2.2h2.2v-2.2Z"));
export const InfoIcon = /* @__PURE__ */ icon(solid(`${BLOCK}M10.8 6.3v2.4h2.4V6.3ZM10.8 10.3v7.4h2.4v-7.4Z`));
export const TraceIcon = /* @__PURE__ */ icon(frame(BOX), bold("M5.6 12.7h3l2-5.2 3 9.4 1.9-4.2h3"));
export const PlayIcon = /* @__PURE__ */ icon(solid("M5.5 2.8 21 12 5.5 21.2Z"));
export const StopIcon = /* @__PURE__ */ icon(solid("M5 6.5A1.5 1.5 0 0 1 6.5 5h11A1.5 1.5 0 0 1 19 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 17.5Z"));
export const LoadingIcon = /* @__PURE__ */ icon(bold("M12 3.4A8.6 8.6 0 1 1 3.4 12", 2.3));
export const HelpIcon = /* @__PURE__ */ icon(frame(BOX), bold("M8.9 9.7c0-1.9 1.3-3 3.1-3s3.1 1.1 3.1 2.8c0 2.1-3.1 2.3-3.1 4.7", 2.1), solid("M10.9 15.7h2.2v2.2h-2.2Z"));

// —— 问答窗：AI 在做什么、用了多少 ——
export const BotIcon = /* @__PURE__ */ icon(solid("M11 1.8h2V5h5a3.8 3.8 0 0 1 3.8 3.8V17a3.8 3.8 0 0 1-3.8 3.8H6A3.8 3.8 0 0 1 2.2 17V8.8A3.8 3.8 0 0 1 6 5h5ZM7.2 10v4.2h2.4V10Zm7.2 0v4.2h2.4V10Z"));
export const PiIcon = /* @__PURE__ */ icon(bold("M3.5 6h17M8.6 6v13.5M15.6 6v10a2.5 2.5 0 0 0 2.5 2.5h1.7", 2.4));
export const ThinkIcon = /* @__PURE__ */ icon(solid("M12 1.8a7.4 7.4 0 0 1 4.2 13.5v1.9H7.8v-1.9A7.4 7.4 0 0 1 12 1.8ZM12.9 4.6v1.8a3 3 0 0 1 3 3h1.8a4.8 4.8 0 0 0-4.8-4.8Z"), solid("M7.8 18.4h8.4v1.7H7.8ZM9.4 21.2h5.2v1.3H9.4Z"));
export const DeepIcon = /* @__PURE__ */ icon(solid("M9.5 4.2c.7 5 2.8 7.1 7.8 7.8-5 .7-7.1 2.8-7.8 7.8-.7-5-2.8-7.1-7.8-7.8 5-.7 7.1-2.8 7.8-7.8Z"), solid("M18.7 2c.3 2.3 1.3 3.3 3.6 3.6-2.3.3-3.3 1.3-3.6 3.6-.3-2.3-1.3-3.3-3.6-3.6 2.3-.3 3.3-1.3 3.6-3.6Z"));
export const FastIcon = /* @__PURE__ */ icon(solid("M14.2 1.8 4 13.9h6.2L8.8 22.2 20 9.7h-6.6Z"));
export const ToolIcon = /* @__PURE__ */ icon(solid("M21.4 6.7a6.3 6.3 0 0 1-8.3 7.4l-7.7 7.7-3.2-3.2 7.7-7.7a6.3 6.3 0 0 1 7.4-8.3l-3.7 3.7.7 3.4 3.4.7Z"));
export const TerminalIcon = /* @__PURE__ */ icon(solid(`${BLOCK}M6.2 7.7l3.7 3.7-3.7 3.7 1.5 1.5 5.2-5.2-5.2-5.2ZM12.5 14.7v2.1h5.5v-2.1Z`));
export const LookIcon = /* @__PURE__ */ icon(line("M2.3 12C5 7.5 8.3 5.3 12 5.3s7 2.2 9.7 6.7c-2.7 4.5-6 6.7-9.7 6.7S5 16.5 2.3 12Z", 1.8), solid("M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z"));
export const FormulaIcon = /* @__PURE__ */ icon(bold("M18.5 7.5V4.3H6l7 7.7-7 7.7h12.5v-3.2", 2.3));
export const ChartIcon = /* @__PURE__ */ icon(solid("M5.8 11h3.4v7H5.8ZM11.2 3.5h3.4V18h-3.4ZM16.6 7.5H20V18h-3.4Z"), frame("M3 3v18h18.5"));
export const BlocksIcon = /* @__PURE__ */ icon(solid("M12 2 17.3 11H6.7Z"), frame("M7 13.4a3.8 3.8 0 1 1 0 7.6 3.8 3.8 0 0 1 0-7.6Z"), solid("M13.5 13h8.3v8.3h-8.3Z"));
export const ModelIcon = /* @__PURE__ */ icon(frame("M7.5 5h9A2.5 2.5 0 0 1 19 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 16.5v-9A2.5 2.5 0 0 1 7.5 5Z"), solid("M8.7 8.7h6.6v6.6H8.7Z"), line("M9 1.8V4M15 1.8V4M9 20v2.2M15 20v2.2M1.8 9H4M1.8 15H4M20 9h2.2M20 15h2.2", 1.6));
export const CacheReadIcon = /* @__PURE__ */ icon(solid("M3 3h18v5H3ZM3 9.5h18v5H3ZM3 16h18v5H3ZM5.5 4.7v1.6h2.6V4.7Zm0 6.5v1.6h2.6v-1.6Zm0 6.5v1.6h2.6v-1.6Z"));
export const CacheWriteIcon = /* @__PURE__ */ icon(solid("M10.8 1.8h2.4v5h4L12 12 6.8 6.8h4Z"), solid("M3 13.5h18v3.4H3ZM3 18.3h18v3.4H3Z"));
export const ContextIcon = /* @__PURE__ */ icon(solid("M10.7 4v9.3H20A9.3 9.3 0 1 1 10.7 4Z"), solid("M13.2 2.2a8.7 8.7 0 0 1 8.6 8.6h-8.6Z"));
export const CostIcon = /* @__PURE__ */ icon(solid("M12 2.2a9.8 9.8 0 1 1 0 19.6 9.8 9.8 0 0 1 0-19.6ZM8.7 8.7v6.6h6.6V8.7Z"));
export const SpeedIcon = /* @__PURE__ */ icon(line("M5.3 19.3a9.3 9.3 0 1 1 13.4 0", 1.8), solid("M17.3 7.3 14 15.2a2.4 2.4 0 1 1-3-3Z"));
export const TimerIcon = /* @__PURE__ */ icon(line("M12 5.7a7.7 7.7 0 1 1 0 15.4 7.7 7.7 0 0 1 0-15.4Z", 1.8), solid("M8.7 1.5h6.6v2.3H8.7Z"), bold("M12 9v5"));
export const ClockIcon = /* @__PURE__ */ icon(line("M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z", 1.8), bold("M12 6.8v5.6l4 2.4"));
