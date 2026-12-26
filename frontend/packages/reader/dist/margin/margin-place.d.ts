/** wide：一条条能展开着写；slim：只放得下号码；none：号码退到书页里面的右边；
 * split：手机，号码也在书页里面，点开书页从那一行裂开，写在缝里（PageSplit）。 */
export type MarginRoom = "wide" | "slim" | "none" | "split";
export type MarginSpace = {
    room: MarginRoom;
    side: "left" | "right"; /** 旁注这一列多宽（像素）。 */
    width: number;
};
/** 给名字让出来以后，旁注这一列离书页区的边这么多。 */
export declare const NAMES_EDGE: number;
/** 就写在书页旁边或者缝里，不用另外弹一张卡、开一个窗。 */
export declare const inPlace: (room: MarginRoom) => boolean;
/** 尺子旁边能写多宽的名字，写不下是 0。written：页边写着旁注——旁注先占，剩下的才写名字。 */
export declare function namesRoom(blank: number, written: boolean): number;
/** names：右边尺子旁边要写名字，让得出来就让（NAMES_EDGE），不够宽照旧。 */
export declare function marginSpace(blank: number, side?: "left" | "right", names?: boolean): MarginSpace;
/** 量这一页外面空着多宽。双页时左边那页写在左边，右边那页写在右边，和书一样都在外侧。 */
export declare function measureMargin(slot: Element | null | undefined, names?: boolean): MarginSpace;
/** 眼前的书页旁边已经写着字的那几条（宽到写得开的才算）：尺子的卡片里不再写一遍。 */
export declare function writtenInView(shell: HTMLElement): ReadonlySet<string>;
export type MarginBox = {
    key: string; /** 想放的高度（像素）。 */
    at: number;
    height: number;
};
/** 从上往下错开，不叠在一起；开着的那条不动，挤到它的让开：上面的往上、下面的往下。返回每条的 top。 */
export declare function placeMargin(boxes: readonly MarginBox[], openKey?: string | null): Map<string, number>;
/**
 * 书页从 `at` 裂开（手机）：到开着的那条（第 `open` 个）为止的号码留在缝上面，挤到断口的往上让，不叠在一起；
 * 后面的从缝下面接着排，跟着那半页一起往下 `gap`。
 */
export declare function placeAroundSplit(boxes: readonly MarginBox[], { at, gap, open }: {
    at: number;
    gap: number;
    open: number;
}): Map<string, number>;
/** 一页的旁注排到了页底下面：从末一条往上让，别压着下一页的；一页都写不下就从页头起照旧往下排。 */
export declare function keepOnPage(tops: Map<string, number>, boxes: readonly MarginBox[], page: number): Map<string, number>;
/** 从书页边上牵到号码的细线：这一条没挪过就是一截横线，让开了就先横、再竖、再横。x 是离书页右边的距离。 */
export declare function wirePath(from: number, to: number, { start, lane, end }: {
    start: number;
    lane: number;
    end: number;
}): string;
//# sourceMappingURL=margin-place.d.ts.map