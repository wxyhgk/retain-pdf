// 图标都在这里，按用途起名：换图形只改这一处。都是 lucide 的细线图标（2026-12-25 用户：阅读页退回十二月初的样子，照标志画的那套不要了）。
// 能不重样就不重样；箭头例外：▾ ▸、上一个、返回用的是同几个。
// /* @__PURE__ */ 是为了没用到的打包时能去掉。
import {
  Activity, Archive, ArrowDown, ArrowDownToLine, ArrowUp, ArrowUpFromLine, Ban, BarChart3, Bell, Book, BookA,
  Bookmark, BookMarked, BookmarkPlus, BookOpen, BookOpenCheck, BookPlus, BookText, Bot, Brain, Bug, Cable,
  CalendarPlus, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Circle, CircleArrowUp,
  CircleDashed, CircleHelp, CircleMinus, CircleX, ClipboardList, Clock, CodeXml, Coins, Columns2, Construction,
  Contrast, Copy, Cpu, DatabaseZap, Download, Eraser, Expand, ExternalLink, Eye, EyeOff, File, FileArchive,
  FileImage, FileJson, FileStack, FileText, FileType, FileUp, Flag, FlagTriangleRight, Folder, FolderPlus, Gauge, GitBranch,
  GitCompareArrows, GraduationCap, Hand, HardDrive, HardDriveUpload, Hash, Highlighter, History, Hourglass,
  Image, Inbox, Info, KeyRound, LampDesk, Languages, Layers, LayoutGrid, LayoutTemplate, LibraryBig, Link2,
  List, ListChecks, ListFilter, ListTree, LoaderCircle, Lock, MapPin, Maximize2, MessageCircle,
  MessageCircleQuestion, MessagesSquare, Minimize2, Minus, MoreHorizontal, MousePointer2, MoveUpRight,
  NotebookPen, PackageOpen, Palette, PanelRight, PanelRightClose, Pause, Pencil, PenLine, Pi, Pickaxe,
  PieChart, Pin, PinOff, Play, PlugZap, Plus, Presentation, Quote, Radio, RectangleHorizontal, Recycle, Redo2,
  RefreshCw, RotateCcw, Save, Scan, ScanText, ScrollText, Search, Server, Settings, Shapes, ShieldCheck, Sigma,
  SlidersHorizontal, Sparkles, Square, SquareCheck, SquarePen, Star, StepForward, StickyNote, Table, Terminal,
  Ticket, Timer, Trash2, TriangleAlert, Type, Undo2, Unlink, UserRound, UsersRound, Wand2, Wifi, Wrench, X,
  Zap, ZoomIn,
} from "lucide-react";
import { thin } from "./thin.js";

// —— 看哪一份、怎么排 ——
export const SourceIcon = /* @__PURE__ */ thin(FileText);
export const CompareIcon = /* @__PURE__ */ thin(Columns2);
export const TranslatedIcon = /* @__PURE__ */ thin(Languages);
export const StudyIcon = /* @__PURE__ */ thin(GraduationCap);
export const PageIcon = /* @__PURE__ */ thin(File);
export const VersionsIcon = /* @__PURE__ */ thin(GitCompareArrows);
export const SpreadIcon = /* @__PURE__ */ thin(BookOpen);
export const BookIcon = /* @__PURE__ */ thin(BookMarked);
export const DocDarkIcon = /* @__PURE__ */ thin(Contrast);

