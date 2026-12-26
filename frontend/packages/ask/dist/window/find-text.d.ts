type ThreadMessage = {
    id: string;
    role: string;
    content: readonly {
        type: string;
        text?: string;
    }[];
};
export type FoundMessage = {
    id: string;
    /** 第几问（回答算在它答的那一问上）。 */
    n: number;
    role: "user" | "assistant";
    before: string;
    hit: string;
    after: string;
    /** 这一条里一共几处。 */
    count: number;
};
/** 找的字 → 正则：不分大小写，空格多少不管；没写字是 null。 */
export declare function findPattern(query: string): RegExp | null;
export declare function findInMessages(messages: readonly ThreadMessage[], query: string): FoundMessage[];
/** 这条消息里写着它的最小的一段；画出来的字对不上（在公式里、收起来了）是 null，滚到整条。 */
export declare function blockWith(message: Element, query: string): HTMLElement | null;
export {};
