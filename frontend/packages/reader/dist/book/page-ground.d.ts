export declare const WHITE: number[];
/** 从一小张图（RGBA，w × h）里认出底色，线性光的 [r, g, b]；认不出来当白纸。 */
export declare function groundFrom(rgba: ArrayLike<number>, w: number, h: number): number[];
export declare function groundOf(page: HTMLCanvasElement): number[];
//# sourceMappingURL=page-ground.d.ts.map