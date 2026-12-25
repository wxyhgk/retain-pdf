export type Box = {
    left: number;
    top: number;
    right: number;
    bottom: number;
};
type Point = readonly [number, number];
/** 这一条底下有没有东西：书（屏幕上的四个角），或者桌上的哪一样。 */
export declare function isOver(bar: Box, book: readonly Point[], things: readonly Box[]): boolean;
/** 画完一帧叫 check；stop 时把标记都拿掉。 */
export declare function watchBarGround(host: HTMLElement, canvas: HTMLElement, ground: () => {
    book: readonly Point[];
    things: readonly Box[];
} | null): {
    check: () => void;
    stop: () => void;
};
export {};
//# sourceMappingURL=bar-ground.d.ts.map