/** 翻着的那张还看得见多少：过了书脊就慢慢淡掉。t：0 在右边，1 到了左边。 */
export declare const fadeAt: (t: number) => number;
/**
 * 到了页边以后滚轮还在滚：该不该翻页。同一下滚轮里先看到页底、再因为惯性翻过去，会没看完就走了，
 * 所以要停一停再滚，或者一直用力滚。翻完那一下剩下的惯性也不算。
 */
export declare class WheelPast {
    private at;
    private over;
    private fresh;
    private spent;
    /** 又来了一下。返回 true：这一下是刚才翻页剩下的惯性，不要理。 */
    ignore(now: number): boolean;
    /** 页面还滚得动。 */
    moved(): void;
    /** 滚不动了，又滚了 delta 像素：返回往哪翻，0 是还不翻。 */
    push(delta: number): 1 | -1 | 0;
}
/** 装到 BookStage 上（Folio 的几个模块混进去以后）。 */
export declare function installOnePage(proto: any): void;
//# sourceMappingURL=one-page.d.ts.map