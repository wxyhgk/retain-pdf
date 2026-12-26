import type { ReactNode } from "react";
/** 查到的一处出处（宿主从后端 reader/citations 换过来）。found 是 false 的照普通字显示。 */
export type AskCitation = {
    ref: string;
    found: boolean;
    page?: number;
    /** 引的是第几句到第几句（从 1 起）、这一段一共几句。 */
    sentences?: [number, number];
    sentenceCount?: number;
    /** 整段原文和那几句的 [start, end)（JS 字符串下标）。 */
    sourceText?: string;
    sourceRange?: [number, number] | null;
    translatedText?: string;
    translatedRange?: [number, number] | null;
};
/** 宿主给的出处：查、点了跳过去、浮卡里画那一处的缩略图。 */
export type AskCitations = {
    resolve: (refs: readonly string[]) => Promise<AskCitation[]>;
    open: (citation: AskCitation) => void;
    preview?: (citation: AskCitation) => ReactNode;
};
/** Markdown 里出处链接的地址前缀（remark 插件生成，markdown-text 的 a 组件认出来画成角标）。 */
export declare const CITE_HREF_PREFIX = "#retainpdf-cite=";
export declare function citeFromHref(href: string | undefined): string | null;
/** 「第 2 句」「第 2–4 句」「整段」。 */
export declare function citationLabel(citation: Pick<AskCitation, "sentences" | "sentenceCount">): string;
/** 去掉出处记号（复制、找字时用），记号前面那个空格一起去掉。 */
export declare function withoutCitations(text: string): string;
type MdNode = {
    type: string;
    value?: string;
    url?: string;
    children?: MdNode[];
};
/** remark 插件：[[段号#句号]] 换成角标链接，一条回答里按出现先后编 1、2、3，同一处同一个号。 */
export declare function remarkAnswerCitations(): (tree: MdNode) => void;
/** 攒一小会儿一起查（同一条回答里的角标一起），同一处只查一次；查失败的下次再查。 */
export declare function createCitationResolver(resolve: AskCitations["resolve"]): {
    get(ref: string): Promise<AskCitation>;
};
export type CitationResolver = ReturnType<typeof createCitationResolver>;
/** 那几句前后各留一些字，太长的两头写「…」。 */
export declare function clipAround(text: string, range: [number, number] | null | undefined, context?: number): {
    before: string;
    hit: string;
    after: string;
};
export {};
