export type PenKind = "pen" | "pencil" | "highlighter";
export declare const PEN_LONG: Record<PenKind, number>;
export declare function makePen(kind: PenKind, color: string): any;
export declare const CUP: {
    radius: number;
    high: number;
};
/** 墨色釉的笔筒：口沿一圈没上釉的浅边，里面是哑的。 */
export declare function makeCup(): any;
export declare const ERASER: {
    long: number;
    wide: number;
    high: number;
};
/** 白橡皮，外面套着墨色纸套；露出来的一头用圆了。 */
export declare function makeEraser(): any;
export declare const PAD: {
    wide: number;
    high: number;
};
/** 一张便签纸：上边是粘的，下边微微翘起来。边长 1，上边的正中在原点。 */
export declare function makeSheet(): any;
/** 一叠便签：几沓叠得不太齐，最上面一张下边翘着。 */
export declare function makePad(): any;
export declare const LAMP: {
    /** 底座多大。 */
    foot: number;
    /** 灯罩的中心，从底座算。 */
    head: any;
    shade: number;
    knob: any;
};
/** 台灯：墨色底座、黄铜细杆、奶白玻璃罩。底座上那颗黄铜按钮是开关。 */
export declare function makeLamp(): any;
/** 软边的一团：接触阴影、灯的光晕都用它。 */
export declare function softSpot(): any;
/** 手里的笔落在纸上的影子：笔尖那头又窄又深，越往外越宽越淡。 */
export declare function penShadow(): any;
//# sourceMappingURL=desk-things.d.ts.map