/** 一篇笔记的原文和基线，给出「现在该存成什么」。 */
export declare class SourceKeeper {
    private readonly source;
    private readonly baseline;
    /** `baseline`：刚读进编辑器、还没动时写出来的 Markdown。 */
    constructor(source: string, baseline: string);
    /** `written`：编辑器现在写出来的 Markdown。 */
    keep(written: string): string;
}
