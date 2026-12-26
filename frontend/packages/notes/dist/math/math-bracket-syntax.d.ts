export declare const INLINE = "mathBracketInline";
export declare const DISPLAY = "mathBracketDisplay";
export declare const DATA = "mathBracketData";
/**
 * micromark extension: `\(` and `\[`, tried before a backslash escape; and a block formula whose `$$` is written
 * against it, tried before remark-math's.
 */
export declare function mathBracketSyntax(): unknown;
