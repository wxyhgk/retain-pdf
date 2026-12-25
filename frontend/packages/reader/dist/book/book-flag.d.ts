export type BookFlag = {
    key: string;
    page: number;
    k: number;
    front: boolean;
    u: number;
    tone: string;
};
/** k：第几张；front：在这一张的正面。u：横着在哪（0 书缝，1 外边），按页码岔开，同一页每次都在同一处。 */
export declare const flagOf: (page: number, k: number, front: boolean) => BookFlag;
//# sourceMappingURL=book-flag.d.ts.map