/** wide：一条条能展开着写；slim：只放得下号码；none：号码退到书页里面的右边；
 * split：手机，号码也在书页里面，点开书页从那一行裂开，写在缝里（PageSplit）。 */
export type MarginRoom = "wide" | "slim" | "none" | "split";
export type MarginSpace = {
    room: MarginRoom;
    side: "left" | "right"; /** 旁注这一列多宽（像素）。 */
    width: number;
};
/** 就写在书页旁边或者缝里，不用另外弹一张卡、开一个窗。 */
export declare const inPlace: (room: MarginRoom) => boolean;
export declare function marginSpace(blank: number, side?: "left" | "right"): MarginSpace;
/** 量这一页外面空着多宽。双页时左边那页写在左边，右边那页写在右边，和书一样都在外侧。 */
export declare function measureMargin(slot: Element | null | undefined): MarginSpace;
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
//# sourceMappingURL=margin-place.d.ts.map