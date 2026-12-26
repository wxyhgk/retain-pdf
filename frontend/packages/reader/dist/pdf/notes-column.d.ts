/** 旁注这一条要这么宽（margin-place.ts 的 EDGE + WIDE_FROM 再多一点）。 */
export declare const NOTES_COLUMN_PX = 300;
/** 右边空到这么宽，旁注才一条条写得开（margin-place.ts 的 EDGE + WIDE_FROM）。 */
export declare const NOTES_WRITTEN_PX = 282;
/** 让出这一条以后书页至少还要这么宽，不够就当没钉住（记着，宽了自己回来）。 */
export declare const NOTES_MIN_PAGES_PX = 560;
/** 钉住的目录占多宽（toc.css 的 --reader-sidebar-width）。 */
export declare const TOC_COLUMN_PX = 248;
export declare const notesFit: (stageWidth: number) => boolean;
/**
 * 书页右边垫多少（pad），旁注才够宽；垫完书页右边一共空多宽（blank，这一条的头照它对齐）。
 * `width` 是让出旁注以后的宽度，`pages` 是书页占多宽（双页是两张）。本来就空着一大截时少垫一点，书页尽量待在中间；
 * 对照时两栏平分 `width`，右边那栏外面整条留着。
 */
export declare function notesPad({ width, room, pages, compare }: {
    width: number;
    room: number;
    pages: number;
    compare?: boolean;
}): {
    pad: number;
    blank: number;
};
//# sourceMappingURL=notes-column.d.ts.map