// 公式刚写到一半（只有前面的「$」）时先不画那半截，写完整了再出来；不然会露出一个「$」和一串源码。只在正在写时用。纯函数。
/** 开头的「$」以后这么长还没收尾：多半不是公式（价钱、变量名），照画。 */
const INLINE_LIMIT = 200;
const BLOCK_LIMIT = 2000;
const blank = (text) => " ".repeat(text.length);
export function holdOpenMath(text) {
    // 代码里的「$」不算；代码块还没收尾的整段不动。
    const plain = text.replace(/```[\s\S]*?```/g, blank);
    if (plain.includes("```"))
        return text;
    const bare = plain.replace(/`[^`\n]*`/g, blank).replace(/\\[\s\S]/g, blank);
    const blocks = [...bare.matchAll(/\$\$/g)];
    if (blocks.length % 2) {
        const at = blocks[blocks.length - 1].index;
        return text.length - at <= BLOCK_LIMIT ? text.slice(0, at).trimEnd() : text;
    }
    const from = bare.lastIndexOf("\n\n") + 1;
    const singles = [...bare.slice(from).replace(/\$\$[\s\S]*?\$\$/g, blank).matchAll(/\$/g)];
    if (!(singles.length % 2))
        return text;
    const at = from + singles[singles.length - 1].index;
    const tail = text.slice(at + 1);
    // 「$5 一份」是价钱；公式里不会有汉字。
    return tail.length > INLINE_LIMIT || /^\d[\d.,]*\s/.test(tail) || /\p{Script=Han}/u.test(tail) ? text : text.slice(0, at);
}
