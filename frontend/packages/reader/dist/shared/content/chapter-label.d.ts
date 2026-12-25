/** 标题拆成章号和章名；没写章号的章号是空。小节（3.1）不当章号。 */
export declare function splitChapterTitle(title: string): {
    number: string;
    name: string;
};
export type ChapterLabel = {
    mark: string;
    name: string;
};
/**
 * 每一章的小签上写什么。书里有章号写章号，夹在里面没章号的（摘要、参考文献）写头一个字；
 * 一章都没有章号的，按次序写 1、2、3。
 */
export declare function chapterLabels(titles: readonly string[]): ChapterLabel[];
//# sourceMappingURL=chapter-label.d.ts.map