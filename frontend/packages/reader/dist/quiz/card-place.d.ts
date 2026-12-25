export type Box = {
    left: number;
    top: number;
    right: number;
    bottom: number;
};
export declare const CARD_GAP = 12;
/** room 是能放的地方（顶上、底下的条和右边的尺子已经让开）；page 是出处那一页，source 是出处那一处，都是屏幕坐标。 */
export declare function placeCard({ room, page, source, width, height }: {
    room: Box;
    page: Box | null;
    source: Box | null;
    width: number;
    height: number;
}): {
    left: number;
    top: number;
};
/** 出处要滚多少才看得见（正数往下滚）：露在 room 里、不在卡片底下就不动。 */
export declare function revealBy({ room, source, card }: {
    room: Box;
    source: Box;
    card: Box | null;
}): number;
//# sourceMappingURL=card-place.d.ts.map