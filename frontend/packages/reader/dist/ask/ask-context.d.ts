import type { AskContext, AskPort } from "@retainpdf/ask";
import type { AskSelectionInput } from "@retainpdf/api/ai";
import type { ReaderAskAnchor, ReaderAskPort } from "../contracts/ask.js";
/**
 * 出处最后一行（2026-12-02）：本机 agent 先用读书工具，别去翻本机文件。用户换了个把 MCP 工具藏在 execute / 工具搜索后面的 harness，
 * 问「评价这篇工作」，agent 先读数据目录、仓库根目录，再一层层 control_list，就是不调 read_pages。工具名照 retainpdf mcp 的写。
 */
export declare const BOOK_TOOLS_HINT = "\u6709 RetainPDF \u7684\u8BFB\u4E66\u5DE5\u5177\u5C31\u7528\u5B83\u8BFB\u8FD9\u672C\u4E66\uFF08read_pages \u8BFB\u51E0\u9875\u3001search_book \u641C\u5168\u4E66\u3001view_page \u770B\u9875\u9762\u56FE\uFF1B\u95EE\u6574\u672C\u4E66\u5148\u7528 control_read \u8BFB /book/overview \u770B\u9875\u6570\u548C\u76EE\u5F55\uFF09\uFF0C\u4E0D\u7528\u53BB\u7FFB\u672C\u673A\u7684\u6587\u4EF6\u548C\u6587\u4EF6\u5939\u3002";
/** 第一问前面的出处：一段文字，agent 不管有没有接书的工具都看得懂；带上任务号和块号，接了 retainpdf mcp 的 agent 能自己去读。 */
export declare function anchorPreamble(anchor: ReaderAskAnchor, jobId: string, bookTitle?: string): string;
/**
 * 没选字、没右键就打开提问时，下一问只带「我在读第 N 页」（2026-11-29：随手问「这页的图什么意思」AI 得知道是哪页）。
 * 不放 _meta：书页上不画「?」，认结构化出处的 agent 也照读这段字（acp/adapter）。
 */
export declare function pageContext(page: number, pane: "source" | "translated", jobId: string, bookTitle?: string): AskContext;
/** 同一问另外带的几处（「再加一段」）：一段字，认结构化出处的 agent 也照带（_meta 只放得下第一处）。 */
export declare function extraPreamble(extras: readonly ReaderAskAnchor[]): string;
/** selection 给了就放进这一问的 _meta.retainpdf.selection（自带 agent 认结构化出处，追加消息也存它）。extras 是另外带的几处；key 是写在页边的那一处的记号（use-ask-place.ts）。 */
export declare function toAskContext(anchor: ReaderAskAnchor, jobId: string, bookTitle?: string, selection?: AskSelectionInput, extras?: readonly ReaderAskAnchor[], key?: string): AskContext;
/**
 * 阅读页的端口 → 提问窗的端口：开会话时绑上这本书的任务号（自带 agent 拿它读书）和对话编号（自带 agent 自己取前文）。
 * 本机 agent 不认对话：新会话第一问前面带上下文接口拼好的前文（conversationPreamble）。
 */
export declare function bindAskPort(port: ReaderAskPort, jobId: string, conversation?: {
    id: string;
    documentId: string;
} | null): AskPort;
/** 是不是同一处（同一页、同一栏、同一块、选的字一样）：同一段再点「提问」不问换不换。 */
export declare function sameSpot(a: ReaderAskAnchor, b: ReaderAskAnchor): boolean;
/** 「换成这段 / 再加一段」那一行写的：第几页、选了多少字（没选字写那一块）。 */
export declare function offerLabel(anchor: ReaderAskAnchor): string;
//# sourceMappingURL=ask-context.d.ts.map