// —— 往哪走 ——
export const BackIcon = /* @__PURE__ */ thin(ChevronLeft);
export const ArrowUpIcon = /* @__PURE__ */ thin(ArrowUp);
export const ArrowDownIcon = /* @__PURE__ */ thin(ArrowDown);
export const PrevIcon = /* @__PURE__ */ thin(ChevronLeft);
export const NextIcon = /* @__PURE__ */ thin(ChevronRight);
export const UpIcon = /* @__PURE__ */ thin(ChevronUp);
export const DownIcon = /* @__PURE__ */ thin(ChevronDown);
/** ▾ 有下拉的、展开着的；▸ 收着的。 */
export const CaretIcon = /* @__PURE__ */ thin(ChevronDown);
export const CaretRightIcon = /* @__PURE__ */ thin(ChevronRight);
export const ZoomOutIcon = /* @__PURE__ */ thin(Minus);
/** 加：放大、加进来、开新的。 */
export const PlusIcon = /* @__PURE__ */ thin(Plus);
export const SearchIcon = /* @__PURE__ */ thin(Search);
export const EnlargeIcon = /* @__PURE__ */ thin(ZoomIn);
export const OutlineIcon = /* @__PURE__ */ thin(ListTree);
export const BookmarkIcon = /* @__PURE__ */ thin(Bookmark);
export const BookmarkedIcon = /* @__PURE__ */ thin(Bookmark, true);
export const PinIcon = /* @__PURE__ */ thin(Pin);
export const PinnedIcon = /* @__PURE__ */ thin(PinOff);
export const PlaceIcon = /* @__PURE__ */ thin(MapPin);

// —— 面板 ——
export const AskIcon = /* @__PURE__ */ thin(MessageCircle);
export const NewAskIcon = /* @__PURE__ */ thin(SquarePen);
export const QuestionIcon = /* @__PURE__ */ thin(MessageCircleQuestion);
export const ConversationsIcon = /* @__PURE__ */ thin(MessagesSquare);
export const BranchIcon = /* @__PURE__ */ thin(GitBranch);
export const MarkdownIcon = /* @__PURE__ */ thin(BookText);
export const AnnotateIcon = /* @__PURE__ */ thin(NotebookPen);
export const QuizIcon = /* @__PURE__ */ thin(ListChecks);
export const HtmlPageIcon = /* @__PURE__ */ thin(CodeXml);
export const DownloadIcon = /* @__PURE__ */ thin(Download);
export const SettingsIcon = /* @__PURE__ */ thin(SlidersHorizontal);
export const GlossaryIcon = /* @__PURE__ */ thin(BookPlus);
export const PictureIcon = /* @__PURE__ */ thin(Image);
export const AttachPageIcon = /* @__PURE__ */ thin(FileImage);
export const DockIcon = /* @__PURE__ */ thin(PanelRight);
export const FloatIcon = /* @__PURE__ */ thin(PanelRightClose);
export const FullIcon = /* @__PURE__ */ thin(Maximize2);
export const ShrinkIcon = /* @__PURE__ */ thin(Minimize2);

// —— 白板 ——
export const BoardIcon = /* @__PURE__ */ thin(Presentation);
export const SelectIcon = /* @__PURE__ */ thin(MousePointer2);
export const PanIcon = /* @__PURE__ */ thin(Hand);
export const RectIcon = /* @__PURE__ */ thin(RectangleHorizontal);
export const EllipseIcon = /* @__PURE__ */ thin(Circle);
export const ArrowIcon = /* @__PURE__ */ thin(MoveUpRight);
export const TextIcon = /* @__PURE__ */ thin(Type);
export const EraserIcon = /* @__PURE__ */ thin(Eraser);
/** 把板上的东西都收进眼前。 */
export const FitIcon = /* @__PURE__ */ thin(Expand);

// —— 在书页上动手 ——
export const InkIcon = /* @__PURE__ */ thin(PenLine);
export const HighlightIcon = /* @__PURE__ */ thin(Highlighter);
export const StickyIcon = /* @__PURE__ */ thin(StickyNote);
export const CropIcon = /* @__PURE__ */ thin(Scan);
export const LampIcon = /* @__PURE__ */ thin(LampDesk);
/** 叠着的几层：换纸、合集。 */
export const StackIcon = /* @__PURE__ */ thin(Layers);
export const ClosedBookIcon = /* @__PURE__ */ thin(Book);

