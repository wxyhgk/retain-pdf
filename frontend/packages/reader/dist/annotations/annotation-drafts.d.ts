/** text 是写的字；base 是动笔时原来的字，存的时候拿它看这中间别处改没改过。 */
export type AnnotationDraft = {
    text: string;
    base: string;
};
export type AnnotationDrafts = {
    get: (key: string) => AnnotationDraft | null;
    set: (key: string, draft: AnnotationDraft | null) => void;
    keys: () => string[];
};
/** 「给这一页记一笔」那个框的键；base 里放页码。 */
export declare const PAGE_DRAFT = "page";
export declare function annotationDrafts(documentId: string): AnnotationDrafts;
/** 只给测试：当作重新打开了页面，只剩本机存的那份。 */
export declare function forgetAnnotationDraftsInMemory(): void;
//# sourceMappingURL=annotation-drafts.d.ts.map