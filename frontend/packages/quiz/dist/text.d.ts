/** 比对用：全角半角、大小写、空白、$ 和花括号、只管排版的命令都不算数。 */
export declare function squash(text: unknown): string;
export type MathSegment = {
    tex: string;
    display: boolean;
};
/** 切出 $…$ 和 $$…$$；rest 是剩下的字（还有 $ 就是没成对）。 */
export declare function splitMath(text: string): {
    math: MathSegment[];
    rest: string;
};
/** 53 位的字符串指纹（cyrb53，公有领域）：只用来认重复，不防伪造。 */
export declare function fingerprint(text: string): string;
/** 局域网用 http 打开的页面没有 randomUUID，退回时间加随机数。 */
export declare function newId(prefix: "q" | "a"): string;