// —— 对一条东西做什么 ——
export const EditIcon = /* @__PURE__ */ thin(Pencil);
export const UndoIcon = /* @__PURE__ */ thin(Undo2);
export const RedoIcon = /* @__PURE__ */ thin(Redo2);
export const CopyIcon = /* @__PURE__ */ thin(Copy);
export const DeleteIcon = /* @__PURE__ */ thin(Trash2);
export const DoneIcon = /* @__PURE__ */ thin(Check);
export const CloseIcon = /* @__PURE__ */ thin(X);
export const MoreIcon = /* @__PURE__ */ thin(MoreHorizontal);
export const FilterIcon = /* @__PURE__ */ thin(ListFilter);
export const HistoryIcon = /* @__PURE__ */ thin(History);
export const RetryIcon = /* @__PURE__ */ thin(RefreshCw);
export const QuoteIcon = /* @__PURE__ */ thin(Quote);

// —— 进行到哪、结果怎样 ——
export const LiveIcon = /* @__PURE__ */ thin(Radio);
export const FinishedIcon = /* @__PURE__ */ thin(CheckCircle2);
export const FailedIcon = /* @__PURE__ */ thin(CircleX);
export const SkippedIcon = /* @__PURE__ */ thin(CircleMinus);
export const WarnIcon = /* @__PURE__ */ thin(TriangleAlert);
export const InfoIcon = /* @__PURE__ */ thin(Info);
export const TraceIcon = /* @__PURE__ */ thin(Activity);
export const PlayIcon = /* @__PURE__ */ thin(Play);
export const StopIcon = /* @__PURE__ */ thin(Square);
export const LoadingIcon = /* @__PURE__ */ thin(LoaderCircle);
export const HelpIcon = /* @__PURE__ */ thin(CircleHelp);

// —— 问答窗：AI 在做什么、用了多少 ——
export const BotIcon = /* @__PURE__ */ thin(Bot);
export const PiIcon = /* @__PURE__ */ thin(Pi);
export const ThinkIcon = /* @__PURE__ */ thin(Brain);
export const DeepIcon = /* @__PURE__ */ thin(Sparkles);
export const FastIcon = /* @__PURE__ */ thin(Zap);
export const ToolIcon = /* @__PURE__ */ thin(Wrench);
export const TerminalIcon = /* @__PURE__ */ thin(Terminal);
export const LookIcon = /* @__PURE__ */ thin(Eye);
/** 求和号：公式、总量。 */
export const SumIcon = /* @__PURE__ */ thin(Sigma);
export const ChartIcon = /* @__PURE__ */ thin(BarChart3);
export const BlocksIcon = /* @__PURE__ */ thin(Shapes);
export const ModelIcon = /* @__PURE__ */ thin(Cpu);
export const CacheReadIcon = /* @__PURE__ */ thin(DatabaseZap);
export const CacheWriteIcon = /* @__PURE__ */ thin(HardDriveUpload);
export const ContextIcon = /* @__PURE__ */ thin(PieChart);
export const CostIcon = /* @__PURE__ */ thin(Coins);
export const SpeedIcon = /* @__PURE__ */ thin(Gauge);
export const TimerIcon = /* @__PURE__ */ thin(Timer);
export const ClockIcon = /* @__PURE__ */ thin(Clock);

// —— 书架、设置 ——
export const LibraryIcon = /* @__PURE__ */ thin(LibraryBig);
export const GridIcon = /* @__PURE__ */ thin(LayoutGrid);
export const ListIcon = /* @__PURE__ */ thin(List);
export const BatchIcon = /* @__PURE__ */ thin(SquareCheck);
export const FolderIcon = /* @__PURE__ */ thin(Folder);
export const AddToFolderIcon = /* @__PURE__ */ thin(FolderPlus);
export const KeepIcon = /* @__PURE__ */ thin(BookmarkPlus);
export const UploadIcon = /* @__PURE__ */ thin(FileUp);
export const ArchiveIcon = /* @__PURE__ */ thin(Archive);
export const AppSettingsIcon = /* @__PURE__ */ thin(Settings);
export const PersonIcon = /* @__PURE__ */ thin(UserRound);
export const PeopleIcon = /* @__PURE__ */ thin(UsersRound);
export const NotifyIcon = /* @__PURE__ */ thin(Bell);
export const AppearanceIcon = /* @__PURE__ */ thin(Palette);
export const LanShareIcon = /* @__PURE__ */ thin(Wifi);
export const UpdateIcon = /* @__PURE__ */ thin(CircleArrowUp);
export const TermsIcon = /* @__PURE__ */ thin(BookA);
export const LockIcon = /* @__PURE__ */ thin(Lock);

