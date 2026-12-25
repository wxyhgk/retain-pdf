/** 书名和副题：「EventGait: Towards …」→ [EventGait, Towards …]；没有名字是两个空的。 */
export declare function titleParts(title: string): [string, string];
/** 全是普通的词，印成全大写不会变了意思（Co、pH、TiO₂、MHAT 就会）；本来就全是大写的照样算。 */
export declare function isPlainTitle(text: string): boolean;
export type TitlePiece = {
    text: string; /** 前面有空格。 */
    space: boolean;
};
/** 可以在哪儿断行：西文按词，中文按词（浏览器不会分词就按字）；标点跟着前面的字，前括号、前引号跟着后面的。 */
export declare function piecesOf(text: string): TitlePiece[];
//# sourceMappingURL=cover-title.d.ts.map