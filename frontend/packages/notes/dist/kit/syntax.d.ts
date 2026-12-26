import type { Ctx } from '@milkdown/ctx';
/** `**粗体**` next to Chinese punctuation is bold, as the blog reads it. */
export declare const cjkEmphasisRemark: import("@milkdown/utils").$Remark<"cjk-emphasis", unknown>;
/** A line in a table's cell, written `<br>` and read back so. */
export declare const tableBreaksRemark: import("@milkdown/utils").$Remark<"table-breaks", unknown>;
/**
 * A link ends where it ends: what is typed right after it is plain words, as in Google Docs and Notion. A link pasted
 * into the AI's input took what was typed after it (`https://… 接着打字` one link, to the address alone).
 */
export declare const linkEnds: import("@milkdown/utils").$MarkSchema<"link">;
export declare const syntaxPlugins: (import("@milkdown/utils").$Ctx<unknown, "inline-marks"> | import("@milkdown/utils").$Ctx<import("@milkdown/utils").GetMarkSchema, string> | import("@milkdown/utils").$Mark | import("@milkdown/utils").$Prose | import("@milkdown/ctx").MilkdownPlugin)[];
export declare function setArticleSyntax(ctx: Ctx): void;