// —— 接口设置 ——
export const KeyIcon = /* @__PURE__ */ thin(KeyRound);
export const InviteIcon = /* @__PURE__ */ thin(Ticket);
export const LinkIcon = /* @__PURE__ */ thin(Link2);
export const UnbindIcon = /* @__PURE__ */ thin(Unlink);
export const ConnectIcon = /* @__PURE__ */ thin(PlugZap);
export const ProtocolIcon = /* @__PURE__ */ thin(Cable);
export const ServiceIcon = /* @__PURE__ */ thin(Server);
export const MineIcon = /* @__PURE__ */ thin(Pickaxe);
export const DefaultIcon = /* @__PURE__ */ thin(Star);
export const SaveIcon = /* @__PURE__ */ thin(Save);
export const ExternalIcon = /* @__PURE__ */ thin(ExternalLink);
export const HideIcon = /* @__PURE__ */ thin(EyeOff);

// —— 一本书、一次处理 ——
export const OcrIcon = /* @__PURE__ */ thin(ScanText);
export const LayoutIcon = /* @__PURE__ */ thin(LayoutTemplate);
/** 标成重点；涂实的是已经标了。 */
export const ImportantIcon = /* @__PURE__ */ thin(FlagTriangleRight);
export const ImportantOnIcon = /* @__PURE__ */ thin(FlagTriangleRight, true);
export const GoalIcon = /* @__PURE__ */ thin(Flag);
export const QualityIcon = /* @__PURE__ */ thin(ShieldCheck);
export const ReadDoneIcon = /* @__PURE__ */ thin(BookOpenCheck);
export const PagesIcon = /* @__PURE__ */ thin(FileStack);
export const SizeIcon = /* @__PURE__ */ thin(HardDrive);
export const AddedAtIcon = /* @__PURE__ */ thin(CalendarPlus);
export const NumberIcon = /* @__PURE__ */ thin(Hash);
export const AutoIcon = /* @__PURE__ */ thin(Wand2);
export const TableIcon = /* @__PURE__ */ thin(Table);
export const ReuseIcon = /* @__PURE__ */ thin(Recycle);
export const RestartIcon = /* @__PURE__ */ thin(RotateCcw);
export const PauseIcon = /* @__PURE__ */ thin(Pause);
export const WaitIcon = /* @__PURE__ */ thin(Hourglass);
export const BannedIcon = /* @__PURE__ */ thin(Ban);
export const NotYetIcon = /* @__PURE__ */ thin(CircleDashed);
export const LogIcon = /* @__PURE__ */ thin(ScrollText);
export const DebugIcon = /* @__PURE__ */ thin(Bug);
export const TokensInIcon = /* @__PURE__ */ thin(ArrowDownToLine);
export const TokensOutIcon = /* @__PURE__ */ thin(ArrowUpFromLine);

// —— 文件 ——
export const WordIcon = /* @__PURE__ */ thin(FileType);
export const JsonIcon = /* @__PURE__ */ thin(FileJson);
export const ZipIcon = /* @__PURE__ */ thin(FileArchive);
export const BundleIcon = /* @__PURE__ */ thin(PackageOpen);

// —— 编辑部 ——
export const ClipboardIcon = /* @__PURE__ */ thin(ClipboardList);
export const StepIcon = /* @__PURE__ */ thin(StepForward);
export const WorkingIcon = /* @__PURE__ */ thin(Construction);
export const InboxIcon = /* @__PURE__ */ thin(Inbox);
