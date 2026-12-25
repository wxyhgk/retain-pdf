type PageMove = Pick<IntersectionObserverEntry, "isIntersecting"> & {
    target: Element;
};
/** `current` 给出这一页眼下的页槽：换过页槽的（占位换成真页），旧页槽迟到的那条不算。 */
export declare function latestPageMoves(entries: readonly PageMove[], current: (page: number) => Element | undefined): {
    entering: number[];
    leaving: number[];
};
export {};
//# sourceMappingURL=page-moves.d.ts.map