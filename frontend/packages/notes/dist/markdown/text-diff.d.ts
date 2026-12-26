/** The text's characters as they are seen (grapheme clusters). */
export declare function graphemes(text: string): string[];
/**
 * The longest common subsequence's lengths of `a[i…]` and `b[j…]`, as one array (row `i`, column `j`, `b.length + 1`
 * wide): what is walked to say which items are in both.
 */
export declare function commonLengths<T>(a: readonly T[], b: readonly T[], same?: (x: T, y: T) => boolean): Int32Array;
