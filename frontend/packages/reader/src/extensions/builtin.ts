// 阅读页自带的扩展，按这个顺序登记（底栏工具里的按钮——提问排第一、右键菜单项、快捷键说明里的组都按这个顺序）。
// 加一个功能：写一个扩展，加在这里。高亮排在提问前面：选字浮条上是「复制 · 高亮 · 批注 · 提问 · 考考我 · 白板」。
import { readerAskExtension } from "../ask/ReaderAskExtension.js";
import { readerAnnotationsExtension } from "./builtin/annotations.js";
import { readerCompareExtension } from "./builtin/compare.js";
import { readerHighlightsExtension } from "./builtin/highlights.js";
import { readerHtmlPageExtension } from "./builtin/html-page.js";
import { readerInkExtension } from "./builtin/ink.js";
import { readerMarkdownExtension } from "./builtin/markdown.js";
import { readerQuizExtension } from "./builtin/quiz.js";
import { readerRefsExtension } from "./builtin/refs.js";
import { readerRulerExtension } from "./builtin/ruler.js";
import { readerStudyExtension } from "./builtin/study.js";
import { readerWhiteboardExtension } from "./builtin/whiteboard.js";
import { readerXrefsExtension } from "./builtin/xrefs.js";
import { readerTranslationTraceExtension } from "../trace/TranslationTraceExtension.js";
import type { ReaderExtension } from "./types.js";

export const BUILTIN_READER_EXTENSIONS: readonly ReaderExtension[] = [readerInkExtension, readerMarkdownExtension, readerAnnotationsExtension, readerCompareExtension, readerXrefsExtension, readerRefsExtension, readerStudyExtension, readerHighlightsExtension, readerAskExtension, readerQuizExtension, readerWhiteboardExtension, readerTranslationTraceExtension, readerHtmlPageExtension, readerRulerExtension];
