/**
 * Lists copied from Word as lists. Word puts each item on the clipboard as a paragraph (`<p class=MsoListParagraph
 * style="mso-list:l0 level1 lfo1">`), its number or bullet as text in a span marked `mso-list:Ignore`; pasted as it
 * is, `1.第一条` was a paragraph. Each run of them becomes a list (numbered when its marks are numbers or letters),
 * deeper levels lists within; the marks go.
 */
export declare function wordListsAsLists(html: string): string;
