export declare class ShutTable {
    private book;
    private half;
    readonly mesh: any;
    private piece;
    /** book：OpenBook；half：合上的书半宽（它摆在正中）。 */
    constructor(book: any, half: number);
    /** 按现在的灯算一遍（两百来个点，很快）。 */
    light(): void;
    /** 有多浓：0 是摊开着，1 是合上了。 */
    show(strength: number): void;
    dispose(): void;
}
//# sourceMappingURL=shut-table.d.ts.map